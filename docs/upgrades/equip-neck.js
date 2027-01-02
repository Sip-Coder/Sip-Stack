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
  },31);
  const q=new T.Quaternion(),inv=q.clone(),part=q.clone(),angles=new T.Euler(0,0,0,'YXZ');
  const top=new T.Vector3(),v=top.clone(),delta=top.clone(),axis=top.clone();
  mesh.material.roughness=.58;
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
    // Seat the upper rings inside the skull. Keep the authored rotation
    // of each column, but limit its offset in skull space to the socket.
    const skin=mesh.geometry.attributes.position;

    for(let j=17;j<31;j++){
      const t=(j-16)/14;
      for(let i=0;i<36;i++){
        const k=j*36+i;
        const angle=i*Math.PI/18;
        v.set(Math.sin(angle)*.040,.103-(30-j)*.0055,Math.cos(angle)*.040);
        v.z+=profile==='standard'?-.009:man?.016:0;
        v.applyQuaternion(q).add(delta);
        axis.fromBufferAttribute(skin,k).lerp(v,T.MathUtils.smoothstep(t,.12,.95));
        skin.setXYZ(k,axis.x,axis.y,axis.z);
      }
    }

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
        v.fromArray(rest,3*k).sub(centres[j]).multiplyScalar(.56).applyQuaternion(part);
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

// Build one indexed normal surface in chest coordinates. The renderer
// still needs separate buffers for the face morphs and the skinned body.
// Stitch nearby samples into the same vertex before accumulating area.
function socketNormals(root,mesh,start){
  const face=root.getObjectByName('Facial contours').geometry;
  const body=root.geometry,loft=mesh.geometry;
  const p=loft.attributes.position,n=p.count;
  const faces=[],baseColor=loft.attributes.color.array.slice();
  const point=new T.Vector3(),bary=point.clone(),field=point.clone(),pigment=point.clone();
  const sources=[],triangles=Array.from(loft.index.array);
  function include(g,selected){
    const index=g.index.array,remap=new Map();
    function add(i){
      if(!remap.has(i)){
        remap.set(i,n+sources.length);
        sources.push({g,i,rest:new T.Vector3().fromBufferAttribute(g.attributes.normal,i)});
      }
      return remap.get(i);
    }
    for(let j=0;j<index.length;j+=3){
      const a=index[j],b=index[j+1],c=index[j+2];
      if(!selected(a)||!selected(b)||!selected(c))continue;
      triangles.push(add(a),add(b),add(c));
      if(g===face){
        const ids=[a,b,c],points=ids.map(k=>new T.Vector3().fromBufferAttribute(g.attributes.position,k));
        faces.push({ids,tri:new T.Triangle(...points),bounds:new T.Box3().setFromPoints(points)});
      }
    }
  }
  include(body,i=>i>=start&&i<start+48);
  include(face,i=>face.attributes.position.getY(i)<.109&&face.attributes.position.getZ(i)<.074);
  // Bin the rigid jaw once in skull space. Include the full falloff
  // radius in each box so cell boundaries cannot alter a nearest hit.
  const bins=new Map(),cell=x=>Math.floor(x/.016),key=(x,y,z)=>x+64*y+4096*z;
  for(const f of faces){
    const {min,max}=f.bounds.clone().expandByScalar(.024);
    for(let x=cell(min.x);x<=cell(max.x);x++)
      for(let y=cell(min.y);y<=cell(max.y);y++)
        for(let z=cell(min.z);z<=cell(max.z);z++){
          const id=key(x,y,z);
          if(!bins.has(id))bins.set(id,[]);
          bins.get(id).push(f);
        }
  }
  const patch=new T.BufferGeometry();
  const position=new T.Float32BufferAttribute(new Float32Array(3*(n+sources.length)),3);
  patch.setAttribute('position',position);
  patch.setIndex(triangles);
  const weld=new Uint32Array(position.count);
  const inverse=new T.Quaternion(),a=new T.Vector3(),b=a.clone();
  const smooth=new Float32Array(n*3);
  return (rotation,offset)=>{
    position.array.set(p.array);
    loft.attributes.color.array.set(baseColor);
    inverse.copy(rotation).invert();
    for(let i=0;i<n;i++)weld[i]=i;
    for(let j=0;j<sources.length;j++){
      const {g,i}=sources[j];
      a.fromBufferAttribute(g.attributes.position,i);
      const skull=g===face;
      if(skull)a.applyQuaternion(rotation).add(offset);
      position.setXYZ(n+j,a.x,a.y,a.z);
      let best=skull?.022**2:.024**2,match=n+j;
      const lo=skull?12*36:0,hi=skull?n:16*36;
      for(let k=lo;k<hi;k++){
        const dy=p.array[k*3+1]-a.y;
        if(dy*dy>=best)continue;
        const d=b.fromBufferAttribute(p,k).distanceToSquared(a);
        if(d<best){best=d;match=k;}
      }
      sources[j].weight=skull?1-T.MathUtils.smoothstep(Math.sqrt(best),.003,.022):1;
      weld[n+j]=match;
    }
    for(let i=0;i<triangles.length;i++)patch.index.array[i]=weld[triangles[i]];
    patch.computeVertexNormals();
    const normal=patch.attributes.normal;
    // Diffuse the resulting field along the sleeve to avoid concentrating
    // the contributions of the coarser jaw triangles on a single column.
    for(let pass=0;pass<6;pass++){
      for(let i=0;i<n;i++){
        a.fromBufferAttribute(normal,i).multiplyScalar(2);
        for(const k of [i-36,i+36,i%36?i-1:i+35,i%36===35?i-35:i+1])
          if(k>=0&&k<n)a.add(b.fromBufferAttribute(normal,k));
        a.normalize().toArray(smooth,3*i);
      }
      normal.array.set(smooth);
    }
    loft.attributes.normal.array.set(smooth);
    for(let j=0;j<sources.length;j++){
      const {g,i,rest}=sources[j],match=weld[n+j];
      if(match===n+j)a.copy(rest);
      else{
        a.fromBufferAttribute(normal,match);
        if(g===face)a.applyQuaternion(inverse).lerp(rest,1-.32*sources[j].weight).normalize();
      }
      g.attributes.normal.setXYZ(i,a.x,a.y,a.z);
    }
    // Sample the actual triangle field along the intersection. A vertex
    // match alone misses the interiors of the broad underside triangles.
    const jaw=face.attributes;
    for(let k=11*36;k<n;k++){
      a.fromBufferAttribute(p,k).sub(offset).applyQuaternion(inverse);
      let best=.024**2;
      const nearby=bins.get(key(cell(a.x),cell(a.y),cell(a.z)));
      if(!nearby)continue;
      for(const f of nearby){
        if(f.bounds.distanceToPoint(a)**2>=best)continue;
        f.tri.closestPointToPoint(a,point);
        const d=point.distanceToSquared(a);
        if(d>=best)continue;
        best=d;
        f.tri.getBarycoord(point,bary);
        if(!Number.isFinite(bary.x))continue;
        field.setScalar(0);
        pigment.setScalar(0);
        for(let l=0;l<3;l++){
          field.addScaledVector(b.fromBufferAttribute(jaw.normal,f.ids[l]),bary.getComponent(l));
          pigment.addScaledVector(b.fromBufferAttribute(jaw.color,f.ids[l]),bary.getComponent(l));
        }
      }
      const w=1-T.MathUtils.smoothstep(Math.sqrt(best),0,.024);
      if(!w)continue;
      b.fromBufferAttribute(loft.attributes.normal,k).lerp(field.applyQuaternion(rotation).normalize(),w).normalize();
      loft.attributes.normal.setXYZ(k,b.x,b.y,b.z);
      b.fromBufferAttribute(loft.attributes.color,k).lerp(pigment,w);
      loft.attributes.color.setXYZ(k,b.x,b.y,b.z);
    }
    loft.attributes.color.needsUpdate=true;
    // Smooth along and around the intersection, including the colour
    // interpolated across neighboring jaw triangles.
    for(const attr of [loft.attributes.normal,loft.attributes.color]){
      for(let pass=0;pass<6;pass++){
        for(let k=0;k<n;k++){
          a.fromBufferAttribute(attr,k).multiplyScalar(2);
          let total=2;
          for(const h of [k-36,k+36,k%36?k-1:k+35,k%36===35?k-35:k+1]){
            if(h<0||h>=n)continue;
            a.add(b.fromBufferAttribute(attr,h));
            total++;
          }
          a.divideScalar(total);
          if(attr===loft.attributes.normal)a.normalize();
          a.toArray(smooth,k*3);
        }
        attr.array.set(smooth);
      }
    }
    for(const g of [body,loft,face])g.attributes.normal.needsUpdate=true;
  };
}
