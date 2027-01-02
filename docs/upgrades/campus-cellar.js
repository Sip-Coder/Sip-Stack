import {wineJet,incline,rotation} from './campus-spout.js';
import {servePalms} from './campus-serve-palms.js';
// Four cellar tasks in both editions. The right-side rig is independently
// posed from time zero, including when scrubbing across a loaded stroke.
import * as T from 'three';
import {press,topUp,samples} from './campus-cellar-kit.js';
import {cuticles} from './campus-hands.js';
import {grip} from './campus-resting.js';

const {sin,cos,PI,hypot,atan2}=Math;
const {smoothstep:ease,lerp,clamp}=T.MathUtils;
const v=(...p)=>new T.Vector3(...p);
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const up=v(0,1,0);
const action={38:'Work the basket press',39:'Top up the barrel',41:'Check the fill against the line',49:'Compare cask aromas'};

// Here the fixed shaft dictates the grasp. Rotate the open-hand fit about
// the heel so its centre lies on the arm solver's grip axis. Preserve the
// full circumference of each pad and ease the adjustment out at the wrist.
function handle(m,actor,side,radius,sewn) {
  const hand=m.groups.find(g=>g.side===side&&g.name.startsWith('Hand'));
  const {V,man}=m, [x,y]=hand.wrist,first=hand.fingers;
  const size=man?1.1:1,reach=7.5*size,offset=side*(radius+1.54*size);
  const angle=atan2(offset,reach),c=cos(angle),s=sin(angle);
  const delta=hypot(offset,reach)-reach;
  const bind=grip(m,actor,null,side,null,{radius,sewn});
  for(let i=hand.from;i<hand.to;i+=3){
    const a=V[i]-x,b=V[i+1]-y;
    const f=i>=first ? 1 : ease(-b/size,.02,4.1);
    V[i]=x+lerp(a,c*a-s*b,f);
    V[i+1]=y+lerp(b,s*a+c*b+delta,f);
  }
  bind.lock();
}

function crank(obj) {
  const {screw,pins}=press(obj);
  const rim=v(0,1.065,.469);
  return (p,t)=>{
    // Ease into compression, hold briefly, then let the resistance off.
    // Position and rotation follow the actual helix on the ram.
    const u=t%4.94;
    const push=hold(u,.45,2.16,2.84,4.64);
    const effort=hold(u,.16,1.91,2.42,3.59);
    const theta=-.443+.886*push;
    screw.position.y=1.091+.016*theta/(2*PI);
    screw.rotation.y=theta;
    p.sway=.033*(push-.5)+.006*sin(t*2.1);
    p.bend=.121+.079*effort+.011*sin(t*1.86);
    p.pole={right:[-1.21,-1,-.84],left:[1.22,-1,-.85]};
    for(const [i,key] of ['right','left'].entries()){
      p[key]=pins[i].position.clone().applyQuaternion(screw.quaternion)
        .add(screw.position).add(screw.parent.position).toArray();
      p.grip[key]={axis:[0,1,0]};
    }
    const check=hold(u,1.53,2.29,3.19,3.92);
    const point=rim.clone().lerp(v(.213,.971,.522),check);
    return {point,shoulder:.237*(push-.5),bank:.046*(.5-push),tilt:-.036*check,
      grin:.051+.18*check,accent:.11*check-.143*effort,focus:.086*effort,breath:.086*(1-effort)};
  };
}
function replenish(obj) {
  const {right,left,stream,spout}=topUp(obj);
  const flow=wineJet(stream,spout);
  const mouth=v(.27,.076,0);
  const neck=v(0,1.112,.502);
  return (p,t)=>{
    const u=t%7.87;
    const lift=hold(u,.55,2.14,5.21,7.13), tilt=incline(u);
    const tip=v(-.095+.085*lift,1.214+.13*lift-.102*tilt,.439+.063*lift);
    right.rotation.z=rotation(tilt);
    const end=mouth.clone().applyQuaternion(right.quaternion);
    right.position.copy(tip).sub(end);
    flow(u,tip,neck);
    p.sway=-.047+.022*lift;
    p.bend=.151+.044*tilt-.036*lift+.009*cos(t*2.15);
    p.right=right.position.toArray();
    p.left=left.position.clone().add(left.parent.position).toArray();
    p.pole={right:[-1.31,-1+.83*lift,-.81],left:[1.06,-1,-.64]};
    p.grip={right:{axis:up.clone().applyQuaternion(right.quaternion).toArray()},left:{axis:up.toArray()}};
    const inspect=hold(u,2.41,3.18,5.89,6.58);
    return {point:tip.lerp(neck,inspect),shoulder:-.074-.133*lift,bank:.023*lift-.043,
      tilt:.043*inspect,accent:.204*lift-.24*tilt,grin:.09+.24*hold(u,4.82,5.8,6.44,7.77),
      breath:.045*(1-lift),focus:.145*inspect};
  };
}
function inspection(obj,cask) {
  const items=samples(obj,cask);
  return (p,t)=>{
    const period=cask?5.63:4.72;
    const u=t%(2*period),s=u<period?-1:1,phase=u%period;
    const raise=hold(phase,.49,2.11,period-1.8,period-.14);
    const read=hold(phase,.13,1.01,period-1.32,period-.04);
    const compare=hold(phase,1.74,2.42,period-1.37,period-.38);
    const closeEyes=cask?hold(phase,1.92,2.18,3.48,3.81):0;
    p.bend=.075+(cask?.052:-.054)*raise+.008*sin(t*1.5);
    p.sway=s*.032*raise+.007*sin(1.65*t);
    const point=v(0,cask?1.29:1.377,.47);
    p.pole={};
    for(const [i,key] of ['right','left'].entries()){
      const side=i?1:-1, h=s===side?raise:0;
      const glass=items[i];
      const x=side*(.186-(cask?.141:.087)*h);
      const y=1.136+(cask?.259:.276)*h+.008*cos(1.7*t+side);
      const z=.382+(cask?-.159:.085)*h+.01*sin(2*t+side);
      glass.position.set(x,y,z);
      glass.rotation.y=side*(.13+.15*h+.083*cos(1.54*t));
      p[key]=glass.position.toArray();
      p.grip[key]={axis:up.toArray()};
      p.pole[key]=[side*(.94+.81*h),-1+(cask?.908:.76)*h,-.61];
      if(s===side) {
        const mark=cask?.119:i?.127+.03*compare:.158;
        point.lerp(v(x,y+mark,z),read);
      }
    }
    const smile=cask?hold(phase,3.45,4.18,4.63,5.51):compare*(s<0?1:.12);
    return {point,shoulder:-s*(cask?.064:.151)*raise+.022*sin(1.16*t),
      bank:-s*.031*raise,tilt:s*(cask?.057:.083)*compare,grin:.128+.267*smile-.062*raise,
      accent:.132*compare+(s>0?.19:0)*read,breath:.017+.048*smile,purse:.08*closeEyes,
      focus:.113*read,closeEyes};
  };
}

export function cellarStudy(actor,id) {
  actor.obj.parent.userData.upgradeAction=action[id];
  const task=id===38?crank(actor.obj):id===39?replenish(actor.obj):inspection(actor.obj,id===49);
  const radius=id===38?[2.1,2.1]:id===39?[1.9,1.8]:id===41?[3.4,3.4]:[2.4,2.4];
  let fitted=false,cue;
  const sight={ray:v(),printedPoint:()=>cue.point,studyArt:1};
  function move(p,t) {
    p.grip={};
    cue=task(p,t);
    p.look=cue.point.toArray();
  }
  function animate(m,p,time,face) {
    if(!fitted){
      cuticles(actor);
      handle(m,actor,-1,radius[0],id===39);
      handle(m,actor,1,radius[1],id===39);
      if(id===39)servePalms(m,actor,[-1,1].map((side,i)=>({
        side,obj:actor.obj.getObjectByName(i?'Left grip':'Right grip'),radius:radius[i]*.01
      })));
      fitted=true;
    }
    const {shoulder,bank,tilt,point}=cue;
    const x=point.x-p.sway,y=m.head*.01-.1*p.bend-point.y,z=point.z-.52*p.bend;
    const localTurn=.78*atan2(x,z)-shoulder+(m.man?.016:.087);
    const localNod=clamp(.774*atan2(y,hypot(x,z))-.86*p.bend,-.26,.835);
    face(time,{voice:0,listen:0,emphasis:0},p.look,0,Object.assign(sight,cue));
    return {shoulder,bank,tilt,localTurn,localNod};
  }
  return {move,animate};
}
