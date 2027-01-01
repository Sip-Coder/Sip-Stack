// A finite pour. Parcels leave a moving spout at a known rate, accelerate
// under gravity, and add their volume only on reaching the new fill line.
import * as T from 'three';
const {PI,cos,sin,sqrt,max,min}=Math;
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
  const {decanter,bore,cup,inside}=service;
  const {ml,duration,liquid,angle,velocity,lip}=job;
  const pool=surface(cup,'Measured pour',17,liquid);
  const jet=surface(parent,'Airborne pour',25,liquid);
  const {smoothstep}=T.MathUtils;
  const fill=bowl(inside);
  const mouth=new T.Vector3();
  const dx=sin(angle),dy=cos(angle),vx=velocity*dx,vy=velocity*dy;
  const volume=ml*1e-6;
  const level=t=>fill(volume*smoothstep(t,0,duration));
  function flux(release){
    const u=release/duration;
    return volume*6*max(0,u*(1-u))/duration;
  }
  // Each parcel touches the low side of the bore at release. Round off the
  // last 0.15 mm so its origin has finite speed as the jet pinches shut.
  const offset=rate=>bore-.00005-sqrt(.00015**2+rate/(PI*velocity));
  // Turn sections over the time it takes to fall one bore diameter.
  // An instant turn with the tangent folds thick jets back into the neck.
  const turn=sqrt(4*bore/g);
  function fall(release){
    const drop=mouth.y-dx*offset(flux(release))-cup.position.y-level(release).y;
    return (vy+sqrt(vy*vy+2*g*max(0,drop)))/g;
  }
  return (elapsed,served)=>{
    // The decanter holds its tilt until even the last parcel has landed.
    mouth.set(0,lip,0).applyQuaternion(decanter.quaternion).add(decanter.position);
    const t=served?duration+1:elapsed;
    // Solve for the release time now reaching the rising surface. Sampling
    // that same release time on the jet keeps forward and reverse seeks equal.
    let arrived=t-fall(0);
    for(let i=0;i<8&&arrived>0;i++)arrived=t-fall(arrived);
    const {y:height,r}=level(arrived);
    pool.mesh.visible=arrived>0;
    if(pool.mesh.visible) {
      for(let i=0;i<14;i++){
        const p=level(min(arrived,duration)*(i/13));
        pool.ring(i,0,p.y,0,p.r-.00017);
      }
      // Keep the ripple outside the flat patch where the stream lands.
      const pulse=.00059*sin(t*22)*smoothstep(arrived,0,.23)*(1-smoothstep(arrived,duration,duration+.44));
      pool.ring(14,0,height+max(pulse,inside[0][1]-height),0,r*.72);
      pool.ring(15,0,height,0,r*.5);
      pool.ring(16,0,height,0,0);
      pool.finish();
    }
    const first=max(0,t-duration),last=t-max(0,arrived);
    jet.mesh.visible=first<last;
    if(jet.mesh.visible){
      for(let i=0;i<=24;i++){
        const age=first+(last-first)*i/24,rate=flux(t-age),d=offset(rate);
        const x=mouth.x+dy*d+vx*age,y=mouth.y-dx*d+vy*age-.5*g*age*age;
        const section=angle+(PI-angle)*smoothstep(age,0,turn);
        const nx=sin(section),ny=cos(section);
        // Conserve flow through the oblique section, horizontal at impact.
        const speed=vx*nx+(vy-g*age)*ny;
        jet.ring(i,x,y,mouth.z,sqrt(rate/(PI*speed)),nx,ny);
      }
      jet.finish();
    }
    return height;
  };
}
