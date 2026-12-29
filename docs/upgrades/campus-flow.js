// A finite pour. Parcels leave a moving spout at a known rate, accelerate
// under gravity, and add their volume only on reaching the new fill line.
import * as T from 'three';
const {PI,cos,sin,sqrt,max,min,hypot}=Math;
const g=9.81, edges=28;
function surface(parent,name,n,color) {
  const geometry=new T.PlaneGeometry(1,1,edges,n-1);
  const material=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.194});
  const m=new T.Mesh(geometry,material);
  m.name=name;m.frustumCulled=false;parent.add(m);
  const p=geometry.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  return {mesh:m,ring(i,x,y,z,r,nx=0,ny=1){
    for(let k=0;k<=edges;k++){
      const a=2*PI*k/edges,u=r*cos(a);
      p.setXYZ(i*(edges+1)+k,x+ny*u,y-nx*u,z+r*sin(a));
    }
  },finish(){
    p.needsUpdate=true;
    geometry.computeVertexNormals();
  }};
}

// Integrate each conical frustum exactly. A monotone lookup inverts the
// cumulative volume even at the narrow foot of the sommelier's glass.
function bowl(inside) {
  const points=[];
  let volume=0;
  const layers=160;
  for(let i=0;i<=layers;i++){
    const y=T.MathUtils.lerp(inside[0][1],inside.at(-1)[1],i/layers);
    let k=1;
    while(k<inside.length-1&&y>inside[k][1]) k++;
    const [r0,h0]=inside[k-1],[r1,h1]=inside[k];
    const r=T.MathUtils.lerp(r0,r1,(y-h0)/(h1-h0));
    if(i){
      const {y:a,r:b}=points.at(-1);
      volume+=PI*(y-a)*(r*r+r*b+b*b)/3;
    }
    points.push({r,y,v:volume});
  }
  return value=>{
    const k=Math.max(1,points.findIndex(p=>p.v>=value));
    const {v,r,y}=points[k-1],b=points[k];
    const f=(value-v)/(b.v-v);
    return {r:r+f*(b.r-r),y:y+f*(b.y-y)};
  };
}

export function pourLiquid(parent,service,job){
  const {cup,inside}=service;
  const {ml,duration,liquid,angle,velocity}=job;
  const pool=surface(cup,'Measured pour',17,liquid);
  const jet=surface(parent,'Airborne pour',25,liquid);
  const {smoothstep}=T.MathUtils;
  const fill=bowl(inside);
  const vx=velocity*sin(angle),vy=velocity*cos(angle);
  const volume=ml*1e-6;
  const level=t=>fill(volume*smoothstep(t,0,duration));
  // The spout is stationary while product is leaving it. The last
  // tail keeps falling from that point as the pour finishes.
  return (elapsed,mouth,served)=>{
    const fall=y=>(vy+sqrt(vy*vy+2*g*max(0,mouth.y-cup.position.y-y)))/g;
    const t=served?duration+1:elapsed;
    let arrived=t-fall(inside[0][1]);
    for(let i=0;i<5;i++)arrived=t-fall(level(arrived).y);
    const height=level(arrived).y;
    pool.mesh.visible=arrived>0;
    if(pool.mesh.visible) {
      for(let i=0;i<15;i++){
        const p=level(min(arrived,duration)*(i/14));
        pool.ring(i,0,p.y,0,p.r-.00017);
      }
      const pulse=.00059*sin(t*22)*smoothstep(arrived,0,.23)*(1-smoothstep(arrived,duration,duration+.44));
      pool.ring(15,0,height+pulse,0,level(arrived).r*.72);
      pool.ring(16,0,height,0,0);
      pool.finish();
    }
    const first=max(0,t-duration),last=min(t,fall(height));
    jet.mesh.visible=first<last;
    if(jet.mesh.visible){
      for(let i=0;i<=24;i++){
        const age=first+(last-first)*i/24,u=(t-age)/duration;
        const x=mouth.x+vx*age,y=mouth.y+vy*age-.5*g*age*age;
        const flux=volume*6*max(0,u*(1-u))/duration;
        const speed=hypot(vx,vy-g*age);
        // Conserve flow as the falling stream thins.
        jet.ring(i,x,y,mouth.z,sqrt(flux/(PI*speed)),vx/speed,(vy-g*age)/speed);
      }
      jet.finish();
    }
    return height;
  };
}
