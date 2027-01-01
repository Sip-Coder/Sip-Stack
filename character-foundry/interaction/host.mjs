import * as T from 'three';
import {revision} from '/upgrades/revision.js';
import {rendered,replay} from './observe.mjs';

export async function capture() {
  const row=cast.find(r=>r.image.endsWith('/shots-1.webp'));
  const root=await revision(row,new AbortController().signal);
  const {duration,animate}=root.userData;
  const [,bottle,glass,colour,jet,splash]=root.skeleton.bones;
  const digits=root.getObjectByName('Fingertips');
  const {position,skinIndex}=root.geometry.attributes;
  const counter=root.getObjectByName('Service counter');
  counter.geometry.computeBoundingBox();
  // The tray is above the counter. Resolve the actual support triangles
  // beneath the foot rather than using the raised rim or bare counter.
  const tray=root.skeleton.bones[0], tiles=[];
  const index=root.geometry.index;
  for(let i=0;i<(index?.count??position.count);i+=3) {
    const ids=[0,1,2].map(j=>index?index.getX(i+j):i+j);
    if (!ids.every(j=>skinIndex.getX(j)===0)) continue;
    const tri=ids.map(j=>new T.Vector3().fromBufferAttribute(position,j));
    if (tri.every(p=>Math.abs(p.y-tri[0].y)<1e-6)) tiles.push(tri);
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)), hit=new T.Vector3();
  const profile=[1,2,4,3,5,0].map(joint=>{
    const rings=new Map();
    for (let i=0;i<position.count;i++) if (skinIndex.getX(i)===joint) {
      const y=+position.getY(i).toFixed(5);
      const r=Math.hypot(position.getX(i),position.getZ(i));
      rings.set(y,Math.max(r,rings.get(y)??0));
    }
    return [...rings].sort((a,b)=>a[0]-b[0]);
  });
  const pos=digits.geometry.attributes.position, v=new T.Vector3(), inv=new T.Quaternion();
  function pad(side,d,object) {
    const start=digits.userData.digits[side][0]+144*d;
    inv.copy(object.quaternion).invert();
    let radius=Infinity;
    for (let i=start;i<start+144;i++) {
      v.fromBufferAttribute(pos,i).sub(object.position).applyQuaternion(inv);
      radius=Math.min(radius,Math.hypot(v.x,v.z));
    }
    return radius;
  }
  animate(0);
  const lip=jet.position.clone().sub(bottle.position).applyQuaternion(bottle.quaternion.clone().invert());
  const sample=k=>{
    const t=k/60;
    animate(t);
    root.updateMatrixWorld(true);
    const tip=lip.clone().applyQuaternion(bottle.quaternion).add(bottle.position);
    const axis=v.set(0,1,0).applyQuaternion(bottle.quaternion).y;
    function support(object,radius) {
      const p=object.position, top=counter.geometry.boundingBox;
      let gap=-Infinity;
      for (const [x,z] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]]) {
        const u=p.x+x, w=p.z+z;
        ray.origin.set(u,2,w).sub(tray.position);
        let height=u>=top.min.x && u<=top.max.x && w>=top.min.z && w<=top.max.z ? top.max.y : -Infinity;
        for (const tri of tiles) if (ray.intersectTriangle(...tri,false,hit))
          height=Math.max(height,hit.y+tray.position.y);
        gap=Math.max(gap,p.y-height);
      }
      return gap;
    }
    const gaps={bottleBase:support(bottle,.032),glassBase:support(glass,.029),lip:tip.distanceTo(jet.position),axis,
      stem:pad(0,4,glass)-.004,stemPinky:pad(0,3,glass)-.004,
      label:pad(1,4,bottle)-.038,labelPinky:pad(1,3,bottle)-.038,
      offset:Math.hypot(jet.position.x-glass.position.x,jet.position.z-glass.position.z),
      impact:jet.position.y-jet.scale.y-splash.position.y};
    return {id:bottle.uuid,glassId:glass.uuid,t,visible:rendered(root,root) && rendered(digits,root) && rendered(counter,root) &&
        [bottle,glass].every(b=>b.visible && Math.abs(b.matrixWorld.determinant())>1e-9),
      position:bottle.position.toArray(),gaps,glass:glass.position.toArray(),
      start:jet.position.toArray(),scale:jet.scale.toArray(),level:splash.position.y-glass.position.y,fill:colour.scale.y,
      wine:colour.position.y-glass.position.y,wineScale:colour.scale.toArray(),
      state:jet.scale.x>.001 && jet.scale.y>.0001?'pour':'dry'};
  };
  const rows=Array.from({length:Math.floor(duration*60)+1},(_,k)=>sample(k));
  return {duration,profile,lip:lip.toArray(),tiles:tiles.length,rows,reverse:replay(rows,sample)};
}
