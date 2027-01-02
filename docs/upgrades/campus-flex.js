import * as T from 'three';
import {flexLoft,neckFrame,solveNeck} from './neck-flex.js';

// Keep the authored socket rings as pose controls. Hide their coarse
// triangles without renumbering downstream clothing or accessory ranges.
export function campusFlex(body,group,count,man,museum) {
  const geometry=body.geometry,{position,color}=geometry.attributes;
  const index=geometry.index.clone();
  for(let j=group.start;j<group.end;j+=3)index.setX(j,index.getX(j+1));
  geometry.setIndex(index);
  const levels=(group.to-group.from)/(3*count);
  const point=()=>new T.Vector3();
  const first=group.from/3;
  const at=(j,k)=>first+Math.max(0,Math.min(levels-1,j))*count+k%count;
  const tone=new T.Color(),other=tone.clone();
  const {mesh}=flexLoft(body,man,.05,.05,(t,u)=>{
    const y=t*(levels-1),j=Math.floor(y),k=Math.round(count*u);
    return tone.fromBufferAttribute(color,at(j,k))
      .lerp(other.fromBufferAttribute(color,at(j+1,k)),y-j);
  });
  const {position:p}=mesh.geometry.attributes;
  const a=point(),b=point(),c=point(),d=point(),v=point(),w=point(),axis=point();
  const angle=new T.Euler(0,0,0,'YXZ'),relative=new T.Quaternion(),turn=relative.clone();
  const linear=turn.clone(),up=point();
  const column=(out,j,k,f)=>out.fromBufferAttribute(position,at(j,k))
    .lerp(w.fromBufferAttribute(position,at(j,k+1)),f);
  return (low,high,base,skull)=>{
    relative.copy(low).invert().multiply(high);
    angle.setFromQuaternion(relative);
    const drive=solveNeck(angle.y,angle.x,angle.z);
    for(let j=0;j<16;j++){
      const y=j*(levels-1)/15,row=Math.floor(y),f=y-row;
      const t=Math.max(0,(y-levels+3)/2);
      // Apply just the difference from the old control ring rotation.
      // Both end frames are already in posed coordinates.
      const blend=Math.sin(Math.PI*t);
      axis.lerpVectors(base,skull,t);
      linear.slerpQuaternions(low,high,t*.8);
      neckFrame(turn,drive,t).premultiply(low).multiply(linear.invert());
      for(let i=0;i<36;i++){
        const u=i*count/36,k=Math.floor(u),s=u-k;
        column(a,row-1,k,s);column(b,row,k,s);
        column(c,row+1,k,s);column(d,row+2,k,s);
        v.copy(b).lerp(c,f*f*(3-2*f))
          .addScaledVector(c.sub(a),.5*f*(1-f)**2)
          .addScaledVector(d.sub(b),-.5*f*f*(1-f));
        if(t>0&&t<1){
          w.copy(v).sub(axis).applyQuaternion(turn).add(axis);
          v.lerp(w,.42*blend);
        }
        p.setXYZ(j*36+i,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=true;
    mesh.geometry.computeVertexNormals();
    if(museum){
      const n=mesh.geometry.attributes.normal;
      up.subVectors(skull,base).normalize();
      for(let i=0;i<p.count;i++){
        const t=T.MathUtils.smoothstep(Math.floor(i/36),9,15);
        v.fromBufferAttribute(n,i).addScaledVector(up,-.72*t).normalize();
        n.setXYZ(i,v.x,v.y,v.z);
      }
    }
  };
}
