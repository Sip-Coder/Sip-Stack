import * as T from 'three';
import {paddleStudy} from './equip-paddling.js';
const {PI,sin,cos,hypot,max,min,sqrt}=Math;
const smooth=(u,a,b)=>T.MathUtils.smoothstep(u,a,b);
const V=(...p)=>new T.Vector3(...p);
const turn=2*PI;

// The exported cat walked on the spot, then sniffed. Use a short approach
// and two cautious steps back, with a fixed paw in stance. The root can now
// travel without leaving the comparison camera or popping at the loop.
function walk(bones){
  const legs=[8,11,15,18].map((foot,j)=>{
    const fore=j%2===1,sign=fore?1:-1;
    const upper=bones[foot-2], lower=bones[foot-1], pad=bones[foot];
    const shoulder=V(0,.220,fore?.156:-.157);
    const knee=V(0,.13,fore?.123:-.118);
    const ankle=V(0,.014,fore?.154:-.161);
    const femur=shoulder.distanceTo(knee), shin=knee.distanceTo(ankle);
    const top=V().subVectors(knee,shoulder).normalize(),base=V().subVectors(ankle,knee).normalize();
    const direction=V();
    const hip=V(), elbow=V(), heel=V();
    const phase=[0,.228,.461,.706][j];
    const swing=fore?.024:.017;
    function place(b,p,q,end,bind){
      b.quaternion.setFromUnitVectors(bind,direction.subVectors(end,q).normalize());
      b.position.copy(p).applyQuaternion(b.quaternion).negate().add(q);
    }
    return (s,x,y,z)=>{
      // Hind foot precedes forefoot on the same side. A full diagonal
      // supports the weight while the other two limbs change places.
      const lift=(s-.095)/1.12-phase;
      const retract=(s-4.8)/.974-phase;
      const a=smooth(lift,0,.39),c=smooth(lift,1,1.39),d=smooth(retract,0,.39),e=smooth(retract,1,1.39);
      const progress=(a+c-d-e)*.5;
      const height=4*swing*(a*(1-a)+c*(1-c)+.82*(d*(1-d)+e*(1-e)));
      const step=.15*(progress-.5);
      pad.position.set(0,height-.0004,step);
      hip.copy(shoulder);hip.x=x;hip.y+=y;hip.z+=z;
      heel.copy(ankle).add(pad.position);
      const dy=heel.y-hip.y,dz=heel.z-hip.z,length=hypot(dy,dz),dist=hypot(x,length);
      const u=(dist*dist+femur*femur-shin*shin)/(2*dist);
      const v=sign*sqrt(max(.00001,femur*femur-u*u));
      elbow.copy(hip).lerp(heel,u/dist);
      elbow.y-=v*dz/length;elbow.z+=v*dy/length;
      place(upper,shoulder,hip,elbow,top);
      place(lower,knee,elbow,heel,base);
    };
  });
  return t=>{
    const s=(t/turn-Math.floor(t/turn))*7.1;
    const a=smooth(s,.07,2.61),c=smooth(s,4.71,6.99);
    const z=.15*(a-c-.5);
    const gait=4*(a*(1-a)+c*(1-c)), stride=(s<4?s/1.12:(s-4.8)/.974)*turn;
    const x=.007*gait*cos(stride-.56)+.0018*sin(4*t);
    const y=.0004-.0028*gait*cos(stride*2-.67)-.003*(a-c);
    for(let i=0;i<bones.length;i++){
      if((i>=6&&i<=11)||(i>=13&&i<=18))continue;
      bones[i].position.x+=x;bones[i].position.y+=y;bones[i].position.z+=z;
    }
    for(const leg of legs)leg(s,x,y,z);
  };
}

// In the cow clip the hooves retain the authored advance, while the root
// has been made stationary. Recover that advance from opposite planted
// feet, crossfading only during their shared support. Reverse for retreat.
function graze(b) {
  const travel=V(), late=V(),stride=V(.02388,0,.2381);
  const nose=V();
  return t=>{
    const phase=t/turn-Math.floor(t/turn);
    const frame=phase*284;
    const back=frame>=138;
    const local=back?frame-138:frame;
    travel.copy(b[12].position).negate();
    late.copy(stride).multiplyScalar(back?-1:1).sub(b[3].position);
    travel.lerp(late,smooth(local,61,72)).addScaledVector(stride,back?.5:-.5);
    travel.y=0;
    // Bring grazing lips to grass height, not several inches above it.
    nose.set(0,1.18,1.831).multiply(b[18].scale).applyQuaternion(b[18].quaternion).add(b[18].position);
    const down=.042*(1-smooth(nose.y,.10,.34));
    for(let i=0;i<b.length;i++){
      b[i].position.add(travel);
      if(i>=13&&i<=21)b[i].position.y-=i===13?down*.49:down;
    }
  };
}

function feed(mesh,id){
  const b=mesh.skeleton.bones, g=mesh.geometry.attributes;
  const peck=id<5, anchor=peck?1:2;
  const candidates=[], q=V();
  // Include the outer whiskers when the rabbit turns during a bite.
  for(let k=0;k<g.position.count;k++){
    const joint=g.skinIndex.getX(k);
    if(joint!==anchor&&joint!==5)continue;
    if(g.position.getZ(k)>(peck?.099:.181)){
      candidates.push([b[joint],V().fromBufferAttribute(g.position,k)]);
    }
  }
  return ()=>{
    let low=Infinity;
    for(const [bone,p] of candidates)low=min(low,q.copy(p).multiply(bone.scale).applyQuaternion(bone.quaternion).add(bone.position).y);
    const dip=1-smooth(low,peck?.032:.023,peck?.091:.099);
    const reach=dip*(low-(peck?.001:.00362));
    if(peck){
      b[1].position.y-=reach;
      b[0].position.y-=.4*reach;
      b[2].position.y-=.37*reach;
    } else {
      for(let i=0;i<b.length;i++){
        const leg=i===7||i===8||i>9;
        b[i].position.y-=.00181+(leg?0:i<2?reach*.26:reach);
      }
    }
  };
}

export function animalFooting(root,id){
  const b=root.skeleton.bones;
  if(id===5)return walk(b);
  if(id===6)return graze(b);
  if(id>=3&&id<=8)return feed(root,id);
  if(id>=9)return paddleStudy(root,id);
  return null;
}
