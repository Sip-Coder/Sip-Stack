// Each ribbon is a short group of finer hairs lifted from one edge of a
// swept lock. Barycentric roots remain on the posed hair under an animated
// head turn or a moving braid. Skip ribbons, hats and jewellery.
import * as T from 'three';

const {min,sin,cos,PI}=Math;
export function comb(actor,patches) {
  const {body}=actor,{position,normal,locks,color}=body.geometry.attributes;
  const links=[],indices=[],rgb=[];
  const dye=new T.Color(),a=new T.Vector3(),b=new T.Vector3();
  for(const {from,width,rows} of patches) {
    if(width!==4||rows<8||locks.getZ(from/3)<.55)continue;
    const count=rows>13?5:2;
    for(let k=0;k<count;k++) {
      const seed=(from+1)*.6256+k*2.59;
      const amp=.00034+.00087*(.5+.5*cos(seed));
      const base=.115+.77*k/count+.047*sin(seed*6);
      const light=.76+.52*sin(4*seed);
      for(let r=0;r<rows;r++) {
        const t=r/(rows-1),w=sin(PI*t);
        const twist=4*base+.28*sin(seed+4*t)+.11*cos(7*t+seed*2);
        const j=Math.floor(twist);
        const i=from/3+r*width;
        const p=i+(j+4)%4,q=i+(j+5)%4;
        const h=amp*w*(.92+.26*cos(seed+7*t));
        const c=links.length*2;
        links.push({p,q,u:twist-j,h,radius:.00023*w});
        if(r)indices.push(c-2,c-1,c,c,c-1,c+1);
        dye.fromBufferAttribute(color,p).multiplyScalar(light*(1.13-.23*cos(t*2*PI)));
        for(let n=0;n<2;n++)rgb.push(dye.r,dye.g,dye.b);
      }
    }
  }
  if(!links.length)return;
  const geo=new T.BufferGeometry(), dynamic=()=>new T.BufferAttribute(new Float32Array(rgb.length),3).setUsage(T.DynamicDrawUsage);
  const p=dynamic(),n=dynamic();
  geo.setAttribute('position',p);
  geo.setAttribute('normal',n);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x251c13,shininess:28});
  mat.userData.surfaceDetail={kind:'hair'};
  const strands=new T.Mesh(geo,mat);
  strands.name='Swept fibres';
  strands.frustumCulled=false;
  body.add(strands);
  const m=new T.Vector3(),dir=new T.Vector3();
  return ()=>{
    let c=0;
    for(const link of links) {
      const {p:i,q,u,h,radius}=link;
      a.fromBufferAttribute(position,i);
      b.fromBufferAttribute(position,q);
      const size=min(1,400*a.distanceTo(b));
      m.lerpVectors(a,b,u);
      dir.fromBufferAttribute(normal,i).lerp(a.fromBufferAttribute(normal,q),u).normalize();
      m.addScaledVector(dir,h*size);
      b.sub(a.fromBufferAttribute(position,i)).normalize().multiplyScalar(radius*size);
      n.setXYZ(c,dir.x,dir.y,dir.z);
      p.setXYZ(c++,m.x-b.x,m.y-b.y,m.z-b.z);
      n.setXYZ(c,dir.x,dir.y,dir.z);
      p.setXYZ(c++,m.x+b.x,m.y+b.y,m.z+b.z);
    }
    p.needsUpdate=n.needsUpdate=true;
  };
}
