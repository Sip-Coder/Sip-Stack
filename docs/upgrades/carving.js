// Keep each sculpture stationary. Soften the shading across worn edges,
// shading the hollows and polishing the ridges from local surface curvature.
// Work only on the second Draco decode, in the sculpture's own units.
export function carving(root) {
  const geo = root.geometry;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const {position:p, normal:n, color} = geo.attributes;
  const index = geo.index?.array;
  const sums = new Float32Array(p.count*4);
  const stride = index?.length ?? p.count;
  function edge(a,b) {
    const x = p.getX(b)-p.getX(a), y = p.getY(b)-p.getY(a), z = p.getZ(b)-p.getZ(a);
    const d = Math.hypot(x,y,z);
    if (d < 1e-8) return;
    for (let k=0; k<3; ++k) {
      const diff = n.array[b*3+k]-n.array[a*3+k];
      sums[4*a+k] += diff;
      sums[4*b+k] -= diff;
    }
    const bend = ((n.getX(b)-n.getX(a))*x+(n.getY(b)-n.getY(a))*y+(n.getZ(b)-n.getZ(a))*z)/d;
    sums[4*a+3] += bend;
    sums[4*b+3] += bend;
    counts[a]++;
    counts[b]++;
  }
  const counts = new Uint16Array(p.count);
  for (let i=0; i<stride; i+=3) {
    const a=index?.[i]??i, b=index?.[i+1]??i+1, c=index?.[i+2]??i+2;
    edge(a,b); edge(b,c); edge(c,a);
  }
  for (let i=0; i<p.count; i++) {
    if (!counts[i]) continue;
    const scale = 1/counts[i];
    const curvature = Math.tanh(sums[i*4+3]*scale*3);
    const value = 1 + (curvature<0 ? .37 : .16)*curvature;
    for (let k=0; k<3; k++) {
      n.array[i*3+k] += .27*sums[i*4+k]*scale;
      color.array[i*3+k] *= value;
    }
  }
  geo.normalizeNormals();
  root.material.roughness = .64;
}
