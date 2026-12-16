// The walk mesh includes the tops of the bridges. Only a deliberate jump
// or a walk down a marked stair switches to the channel beneath them.
import {clamp,court,crossings,radius,ramp} from './world.js';
import {riverStep,waterPoint} from './river-course.js';
import {landings} from './river-steps.js';
import {riverSpray} from './river-spray.js';

const {abs,cos,sin,sign,hypot,PI}=Math;
const water=-1.55,mouth=5.08,top=9.85;
const distance=(p,s)=>hypot(p.x-s.side*mouth,p.z-s.z);
const closest=p=>landings.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b);
export const bankStart=({side,z})=>({x:side*top,z,yaw:-side*PI/2,pitch:-.42});

export function swimming(k,nav,changed){
  const {state}=k,p=state.player,spray=riverSpray(k);
  let stair=null,dive=null,guide=null,moving=false,faceExit=false;
  function clear(){
    state.swimming=false;
    stair=dive=guide=null;moving=faceExit=false;
    spray.update(false,false,0);
  }
  function settle(){
    Object.assign(p,waterPoint(p.x,p.z),{y:water});
    dive=null;
  }
  function restore(){
    if(state.swimming&&!state.room)settle();
    else clear();
  }
  function toBank(s=closest(p)){
    clear();
    p.x=s.side*top;p.z=s.z;p.y=nav.height(p.x,p.z);
  }
  function steps(s,out){
    stair={s,out,x:p.x,z:p.z,t:0};
    guide=null;moving=false;
    if(out)spray.leave();
  }
  function enter(x,z,vx,vz,height){
    const side=sign(p.x),toward=vx*side<0;
    const bank=abs(p.x)<9.6&&abs(x)<9.38&&toward&&radius(x,z)>court.basin;
    const landing=bank&&landings.find(s=>s.side===side&&abs(s.z-z)<.9);
    if(landing&&height===0){
      steps(landing,false);
    }else{
      if(height<(state.reduced?.24:.43)||z< -63||z>55)return false;
      const bridge=abs(x)<7.3&&crossings.some(c=>abs(p.z-c)<1.83&&abs(z-c)>1.65&&(z-c)*vz>0);
      const r=radius(x,z),old=radius(p.x,p.z);
      const basin=r>court.island-.7&&r<court.basin+.35&&
        (old<=court.island-.7||old>=court.basin+.35||abs(x)>8.9);
      if(!bank&&!bridge&&!basin)return false;
      // Carry the launch momentum clear of the stone lip even if the
      // player releases the stick in mid-air. Remain on the jump arc.
      const target=waterPoint(p.x+vx*.56,p.z+vz*.56);
      dive={x:p.x,z:p.z,target,t:0};
    }
    state.swimming=true;p.y=water;
    return true;
  }
  function splash(){
    if(!dive)return;
    Object.assign(p,dive.target);
    settle();spray.enter();changed();
  }
  function next(){
    const near=closest(p);
    if(distance(p,near)<3)return near;
    return landings.find(s=>s.z>=p.z-.45)||landings[landings.length-1];
  }
  function assist(){
    if(stair||dive)return;
    if(guide){guide=null;faceExit=false;return}
    faceExit=!state.reduced;
    const s=next();
    if(distance(p,s)<1.55)steps(s,true);
    else guide=s;
  }
  function turn(dx,dz,dt){
    if(!faceExit||state.reduced||hypot(dx,dz)<.0001)return;
    const a=Math.atan2(dx,-dz)-p.yaw;
    p.yaw+=clamp(Math.atan2(sin(a),cos(a)),-dt*1.9,dt*1.9);
    p.pitch+=clamp(-.06-p.pitch,-dt,dt);
  }
  function walkSteps(dt){
    const t=stair;
    if(t.out)turn(t.s.side,0,dt);
    t.t=Math.min(1,t.t+dt/1.42);
    const x=t.s.side*(t.out?top:mouth);
    p.x=t.x+(x-t.x)*t.t;
    p.z=t.z+(t.s.z-t.z)*ramp(t.t*3);
    if(t.t<1)return;
    stair=null;
    if(t.out)toBank(t.s);
    else{settle();spray.enter()}
    changed();
  }
  function move(a,b,dt){
    if(stair)return walkSteps(dt);
    if(dive){
      dive.t=Math.min(1,dive.t+dt/.52);
      const f=1-(1-dive.t)**2;
      p.x=dive.x+(dive.target.x-dive.x)*f;
      p.z=dive.z+(dive.target.z-dive.z)*f;
      return;
    }
    if(a||b){guide=null;faceExit=false}
    const speed=3.95/Math.max(1,hypot(a,b));
    let vx=speed*(a*cos(p.yaw)+b*sin(p.yaw)),vz=speed*(a*sin(p.yaw)-b*cos(p.yaw));
    // The default current takes either fork around Compass Court. Once
    // the selected steps are in the same reach, swim across to their foot.
    if(guide&&guide.z-p.z<9){
      const dx=guide.side*mouth-p.x,dz=guide.z-p.z;
      const v=Math.min(2,3.95/(hypot(dx,dz)||1));
      vx=dx*v;vz=dz*v-1.82;
      if(hypot(dx,dz)<.92)return steps(guide,true);
    }
    moving=!!(vx||vz);
    const to=riverStep(p.x,p.z,vx,vz,dt);
    if(guide)turn(to.x-p.x,to.z-p.z,dt);
    Object.assign(p,to);
    const s=closest(p);
    if(!guide&&s.side*vx>.5&&p.x*s.side>=5&&abs(p.z-s.z)<.92)steps(s,true);
  }
  function eye(feet){
    if(dive)return feet+1.72-1.27*clamp(feet/water,0,1);
    if(stair){
      const f=clamp((abs(p.x)-5.35)/3.9,0,1);
      return water+.45+1.27*ramp(f*3)+1.55*f;
    }
    return water+.45+(state.reduced?0:.027*sin((k.time||0)*2.65));
  }
  function hud(){
    const s=stair?.s||guide||next();
    const d=distance(p,s),near=d<1.55;
    const bank=s.side>0?'East bank':'West bank';
    return {
      place:s.name,
      district:stair?(stair.out?'Walking out':'Entering the river'):guide?'Swimming to exit':'River swim  ·  Next exit',
      goal:stair?bank:bank+'  ·  '+Math.ceil(d)+' m  ·  '+(near?'Climb the steps':'Steer or drift'),
      action:stair?'On steps':guide?'Stop assist':near?'Walk out':'Swim to exit',
      disabled:!!(stair||dive)
    };
  }
  return {get active(){return !!state.swimming},clear,restore,toBank,enter,splash,move,eye,assist,hud,
    freeLook(){faceExit=false},
    draw(dt){spray.update(dt>0&&state.swimming&&!stair&&!dive,moving,dt)}
  };
}
