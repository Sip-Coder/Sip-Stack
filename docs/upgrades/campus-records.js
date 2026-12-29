// Jobs around the campus use the same two-handed binding, but consult
// different sheets at different moments. Coordinates are in actor metres.
import * as T from 'three';
import {lineVest} from './campus-welcome.js';
import {binding} from './campus-ledger.js';
import {cutGarments} from './campus-walkwear.js';
import {illustrate,forms} from './campus-forms.js';

const {sin,cos,atan2,hypot}=Math;
const {smoothstep:ease,lerp}=T.MathUtils;
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);

// Two passes. First check the bottle lot, then match it to the case
// after following the line across to the next station.
function packing(t) {
  const u=(t+.83)%7.42;
  const page=hold(u,.4,.98,2.12,2.76)+hold(u,3.24,3.86,4.97,5.6);
  const lift=hold(u,.02,1.24,2.02,2.9)+.79*hold(u,3.08,4.06,4.78,5.91);
  const across=hold(u,2.25,2.85,5.98,6.94);
  const check=hold(u,4.47,4.72,4.79,5.09);
  return {page,lift,line:across,glance:-.59+1.18*across,horizon:1.18,lean:.052,
    nod:.059*check,tilt:.034-.083*across,grin:.068+.168*check,voice:0,
    swivel:.178*(across-.5),transfer:.037*(across-.5)};
}

// Match each manifest to a separate delivery. Hold the second line
// longer before looking up and acknowledging the van crew.
function receiving(t) {
  const u=(t+.24)%9.61;
  const page=hold(u,.66,1.36,2.19,2.91)+hold(u,3.87,4.54,6.1,6.81);
  const lift=.8*hold(u,.29,1.72,2.39,3.42)+hold(u,3.67,4.91,6.34,7.53);
  const load=hold(u,3.4,4,6.37,7.56);
  const direct=hold(u,2.04,2.76,4.04,4.82);
  const answer=hold(u,6.83,7.27,7.94,8.53);
  return {page,lift,line:load,glance:.38-.99*direct,horizon:1.53-.33*direct,lean:.032,
    nod:.112*hold(u,7.57,7.91,7.98,8.41),tilt:-.041*load+.078*direct,grin:.091+.36*answer,
    voice:.54*answer,swivel:.089-.176*direct,transfer:.013-.027*direct};
}

// Viktor listens first, checks two pairings in one reading, then briefly
// turns the recommendation towards the customer before speaking.
function pairing(t) {
  const u=(t+1.47)%10.32;
  const page=hold(u,2.17,2.89,5.14,5.84);
  const lift=hold(u,1.99,3.52,5.44,6.86);
  const listen=hold(u,.19,.62,1.38,2.17);
  const show=hold(u,5.62,6.56,7.44,8.68);
  const reply=hold(u,5.97,6.38,6.92,7.21)+.83*hold(u,7.49,7.72,8.09,8.46);
  return {page,lift,line:hold(u,3.9,4.24,5.91,6.22),glance:-.34+.09*listen,horizon:1.577,lean:.046*listen,
    nod:.112*hold(u,.93,1.22,1.29,1.73)-.043*show,tilt:.069*listen-.043*show,
    grin:.184+.32*listen+.454*show,voice:.73*reply,swivel:-.07-.112*show,
    transfer:-.017*show,offer:show};
}

// Clémence checks one seat, listens across the table, checks the next,
// then repeats the order with the ledger lowered.
function service(t) {
  const u=(t+.71)%9.07;
  const page=hold(u,.19,.91,1.67,2.36)+hold(u,4.11,4.85,5.79,6.51);
  const lift=.72*hold(u,.03,1.21,1.89,2.95)+.84*hold(u,3.87,5.06,6.09,7.15);
  const across=hold(u,2.93,3.66,7.05,7.91);
  const hear=hold(u,2.03,2.51,3.49,4.23);
  const repeat=hold(u,6.44,6.84,7.33,7.59)+.8*hold(u,7.83,8.17,8.45,8.81);
  return {page,lift,line:across,glance:.43-.924*across,horizon:1.207,lean:.049*hear,
    nod:.108*hold(u,3.56,3.92,4,4.43),tilt:-.081*hear+.042*repeat,grin:.16+.336*hear+.39*repeat,
    voice:.68*repeat,swivel:.091-.162*across,transfer:.009-.029*across};
}

export function records(mesh,actor,id) {
  const cue=({61:packing,67:receiving,68:pairing,83:service})[id];
  const form=forms[id],pressure=[0,0];
  const book=binding(mesh,actor,g=>illustrate(g,form),pressure);
  actor.obj.parent.userData.upgradeAction=form.action;
  const fit=cutGarments(mesh,actor);
  if(id===68)lineVest(mesh,actor,tieBar);
  else apron(mesh,actor,id);
  const near=new T.Vector3(),look=new T.Vector3(),v=new T.Vector3();
  const eye=new T.Vector3(0,mesh.head*.01,.065);
  const attention={ray:new T.Vector3(),printedPoint:()=>look,studyArt:1};
  return (t,pose,face)=>{
    const {page,lift,line,glance,horizon,nod,voice,grin,lean,transfer,swivel,tilt,offer=0}=cue(t);
    const h=mesh.man?.066:0;
    const sway=transfer+.004*sin(t*1.13);
    const shoulder=.76*swivel+.024*sin(.89*t);
    const bend=.025+lean+.065*page+.009*sin(1.39*t);
    pose.sway=sway;
    pose.bend=bend;
    book.position.set(sway+.055*swivel+.013*(.5-line),1.102+h+.127*lift+.008*cos(1.52*t)+.059*offer,
      .345+.032*lift+.031*offer+.33*h);
    book.rotation.set(.928-.325*lift+.108*page+.021*cos(1.48*t)-.194*offer,swivel,.026*sin(1.33*t)+.033*tilt,'YXZ');
    book.updateMatrix();
    pose.pole={};pose.grip={};
    pressure[0]=lift*(.27+.68*line);
    pressure[1]=lift*(.92-.61*line);
    for(const s of [-1,1]) {
      const side=s<0?'right':'left';
      pose[side]=v.set(s*.158,-.017+.007*s,.018).applyMatrix4(book.matrix).toArray();
      pose.pole[side]=[s*(.845+.056*lift),-.82,-.4];
    }

    // Resolve the printed labels through the atlas on the actual paper.
    // Move the eyes ahead of the head and interpolate vergence separately.
    const [first,second]=form.marks;
    const x=lerp(first[0],second[0],line), y=lerp(first[1],second[1],line);
    near.set(.264*(.5-(x/1024-.505)/.49),.201*((1-y/512-.257)/.735-.5),-.023)
      .applyMatrix4(book.matrix);
    eye.set(sway,mesh.head*.01-.075*bend,.064+.52*bend);
    near.sub(eye);
    look.set(glance,horizon,1.61).sub(eye);
    const d=1/((1-page)/look.length()+page/near.length());
    look.normalize().lerp(near.normalize(),page).setLength(d);
    const lag=cue(t-.122).page;
    const yaw=.81*atan2(look.x,look.z);
    const pitch=.81*atan2(-look.y,hypot(look.x,look.z))+.25*(lag-page);
    look.add(eye);
    Object.assign(attention,{grin,focus:.049+.173*page,accent:.14*voice-.08*page+.05});
    face(t,{voice,emphasis:voice,nod,listen:0},null,0,attention);
    fit(0,0);
    return {shoulder,bank:.023*sin(1.38*t)-.49*transfer,tilt:tilt+.017*sin(1.17*t),
      localTurn:yaw-shoulder+.029*sin(.79*t)+(mesh.man?.016:.087),
      localNod:pitch+nod-.86*bend,liveEyes:true};
  };
}

// Follow the accessory's moving frame rather than the shirt underneath.
function tieBar(vest) {
  const metal=new T.MeshStandardMaterial({color:0xf6c574,metalness:.43,roughness:.32});
  const bar=new T.Mesh(new T.BoxGeometry(.046,.005,.004),metal);
  bar.name='Tie bar';
  bar.position.set(.006,-.081,.145);
  vest.add(bar);
}

function apron(mesh,actor,id) {
  // Find the 13-by-8 patch pocket instead of counting the stitches on
  // the straps. The rolled edge tessellation differs between editions.
  const g=mesh.groups.find(g=>g.name==='Work shirt apron');
  const I=mesh.indices;
  let edge;
  for(let i=g.start;i<g.end;i+=6) {
    if(I[i+2]===I[i]+13&&I[i+6*12*7-2]===I[i]+103) {
      edge=3*(I[i]+7*13+9);
      break;
    }
  }
  if(!edge)return;
  const color=({61:0xce712d,67:0x831f2d,83:0x17242a})[id];
  const pen=new T.Mesh(new T.LatheGeometry([[0,-9],[4,-9],[5,0],[5,29],[4,32],[0,32]]
    .map(([x,y])=>new T.Vector2(x*.001,y*.001)),16),
    new T.MeshStandardMaterial({color,roughness:.37}));
  pen.name='Pocket pen';
  const metal=new T.MeshStandardMaterial({color:0xfbd083,metalness:.49,roughness:.26});
  const clip=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    [0,25,3],[0,25,9],[0,16,10],[0,-6,9],[0,-9,7]
  ].map(p=>new T.Vector3(...p).multiplyScalar(.001))),18,.0014,6),metal);
  const ring=new T.Mesh(new T.CylinderGeometry(.0052,.0052,.003,20),metal);
  ring.position.y=.028;
  pen.add(clip,ring);actor.obj.add(pen);
  const p=actor.rig.positions,x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3();
  const frame=new T.Matrix4(),v=new T.Vector3();
  const pose=actor.afterPose;
  actor.afterPose=()=>{
    pose();
    pen.position.fromArray(p,edge);
    x.fromArray(p,edge+3).sub(v.fromArray(p,edge-3)).normalize();
    y.copy(pen.position).sub(v.fromArray(p,edge-39));
    z.crossVectors(x,y).normalize();
    y.crossVectors(z,x);
    pen.position.addScaledVector(z,-.0063);
    pen.quaternion.setFromRotationMatrix(frame.makeBasis(x,y,z));
  };
}
