import * as T from 'three';
import {groundedSteps,travel} from './visitor-stride.js';
import {cutGarments} from './campus-walkwear.js';
import {freight,shelf} from './campus-freight.js';
import {fitVest} from './campus-vest.js';
import {campusGripPass} from './grip-campus.js';

const {sin,cos,atan2,hypot,max,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
export const shopJobs={
  74:{action:'Face the Cabernet on aisle 04',period:9.7,left:-.192},
  75:{action:'Stage four Cabernet cases',period:7.55,step:.622,lead:1},
  76:{action:'Check the grain vodka and shelf tag',period:10.55,left:-.2},
  77:{action:'Stage grain vodka on aisle 02',period:7.92,step:.548,lead:-1},
  82:{action:'Pull and lower the pallet at dock 01',period:8.73,step:.515,lead:-1}
};

// The handle is the local Z axis in each bind-space hand. Broader pads
// compress a little during the shove. At the shelf, release pressure and
// relax individual fingertips before regripping the bottle for inspection.
function grip(mesh,bottle) {
  const {V}=mesh,points=[];
  const radius=bottle?4.242:2.3;
  for(const hand of mesh.groups)if(hand.center&&(!bottle||hand.side<0)){
    const [x,y]=hand.center;
    for(let i=hand.from;i<hand.to;i+=3) {
      const a=V[i]-x,b=V[i+1]-y,r=hypot(a,b);
      if(!r)continue;
      const finger=(i/3-hand.vert-437)/144,thumb=finger>=4;
      const pad=1-ease(r,radius+.27,radius+1.73);
      const tip=finger<0?0:ease(finger%1,.14,.99);
      const distance=max(radius+.008,r-pad*(bottle?.257:.114));
      points.push({i,x,y,a:a/r,b:b/r,tip,pad,distance,thumb});
    }
  }
  return load=>{
    for(const {i,x,y,a,b,tip,pad,distance,thumb} of points){
      const d=max(radius+.008,distance-.105*load*pad)
        +tip*(1-load)*(bottle?(thumb?.51:.66):.086);
      V[i]=x+a*d;
      V[i+1]=y+b*d;
    }
  };
}

function unpack(actor,id,job,state) {
  const item=shelf(actor,id),red=id===74;
  state.item=item;
  return (pose,u,t)=>{
    actor.obj.rotation.y=-PI/2;
    // Narrow glass on the bench, wider clearance while passing the shelf lip.
    // Both endpoints take the full weight before the pads release.
    const height=hold(u,.084,.296,.702,.916);
    const inspect=hold(u,.162,.258,.31,.422)+hold(u,.581,.692,.733,.839);
    const cross=hold(u,.285,.401,.604,.72);
    const carry=hold(u,.073,.115,.39,.442)+hold(u,.555,.61,.89,.936);
    const lift=hold(u,.081,.213,.34,.415)+hold(u,.59,.656,.791,.919);
    const x=.079+(job.left-.079)*cross-(red?.152:.087)*inspect*(1-cross);
    const y=.961+.27*height+(red?.149:.104)*lift;
    const z=.489+.047*cross-(red?.109:.078)*lift;
    item.visible=true;
    item.position.set(x,y,z);
    pose.right=[x,y,z];
    pose.grip={right:{axis:[0,1,0]}};
    pose.pole={right:[-1.11-(red?.537:.166)*inspect-.74*lift,-1,-.62+.404*lift]};
    // Keep the other hand relaxed behind the lower cart while reaching
    // over it. Shift its elbow as the shoulder turns toward the shelf.
    pose.left={free:true,lift:-.129-.079*cross,spread:.204+.056*lift,
      bend:.399+.11*lift,drift:.106,roll:.18+.073*inspect,
      wave:.034*sin(2*t),open:.132+.238*inspect};
    state.bend=pose.bend=.321-.181*height-.059*lift+.012*sin(1.29*t);
    pose.sway=-.027*cross;
    state.sway=1.81-5.05*cross;
    state.drop=.85+3.24*(1-height)*(1-.69*lift);
    state.load=.081+.91*carry;
    state.turn=.184*(1-cross)-.103*cross-.059*inspect;
    state.tilt=.028*sin(1.43*t)+(red?-.076:.086)*inspect;
    const read=hold(u,.395,.469,.536,.607);
    state.pick.set(x,y+.165,z).lerp(new T.Vector3(-.185,1.078,.44),read);
    state.focus=1;
    state.reply=.34*inspect;
    state.nod=.052*read;
    state.walk=state.shift=state.c=state.z=0;
  };
}

function stage(actor,id,job,state) {
  const truck=freight(actor,id);
  const jack=id===82,sign=jack?-1:1;
  const {step,lead}=job;
  return (pose,u,t)=>{
    const out=ease(u,.064,.346),back=ease(u,.641,.923);
    // A loaded jack comes towards the worker. On the return to the truck
    // both handles and feet retrace the same distance with opposite roll.
    const c=state.c=jack?1-out+back:out-back;
    const walk=state.walk=sin(PI*c),shift=state.shift=lead*sin(2*PI*c);
    const z=state.z=step*(travel(c,1)-.25);
    const brake=hold(u,.321,.405,.586,.664);
    const start=hold(u,.014,.1,.129,.219)-hold(u,.612,.669,.714,.778);
    const check=hold(u,.268,.394,.504,.632);
    truck.update(z,brake);
    const {y,z:depth}=truck.handle;
    const hand=jack?.143:.155;
    pose.grip={};pose.pole={};
    for(const side of [-1,1]){
      const key=side>0?'left':'right';
      pose[key]=[hand*side,y,depth];
      pose.grip[key]={axis:[-side,0,0]};
      pose.pole[key]=[.344*side,-1,-.73];
    }
    state.load=.32+.26*walk+.31*Math.abs(start)+.11*brake;
    state.bend=pose.bend=.164+.079*sign*start+.056*check+.016*sin(1.36*t);
    actor.cycle=c;actor.walk=walk;
    pose.sway=.007*shift;
    state.sway=4.11*shift-.47*lead*brake;
    state.drop=.98+.83*walk+1.83*check;
    state.turn=.049*shift+.097*lead*check+.018*sin(t*1.13);
    state.tilt=.036*shift-.045*lead*check;
    state.pick.set(jack?.131:.131*lead,jack?.981+.029*(1-brake):.637,jack?.7885:.6615);
    state.reply=hold(u,.562,.62,.717,.774);
    state.nod=hold(u,.55,.59,.609,.671)*.061;
    state.focus=check;
  };
}

export function stockroom(actor,id) {
  const job=shopJobs[id],bottle=!!job.left;
  actor.obj.parent.userData.upgradeAction=job.action;
  const state={pick:new T.Vector3()};
  const task=(bottle?unpack:stage)(actor,id,job,state);
  const eye=new T.Vector3(),look=new T.Vector3(),direction=new T.Vector3();
  const attention={printedPoint:()=>look,studyArt:1,ray:new T.Vector3()};
  let fit,pressure;
  function move(pose,time){
    const t=time-actor.phase;
    task(pose,(t%job.period)/job.period,t);
  }
  function animate(mesh,pose,t,face){
    if(!fit){
      fit=cutGarments(mesh,actor);
      const wrap=grip(mesh,bottle);
      pressure=load=>{
        wrap(load);
        if(bottle)campusGripPass(mesh,actor,id,{seat:false,side:-1,radius:4.242});
      };
      const update=actor.afterPose;
      const vest=!bottle&&fitVest(mesh,actor,id);
      const hand=mesh.groups.find(g=>g.name==='Hand R');
      const v=new T.Vector3(),knuckle=new T.Vector3();
      actor.afterPose=()=>{
        actor.obj.position.z=state.z;
        update();
        if(vest)vest();
        if(bottle) {
          // Read the radial direction of the right knuckles after the
          // arm solve. Turn the label with the hand around the glass.
          const ring=hand.vert+14*23;
          knuckle.set(0,0,0);
          for(let j=ring;j<ring+23;j++)knuckle.add(v.fromArray(actor.rig.positions,3*j));
          knuckle.divideScalar(23).sub(state.item.position);
          // Printed centreline sits opposite the gripping palm when
          // the bottle reaches its aisle slot.
          state.item.rotation.y=atan2(knuckle.x,knuckle.z)+PI-(id===74?.585:.485);
        }
      };
      mesh.spec.studioStep=(m,_,walk,lateral,bank,twist,study,lean)=>
        groundedSteps(m,state.c,state.walk,state.sway,bank,twist,0,lean,1,
          (job.step||.5)*100,7.11,3.83,false,state.drop,job.lead||1);
    }
    const {c,z,walk,shift,sway,bend,turn,drop,load,pick,focus,reply,nod,tilt}=state;
    fit(walk,2*PI*c);
    pressure(load);
    eye.set(sway*.01+pose.sway,mesh.head*.01-.097*bend-drop*.01,.08+.51*bend);
    look.set(-.29*(job.lead||1),1.62,1.83-z).sub(eye);
    direction.subVectors(pick,eye);
    const depth=1/((1-focus)/look.length()+focus/direction.length());
    look.normalize().lerp(direction.normalize(),focus).setLength(depth);
    const yaw=.769*atan2(look.x,look.z);
    const pitch=.745*atan2(-look.y,hypot(look.x,look.z));
    look.add(eye);
    Object.assign(attention,{grin:.161+.247*reply-.061*load,focus:.08+.06*focus,
      accent:.07*reply+.037*sin(1.17*t),breath:.066*load+.025*cos(1.82*t)});
    face(t,{voice:0,listen:0,emphasis:0},null,0,attention);
    return {shoulder:turn,bank:-.034*shift+.014*sin(t),tilt,
      localTurn:yaw-turn+(mesh.man?.016:.087),
      localNod:pitch-.86*bend+nod};
  }
  return {move,animate};
}
