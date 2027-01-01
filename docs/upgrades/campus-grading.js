// Laboratory sorters alternate between a central inspection pad and the
// outside lot. Everything is sampled at absolute time, including releases.
import * as T from 'three';
import {gradingLot} from './campus-crops.js';
import {grip} from './campus-resting.js';
import {cuticles} from './campus-hands.js';

const {sin,cos,atan2,hypot,PI}=Math;
const {lerp,clamp,smoothstep:ease}=T.MathUtils;
const beat=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
const vec=()=>new T.Vector3();
const jobs={
  // Label, seconds per hand, lift, turn, dominant hand.
  34:['Inspect vineyard bunches',5.25,.367,.193,-1],
  35:['Grade green and red grapes',4.96,.335,.12,1],
  44:['Turn and grade oranges',5.88,.392,.524,-1],
  51:['Compare coffee cherry ripeness',5.46,.383,.147,1],
  52:['Examine a green coffee lot',6.03,.347,.214,-1],
  53:['Inspect fresh tea tips',5.74,.338,.227,-1],
  56:['Check the citrus peel',5.48,.369,.414,1],
  57:['Grade yellow peas',5.03,.314,.164,1],
  58:['Examine guaraná seeds',5.81,.357,.155,-1],
  62:['Check orchard apples',5.59,.369,.444,1]
};

// The arm solver places the middle of the palm, not the sample centre.
// Fit the thenar pad and wrap each digit right on the contact surface.
// Spread the correction down the palm, leaving the wrist unchanged.
export function fingerFit(m,actor,lot,arm) {
  const {side}=arm;
  const hand=m.groups.find(g=>g.wrist&&g.side===side);
  const frame=new T.Object3D();
  const tool=grip(m,actor,0,side,frame,lot);
  const {from,to,fingers}=hand;
  const closed=tool.release?null:m.V.slice(from,to);
  const relax=tool.release?null:new Float32Array(to-from);
  const weight=new Float32Array((to-from)/3);
  const size=m.man?1.1:1;
  for(let i=from;i<to;i+=3){
    const d=i-from;
    const stride=lot.bottle?144:96, width=lot.bottle?9:8;
    const finger=Math.floor((i-fingers)/(stride*3)), thumb=finger===4;
    const amount=(hand.wrist[1]-m.V[i+1])/size;
    // Bring the welded thumb web into the sample frame sooner than
    // the heel. Otherwise the root folds as the hand leaves the stand.
    const root=lot.round?ease((m.V[i+2]-hand.wrist[2])/size,-.85,2.49):0;
    weight[d/3]=i>=fingers?1:ease(amount,.22,5.8-2.93*root);
    if(i<fingers||tool.release) continue;
    const ring=Math.floor((i-fingers-3*stride*finger)/(3*width));
    const u=ease(ring,0,lot.bottle?14:thumb?9:10);
    relax[d]=side*(thumb?.62:1.17-.113*finger)*u;
    relax[d+1]=(thumb?2.72:-2.03-.34*finger)*u;
    relax[d+2]=(thumb?.41:.183*(1.5-finger))*u;
  }
  const rotation=new T.Quaternion(),axis=new T.Vector3(0,1,0);
  const point=vec(),normal=vec(),inverse=new T.Quaternion();
  arm.lock=()=>{
    const release=1-arm.hold;
    if(tool.release)tool.release(release);
    else for(let i=fingers;i<to;i++)m.V[i]=closed[i-from]+release*relax[i-from];
    tool.lock();
  };
  arm.fit=()=>{
    tool.place();
    const D=actor.rig.positions, N=actor.body.geometry.attributes.normal.array;
    rotation.setFromAxisAngle(axis,-side*(arm.angle??.789)).premultiply(arm.obj.quaternion);
    rotation.multiply(frame.quaternion.invert());
    inverse.copy(arm.obj.quaternion).invert();
    for(let i=from;i<to;i+=3){
      const f=weight[(i-from)/3];
      if(!f) continue;
      point.fromArray(D,i).sub(frame.position).applyQuaternion(rotation).add(arm.centre);
      normal.fromArray(N,i).applyQuaternion(rotation);
      D[i]=lerp(D[i],point.x,f); D[i+1]=lerp(D[i+1],point.y,f); D[i+2]=lerp(D[i+2],point.z,f);
      // At the heel of the palm, skin can sink through the curved
      // contact as it blends into the rotating wrist. Compress that pad
      // along the sample normal, easing out over the last 2 mm.
      if(i<fingers){
        point.fromArray(D,i).sub(arm.obj.position).applyQuaternion(inverse);
        const y=point.y;
        if(lot.round ? Math.abs(y)<.0419 : lot.bottle||y>-.044&&y<.036){
          const r=lot.round ? .0408*Math.sqrt(1-(y/.0419)**2)*(1+.069*y/.0419) : lot.radius*.01;
          const d=hypot(point.x,point.z);
          if(d<r+.002&&d>0){
            const k=(Math.max(0,r-d)+.00036*ease(r+.002-d,0,.002))/d;
            point.x*=1+k; point.z*=1+k;
            point.applyQuaternion(arm.obj.quaternion).add(arm.obj.position).toArray(D,i);
          }
        }
      }
      N[i]=lerp(N[i],normal.x,f); N[i+1]=lerp(N[i+1],normal.y,f); N[i+2]=lerp(N[i+2],normal.z,f);
    }
  };
}

export function grading(actor,id,kit){
  const [label,seconds,lift,twist,lead]=jobs[id];
  actor.obj.parent.userData.upgradeAction=label;
  const lot=gradingLot(actor,id,kit), {round,radius,height}=lot;
  const arms=lot.items.map((obj,i)=>({obj,key:i?'left':'right',side:i?1:-1,centre:vec(),aim:vec()}));
  const vision=vec(), goal=vec(), handoff=vec(), axis=vec(), normal=vec();
  const focus={printedPoint:()=>vision,ray:vec(),studyArt:1};
  const yAxis=new T.Vector3(0,1,0),pitchAxis=new T.Vector3(1,0,0);
  let examine,pitch,swing,turn;
  const phase=(id%3)*.108;
  const fine=id===52||id===57;
  const turnOver=round||id===35;
  actor.body.userData.grading={phase,seconds,lead};
  function move(p,time){
    p.grip={};p.pole={};
    const t=time/seconds+phase;
    const u=t%1;
    examine=0;turn=0;
    for(const arm of arms){
      const {side,key,obj,centre,aim}=arm;
      const c=(t+(side===lead?0:.5))%2,q=c%1;
      const liftUp=beat(q,.159,.343,.451,.631);
      const inspect=beat(q,.26,.36,.451,.568);
      const tilt=beat(q,.302,.427,.462,.582);
      const close=beat(q,.051,.148,.639,.729);
      const place=ease(q,.248,.561);
      const lane=c<1?place:1-place;
      const reach=.091+.137*lane;
      const z=.418-.028*lane;
      const twistAt=twist*(.27*inspect+.73*tilt)*(side===lead?1:.84);
      examine+=liftUp;
      turn+=twistAt;
      obj.position.set(side*lerp(reach,.111+.015*sin(3*PI*q+id),liftUp),
        height+(lift-.029*tilt)*liftUp,z+(.048+.017*inspect)*liftUp);
      // Roll orchard fruit to see a second side. Examine small lots
      // under the light with a much shorter, almost level sweep.
      const roll=turnOver?.343*tilt:fine?.094*sin(28*q)*inspect:0;
      const tip=id===53?.163:fine?.047:.076;
      obj.rotation.set(-tip*inspect,side*(.102*liftUp-roll),-side*twistAt);
      axis.copy(yAxis).applyQuaternion(obj.quaternion);
      aim.copy(obj.position).addScaledVector(axis,round?.018:id===53?.068:.048);
      aim.x+=side*(fine?.012:.007)*cos(24*q)*inspect;
      const offset=radius*.01+.0154*(actor.spec.man?1.1:1);
      const retreat=beat((q+.24)%1,.012,.152,.168,.276);
      centre.copy(obj.position);
      centre.x+=side*((round?.031:.026)*(1-close)+.035*retreat);
      centre.y+=.116*retreat;
      centre.z+=(round?.031:.028)*(1-close);
      const angle=.789;
      normal.set(side*cos(angle),0,sin(angle)).applyQuaternion(obj.quaternion);
      p[key]=normal.multiplyScalar(offset).add(centre).addScaledVector(axis,round?-.0188:0).toArray();
      p.pole[key]=[side*(.607+.421*liftUp+.344*lane*(1-liftUp)),-.94+.413*liftUp,-.51+.213*lane*(1-liftUp)];
      // Let the wrist follow the descending forearm as the fingers
      // open. The pad stays level on the stand. The fitted palm above
      // keeps the fingers in the actual sample frame through release.
      axis.applyAxisAngle(pitchAxis,(.162-.127*close)*(1-liftUp));
      p.grip[key]={axis:axis.toArray(),close};
      arm.hold=close;
    }
    const look=q=>q<.5?1-ease(q,.001,.229):ease(q,.501,.729);
    const weight=q=>lead>0?1-look(q):look(q);
    vision.lerpVectors(arms[0].aim,arms[1].aim,weight(u));
    goal.lerpVectors(arms[0].aim,arms[1].aim,weight((u+.979)%1));
    const reach=arms[1].centre.y-arms[0].centre.y;
    p.look=vision.toArray();
    p.bend=.266-.182*examine+.012*sin(1.13*time);
    p.sway=.082*reach+.008*sin(1.51*time);
    swing=-.23*reach+.027*cos(time*1.27);
    pitch=-.053*reach+.016*sin(time*.87);
  }
  move.grade=(m,time,action,face)=>{
    if(!arms[0].fit){
      // Install the existing nail and cuticle shader. The adaptive grips
      // below own both hand meshes, so no free-hand bend is registered.
      cuticles(actor);
      for(const arm of arms)fingerFit(m,actor,lot,arm);
      const after=actor.afterPose;
      actor.afterPose=()=>{for(const arm of arms)arm.fit();after();};
    }
    for(const arm of arms)arm.lock();
    const h=m.head*.01;
    handoff.set(action.sway,h-.125*action.bend,.071+(h-.91)*action.bend);
    handoff.subVectors(goal,handoff);
    const yaw=atan2(handoff.x,handoff.z);
    const nod=atan2(-handoff.y,hypot(handoff.x,handoff.z));
    const smile=beat((time/seconds+phase)%.5,.318,.426,.443,.491);
    focus.focus=.087+.049*examine;
    focus.grin=.058+.39*smile+.058*cos(time*1.61+id);
    focus.accent=-.038+.188*turn+.131*smile+.065*sin(1.42*time);
    focus.purse=.022*examine;
    face(time,{voice:0,listen:0,emphasis:0},action.look,0,focus);
    return {shoulder:swing,bank:pitch,
      localTurn:(.417+.381*examine)*yaw-swing+(m.man?.016:.087)+.026*sin(time*.88),
      localNod:clamp(.851*nod-.86*action.bend+.029*cos(time*1.17),-.16,.996),
      tilt:.044*turn+.021*cos(.96*time+id)};
  };
  return move;
}
