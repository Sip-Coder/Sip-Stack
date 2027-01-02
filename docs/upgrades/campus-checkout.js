import {freeLength} from './hand-proportions.js';
// The source shop drops everything but a single carry prop at export.
// Build each pair in the same coordinates as the employee's counter.
// Each library entry still selects its own performer and reference rig.
import * as T from 'three';
import {pads,pointAt} from './campus-palms.js';
import {groundedSteps} from './visitor-stride.js';
import {basket,dispatch,phoneCase,purchase,register} from './campus-till.js';

const {sin,cos,atan2,hypot,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const V=()=>new T.Vector3();
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
const distance=1.084;
const roles={
  70:[8.22,'Scan a bottle for '],71:[8.22,'Check the receipt with '],
  72:[8.91,'Scan and take payment from '],73:[8.91,'Tap to pay with '],
  78:[7.47,'Compare origins on two labels'],
  80:[9.16,'Verify the order with '],81:[9.16,'Explain the packing slip to ']
};
export const isShop=id=>Object.hasOwn(roles,id);

export function counterPair(first,other,name) {
  const pair=new T.Group();
  const left=first.userData.atCounter,right=other.userData.atCounter;
  const yaw=left.partner===70?.984:1.198;
  first.rotation.y=yaw;
  other.rotation.y=yaw-PI;
  other.position.set(Math.sin(yaw)*distance/2,0,Math.cos(yaw)*distance/2);
  first.position.copy(other.position).negate();
  pair.add(first,other);
  pair.userData.action=first.userData.action;
  pair.userData.duetSide=-1;
  // Both speakers face along the counter. Viewing straight down
  // that axis puts the other person's head over the selected one.
  pair.userData.portraitYaw=yaw-.56;
  pair.userData.portraitEyes=out=>first.localToWorld(out.copy(left.eyes));
  pair.userData.upgradeAction=first.userData.upgradeAction+name;
  pair.userData.animate=time=>{
    first.userData.animate(time);
    other.userData.animate(time);
    // Use this frame's eye centres, including the nod of the listener.
    left.meet(right.eyes);
    right.meet(left.eyes);
  };
  pair.userData.animate(0);
  return pair;
}

// A relaxed arm can start down by the seam of the trousers, then
// supinate and open its fingers as the person asks a question.
function hand(side,t,amount) {
  return {free:true,spread:.18+.013*sin(1.04*t)+.067*amount,
    lift:-.143+.023*cos(t)+.061*amount,bend:.333+.029*sin(t)+.195*amount,
    drift:.015-.081*amount,roll:side*(.129+.46*amount),
    wave:-.031*sin(1.72*t),open:.206+.521*amount};
}

// Phone coordinates in mm. +Z is the back, the glass is at -6.2.
// Keep the wrist inside the sleeve, then roll the hand around the
// left rail. The previous cylindrical grip folded back on itself.
function mobile(m,actor,prop) {
  const g=m.groups.find(g=>g.name==='Hand R');
  const [x,y,z]=g.center,{V:bind}=m;
  const from=g.from+3*437;
  function put(i,X,Y,Z){
    bind[i]=x+.1*X;
    bind[i+1]=y-.1*Z;
    bind[i+2]=z+.1*Y;
  }
  for(let i=g.from;i<from;i+=3){
    const d=bind[i+1]-y;
    bind[i]+=1.23*(1-ease(d,1.2,5.6));
    const roll=1-ease(d,1.4,3.4);
    bind[i]=Math.min(bind[i]-.26*roll,x-3.727+4*(1-roll)**2);
  }

  // Sweep the proximal joints around the case before returning to
  // the back. Leave clearance through the bend even between rings.
  const {color,stitch}=actor.body.geometry.attributes;
  const skin=V().fromBufferAttribute(color,g.vert+67);
  g.fittedReach=true;
  let middle;
  for(const f of [1,0,2,3,4]){
    const thumb=f===4;
    const line=[];
    if(thumb){
      line.push([-14,10,-64,4],[-11,15,-60,13.5],[-10,20,-56,16.4],[-8,25,-51,15.1],
        [-6,30,-45,12.9],[-5,34,-39,11],[-4,36,-33,10],[-2,38,-27,9.8],
        [1,40,-22,9.5],[5,42,-18.5,9.3],[10,43,-16.5,9.2],[15,44,-15.4,9],
        [20,45,-14.8,8.65],[24,45.4,-14.58,7.42],[27.4,45.7,-14.36,4.92],[29,46,-14.2,.12]);
    }else{
      const Y=[27.2,9,-8.7,-25.1][f], tip=[12,21,16,.5][f];
      const w=[8.62,8.87,8.33,7.34][f];
      line.push([-47,Y,-16,2],[-49,Y,-10,w],[-51,Y,-4,w]);
      for(let k=0;k<=5;k++){
        const a=PI*k/10;
        line.push([-35-16*cos(a),Y,16*sin(a),w*(1+.038*cos(2*a))]);
      }
      const r=.855*w,h=6.09+.985*r;
      line.push([.37*tip-26,Y,16.3,.963*w],[.67*tip-20,Y,h+1.34,.905*w],
        [tip-14,Y,h+.42,1.02*r],[tip-9,Y,h,r],[tip-5,Y,h,.94*r],
        [tip-1.65,Y,h+.12,.61*r],[tip,Y,h+.24,.12]);
      // Fingers fan at the knuckles, then converge slightly towards
      // the pads. The little finger curls sooner under the lower edge.
      for(const [k,p] of line.entries()){
        p[1]+=[6.4,.78,-.74,-3.25][f]*ease(k,5,14);
        p[1]+=[1.35,1.14,.61,-.51][f]*sin(PI*k/15);
      }
    }
    // Keep the rail wrap intact. Slide along the flat back of the
    // case, retaining pad height and the independent thumb travel.
    if(!thumb){
      const length=line.slice(1).reduce((sum,p,k)=>sum+hypot(p[0]-line[k][0],
        p[1]-line[k][1],p[2]-line[k][2]),0);
      if(f===1)middle=length;
      // The palm rim covers the first 19 mm of the rail wrap.
      const cover=19;
      for(let k=8;k<16;k++)line[k][0]+=(cover+(middle-cover)*freeLength[f]-length)*(k-7)/8;
    }
    let arc=0;
    const width=thumb?1.16:f===3?.82:1;
    for(let k=15;k>=0;k--){
      const [X,Y,Z,r]=line[k];
      const next=line[Math.min(15,k+1)],prev=line[Math.max(0,k-1)];
      arc+=hypot(next[0]-X,next[1]-Y,next[2]-Z);
      const along=V().fromArray(next).sub(V().fromArray(prev)).normalize();
      const back=V().crossVectors(along,V().set(0,1,0)).normalize();
      const across=V().crossVectors(back,along);
      const fold=Math.exp(-(((arc-18)/3.8)**2))+(thumb?0:Math.exp(-(((arc-41)/4.6)**2)));
      for(let j=0;j<9;j++){
        const i=from/3+144*f+9*k+j;
        const a=2*PI*j/9;
        const u=r*cos(a),v=r*sin(a),dorsal=thumb?-sin(a):sin(a);
        put(3*i,X+across.x*u+back.x*v,Y+across.y*u+back.y*v,Z+across.z*u+back.z*v);
        stitch.setXYZW(i,Math.round(100*u/width),Math.round(100*arc/width),-1,Math.round(-2000-800*dorsal));
        const shade=1-.13*fold+.065*dorsal*ease(k,2,6);
        color.setXYZ(i,skin.x*(shade+.024*fold),skin.y*shade,skin.z*shade);
      }
    }
  }
  stitch.needsUpdate=color.needsUpdate=true;
  // Recover the exact palm frame, including forearm roll, from three
  // non-collinear points on its rigid grip. No previous frame is used.
  const a=from+9*12*3,b=a+9*3*16*3,c=from+9*8*3;
  const X=V(),Y=V(),Z=V(),p=V();
  function basis(array,matrix){
    p.fromArray(array,a);
    X.fromArray(array,c).sub(p).normalize();
    Y.fromArray(array,b).sub(p);
    Z.crossVectors(X,Y).normalize();
    Y.crossVectors(Z,X);
    return matrix.makeBasis(X,Y,Z).setPosition(p);
  }
  const origin=basis(bind,new T.Matrix4()).invert();
  const axes=new T.Matrix4().makeRotationX(PI/2).setPosition(x,y,z);
  origin.multiply(axes);
  origin.setPosition(p.setFromMatrixPosition(origin).multiplyScalar(.01));
  // Give the two overlapping surfaces one soft mound of muscle at
  // the base of the thumb. Compute the falloff once in the bind pose.
  const start=from+4*144*3;
  const mound=[];
  for(let i=g.from;i<g.to;i+=3){
    if(i===from)i=start;
    const X=10*(bind[i]-x)+11,Y=10*(bind[i+2]-z)-14,Z=-10*(bind[i+1]-y)+58;
    const weight=1-ease(hypot(X,Y,Z),18,31);
    if(weight>0)mound.push([i,V().set(X,Y-.22*Z,.74*Z-.22*Y).normalize(),weight]);
  }
  const n=actor.rig.normals,radial=V();
  const frame=new T.Matrix4(),pose=actor.afterPose;
  actor.afterPose=()=>{
    pose();
    basis(actor.rig.positions,frame).multiply(origin);
    prop.position.setFromMatrixPosition(frame);
    prop.quaternion.setFromRotationMatrix(frame);
    for(const [i,axis,w] of mound){
      radial.copy(axis).applyQuaternion(prop.quaternion);
      p.fromArray(n,i).lerp(radial,w).normalize().toArray(n,i);
    }
  };

  // Slide on the glass as she reads the wallet. The thumb turns at
  // its base, independent of the three anchors that drive the phone.
  const rest=bind.slice(start,g.to);
  return time=>{
    const u=(time/roles[73][0])%1;
    const turn=.31*hold(u,.341,.401,.436,.513);
    for(let i=0;i<rest.length;i+=3){
      const theta=turn*ease(Math.floor(i/27),1,5);
      const dx=rest[i]-x+1,dy=rest[i+2]-z-2;
      bind[start+i]=x-1+cos(theta)*dx-sin(theta)*dy;
      bind[start+i+2]=z+2+sin(theta)*dx+cos(theta)*dy;
    }
  };
}

export function transaction(actor,id) {
  const [period,action]=roles[id], primary=actor.obj.parent;
  const cashier=id===70||id===72,staff=id===80||id===81;
  const tall=actor.spec.man;
  const prop=cashier||id===78?purchase(actor,id):actor.obj.children.find(n=>n.isGroup);
  const show=cashier?register(actor,id===72,prop):id===73?phoneCase(prop):null;
  if(id===71)basket(prop);
  if(id===80)dispatch(actor);
  primary.userData.upgradeAction=action;
  const eyes=V(),target=V(),stranger=V(),aim=V(),v=V(),eye=V();
  const focus={ray:V(),studyArt:1,printedPoint:()=>aim};
  let revisit,read,press,fit,hips,nod,listen,voice,turn,lean,shift,tilt;
  const opposing=V();
  function orient(peer) {
    const a=stranger.copy(peer).sub(eye);
    const b=v.copy(target).sub(eye);
    const depth=1/((1-read)/a.length()+read/b.length());
    aim.copy(a.normalize()).lerp(b.normalize(),read).setLength(depth).add(eye);
  }
  if(id!==78)primary.userData.atCounter={
    partner:id^1,eyes,meet(peer){
      orient(opposing.set(-peer.x,peer.y,distance-peer.z));
      if(read<1)revisit();
    }
  };
  function linkEyes(mesh,project) {
    revisit=project;
    const {stitch}=actor.body.geometry.attributes;
    const eyesAt=[];
    for(let i=1;i<stitch.count;i++)if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)
      eyesAt.push(3*(i+25*6+12));
    const p=actor.rig.positions;
    actor.afterPose=()=>{
      project();
      eyes.fromArray(p,eyesAt[0]).lerp(v.fromArray(p,eyesAt[1]),.5);
    };
    mesh.spec.studioStep=(m,c,w,lateral,bank,twist,study,breath)=>
      groundedSteps(m,0,0,hips,bank,0,.85*press,breath,1,1,7,3,false);
  }
  function move(pose,t) {
    const u=(t/period)%1;
    const greet=hold(u,.018,.055,.091,.133);
    const scan=hold(u,.097,.191,.325,.433);
    const receipt=hold(u,.39,.492,.62,.722);
    const forward=hold(u,.086,.296,.74,.937);
    const till=hold(u,.418,.536,.664,.778);
    const thank=hold(u,.716,.774,.809,.862);
    const reply=hold(u,.868,.906,.937,.986);
    const beat=sin(t*1.35+id);
    const cap=hold(u,.48,.536,.559,.598);
    pose.look=null;pose.grip={};pose.pole={};
    lean=.046;shift=.011*beat;press=0;tilt=.015*beat;turn=0;
    read=0;listen=0;voice=0;nod=0;
    if(cashier) {
      const lift=hold(u,.087,.201,.331,.416)+hold(u,.759,.833,.898,.979);
      const x=-.278+.297*forward;
      prop.position.set(x,1.077+.002*scan+.044*lift,.454-.012*lift);
      prop.rotation.set(.057*lift,.107*(1-forward),0);
      prop.updateMatrix();
      pose.right=prop.position.toArray();
      pose.grip.right={axis:[0,cos(prop.rotation.x),sin(prop.rotation.x)]};
      pose.pole.right=[-.53,-1,-.41];
      pose.left=hand(1,t,.37*greet+.69*thank);
      show(u);
      read=scan+receipt;
      target.copy(prop.position);
      target.y-=.041;
      target.lerp(v.set(.221,id===72?1.241:1.179,.573),receipt);
      press=lift;
      nod=.63*reply+cap;
      voice=.72*greet+.79*thank;
      listen=reply;
      lean+=.077*read;
      shift+=.024*(2*forward-1);
      turn=.139*(2*forward-1);
    } else if(id===71) {
      const raise=hold(u,.207,.382,.611,.787);
      prop.position.set(.376+.018*raise,.795+.047*raise+.005*beat,.036+.012*beat);
      prop.rotation.x=.041*sin(1.63*t)+.067*raise;
      pose.left=prop.position.toArray();
      pose.grip.left={axis:[0,-sin(prop.rotation.x),cos(prop.rotation.x)]};
      pose.pole.left=[1,-.15,.009];
      pose.right=hand(-1,t,.63*reply);
      read=scan+receipt;
      target.set(.12,1.075,.63).lerp(v.set(-.221,1.189,.501),receipt);
      shift-=.021;turn=-.068*receipt;
      lean+=.084*receipt;
      press=.38+.53*raise;
      voice=.78*reply;listen=greet+thank;
      nod=.88*hold(u,.748,.787,.805,.835);
    } else if(id===73) {
      const watch=hold(u,.31,.394,.667,.759);
      const unlock=hold(u,.262,.391,.432,.529);
      // Tip the antenna towards the reader while the knuckles
      // stay clear of the terminal below it.
      const angle=-.17-.32*unlock+.304*till;
      prop.position.set(-.155-.073*till,1.142+.064*unlock-.006*till,.306+.178*till);
      pose.right=prop.position.toArray();
      pose.grip.right={axis:[0,cos(angle),sin(angle)]};
      pose.pole.right=[-.45,-1,-.54];
      pose.left=hand(1,t,.57*reply);
      target.set(-.222,1.249,.525).lerp(v.set(-.155,1.255,.30),unlock);
      read=watch;turn=-.092*watch;
      shift-=.022*till;press=till;lean+=.081*till;
      voice=.78*reply;listen=greet+thank;
      nod=hold(u,.756,.804,.818,.854);
      show(u);
    } else if(id===78) {
      const compare=hold(u,.383,.518,.696,.84);
      const raise=hold(u,.047,.206,.775,.935);
      const angle=-.203*raise+.028*beat;
      prop.position.set(-.157+.065*raise,1.149+.093*raise-.043*compare,.345+.062*raise);
      prop.rotation.set(angle,-.332*raise+.648*compare,0);
      prop.updateMatrix();
      pose.right=prop.position.toArray();
      pose.grip.right={axis:[0,cos(angle),sin(angle)]};
      pose.pole.right=[-.873,-1,-.38];
      pose.left=hand(1,t,.13*compare);
      target.set(0,.052,-.042).applyMatrix4(prop.matrix).lerp(v.set(.132,1.239,.475),compare);
      read=hold(u,.031,.181,.777,.923);
      press=raise;
      lean+=.055*compare;
      tilt+=-.083*raise+.129*compare;
      turn=.157*(compare-.5);
      nod=.79*hold(u,.626,.676,.689,.734);
    } else {
      const vendor=id===81;
      const first=hold(u,.071,.159,.371,.487);
      const second=hold(u,.42,.542,.754,.857);
      const lift=vendor?first:second;
      const touch=vendor?hold(u,.176,.233,.319,.363):hold(u,.541,.619,.691,.76);
      const trace=vendor?ease(u,.23,.32):ease(u,.616,.711);
      pose.right=[-.262+(.087+.034*trace)*lift,1.114-.039*touch,.242+.166*lift];
      pose.grip.right={axis:[1,-.063,-.276]};
      pose.pole.right=[-.36,-1,-.41];
      pose.left=hand(1,t,.67*(vendor?reply:greet));
      press=touch;
      read=hold(u,.073,.189,.726,.824);
      target.set(vendor?-.127:.127,1.0131,vendor?.466:.618);
      target.lerp(v.set(vendor?.127:-.127,1.0131,vendor?.618:.466),ease(u,.375,.514));
      lean+=.137*lift+.048*read;
      shift-=.036*lift;
      turn=-.16*lift+.042*(read-lift);
      nod=vendor?hold(u,.786,.823,.842,.884):hold(u,.316,.355,.364,.392);
      voice=vendor?.67*hold(u,.144,.204,.333,.402)+.74*reply:.69*greet+.81*hold(u,.458,.516,.727,.802);
      listen=vendor?greet+second:first+reply;
    }
    pose.bend=lean;
    pose.sway=0;
    hips=shift*100;
  }
  function animate(mesh,pose,time,face) {
    if(!fit) {
      fit=id===73?mobile(mesh,actor,prop):staff?pointAt(mesh,actor,()=>press)
        :pads(mesh,id===71?1:-1,id===71?1.5:4.2);
    }
    fit(id===73?time:press);
    eye.set(shift,mesh.head*.01-.079*lean,.08+.53*lean);
    orient(opposing.set(0,tall?1.525:1.59,distance-.083));
    const look=v.subVectors(aim,eye);
    const yaw=.84*atan2(look.x,look.z);
    const pitch=.85*atan2(-look.y,hypot(look.x,look.z));
    const bank=.017*sin(1.04*time+id)-.42*shift;
    const shoulder=.073+turn+.022*sin(.96*time+id);
    Object.assign(focus,{grin:.14+.271*listen+.17*voice-.071*read,focus:.09*read+.064*nod,
      accent:.15*voice+.079*listen-.119*read});
    face(time,{voice,listen,nod,emphasis:voice},null,0,focus);
    return {shoulder,bank,liveEyes:true,localTurn:yaw-shoulder+.029*sin(.79*time)+.087,
      localNod:pitch-.86*lean+.102*nod,tilt:tilt-.028*listen};
  }
  return {move,animate,linkEyes};
}
