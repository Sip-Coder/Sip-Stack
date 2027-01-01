import * as T from 'three';

// Object3D.visible alone misses hidden parents, an empty draw range and zero scale.
export function rendered(node,root) {
  let attached = false;
  for (let p=node;p;p=p.parent) {
    if (!p.visible) return false;
    if (p===root) attached = true;
  }
  if (!attached) return false;
  let drawn = false;
  node.traverseVisible(m=>{
    const g = m.geometry;
    if (!g || (m.isInstancedMesh && !m.count)) return;
    const count = g.index?.count ?? g.attributes.position?.count;
    const materials = Array.isArray(m.material)?m.material:[m.material];
    if (Math.min(count-g.drawRange.start,g.drawRange.count)>=3 &&
        Math.abs(m.matrixWorld.determinant())>1e-12 &&
        materials.some(mat=>mat?.visible && (!mat.transparent || mat.opacity>0))) drawn=true;
  });
  return drawn;
}

export function observe(root,prop,t,state,gaps) {
  return {id:prop.uuid,t,state,visible:rendered(prop,root),
    position:prop.getWorldPosition(new T.Vector3()).toArray(),gaps};
}

// Compare absolute seeks without integrating a second simulation backwards.
export function replay(rows,sample) {
  let worst = 0;
  for (let i=rows.length-1;i>=0;i--) {
    const a=rows[i], b=sample(i);
    if (a.id!==b.id || b.state!==a.state || a.visible!==b.visible) throw Error('Changed prop at '+i);
    const values = f=>[...f.position,...Object.keys(a.gaps).map(k=>f.gaps[k])];
    const prev=values(a), next=values(b);
    for (let j=0;j<prev.length;j++) worst=Math.max(worst,Math.abs(prev[j]-next[j]));
  }
  if (!(worst<1e-5)) throw Error('Reverse seek mismatch '+worst);
  return worst;
}
