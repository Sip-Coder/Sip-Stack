import * as T from 'three';
import {flexLoft,neckPoint,neckFrame,solveNeck} from './neck-flex.js';

// Keep the authored rings as invisible socket controls. The rendered loft
// has its own topology and samples only the lower seam and rigid skull.
export function campusFlex(body,group,count,man,museum){
  const geometry=body.geometry,{position,color,normal}=geometry.attributes;
  const index=geometry.index.clone();
  for(let i=group.start;i<group.end;i+=3)index.setX(i,index.getX(i+1));
  geometry.setIndex(index);
  const first=group.from/3;
  const tint=new T.Color(),other=tint.clone();
  const width=man?.052:.047,depth=man?.054:.049;
  const {mesh}=flexLoft(body,man,width,depth,(t,u)=>{
    const k=Math.round(count*u)%count;
    return tint.fromBufferAttribute(color,first+k)
      .lerp(other.fromBufferAttribute(color,first+count+k),T.MathUtils.smoothstep(t,0,.35));
  });
  mesh.material.roughness=body.material.roughness??.75;
  mesh.material.userData.surfaceDetail={kind:'skin'};
  const p=mesh.geometry.attributes.position;
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),v=a.clone(),dir=a.clone();
  const start=a.clone(),forward=a.clone(),bottom=a.clone();
  const angle=new T.Euler(0,0,0,'YXZ'),relative=new T.Quaternion(),turn=relative.clone();
  return (low,high,base,skull)=>{
    const distance=base.distanceTo(skull);
    relative.copy(low).invert().multiply(high);
    angle.setFromQuaternion(relative);
    forward.set(0,0,1).applyQuaternion(low);
    const reach=T.MathUtils.clamp(a.subVectors(skull,base).dot(forward)/.20-.10,-.15,.15);
    const drive=solveNeck(angle.y,angle.x,angle.z,reach);
    start.copy(base).addScaledVector(forward,.55*(reach*.20+.02-distance*Math.tan((man?15:18)*Math.PI/180)));
    bottom.set(0,0,0);
    for(let i=0;i<count;i++)bottom.add(a.fromBufferAttribute(position,first+i));
    bottom.divideScalar(count);
    for(let j=0;j<16;j++){
      const f=j/15,t=Math.max(0,(f-.20)/.80);
      const lift=T.MathUtils.smoothstep(f,0,.23);
      c.lerpVectors(start,skull,t).addScaledVector(forward,(.004+.01*reach)*Math.sin(t*Math.PI));
      if(f<.2)c.lerpVectors(bottom,start,f/.2);
      neckFrame(turn,drive,t).premultiply(low);
      const taper=T.MathUtils.smoothstep(t,.52,1);
      for(let i=0;i<36;i++){
        const u=i*count/36,k=Math.floor(u);
        a.fromBufferAttribute(position,first+k).lerp(b.fromBufferAttribute(position,first+(k+1)%count),u-k);
        neckPoint(v,t,i*2*Math.PI/36,T.MathUtils.lerp(width,.042,taper),
          T.MathUtils.lerp(depth,.042,taper),man,drive);
        v.y*=.32;
        v.applyQuaternion(turn).add(c);
        a.lerp(v,lift).toArray(p.array,3*(j*36+i));
      }
    }
    // Spread an unusually long segment over the adjacent two rows.
    // Keep both socket rings fixed, even in the protraction study.
    for(let j=1;j<15;j++)for(let i=0;i<36;i++){
      const k=j*36+i;
      a.fromBufferAttribute(p,k-36);
      b.fromBufferAttribute(p,k+36);
      c.fromBufferAttribute(p,k);
      const longest=Math.max(a.distanceTo(c),b.distanceTo(c));
      const gain=T.MathUtils.smoothstep(longest,.025,.038);
      c.lerp(a.lerp(b,.5),gain*.55).toArray(p.array,3*k);
    }
    p.needsUpdate=true;
    mesh.geometry.computeVertexNormals();
    const n=mesh.geometry.attributes.normal;
    // Smooth the light across the underside of the skull. Use the posed
    // direction from the cervical axis, preserving the two socket planes.
    for(let j=0;j<16;j++)for(let i=0;i<36;i++){
      const k=j*36+i;
      a.fromBufferAttribute(n,k);
      dir.fromBufferAttribute(p,k).sub(skull).normalize();
      const f=T.MathUtils.smoothstep(j,3,11);
      a.lerp(dir,(museum?.80:.64)*f).normalize();
      if(!j)a.fromBufferAttribute(normal,first+Math.round(i*count/36)%count).normalize();
      n.setXYZ(k,a.x,a.y,a.z);
    }
    n.needsUpdate=true;
  };
}
