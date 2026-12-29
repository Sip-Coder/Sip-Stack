// Separate greetings for the gate, the riverside and the compass desk.
// Targets are actor-local metres. Times are absolute, including frame seeks.
import * as T from 'three';
import {walkingHands} from './campus-hands.js';
import {cutGarments} from './campus-walkwear.js';
import {ledger} from './campus-ledger.js';

const {sin,cos,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);

function rest(side,t,space=0) {
  return {free:true,lift:-.092+.039*sin(t*1.54+side),spread:.209+space+.019*cos(t*.92+side),
    bend:.325+.042*cos(1.43*t+.62*side),drift:.019+.025*sin(t+side),roll:side*.14,
    wave:.015*sin(2*t),open:.055};
}

// Mira acknowledges a visitor first, then makes a shorter second arc.
// The elbow travels before the open palm and follows it back to rest.
function welcome(t,pose,point) {
  const u=(t+.61)%7.46;
  const lift=hold(u,.32,1.26,2.79,3.92);
  const bend=hold(u,.445,1.32,2.59,3.68);
  const open=hold(u,.629,1.29,2.42,3.46);
  const sweep=hold(u,.941,1.36,2.16,2.73);
  const notice=hold(u,.017,.21,4.17,4.56);
  const greet=hold(u,.46,.87,2.82,3.92);
  const invite=hold(u,3.12,3.91,4.54,5.77);
  const nod=hold(u,2.67,2.99,3.02,3.48);
  const r=pose.right=rest(-1,t), l=pose.left=rest(1,t);
  const swing=t=>sweep*sin((t-1.59)*7.06)*(1-.33*ease(t,1.52,2.47));
  r.lift+=1.014*lift; r.spread+=.382*lift; r.bend+=1.52*bend;
  r.drift+=.109*lift+.14*swing(u); r.wave+=.128*swing(u-.092);
  r.roll-=1.262*open; r.open+=.774*open+.04*swing(u-.171);
  l.lift+=.403*invite; l.spread+=.107*invite; l.bend+=.853*invite;
  l.roll-=1.184*invite; l.open+=.388*invite;
  const redirect=hold(u,3.52,3.94,4.49,4.96);
  point.set(-.53+.46*notice+.99*redirect+.112*cos(.87*t),1.575-.065*nod,1.92);
  return {voice:.65*hold(u,.83,1.19,1.69,1.96)+.52*hold(u,3.49,3.84,4.24,4.59),
    grin:.172+.69*greet+.32*invite, emphasis:lift, nod:.111*nod,
    yaw:-.164+.113*hold(u,.1,.54,5.18,5.82)+.365*redirect,
    sway:.011*lift-.012*invite, bend:.016+.042*nod, shoulder:.14*lift+.107*invite,
    bank:.041*lift-.027*invite, tilt:.054*notice-.093*greet};
}

// Theo checks for understanding, offers directions with his open left
// hand, glances down the route, and checks back before the arm lowers.
function directions(t,pose,point) {
  const u=(t+.847)%8.58;
  const start=hold(u,.16,.82,1.43,2.41), lift=hold(u,1.09,2.13,4.32,5.72);
  const reach=hold(u,1.36,2.41,3.95,5.26), out=hold(u,1.52,2.36,3.93,4.91);
  const glance=hold(u,1.17,1.73,2.98,3.41);
  const turn=hold(u,1.202,1.846,3.07,3.67);
  const check=hold(u,4.35,4.78,5.09,5.74);
  const nod=hold(u,5.76,6.10,6.19,6.68);
  const r=pose.right=rest(-1,t,.072), l=pose.left=rest(1,t);
  r.lift+=.349*start; r.spread+=.087*start; r.bend+=.936*start;
  r.drift-=.37*start; r.open+=.34*start; r.roll+=.86*start;
  l.lift+=.89*lift; l.spread+=.584*lift; l.drift+=.88*reach;
  l.bend+=.604*lift-.085*reach+.074*sin(3.42*u)*out;
  l.open+=.548*out; l.roll-=1.46*out;
  point.set(-.168+2.52*glance+.092*sin(.76*t),1.58-.17*glance+.066*check,1.76+.711*glance);
  return {voice:.55*start+.67*hold(u,2.19,2.53,3.17,3.64)+.39*check,
    grin:.152+.28*start+.44*check+.294*nod,emphasis:start+out,nod:.11*nod-.049*check,
    yaw:-.042+.734*turn, sway:.018*lift-.008*start,bend:.024+.03*start+.028*check,
    shoulder:.211*lift-.071*start,bank:-.035*lift+.03*start,tilt:.079*check};
}

export function guidePerformance(mesh,actor,id) {
  const tailoring=cutGarments(mesh,actor);
  const hands=id!==33&&walkingHands(mesh,actor,id);
  const act=id===33?ledger(mesh,actor):id===31?welcome:directions;
  uniform(mesh,actor,id);
  const point=new T.Vector3(), eyes={ray:new T.Vector3(),studyArt:1,printedPoint:()=>point};
  actor.obj.parent.userData.upgradeAction=['Greet and invite a visitor','Offer riverside directions','Consult the route ledger'][id-31];
  return (t,pose,face)=>{
    const cue=act(t,pose,point);
    const {voice,grin,emphasis,nod,shoulder,bank,sway,bend,tilt}=cue;
    const breath=.008*sin(1.45*t);
    pose.sway=sway+.003*sin(t*.91);
    pose.bend=bend+breath;
    const twist=shoulder+.017*sin(.84*t);
    const chest=twist-.029*sin(.79*t)-(mesh.man?.016:.087);
    const yaw=cue.yaw-chest, pitch=(cue.pitch||0)+nod-.86*pose.bend;
    Object.assign(eyes,{grin,focus:.08+.061*emphasis,accent:.064+.129*emphasis});
    face(t,{voice,listen:0,emphasis,nod},null,0,eyes);
    tailoring(0,0);
    if(hands)hands(t,0,0,0);
    return {localTurn:yaw, localNod:pitch, shoulder:twist,bank,
      tilt:tilt+.017*sin(1.29*t), liveEyes:true};
  };
}

// A small compass pin sits on the same left waistcoat panel as the welt.
// Local coordinates let the badge follow the actual neck and chest frame.
function compass(vest,man) {
  const metal=new T.MeshStandardMaterial({color:0xe6b05b,metalness:.56,roughness:.37});
  const rim=new T.Mesh(new T.CylinderGeometry(.017,.017,.004,32),metal);
  rim.name='Compass pin';
  rim.position.set(.092,-.108,man?.145:.139);
  rim.rotation.order='YXZ';
  rim.rotation.set(PI/2,.42,0);
  const face=new T.Mesh(new T.CylinderGeometry(.014,.014,.002,32),
    new T.MeshStandardMaterial({color:0x154945,roughness:.28}));
  face.position.y=.002;
  rim.add(face);
  for(let i=0;i<2;i++) {
    const rose=new T.Mesh(new T.OctahedronGeometry(.013),metal);
    rose.position.y=.003;
    rose.scale.set(.32,.19,1);
    rose.rotation.y=.31+i*PI/2;
    rim.add(rose);
  }
  vest.add(rim);
}

function uniform(mesh,actor,id) {
  const {material,geometry}=actor.body;
  if(id===31) {
    // Bind the braid to the actual brim. Raise the front just enough to
    // let Mira's eyes remain visible during her answering nod.
    const g=mesh.groups.find(g=>g.name==='Sun hat');
    const {garment}=geometry.attributes;
    for(let i=g.from;i<g.to;i+=3){
      const x=mesh.V[i],z=mesh.V[i+2]+1.95;
      mesh.V[i+1]+=.92*ease(z,5.4,16);
      if(i<g.from+3*36*19)garment.setXYZ(i/3,Math.round(x*100),Math.round(z*100),-3);
    }
    const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-straw';
    material.onBeforeCompile=(shader,r)=>{
      compile(shader,r);
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
        if(needle.z< -2.) {
          float ring=length(needle.xy);
          float arc=atan(needle.y,needle.x);
          float nearHat=1.-smoothstep(.11,.44,fwidth(ring));
          float plait=cos(24.*ring+.75*sin(86.*arc));
          float fibre=sin(86.*arc+.56*cos(51.*ring));
          diffuseColor.rgb*=1.+nearHat*(.128*plait+.058*fibre);
        }
        #include <alphatest_fragment>
      `);
    };
    return;
  }
  lineVest(mesh,actor,compass);
}

export function lineVest(mesh,actor,accessory) {
  // The fitted waistcoat follows the neck while the shirt turns from
  // the waist. Tuck it into the lining in the final moving vest frame.
  let vest;
  const inverse=new T.Matrix4(), p=new T.Vector3();
  const shirt=mesh.groups.find(g=>/Linen work shirt|Stand collar blouse/.test(g.name));
  const {positions}=actor.rig, {man}=mesh;
  const pose=actor.afterPose;
  actor.afterPose=()=>{
    pose();
    if(!vest){
      vest=actor.obj.children.find(c=>c.material===actor.body.material&&c!==actor.body&&!c.matrixAutoUpdate);
      if(!vest)return;
      accessory(vest,man);
    }
    inverse.copy(vest.matrix).invert();
    for(let i=shirt.from;i<shirt.to;i+=3){
      p.fromArray(positions,i).applyMatrix4(inverse);
      if(p.y<-.412 || p.y>-.08)continue;
      const amount=ease(p.y,-.41,-.344)*(1-ease(p.y,-.154,-.08));
      const width=(man?.191:.166)+.016*ease(p.y,-.29,-.145);
      const radius=Math.hypot(p.x/width,(p.z-.006)/(man?.136:.13));
      if(radius<.926)continue;
      const scale=1+amount*(.926/radius-1);
      p.x*=scale;
      p.z=.006+(p.z-.006)*scale;
      p.applyMatrix4(vest.matrix).toArray(positions,i);
    }
  };
}
