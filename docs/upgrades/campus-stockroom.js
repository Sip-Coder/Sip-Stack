import * as T from 'three';
import {groundedSteps,travel} from './visitor-stride.js';
import {cutGarments} from './campus-walkwear.js';
import {freight,shelf} from './campus-freight.js';
import {loadPalms} from './campus-load-palms.js';
import {shelfGrip} from './campus-shelf-grips.js';
import {fitVest} from './campus-vest.js';

const {sin,cos,atan2,hypot,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
export const shopJobs={
  74:{action:'Face the Cabernet on aisle 04',period:9.7,left:-.192},
  75:{action:'Stage four Cabernet cases',period:7.55,step:.622,lead:1},
  76:{action:'Check the grain vodka and shelf tag',period:10.55,left:-.2},
  77:{action:'Stage grain vodka on aisle 02',period:7.92,step:.548,lead:-1},
  82:{action:'Pull and lower the pallet at dock 01',period:8.73,step:.515,lead:-1}
};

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
    const squeeze=hold(u,.031,.078,.418,.467)+hold(u,.533,.584,.923,.977);
    const lift=hold(u,.081,.213,.34,.415)+hold(u,.59,.656,.791,.919);
    const x=.079+(job.left-.079)*cross-(red?.152:.087)*inspect*(1-cross);
    const y=.961+.27*height+(red?.149:.104)*lift;
    const z=.489+.047*cross-(red?.109:.078)*lift;
    item.visible=true;
    item.position.set(x,y,z);
    pose.right=[x,y,z];
    // Clear the lower shelf before opening the elbow. Turn the hand
    // with the bottle, then square the label to its slot.
    const raised=hold(u,.137,.215,.808,.878);
    const tangent=T.MathUtils.lerp(red?.165:.232,.318,raised)-.101*cross;
    pose.grip={right:{axis:[0,1,0],tangent}};
    pose.pole={right:[-1.11-(red?.537:.166)*inspect-.74*lift,-1+.91*raised-.51*cross,-.62+.404*lift]};
    // Keep the other hand relaxed behind the lower cart while reaching
    // over it. Shift its elbow as the shoulder turns toward the shelf.
    pose.left={free:true,lift:-.129-.079*cross,spread:.204+.056*lift,
      bend:.399+.11*lift,drift:.106,roll:.18+.073*inspect,
      wave:.034*sin(2*t),open:.132+.238*inspect};
    state.bend=pose.bend=.321-.181*height-.059*lift+.012*sin(1.29*t);
    pose.sway=-.027*cross;
    state.sway=1.81-5.05*cross;
    state.drop=.85+3.24*(1-height)*(1-.69*lift);
    // Keep the original breath and expression cue independent of the grip.
    state.load=.081+.91*(hold(u,.073,.115,.39,.442)+hold(u,.555,.61,.89,.936));
    state.squeeze=squeeze;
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
    // The jack must finish parking before its runners touch down and
    // raise the load before reversing. Keep the dolly brake independent.
    const brake=jack
      ? T.MathUtils.smootherstep(u,.35,.419)-T.MathUtils.smootherstep(u,.575,.637)
      : hold(u,.321,.405,.586,.664);
    // Opposing force through the handles on launch and braking. The
    // return stroke has the opposite sign, including when pulling.
    const stroke=onset=>hold(u,onset+.023,onset+.105,onset+.112,onset+.141)
      -hold(u,onset+.141,onset+.17,onset+.177,onset+.259);
    const effort=sign*(stroke(.064)-stroke(.641));
    const start=hold(u,.014,.1,.129,.219)-hold(u,.612,.669,.714,.778);
    const check=hold(u,.268,.394,.504,.632);
    truck.update(z,brake,effort);
    const {y,z:depth}=truck.handle;
    const hand=jack?.143:.155;
    pose.grip={};pose.pole={};
    for(const side of [-1,1]){
      const key=side>0?'left':'right';
      pose[key]=[hand*side,y,depth];
      pose.grip[key]={axis:[-side,0,0]};
      pose.pole[key]=[.344*side,-1,-.73];
    }
    const brace=Math.abs(start);
    state.load=.23+.21*walk+.39*brace+.26*Math.abs(effort)+.08*brake;
    state.bend=pose.bend=.164+.079*sign*start+.029*effort+.056*check+.016*sin(1.36*t);
    actor.cycle=c;actor.walk=walk;
    pose.sway=.007*shift;
    state.sway=4.11*shift-.47*lead*brake;
    state.drop=.98+.83*walk+1.83*check+(jack?1.85:1.25)*brace;
    // Narrow the shoulder swing under resistance while keeping the
    // bar fixed to the chassis and both hands on their grip targets.
    state.turn=(.049-.023*brace)*shift+.097*lead*check+.018*sin(t*1.13);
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
      pressure=bottle?shelfGrip(mesh,actor,state.item):loadPalms(mesh,actor,23);
      const update=actor.afterPose;
      const vest=!bottle&&fitVest(mesh,actor,id);
      const hand=mesh.groups.find(g=>g.name==='Hand R');
      const v=new T.Vector3(),knuckle=new T.Vector3();
      actor.afterPose=()=>{
        actor.obj.position.z=state.z;
        update();
        if(vest)vest();
        if(bottle) {
          // Keep the calibrated label anchor on the same 23 vertices.
          // They now span two fixed palm rows below the moving digits.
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
    pressure(bottle?state.squeeze:load);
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
