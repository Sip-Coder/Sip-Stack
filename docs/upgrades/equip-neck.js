import * as T from 'three';
import {flexLoft,solveNeck,neckFrame} from './neck-flex.js';

// The staff exporter puts four 12-point skin rings on the chest.
// Match the full signature before touching any bind points. In particular
// the .495 row is the collar trim and must never enter the deformation.
export function equipNeck(root,chest,head,profile) {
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
  base.y-=.036;
  const man=profile!=='female';
  const lean=(profile==='standard'?16.5:man?15:18)*Math.PI/180;
  const height=.213;
  const width=height*(man?.52:.46)/2,depth=height*(man?.53:.47)/2;
  const tint=new T.Color(),next=new T.Color();
  const {mesh,pose}=flexLoft(chest,man,width,depth,(t,u)=>{
    const f=T.MathUtils.clamp((t-.16)*4,0,3),row=Math.min(2,Math.floor(f));
    const i=start+12*row+Math.round(12*u)%12;
    return tint.fromBufferAttribute(color,i).lerp(next.fromBufferAttribute(color,i+12),f-row);
  });
  const q=new T.Quaternion(),inv=q.clone(),part=q.clone(),angles=new T.Euler(0,0,0,'YXZ');
  const top=new T.Vector3(),v=top.clone(),delta=top.clone(),axis=top.clone();
  const join=socketNormals(root,mesh,start);
  function update(lag,shrug=0,reach=0) {
    inv.copy(chest.quaternion).invert();
    q.multiplyQuaternions(inv,head.quaternion);
    angles.setFromQuaternion(lag||q,'YXZ');
    const drive=solveNeck(angles.y,angles.x,angles.z,reach);
    top.set(0,.082,-.014).applyQuaternion(q);
    delta.subVectors(head.position,chest.position).applyQuaternion(inv).divide(chest.scale);
    top.add(delta);
    // Keep the skull fixed. Set the rest angle by seating the lower
    // socket further back within the rib cage, below the untouched trim.
    base.z=-.015;
    top.z=base.z+(top.y-base.y)*Math.tan(lean)+.20*reach;
    pose(base,top,drive,shrug);
    mesh.userData.profile=profile;
    mesh.userData.sockets={base,top,drive,shrug,reach};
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
    join(q,delta);
    p.needsUpdate=true;
  }
  mesh.userData.skinStart=start;
  return update;
}

// The three draw calls have separate index buffers. Transport the normal
// field across their overlaps in chest space rather than joining indices.
function socketNormals(root,mesh,start){
  const face=root.getObjectByName('Facial contours')?.geometry.attributes;
  const body=root.geometry.attributes;
  const {position:p}=mesh.geometry.attributes;
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),v=a.clone();
  const candidates=[];
  if(face)for(let i=0;i<face.position.count;i++){
    if(face.position.getY(i)>.065||face.position.getZ(i)>.05)continue;
    candidates.push({i,point:a.fromBufferAttribute(face.position,i).clone(),
      normal:b.fromBufferAttribute(face.normal,i).clone()});
  }
  const inverse=new T.Quaternion();
  return (rotation,offset)=>{
    const normals=mesh.geometry.attributes.normal;
    // Recompute the inset torso skin from its two neighbouring rows,
    // with the visible neck supplying the orientation at each column.
    for(let i=0;i<48;i++){
      const k=start+i,j=i%12;
      a.fromBufferAttribute(body.position,k-j+(j+1)%12)
        .sub(b.fromBufferAttribute(body.position,k-j+(j+11)%12));
      b.fromBufferAttribute(body.position,i>=36?k:k+12)
        .sub(c.fromBufferAttribute(body.position,i<12?k:k-12));
      a.cross(b).normalize();
      const row=2+3*Math.floor(i/12);
      v.fromBufferAttribute(body.position,k);
      let best=Infinity,match=0;
      for(let n=36*row;n<36*(row+1);n++){
        const d=c.fromBufferAttribute(p,n).distanceToSquared(v);
        if(d<best){best=d;match=n;}
      }
      c.fromBufferAttribute(normals,match);
      if(a.dot(c)<0)a.negate();
      a.lerp(c,.65).normalize();
      body.normal.setXYZ(k,a.x,a.y,a.z);
      if(i<12){
        c.lerp(a,.25).normalize();
        normals.setXYZ(match,c.x,c.y,c.z);
      }
    }
    body.normal.needsUpdate=true;
    inverse.copy(rotation).invert();
    // Only the lower skull participates. Reset from the authored field
    // every frame so a reverse seek produces the same normals.
    for(const {point,normal,i} of candidates){
      a.copy(point).applyQuaternion(rotation).add(offset);
      let best=.012**2,match=-1;
      for(let k=36*7;k<p.count;k++){
        const d=b.fromBufferAttribute(p,k).distanceToSquared(a);
        if(d<best){best=d;match=k;}
      }
      c.copy(normal);
      if(match>=0){
        v.fromBufferAttribute(normals,match);
        c.applyQuaternion(rotation);
        const weight=.66*(1-Math.sqrt(best)/.012)*T.MathUtils.smoothstep(c.dot(v),-.45,.6);
        b.copy(c).lerp(v,weight).normalize().applyQuaternion(inverse);
        v.lerp(c,weight*.43).normalize();
        normals.setXYZ(match,v.x,v.y,v.z);
        c.copy(b);
      }
      face.normal.setXYZ(i,c.x,c.y,c.z);
    }
    if(face)face.normal.needsUpdate=true;
    normals.needsUpdate=true;
  };
}
