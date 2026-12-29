import * as T from 'three';

// Bin forward triangles by millimetre at build time. For the lower face
// use the fitted positions in each jaw target. Around the eyelids also
// recover a normal where the lid emerges through the stationary socket.
export function profile(p,index,count=index.count,n=null) {
  const limit=n?105:49;
  const bins=Array.from({length:limit+1},()=>[]);
  const I=index.array, tmp=new T.Vector3();
  for(let i=0;i<count;i+=3){
    const a=I[i],b=I[i+1],c=I[i+2];
    const y=p.getY(a),yb=p.getY(b),yc=p.getY(c);
    const lo=Math.floor(Math.min(y,yb,yc)*1000),hi=Math.floor(Math.max(y,yb,yc)*1000);
    if(lo>limit||hi<(n?40:12)||p.getZ(a)<(n?.009:.025))continue;
    if(!n&&Math.abs(p.getX(a))>.035)continue;
    const x=p.getX(a),bx=p.getX(b)-x,cx=p.getX(c)-x;
    const by=yb-y,cy=yc-y,det=bx*cy-by*cx;
    if(Math.abs(det)<1e-13)continue;
    const tri={a,b,c,x,y,bx,cx,by,cy,det,z:p.getZ(a),zb:p.getZ(b),zc:p.getZ(c)};
    for(let j=Math.max(0,lo);j<=Math.min(limit,hi);j++)bins[j].push(tri);
  }
  return (x,y,out)=>{
    let z=0;
    for(const t of bins[Math.floor(y*1000)]||[]){
      const dx=x-t.x,dy=y-t.y;
      const a=(dx*t.cy-dy*t.cx)/t.det,b=(t.bx*dy-t.by*dx)/t.det;
      if(a< -1e-5||b< -1e-5||a+b>1.00001)continue;
      const depth=t.z*(1-a-b)+t.zb*a+t.zc*b;
      if(depth<=z)continue;
      z=depth;
      if(out)out.fromBufferAttribute(n,t.a).multiplyScalar(1-a-b)
        .addScaledVector(tmp.fromBufferAttribute(n,t.b),a)
        .addScaledVector(tmp.fromBufferAttribute(n,t.c),b);
    }
    return z;
  };
}
