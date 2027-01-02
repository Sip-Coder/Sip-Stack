import * as T from 'three';
import {flexLoft,solveNeck,neckFrame} from './neck-flex.js';

// The staff exporter puts four 12-point skin rings on the chest.
// Match the full signature before touching any bind points. In particular
// the .495 row is the collar trim and must never enter the deformation.
export function equipNeck(root,chest,head) {
  const {position:p,color,skinIndex}=root.geometry.attributes;
  const joint=root.skeleton.bones.indexOf(chest);
  const heights=[.486,.513,.539,.573].map(Math.fround);
  let start=-1;
  for(let i=0;i+47<p.count;i++) {
    if(p.getY(i)!==heights[0])continue;
    let k=0;
    while(k<48&&skinIndex.getX(i+k)===joint&&p.getY(i+k)===heights[Math.floor(k/12)])k++;
    if(k===48){start=i;break;}
  }
  if(start<0)return;
  const rest=p.array.slice(3*start,3*(start+48));
  const centres=heights.map((_,j)=>{
    const v=new T.Vector3();
    for(let i=0;i<12;i++)v.add(new T.Vector3().fromArray(rest,3*(12*j+i)));
    return v.multiplyScalar(1/12);
  });
  const base=centres[0].clone();
  base.y-=.019;
  base.z-=.004;
  const tint=new T.Color(),next=new T.Color();
  // Use the smaller relief for the compact rigs.
  const man=head.scale.x>=.95;
  const {mesh,pose}=flexLoft(chest,man,man?.051:.048,.052,(t,u)=>{
    const f=T.MathUtils.clamp((t-.16)*4,0,3),row=Math.min(2,Math.floor(f));
    const i=start+12*row+Math.round(12*u)%12;
    return tint.fromBufferAttribute(color,i).lerp(next.fromBufferAttribute(color,i+12),f-row);
  });
  const q=new T.Quaternion(),inv=q.clone(),part=q.clone(),angles=new T.Euler(0,0,0,'YXZ');
  const top=new T.Vector3(),v=top.clone(),delta=top.clone(),axis=top.clone();
  function update() {
    inv.copy(chest.quaternion).invert();
    q.multiplyQuaternions(inv,head.quaternion);
    angles.setFromQuaternion(q,'YXZ');
    const drive=solveNeck(angles.y,angles.x,angles.z);
    top.set(0,.082,-.014).applyQuaternion(q);
    delta.subVectors(head.position,chest.position).applyQuaternion(inv).divide(chest.scale);
    top.add(delta);
    pose(base,top,drive);
    // Keep the old skin inside the smooth outer loft. Rebuild from rest
    // for every absolute sample, including backwards scrubs.
    for(let j=0;j<4;j++) {
      const t=j/3;
      neckFrame(part,drive,t*2/3);
      if(!j)part.identity();
      axis.lerpVectors(base,top,.16+.69*t);
      for(let i=0;i<12;i++) {
        const k=12*j+i;
        v.fromArray(rest,3*k).sub(centres[j]).multiplyScalar(.79).applyQuaternion(part);
        v.add(axis);
        p.setXYZ(start+k,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=true;
  }
  mesh.userData.skinStart=start;
  return update;
}
