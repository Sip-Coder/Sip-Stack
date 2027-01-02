// Two presentations of a sealed bottle. The stand and guest are fixed
// in room space. The glass stays on its mark until the right pads close.
import * as T from 'three';
import {workReach} from './campus-work-hand.js';
import {makeKit} from '../campus/kit.js';
import {bottle} from './campus-decanters.js';
import {bottlePalm} from './campus-pour.js';
import {groundedSteps,travel} from './visitor-stride.js';
import {cutGarments} from './campus-walkwear.js';

const {sin,cos,hypot,atan2,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
const vec=()=>new T.Vector3();
const base=.138,lip=.172,height=.957;
const stem=0x28413f,brass=0xb88342,wood=0x72432f;
const briefs={
  91:{name:'Rivage',word:'CAVE   /   BLANC',coat:0x514923,cap:0x354637,
    role:'Inspect a cellar selection',seconds:12.24,step:.23,side:-1},
  103:{name:'Rocaille',word:'RÉSERVE   /   ROUGE',coat:0x182f25,cap:0x771c3c,
    role:'Present the label on a service cloth',seconds:12.94,step:.28,side:1}
};

function plinth(actor,item,formal) {
  const stand=new T.Group();
  stand.name='Selection stand';
  stand.position.set(-.176,height,.459);
  actor.obj.parent.add(stand);
  const {cyl,box,flush}=makeKit(stand);
  if(formal){
    const disc=(y,r,h,c)=>cyl(0,y-height,0,r,r,h,c,48);
    disc(.016,.15,.032,stem);
    disc(.033,.138,.005,brass);
    disc(.465,.029,.87,wood);
    for(const y of [.064,.098,.84,.873])disc(y,.036,.018,brass);
    disc(.919,.175,.046,wood);
    disc(.941,.176,.009,brass);
    disc(.946,.173,.006,stem);
  }else {
    for(const s of [-1,1])for(const t of [-1,1]){
      box(s*.112,-height/2-.023,t*.098,.032,height-.046,.032,wood);
      box(s*.112,.036-height,t*.098,.036,.021,.036,brass);
      box(s*.112,.856-height,t*.098,.036,.022,.036,stem);
    }
    box(0,.18-height,0,.257,.024,.236,wood);
    box(0,-.037,0,.274,.057,.246,wood);
    box(0,-.021,0,.286,.007,.254,brass);
    box(0,-.012,0,.284,.008,.252,0x354140);
  }
  cyl(0,-.005,0,.081,.084,.008,brass,48);
  cyl(0,-.002,0,.073,.073,.004,formal?0x621e32:0xb07844,48);
  flush();
  const cap=makeKit(item);
  cap.cyl(0,lip-.003,0,.0168,.0168,.011,formal?0x7d2332:0x67553c,36);
  cap.cyl(0,lip+.0025,0,.0129,.0129,.0015,brass,36);
  cap.cyl(0,lip+.0033,0,.011,.011,.001,formal?0x7d2332:0x67553c,36);
  cap.flush();
  return stand;
}

// The napkin is supported across the heel and upper fingers. Its two
// hemmed edges hang with gravity. Only the free lengths trail a turn.
function serviette(actor){
  const geo=new T.PlaneGeometry(1,1,36,52);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
  const cloth=new T.Mesh(geo,mat);
  cloth.name='Linen service cloth';actor.obj.add(cloth);cloth.frustumCulled=false;
  const {position:p,uv}=geo.attributes;
  const color=new T.BufferAttribute(new Float32Array(3*p.count),3);
  geo.setAttribute('color',color);
  const pattern=[];
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i),end=Math.min(v,1-v)*52;
    const stripe=Math.round(end);
    const c=new T.Color(stripe===2||stripe===4?0x67182d:stripe===3?brass:0xfff5df);
    c.multiplyScalar(.93+.027*sin(i*1.735)+.012*cos(i*2.19));
    color.setXYZ(i,c.r,c.g,c.b);
    const h=2*v-1, edge=ease(Math.abs(h),.463,1);
    const w=h<0?-1:1;
    const along=.157*u-.108;
    const across=w*(.081*Math.min(1,Math.abs(h)/.534)+.008*edge);
    const fold=.011*edge*sin(u*17.2+v);
    const fall=edge*(.117+.023*Math.sin(4.51*u)+.014*w);
    pattern.push({along,across,fold,fall});
  }
  const point=vec();
  return (center,X,Y,Z,t)=>{
    const sway=.078*sin(2.43*t);
    for(const [i,{along,across,fold,fall}] of pattern.entries()){
      point.copy(center).addScaledVector(X,-.024).addScaledVector(Y,along+fall*sway)
        .addScaledVector(Z,across+fold+fall*.039*cos(3.67*t));
      point.y-=fall;
      point.toArray(p.array,i*3);
    }
    geo.computeVertexNormals();
    p.needsUpdate=true;
  };
}

// Supinate the left hand beneath the heel. Keep the axis of its knuckles
// perpendicular to the actual wrist, even when the bottle is inclined.
function support(m,actor,formal,arm) {
  const hand=m.groups.find(g=>g.name==='Hand L');
  const {positions:p,normals:n}=actor.rig;
  const reach=workReach([hand],actor.body.geometry);
  hand.fittedReach=true;
  const cloth=formal&&serviette(actor);
  const anchor=vec(),X=vec(),Y=vec(),Z=vec(),q=vec(),v=vec(),normal=vec(),delta=vec();
  const [x,y,z]=hand.center,bind=[];
  for(let i=hand.from;i<hand.to;i+=3){
    const px=(m.V[i]-x)*.01,py=(m.V[i+1]-y)*.01,pz=(m.V[i+2]-z)*.01;
    const thumb=i>=hand.thumb;
    const offset=thumb?.015*ease(-py,.002,.029):.004*ease(-py,.02,.079);
    bind.push({i,px:px+offset,py,pz,f:ease(.0825-py,.006,.056)});
  }
  const row=hand.from+3*4*11;
  const wrist=vec();
  return ()=>{
    const {center,item,time,close}=arm;
    wrist.set(0,0,0);
    for(let i=row;i<row+33;i+=3)wrist.add(q.fromArray(p,i));
    wrist.divideScalar(11);
    X.set(0,-1,0).applyQuaternion(item.quaternion);
    X.x-=.17*(1-ease(close,.06,.675));
    X.normalize();
    Y.subVectors(wrist,center);
    Y.addScaledVector(X,-Y.dot(X)).normalize();
    Z.crossVectors(X,Y).normalize();
    anchor.set(0,-base,0).applyMatrix4(item.matrix);
    for(const {i,px,py,pz,f} of bind){
      if(!f)continue;
      q.copy(center).addScaledVector(X,px).addScaledVector(Y,py).addScaledVector(Z,pz);
      v.fromArray(p,i).lerp(q,f*arm.open).toArray(p,i);
    }
    // Set reach before the last contact projection. The linen and
    // bottle heel constrain the pads even as the support hand turns.
    for(let pass=0;pass<3;pass++){
      if(pass)reach();
      for(const {i,f} of bind){
        if(!f)continue;
        v.fromArray(p,i);
        if(formal) {
          // Leave the thickness of folded linen between the pads and
          // the heel. Ease out beyond its edge before the watch strap.
          delta.subVectors(v,center);
          const up=-delta.dot(X);
          const cover=1-ease(delta.dot(Y),.052,.068);
          if(up>.0222)v.addScaledVector(X,cover*(up-.0222));
        } else if(close>.05) {
          delta.subVectors(v,anchor);
          const down=delta.dot(X);
          const r=delta.addScaledVector(X,-down).length();
          const pressure=(1-ease(r,.0388,.049))*ease(close,.05,.39);
          v.addScaledVector(X,pressure*Math.max(0,.00007-down));
        }
        v.toArray(p,i);
      }
    }
    // Reconstruct surface normals on the compressed pads.
    const index=m.indices;
    n.fill(0,hand.from,hand.to);
    for(let i=hand.start;i<hand.end;i+=3) {
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
      q.fromArray(p,a);
      v.fromArray(p,b).sub(q);
      normal.fromArray(p,c).sub(q);
      v.cross(normal);
      for(const j of [a,b,c]){n[j]+=v.x;n[j+1]+=v.y;n[j+2]+=v.z}
    }
    for(let i=hand.from;i<hand.to;i+=3)q.fromArray(n,i).normalize().toArray(n,i);
    if(cloth)cloth(center,X,Y,Z,time);
  };
}

export function present(actor,id) {
  const job=briefs[id], formal=id===103;
  const original=actor.obj.children.find(n=>n.geometry?.type==='LatheGeometry'&&n!==actor.hat);
  original.visible=false;
  const item=bottle(actor,{...job,base,lip,wine:true,labelTop:-.046});
  const stand=plinth(actor,item,formal);
  const right={side:-1,obj:item,key:'right',centre:vec(),angle:.33};
  const left={item,center:vec()};
  const eye=vec(),aim=vec(),a=vec(),b=vec(),guest=vec(),normal=vec(),axis=vec();
  const fixation={ray:vec(),studyArt:1,printedPoint:()=>aim};
  actor.obj.parent.userData.upgradeAction=job.role;
  let fit,u,c,walk,stride,z,load,inspection,explain,watch,offer,look,drop,bank,shoulder;
  function move(p,t){
    u=(t/job.seconds)%1;
    c=hold(u,.014,.184,.806,.984);
    walk=sin(PI*c);
    stride=job.side*sin(2*PI*c);
    z=-job.step*(1-2*travel(c,1));
    right.hold=hold(u,.188,.256,.781,.843);
    load=hold(u,.264,.377,.674,.776);
    offer=hold(u,.352,.487,.598,.692);
    inspection=hold(u,.288,.384,.462,.549);
    const steady=hold(u,.325,.426,.609,.668);
    const point=hold(u,.44,.55,.584,.656);
    const lift=formal?.181:.217;
    const dx=formal?.165:.136;
    const turn=formal?.065*offer:-.083*inspection+.042*offer;
    const tilt=formal?-.203*offer:-.239*inspection-.061*offer;
    const swivel=formal?.102*(1-offer):.28*inspection-.107*offer;
    const top=height+base;
    item.position.set(stand.position.x+dx*steady,top+lift*load+.013*point,
      stand.position.z-z-.049*load+(formal?.087:.032)*offer);
    item.rotation.set(turn,swivel*load,tilt,'ZXY');
    item.updateMatrix();

    const approach=hold(u,.069,.189,.823,.942);
    const idle=1-approach;
    const free=1-right.hold;
    right.centre.copy(item.position);
    right.centre.x-=.061*free+.064*idle;
    right.centre.y+=.053*free-.088*idle;
    right.centre.z-=.004*free+idle*(.156-z);
    axis.set(0,1,0).applyQuaternion(item.quaternion);
    normal.set(-cos(right.angle),0,sin(right.angle)).applyQuaternion(item.quaternion);
    p.right=a.copy(right.centre).addScaledVector(normal,.05544).toArray();
    axis.z+=.104*(1-load)-.38*load+.162*idle;
    p.grip={right:{axis:axis.toArray(),close:right.hold}};
    p.pole={right:[-.797+.47*load,-.94+.41*load,-.354]};

    // Let the heel clear the pedestal before the supporting hand comes in.
    left.close=hold(u,.368,.451,.572,.656);
    left.time=t;
    // Carry the cloth from the outset. The cellar lead approaches with
    // a loose left hand and opens it only after the label is visible.
    left.open=formal?1:hold(u,.166,.327,.69,.854);
    const take=left.close;
    const thickness=formal?.02407:.0172;
    left.center.set(.008,-base-thickness,-.009).applyMatrix4(item.matrix);
    const wait=steady*(1-take);
    const path=left.center;
    path.lerp(a.set(.176+.042*idle,1.024+.062*load+.008*sin(1.51*t),.378-.014*load),1-take);
    const lower=1-left.open;
    path.x+=.065*lower;
    path.y-=.035*sin(PI*take)+.191*lower;
    path.z-=.246*lower;

    path.z+=.018*wait;
    p.left=path.toArray();
    p.grip.left={axis:[(.94-.17*take)*left.open,-.08+.095*load+.87*lower,.28+.39*take+.34*lower]};
    p.pole.left=[.659-.282*lower,-1,-.34];
    const brace=hold(u,.174,.256,.291,.341)+hold(u,.69,.744,.791,.858);
    drop=.32+.73*brace;
    p.bend=.054+.102*brace+.037*inspection+.039*offer;
    p.look=null;
    p.sway=.006*stride;
    shoulder=-.092*brace+.083*offer+.026*sin(t*.785);
    bank=.028*load-.039*stride+.009*sin(1.38*t);
    const view=hold(u,.082,.193,.423,.51)+hold(u,.619,.724,.785,.891);
    look=view;
    explain=formal?hold(u,.452,.492,.538,.59):hold(u,.509,.558,.591,.631);
    watch=hold(u,.542,.583,.61,.656);
    // Check the seal as the bottle is raised. Follow the label toward
    // the guest and make eye contact before speaking.
    a.set(0,.083+.056*inspection,-.014).applyMatrix4(item.matrix);
    guest.set(formal?.231:-.385,formal?1.524:1.615,1.896-z);
    eye.set(.021*stride,1.607-.09*p.bend,.078+.55*p.bend);
    a.sub(eye);b.subVectors(guest,eye);
    const depth=1/(view/a.length()+(1-view)/b.length());
    aim.copy(b.normalize()).lerp(a.normalize(),view).setLength(depth).add(eye);
  }
  move.serve=(m,time,p,face)=>{
    if(!fit) {
      bottlePalm(m,actor,right);
      fit=cutGarments(m,actor);
      const after=actor.afterPose;
      const supportPalm=support(m,actor,formal,left);
      actor.afterPose=()=>{
        actor.obj.position.z=z;
        right.fit();
        supportPalm();
        after();
      };
      m.spec.studioStep=(m,_,w,lateral,bank,twist,study,lean)=>
        groundedSteps(m,c,walk,4.37*stride-.91*load,bank,twist,0,lean,1,200*job.step,7.05,3.79,false,drop,-job.side);
    }
    fit(walk,2*PI*c);
    right.lock();
    const nod=formal?hold(u,.56,.581,.591,.62):hold(u,.58,.614,.621,.658);
    const emphasis=formal?explain:.69*explain;
    Object.assign(fixation,{grin:.148+.321*explain+.162*watch-.079*look,
      accent:.107*explain-.079*inspection+.105*watch,focus:.085*inspection+.04*look});
    face(time,{voice:.71*explain,listen:watch,nod,emphasis},null,0,fixation);
    a.subVectors(aim,eye);
    const yaw=.792*atan2(a.x,a.z);
    const pitch=.827*atan2(-a.y,hypot(a.x,a.z));
    return {shoulder,bank,liveEyes:true,localTurn:yaw-shoulder+.029*sin(.79*time)+.087,
      localNod:pitch-.86*p.bend+.097*nod,tilt:.027*cos(1.029*time)+.032*explain-.055*inspection};
  };
  return move;
}
