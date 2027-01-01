async actor => {
  const {revision} = await import('../upgrades/revision.js');
  const row = cast.find(r => {
    if (actor === 'Chef Leo') return r.name === actor && r.tab === 'Uni';
    if (actor === 'Winery tasting host') {
      return r.name === 'Tasting host' && r.location.startsWith('Winery') && r.tab === 'Sip Equip';
    }
    return r.name === actor && r.tab === 'Heroes';
  });
  if (!row) throw Error('No cast match for ' + actor);
  const root = await revision(row, new AbortController().signal);
  const coverage = {absent: 0, invalid: 0, collapsed: 0, partial: 0, nondegenerate: 0};
  const result = {tab: row.tab, bindings: 0, mapped: 0, standardOrPhysical: 0, coverage, entries: []};
  root.traverse(node => {
    if (!node.isMesh) return;
    const {attributes, index, groups} = node.geometry;
    const {position, uv} = attributes;
    const list = Array.isArray(node.material);
    for (const [slot, m] of [node.material].flat().entries()) {
      const spans = list ? groups.filter(g => g.materialIndex === slot)
        : [{start: 0, count: index?.count ?? position.count}];
      if (!spans.length) continue;
      const pbr = !!m.isMeshStandardMaterial;
      result.standardOrPhysical += Number(pbr);
      result.mapped += Number(!!m.map);
      result.bindings++;
      let total = 0, flat = 0, bad = false;
      if (uv) {
        const id = i => index ? index.getX(i) : i;
        for (const {start, count} of spans) {
          for (let i = start; i + 2 < start + count; i += 3) {
            const a = id(i), b = id(i+1), c = id(i+2);
            const area = (uv.getX(b)-uv.getX(a))*(uv.getY(c)-uv.getY(a))
                       - (uv.getY(b)-uv.getY(a))*(uv.getX(c)-uv.getX(a));
            total++;
            if (!Number.isFinite(area)) bad = true;
            if (Math.abs(area) <= 1e-12) flat++;
          }
        }
      }
      const status = !uv ? 'absent' : bad ? 'invalid' : flat === total ? 'collapsed'
        : flat > 0 ? 'partial' : 'nondegenerate';
      coverage[status]++;
      result.entries.push({mesh: node.name, slot, material: m.name, type: m.type,
        status, mapped: !!m.map, vertexColors: !!m.vertexColors, uvTriangles: total, flat});
    }
  });
  return result;
}
