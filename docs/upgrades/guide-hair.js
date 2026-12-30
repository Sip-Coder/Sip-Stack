import * as T from 'three';
import {fibreMaterial, ribbonTangents, shellTangents, hairTier} from './hair-fibre.js';

// Villa Solara guides wear sculpted hair with no strand pass. Grow a
// head-local ribbon groom on the studio copy: fibres follow the shell,
// the hairline thins into the forehead, and a few flyaways leave the mass.
// Roots sit on the authored hair surface. The People guide is unchanged.

const keyOf = (x, y, z) => `${Math.round(x*2e4)},${Math.round(y*2e4)},${Math.round(z*2e4)}`;

function hairMeshes(root) {
  const found = [];
  root.traverse(node => {
    if (!node.isMesh) return;
    const surface = node.geometry.attributes.astraSurface;
    if (!surface) return;
    let hair = 0;
    for (let i = 0; i < surface.count; i++) if (surface.getX(i) === 3) hair++;
    if (hair > surface.count * .8) found.push(node);
  });
  return found;
}

function edges(geometry) {
  const p = geometry.attributes.position;
  const seen = new Map();
  const add = (a, b) => {
    const ka = keyOf(p.getX(a), p.getY(a), p.getZ(a));
    const kb = keyOf(p.getX(b), p.getY(b), p.getZ(b));
    const id = ka < kb ? ka + '|' + kb : kb + '|' + ka;
    const hit = seen.get(id);
    if (hit) hit.n++;
    else seen.set(id, {n: 1, a, b});
  };
  const index = geometry.index;
  const count = index ? index.count : p.count;
  for (let i = 0; i < count; i += 3) {
    const a = index ? index.getX(i) : i;
    const b = index ? index.getX(i+1) : i+1;
    const c = index ? index.getX(i+2) : i+2;
    add(a, b); add(b, c); add(c, a);
  }
  return [...seen.values()].filter(e => e.n === 1);
}

function shadeShell(mesh, roma) {
  shellTangents(mesh.geometry);
  // The guide body shares these materials with the face and clothes.
  // Shade a private clone so the hair highlight stays on the hair mesh.
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const shaded = mats.map(mat => {
    if (!mat || mat.userData.fibreShaded) return mat;
    const copy = mat.clone();
    copy.userData.fibreShaded = true;
    // Strand lanes on the sculpted shell. The grooves follow the fibre
    // tangent and stay visible at portrait distance, where the fine
    // ribbons alone are too thin to break the smooth mass.
    const prior = copy.onBeforeCompile.bind(copy);
    const priorKey = copy.customProgramCacheKey();
    copy.customProgramCacheKey = () => priorKey + '|guide-lanes';
    copy.onBeforeCompile = (shader, renderer) => {
      prior(shader, renderer);
      shader.vertexShader = 'varying vec3 vGuideHair;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvGuideHair=position;'
      );
      shader.fragmentShader = 'varying vec3 vGuideHair;\n' + shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        vec3 laneT=normalize(vStrandTangent);
        vec3 laneAcross=cross(normalize(normal), laneT);
        // Coarser lanes survive portrait distance. The finer cut fades
        // first, so a close view still breaks the mass into fibres.
        float lane=dot(vGuideHair, laneAcross)*210.;
        float laneW=fwidth(lane);
        float groove=sin(lane)*(1.-smoothstep(1.6,4.8,laneW));
        float fine=sin(lane*2.3+1.7)*(1.-smoothstep(.9,2.9,laneW*2.3));
        diffuseColor.rgb*=1.+${roma ? '.50' : '.66'}*groove+${roma ? '.16' : '.22'}*fine;`
      );
    };
    fibreMaterial(copy, {gain: roma ? .86 : .96, key: 'guide-shell'});
    return copy;
  });
  mesh.material = Array.isArray(mesh.material) ? shaded : shaded[0];
}

export function guideHair(root, roma) {
  const low = hairTier() === 'low';
  const meshes = hairMeshes(root);
  if (!meshes.length) return;
  const positions = [], normals = [], colours = [], indices = [];
  const a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
  const mid = new T.Vector3(), across = new T.Vector3(), down = new T.Vector3(0, -1, 0);
  const pt = new T.Vector3(), tone = new T.Color();
  let seed = roma ? 9041 : 4177;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  for (const mesh of meshes) {
    shadeShell(mesh, roma);
    const geo = mesh.geometry;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const p = geo.attributes.position, nrm = geo.attributes.normal, col = geo.attributes.color;
    geo.computeBoundingBox();
    const box = geo.boundingBox;
    const rim = edges(geo);
    // The visible hairline is the lower envelope of the front-facing rim,
    // not every boundary edge. Hanging curl tips sit on that envelope too,
    // but well below the forehead, and get short wisps instead of baby hairs.
    const zCut = box.min.z + (box.max.z - box.min.z) * .5;
    const front = [];
    for (const e of rim) {
      mid.fromBufferAttribute(p, e.a).lerp(b.fromBufferAttribute(p, e.b), .5);
      n.fromBufferAttribute(nrm, e.a).lerp(across.fromBufferAttribute(nrm, e.b), .5);
      const facing = n.z > .08 || Math.abs(n.x) > .42;
      if (mid.z < zCut || !facing) continue;
      front.push({e, x: mid.x, y: mid.y});
    }
    const bins = 32, spanX = Math.max(1e-4, box.max.x - box.min.x);
    const envelope = new Float32Array(bins).fill(Infinity);
    const binOf = x => Math.max(0, Math.min(bins - 1, Math.floor((x - box.min.x) / spanX * bins)));
    for (const edge of front) envelope[binOf(edge.x)] = Math.min(envelope[binOf(edge.x)], edge.y);
    for (let i = 1; i < bins; i++) if (!Number.isFinite(envelope[i])) envelope[i] = envelope[i - 1];
    for (let i = bins - 2; i >= 0; i--) if (!Number.isFinite(envelope[i])) envelope[i] = envelope[i + 1];
    const spanY = Math.max(1e-4, box.max.y - box.min.y);
    const hairline = front.filter(edge => edge.y <= envelope[binOf(edge.x)] + .018);
    const forehead = hairline.length && hairline.reduce((sum, edge) => sum + edge.y, 0) / hairline.length
      > box.min.y + spanY * .28;
    const budget = low ? (forehead ? 260 : 90) : (forehead ? 640 : 180);
    const step = Math.max(1, Math.floor(hairline.length / Math.max(1, budget)));
    const grow = new T.Vector3();
    for (let k = 0; k < hairline.length; k += step) {
      const e = hairline[k].e;
      a.fromBufferAttribute(p, e.a);
      b.fromBufferAttribute(p, e.b);
      const s = .2 + .6 * random();
      mid.copy(a).lerp(b, s);
      n.fromBufferAttribute(nrm, e.a).lerp(across.fromBufferAttribute(nrm, e.b), s).normalize();
      across.subVectors(b, a).normalize();
      const fly = random() < (forehead ? .18 : .36);
      // The rim normal often points up out of the lock. Baby hairs instead
      // fall toward the forehead and fan sideways, so the edge thins out
      // instead of growing a comb of upright spikes.
      const fan = (random() - .5) * (forehead ? .7 : .45);
      grow.set(n.x * .4 + fan, forehead ? -.62 - random() * .3 : -1, .42 + Math.max(0, n.z) * .35 + random() * .18).normalize();
      const length = forehead
        ? (fly ? .012 : .006) + random() * (fly ? .012 : .008)
        : (fly ? .008 : .0035) + random() * (fly ? .01 : .006);
      const width = (forehead ? .00034 : .00026) + random() * .00018;
      if (col) tone.fromBufferAttribute(col, e.a);
      else tone.setRGB(.05, .025, .016);
      tone.multiplyScalar(1.05 + .45 * random());
      const segs = low ? 3 : 5;
      for (let r = 0; r <= segs; r++) {
        const f = r / segs, arch = Math.sin(f * Math.PI), offset = positions.length / 3;
        for (const sign of [-1, 1]) {
          pt.copy(mid)
            .addScaledVector(grow, length * f)
            .addScaledVector(n, (.00035 + (fly ? .0022 : .0007)) * arch)
            .addScaledVector(across, sign * width * (1 - .82 * f) + (random() - .5) * .0005 * f);
          positions.push(pt.x, pt.y, pt.z);
          normals.push(n.x, n.y, n.z);
          // Density falls off toward the tip and starts thin at the root,
          // so the hairline is a ramp of short fibres rather than a hard rim.
          const fade = (.28 + .72 * Math.min(1, f * 2.2)) * (1 - .7 * f * f);
          colours.push(tone.r, tone.g, tone.b, fade);
        }
        if (r) indices.push(offset - 2, offset - 1, offset, offset, offset - 1, offset + 1);
      }
    }
    // Loose fibres over the crown break the smooth sculpted highlight.
    const crown = low ? 140 : 280;
    const triCount = (geo.index ? geo.index.count : p.count) / 3;
    for (let k = 0; k < crown; k++) {
      const t = Math.floor(random() * triCount) * 3;
      const ia = geo.index ? geo.index.getX(t) : t;
      const ib = geo.index ? geo.index.getX(t+1) : t+1;
      const ic = geo.index ? geo.index.getX(t+2) : t+2;
      a.fromBufferAttribute(p, ia);
      b.fromBufferAttribute(p, ib);
      mid.copy(a).lerp(b, random()).lerp(pt.fromBufferAttribute(p, ic), random() * .5);
      if (mid.y < box.min.y + (box.max.y - box.min.y) * .45) continue;
      n.fromBufferAttribute(nrm, ia).normalize();
      across.crossVectors(n, down);
      if (across.lengthSq() < 1e-8) across.set(1, 0, 0);
      across.normalize();
      const length = .016 + random() * .026;
      const width = .00038 + random() * .00022;
      if (col) tone.fromBufferAttribute(col, ia).multiplyScalar(.84 + .38 * random());
      const segs = low ? 3 : 4;
      for (let r = 0; r <= segs; r++) {
        const f = r / segs, arch = 4 * f * (1 - f), offset = positions.length / 3;
        for (const sign of [-1, 1]) {
          pt.copy(mid).addScaledVector(down, length * f * .22)
            .addScaledVector(n, .0036 * arch)
            .addScaledVector(across, sign * width * (1 - .9 * f));
          positions.push(pt.x, pt.y, pt.z);
          normals.push(n.x, n.y, n.z);
          colours.push(tone.r, tone.g, tone.b, .35 + .65 * f);
        }
        if (r) indices.push(offset - 2, offset - 1, offset, offset, offset - 1, offset + 1);
      }
    }

    if (!positions.length) continue;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colours, 4));
    g.setIndex(indices);
    ribbonTangents(g);
    const mat = new T.MeshStandardMaterial({
      vertexColors: true, roughness: .48, transparent: true, depthWrite: false, side: T.DoubleSide
    });
    mat.customProgramCacheKey = () => 'guide-fibres';
    mat.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float footprint=min(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
        diffuseColor.a*=.98*(1.-smoothstep(.0042,.0095,footprint));
        #include <opaque_fragment>
      `);
    };
    fibreMaterial(mat, {gain: .54, key: 'guide-fibre'});
    const fibres = new T.Mesh(g, mat);
    fibres.name = 'Guide fibres';
    fibres.visible = true;
    fibres.frustumCulled = false;
    mesh.add(fibres);
    positions.length = normals.length = colours.length = indices.length = 0;
  }
}
