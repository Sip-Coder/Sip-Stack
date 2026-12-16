// Horizontal swimmer coordinates, in metres. The walking height map includes
// the tops of bridges, so the water uses its own clearances below their decks.
import {court,crossings,clamp,ramp} from './world.js';
import {landings} from './river-steps.js';

const {abs,hypot,min,max,sin}=Math;
const head=-63,gate=landings[landings.length-1],mouth=5.08;
const mid=(court.island+court.basin)/2;
// Keep to the high part of all six radial arches. At the handrails the
// perpendicular offset of 2.43 m shortens the projected radius by 23 cm.
const inner=mid-1.17,outer=mid+1.36;
function bank(side,z){
  let width=8.23;
  // Taper the usable water *before* each obstacle, allowing a swimmer
  // pushing along a wall to slide past instead of snagging at its corner.
  function clear(center,halfLength,edge){
    width=min(width,edge+.76*max(0,abs(z-center)-halfLength));
  }
  // Footbridge soffit: .68 - 3.1*(x/8)^2. At |x|=4.6 it clears the
  // waterline eye by over 45 cm, including the trim on the arch face.
  for(const center of crossings)clear(center,2.82,4.6);
  for(const center of [-35,23])clear(center,4.02,7.42);
  for(const stop of landings)if(stop.side===side)clear(stop.z+.39,1.94,mouth);
  if(side>0){
    for(const center of [23,32])clear(center,3.71,5.42);
    clear(8.6,1.04,7.15); // barred outfall and spray
  }
  // The curved masonry meets the straight quay adjacent to the last
  // spoke on each side. Stay inside the stone springing at these joins.
  clear(court.z-15,1.8,7.2);
  clear(court.z+15,1.8,7.2);
  return width;
}

export function waterPoint(x,z){
  z=clamp(z,head,gate.z);
  const dz=z-court.z,r=hypot(x,dz);
  if(!r)return {x:-inner,z:court.z};
  if(r<inner)return {x:x*inner/r,z:court.z+dz*inner/r};
  if(r<=outer)return {x,z};
  const side=x>0?1:-1,width=bank(side,z);
  if(abs(x)<=width)return {x,z};
  // The channel is the union of the straight reach and the annulus.
  // Project to the closer boundary so a lateral stroke keeps its side.
  if(abs(dz)<outer+3&&r-outer<abs(x)-width)
    return {x:x*outer/r,z:court.z+dz*outer/r};
  return {x:side*width,z};
}

function flow(x,z){
  const dz=z-court.z,side=x>0?1:-1;
  const speed=1.89+.105*sin(z*.23)+.06*sin(z*.43);
  // Split before reaching the drum. The two tangents run in opposite
  // directions and turn back into the southbound current at the outlet.
  const bend=dz<0?ramp((dz+20)/5.3):ramp(abs(x)/8)*ramp((20-dz)/4);
  if(bend){
    const r=hypot(x,dz),normal=clamp((mid-r)*.83,-1.02,1.02);
    const dx=side*(-dz*speed+abs(x)*normal)/r;
    const down=(abs(x)*speed+dz*normal)/r;
    return {x:dx*bend-.09*x*(1-bend),z:max(.12,down)*bend+speed*(1-bend)};
  }
  if(z>gate.z-10){
    // The last eddy feeds the west stair. Keep drawing towards its foot
    // even if the swimmer entered the water beside the opposite bank.
    const t=(z-gate.z+10)/10;
    const aim=gate.side*mouth*ramp(t);
    const drift=gate.side*(mouth*6*t*(1-t)*speed/10+.08*t*t);
    return {x:clamp(drift+(aim-x)*(.16+.86*t),-2.05,2.05),z:speed};
  }
  // Gentle convergence keeps each half of the incoming reach on its own
  // side of the divide. Below the court the merged stream can meander.
  const sway=dz>0?.16*sin(z*.37):.036*x*sin(z*.29);
  return {x:sway-.09*x,z:speed};
}

export function riverStep(x,z,vx,vz,dt){
  let p=waterPoint(x,z);
  const n=max(1,Math.ceil(dt*(hypot(vx,vz)+2.7)/.16));
  const step=dt/n;
  for(let i=0;i<n;i++){
    const current=flow(p.x,p.z);
    const dx=step*(vx+current.x),dz=step*(vz+current.z);
    const next=waterPoint(p.x+dx,p.z+dz);
    const sx=next.x-p.x,sz=next.z-p.z;
    // Redirect a stroke along tapered banks without adding speed.
    const allowed=dx*dx+dz*dz,actual=sx*sx+sz*sz;
    if(actual>allowed+1e-10){
      const f=Math.sqrt(allowed/actual);
      p=waterPoint(p.x+sx*f,p.z+sz*f);
    }else p=next;
  }
  return p;
}
