import {fitCylinder} from './campus-work-hand.js';
// Terrace service. Rotate the tool first, then solve hands, attention and
// breathing against its actual pose. Bind dimensions are in centimetres.
import * as T from 'three';
import {delivery} from './campus-crates.js';
import {pinch,pinchTarget} from './campus-pinch.js';
import {heldDigits} from './campus-hands.js';
import {manifest,shaker,serviceTray,plating} from './campus-tableware.js';

const {sin,cos,hypot,atan2,PI}=Math;
const {lerp,smoothstep:ease}=T.MathUtils;
const beat=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
const vec=()=>new T.Vector3();

function pressure(mesh,radius){
  const {V}=mesh,pads=[];
  for(const hand of mesh.groups){
    if(!hand.center||hand.to-hand.from!==3*(437+5*144))continue;
    fitCylinder(V,hand);
    const [x,y]=hand.center;
    for(let i=hand.from;i<hand.to;i+=3){
      const a=V[i]-x,b=V[i+1]-y,r=hypot(a,b);
      if(!r||r>radius+1.23)continue;
      const k=1-ease(r-radius,.14,1.23);
      pads.push([i,x,y,a/r,b/r,r,k]);
    }
  }
  return effort=>{
    for(const [i,x,y,a,b,r,k] of pads){
      const d=Math.max(radius+.007,r-k*(.093+.077*effort));
      V[i]=x+a*d;V[i+1]=y+b*d;
    }
  };
}

function station(actor,id){
  const chef=id===89,clerk=id===90;
  const kitchen=chef&&plating(actor);
  const tool=chef?kitchen.tongs:clerk?manifest(actor):shaker(actor);
  const period=chef?9.68:clerk?8.81:7.52;
  const radius=chef?.27:clerk?1.5:4.36;
  const label=chef?'Set the basil garnish':clerk?'Check a green coffee shipment':'Shake and check the seal';
  actor.obj.parent.userData.upgradeAction=label;
  actor.body.userData.terrace={period,radius};
  const target=vec(),guest=vec(),eye=vec(),point=vec(),axis=vec();
  const attention={printedPoint:()=>target,ray:vec(),studyArt:1};
  let effort,view,shoulder,bank,grin,tilt,talk,accent,fit;
  function move(p,t) {
    const u=t%period/period;
    let ready=0;
    p.grip={};p.pole={};
    tool.rotation.set(0,0,0);
    if(chef){
      const {tips,food,y,z}=kitchen;
      const w=u*2, f=w%1;
      const close=beat(f,.107,.178,.764,.831);
      const raise=beat(f,.195,.36,.56,.736);
      const aside=1-beat(f,.002,.098,.847,.998);
      const traverse=ease(f,.285,.633);
      const lane=w<1?traverse:1-traverse;
      // The garnish settles before the jaws unlock, then remains in its
      // new position while the cook checks the plate from a higher angle.
      food.position.set(lerp(-.083,.083,lane),y+.104*raise,z-.062*raise);
      const angle=.111+.127*(1-close);
      for(const {side,branch} of tips)branch.rotation.z=side*angle;
      tool.position.copy(food.position);
      const pitch=-.386-.076*raise;
      tool.rotation.x=pitch;
      const reach=.054+.095*cos(angle);
      tool.position.y+=reach*cos(pitch)+.081*aside;
      tool.position.z+=reach*sin(pitch)-.031*aside;
      tool.position.x-=.044*aside;
      p.right=pinchTarget(tool);
      p.grip.right={axis:[0,cos(pitch),sin(pitch)],tangent:.211};
      p.pole.right=[-.858,-.356,-.442];
      p.left={free:true,lift:-.117+.083*aside,spread:.224,bend:.59+.43*aside,
        drift:.068,roll:.45,wave:.028*cos(t*1.48),open:.217+.124*aside};
      p.bend=.228-.081*raise-.053*aside+.017*sin(1.44*t);
      p.sway=food.position.x*.312;
      effort=close;
      view=1;
      target.copy(food.position);
      target.x+=.012*sin(2*PI*f);
      target.y+=.011;
      shoulder=.069+.152*lane-.051*aside;
      bank=-.431*food.position.x+.012*sin(1.21*t);
      grin=.117+.299*aside;
      talk=0;accent=.153*aside-.068*close;
      tilt=.066*aside+.019*sin(t);
    } else if(clerk) {
      const up=beat(u,.16,.308,.656,.816);
      const check=beat(u,.009,.093,.174,.295)+beat(u,.662,.778,.831,.932);
      const row=ease(u,.368,.412)+ease(u,.466,.505)+ease(u,.55,.601);
      const confirm=beat(u,.744,.782,.808,.846);
      const pitch=.192+.317*up+.013*sin(t*1.51);
      tool.rotation.x=pitch;
      tool.position.set(-.07+.066*up+.014*sin(1.18*t),1.126+.128*up,.336+.038*up);
      target.set(.051-.093*ease(u,.335,.594),.041-.029*row,-.0098).applyQuaternion(tool.quaternion).add(tool.position);
      target.lerp(point.set(.066,1.017,.612),check);
      p.bend=.128+.045*check-.095*up;
      p.sway=.027*check-.013*up;
      shoulder=.064*up-.091*check;
      bank=.027*check+.016*sin(.71*t);
      effort=up;
      view=beat(u,.01,.106,.808,.911);
      talk=beat(u,.867,.911,.951,.994);
      accent=.091*confirm-.068*up;
      grin=.128+.251*talk;
      tilt=-.047*up+.042*confirm;
    }else{
      // A pair of short, two-handed sets. Re-centre the seal, listen
      // for ice, and use the upper body to brake the final stroke.
      ready=beat(u,.039,.207,.739,.921);
      const first=beat(u,.182,.253,.381,.448),next=beat(u,.492,.563,.664,.733);
      const drive=first+next;
      const rhythm=first*sin(u*PI*32)+next*sin(u*PI*37);
      const follow=first*cos(u*PI*32)+next*cos(u*PI*37);
      const turn=.452+.37*ready+.052*follow;
      tool.position.set(-.026+.041*ready+.051*rhythm,1.193+.081*ready+.04*rhythm,.39-.009*ready+.012*follow);
      tool.rotation.z=-turn;
      target.set(0,.15,0).applyQuaternion(tool.quaternion).add(tool.position);
      p.bend=.061+.033*(1-ready)-.023*follow;
      p.sway=.013*rhythm+.014*ready;
      shoulder=.094*ready+.051*follow-.05;
      bank=-.023*ready+.027*rhythm;
      effort=.413*ready+.584*drive;
      view=1-.924*beat(u,.142,.244,.68,.763);
      talk=0;accent=.186*beat(u,.371,.44,.469,.526)-.063*drive;
      tilt=-.086*beat(u,.384,.438,.467,.531)+.016*sin(t);
      grin=.137+.156*ready-.069*drive;
    }
    if(!chef){
      tool.updateMatrix();
      const up=axis.set(0,1,0).transformDirection(tool.matrix).toArray();
      for(const s of [-1,1]){
        const key=s>0?'left':'right';
        p[key]=point.set(clerk?.163*s:0,clerk?0:.086*s,0).applyMatrix4(tool.matrix).toArray();
        p.grip[key]={axis:up,tangent:clerk?.337:.789};
        p.pole[key]=clerk?[s*.83,-.16,-.305]:s<0?[-.872,.139+.363*ready,-.496]:[.721,-.655,-.417];
      }
    }
  }
  function animate(m,p,t,face) {
    if(!fit) {
      if(clerk){
        // Angle the projecting end of the visor up, retaining the
        // attachment and the crown. Keep Bruno's gaze visible as he reads.
        for(const g of m.groups)if(g.name==='Work cap'){
          for(let k=g.from;k<g.to;k+=3)m.V[k+1]+=.94*ease(m.V[k+2],10.2,16.3);
        }
      }
      if(chef)fit=pinch(m,actor,tool);
      else{
        heldDigits({...m,groups:m.groups.filter(g=>g.center&&g.to-g.from===3*(437+5*144))},actor);
        fit=pressure(m,radius);
      }
    }
    fit(effort);
    eye.set(p.sway,m.head*.01-.116*p.bend,.073+.511*p.bend);
    guest.set(.294+.071*sin(.84*t),1.567+.043*cos(1.1*t),1.782);
    const ratio=eye.distanceTo(target)/eye.distanceTo(guest);
    target.lerp(guest,(1-view)*ratio/(view+(1-view)*ratio));
    point.subVectors(target,eye);
    const turn=atan2(point.x,point.z),nod=atan2(-point.y,hypot(point.x,point.z));
    Object.assign(attention,{grin,accent,focus:.122*view,purse:.033*effort,breath:.076*effort});
    face(t,{voice:talk,listen:0,emphasis:.35*talk},null,0,attention);
    return {shoulder,bank,tilt,liveEyes:true,
      localTurn:.74*turn-shoulder+(m.man?.016:.087)+.021*sin(1.07*t),
      localNod:(clerk?.716:.798)*nod-.86*p.bend-.034+.017*cos(.93*t)};
  }
  return {move,animate,walk:0,cycle:0};
}

export function terrace(actor,id){
  const server=id===87||id===104;
  const legacy=actor.obj.children.find(n=>server||id===90?n.isGroup:
    n.geometry?.type==='LatheGeometry'&&n!==actor.hat);
  legacy.visible=false;
  if(!server)return station(actor,id);
  const task=serviceTray(actor,id);
  actor.body.userData.terrace={period:task.period,width:task.width,radius:1.5};
  return delivery(actor,id,task);
}
