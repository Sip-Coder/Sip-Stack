// Keep the articulated Village shoulder, wrist and feather fans. The Astra
// barn swallow shares their structure, scaled to its own 34 cm wingspan.
import * as T from 'three';
import {flock} from '../life/birds.js';
import {Shapes,ease} from './garden-shapes.js';

const {sin,cos,PI}=Math;
const species={
  Swallow:[0x18354c,0xe5c8a4,0x9f4932,0x292622,.17,24],
  Gull:[0x98a4ad,0xeee9d9,0xfaf8e9,0xe9aa3d,.257,9.7],
  Kingfisher:[0x137590,0xdd8644,0xf3e4c5,0x373333,.39,30],
  Finch:[0x81543b,0xe2bd8d,0xb2754c,0xb49168,.187,26],
  'Barn swallow':[0x182e49,0xf2e3c5,0xaa4a34,0x222732,.171,29.5]
};

function plumage(bird,name) {
  const [back,belly,throat,bill,tip]=species[name];
  const king=name==='Kingfisher', gull=name==='Gull', finch=name==='Finch';
  const body=new Shapes(),face=new Shapes(),eyes=new Shapes();
  const head=bird.getObjectByName('bird head');
  head.clear();
  head.position.set(0,.083,.192);
  body.oval(0,.005,.014,.145,.142,.264,belly,68,62);
  const dark=new T.Color(back),buffTone=new T.Color(belly),tone=new T.Color(),buff=new T.Color(throat);
  for(let k=0;k<body.p.length;k+=3) {
    const [x,y,z]=body.p.slice(k,k+3);
    body.p[k]*=1+.82*z;
    body.p[k+1]+=.031*Math.max(0,-z/.25)**2;
    tone.set(belly).lerp(dark,ease(y-.076*z+.003*sin(z*153),-.013,.058));
    if(!gull)tone.lerp(buff,ease(z,.184,.24));
    const shafts=.043*cos(115*x+137*z)+.054*cos(222*y+118*z);
    tone.multiplyScalar(1+shafts).toArray(body.c,k);
  }
  // Flank coverts overlap the leading cuff of the wing when swept aft.
  for(const s of [-1,1]) {
    body.oval(s*.119,.036,.006,.041,.055,.106,back,30,16);
    for(let j=0;j<6;j++){
      const a=j*.24,z=.048-.026*j;
      body.oval(s*(.144+.009*sin(a)),.066-.014*j,z,.007,.015,.063,
        new T.Color(back).lerp(buffTone,.077+.086*(j%2)),16,8);
    }
  }
  body.draw(bird,'Mantle');
  face.oval(0,0,0,.111,.113,.128,gull?throat:back,66,54);
  const light=new T.Color(king?0x57c3cd:0xf2d4a0);
  for(let k=0;k<face.p.length;k+=3){
    const x=Math.abs(face.p[k]),y=face.p[k+1],z=face.p[k+2];
    if(king) {
      face.p[k+1]*=1.117;
      face.p[k+2]-=.047*ease(y,.028,.1);
    }
    const brow=y-.038+.044*z;
    tone.set(gull?throat:back);
    if(!gull){
      tone.lerp(buff,(1-ease(y,-.057,-.022))*ease(z,-.051,.035));
      if(king||finch) {
        tone.lerp(light,.77*(1-ease(Math.abs(brow-.009),.003,.016))*ease(x,.023,.073));
        tone.multiplyScalar(.45+.55*ease(Math.abs(brow+.018),.004,.023));
        if(king)tone.lerp(light,.52*ease(y,.041,.107)*(.5+.5*sin(284*z+175*y)));
      } else tone.lerp(buff,ease(z,.079,.105)*(1-ease(y,.05,.083)));
      if(finch)tone.lerp(light,.64*ease(-y,.014,.073));
    }
    tone.multiplyScalar(1+.077*sin(184*y+96*z)*cos(48*x)).toArray(face.c,k);
  }
  // Separate mandibles with a dark gape line and a hooked gull tip.
  const width=finch?.058:.042,depth=finch?.047:.027;
  face.loft([[-.079,width,depth,0,.006],[-.122,width*.91,depth*.92,0,.003],
    [-tip*.88,.017,.011,0,-.006],[-tip,.002,.002,0,gull?-.029:-.013]],
    bill,24,0,([x,y,z])=>[x,z,-y]);
  for(const s of [-1,1]){
    face.rod([s*width*.924,-.003,.11],[s*.012,-.009,tip*.917],.0027,.0015,0x452e26);
    face.oval(s*width*.844,.009,.125,.004,.004,.011,gull?0x9a632e:0x17191a);
    if(gull)face.oval(s*.017,-.014,.214,.006,.008,.013,0xbc4731);
    const iris=gull?0xc1934c:king?0x453326:0x563323;
    eyes.oval(s*.102,.017,.039,.014,.025,.024,0x25211c,22);
    eyes.oval(s*.111,.017,.04,.009,.021,.019,iris,22);
    eyes.oval(s*.116,.019,.041,.006,.016,.015,0x0a0d11,24);
    eyes.oval(s*.121,.026,.048,.003,.004,.004,0xfffdea,12,8);
  }
  face.draw(head,'Crown and bill');
  // Compress eyes about the lid line instead of their local origin.
  const eye=eyes.draw(head,'Eyes',{roughness:.23});
  eye.geometry.translate(0,-.017,0);eye.position.y=.017;
  return {head,eye};
}

// The ankle stays above the same spot on the support while the body
// settles. Solve the two rigid links in profile, keeping the hock aft.
function articulatedLegs(feet,upper,lower,toes,hind,reach) {
  const tibia=upper.draw(feet,'Tibiotarsi'),tarsus=lower.draw(feet,'Tarsometatarsi');
  tarsus.geometry.translate(0,.043,.017);
  const front=toes.draw(feet,'Toes'),rear=hind===toes?null:hind.draw(feet,'Hind toes');
  front.geometry.translate(0,reach,0);
  if(rear)rear.geometry.translate(0,reach,0);
  const a=Math.hypot(.043,.017),b=Math.hypot(reach-.043,.017);
  const restA=Math.atan2(.017,.043),restB=Math.atan2(.017,reach-.043);
  return (load,open)=>{
    const d=reach-load,down=(d*d+a*a-b*b)/(2*d),back=Math.sqrt(a*a-down*down);
    tibia.rotation.x=Math.atan2(back,down)-restA;
    tarsus.position.set(0,-down,-back);
    tarsus.rotation.x=restB-Math.atan2(back,d-down);
    front.position.y=-d;
    if(rear) {
      rear.position.y=-d;
      front.rotation.x=-open;
      rear.rotation.x=open;
    }
  };
}

function foothold(bird,name) {
  const gull=name==='Gull', tone=gull?0xe3973e:name==='Kingfisher'?0xb65339:0x58433a;
  const toes=new Shapes(),support=new Shapes();
  // The Astra swallow stays aloft and keeps its single rigid leg mesh.
  const astra=name==='Barn swallow';
  const upper=astra?toes:new Shapes(),lower=astra?toes:new Shapes();
  const hind=gull||astra?toes:new Shapes();
  const reach=astra?.123:gull?.1228:.1215;
  for(const s of [-1,1]){
    const x=s*.058;
    upper.rod([x,0,0],[x,-.043,-.017],.017,.012,tone);
    lower.rod([x,-.043,-.017],[x,-reach,0],.012,.009,tone);
    if(!astra)lower.oval(x,-.043,-.017,.012,.012,.012,tone,10,6);
    for(const k of [-1,0,1,2]){
      const rear=k===2,dir=rear?-1:1;
      const spread=rear?0:k*(gull?.043:.031);
      let prev=[x,-reach,0];
      const length=rear?.034:k?.091:.112;
      for(let i=1;i<=5;i++){
        const f=i/5,t=1.611*f;
        // Leave room for the pad around the branch, tapering to the claw.
        const radius=astra?.052:.0545-.003*f;
        const next=[x+spread*f,gull?-reach-.001*f:-.176+radius*cos(t),
          dir*(gull?length*f:radius*sin(t))];
        (rear?hind:toes).rod(prev,next,.009-.00079*i,i===5?.001:.008-.00072*i,i===5?0x483423:tone,8);
        prev=next;
      }
      if(gull && !rear && k) {
        // A thin triangular web between adjacent digits.
        toes.loft([[0,.002,.002],[.076,.021,.003,k*.02],[.09,.004,.001,k*.036]],
          tone,8,0,([a,b,c])=>[x+a,-.127+c,b]);
      }
    }
  }
  const feet=astra?toes.draw(bird,'Toes'):new T.Group();
  if(!astra)bird.add(feet);
  feet.position.y=-.102;
  const bend=astra?null:articulatedLegs(feet,upper,lower,toes,hind,reach);
  if(gull){
    // Give the webbed foot a flat bearing surface out to the longest digit.
    support.loft([[-.29,.12,.038],[-.271,.128,.04],[.29,.128,.04]],0x916a4d,28,0,
      ([x,y,z])=>[y,(z>0?Math.min(.04,2.4*z):z)-.273,x]);
  }else {
    support.rod([-.33,-.278,0],[.335,-.278,0],.046,.046,0x805634,32);
    for(let k=-5;k<=5;k++){
      const x=.061*k;
      if(Math.abs(k)===1) continue;
      support.rod([x,-.278,0],[x+.009,-.278,0],.047,.0465,0x654429,20);
    }
    support.rod([.245,-.28,0],[.31,-.222,-.112],.023,.009,0x775033);
  }
  const perch=support.draw(bird.parent,'Perch');perch.scale.copy(bird.scale);perch.material.transparent=true;
  return {feet,perch,bend};
}

// Hop start, replant, height, maximum compression in bird-local units.
const step={
  Swallow:[3.22,3.56,.110,.019],
  Gull:[3.20,3.59,.104,.023],
  Kingfisher:[3.24,3.57,.107,.021],
  Finch:[3.26,3.55,.119,.016]
};
const press=(t,start,peak,end)=>ease(t,start,peak)*(1-ease(t,peak,end));

// life/birds builds alternating primary and covert strips, each seven
// rows of three vertices. Rotate around each shaft's own insertion.
// Bake the chord first so turning a narrow swallow fan preserves length.
function primaryFan(fan,side) {
  // Village clones share geometry with Original. Detach before any writes.
  const g=fan.geometry.clone();
  fan.geometry=g;
  g.scale(1,1,fan.scale.z);
  fan.scale.z=1;
  const {position,normal}=g.attributes;
  const rest=position.array.slice(),normals=normal.array.slice();
  const strips=[],width=21;
  for(let i=0;i<position.count;i+=width) {
    const root=new T.Vector3().fromBufferAttribute(position,i+1);
    const axis=new T.Vector3().fromBufferAttribute(position,i+width-2).sub(root).normalize();
    strips.push({i,root,axis,order:Math.floor(i/(2*width))/9,cover:(i/width)%2});
  }
  const v=new T.Vector3(),q=new T.Quaternion(),twist=new T.Quaternion(),up=new T.Vector3(0,1,0);
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  return (recovery,drive)=>{
    for(const {i,root,axis,order,cover} of strips) {
      // The outer primaries slot apart under load and turn edge-on
      // during recovery. Their shorter coverts stay close to the hand.
      const spread=(order-.5)*(.11*drive-.074*recovery);
      const angle=(cover?.28:1)*(.39-.24*order)*recovery;
      q.setFromAxisAngle(up,side*(.093*recovery+spread));
      q.multiply(twist.setFromAxisAngle(axis,side*angle));
      for(let j=i;j<i+width;j++){
        v.fromArray(rest,3*j).sub(root).applyQuaternion(q).add(root).toArray(position.array,3*j);
        v.fromArray(normals,3*j).applyQuaternion(q).toArray(normal.array,3*j);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

export function gardenBird(root,name) {
  const astra=name==='Barn swallow';
  if(astra)flock(root,{sceneKey:'village',kind:'swallow',count:1,center:[0,0,0],radii:[1,1],perch:[0,0,0]});
  const bird=root.children[0];
  if(astra)bird.scale.setScalar(.165);
  root.position.set(0,0,0);
  const parts=bird.children.filter(n=>n.isMesh);
  // The tail fan is the middle rigid part. Keep the flight surfaces
  // intact, replacing the low-detail face, feet and body in this copy.
  const tail=parts[1];
  bird.remove(parts[0],parts[2]);
  const {head,eye}=plumage(bird,name);
  const {feet,perch,bend}=foothold(bird,name);
  const wings=[-1,1].map(side=>{
    const wing=bird.getObjectByName('wing'+side),tip=bird.getObjectByName('wrist'+side);
    // The primaries are a separate fan on the handwing.
    return {side,wing,tip,fan:primaryFan(tip.children[1],side)};
  });
  const rate=species[name][5];
  const gull=name==='Gull';
  const [jump,land,height,depth]=step[name]||step.Swallow;
  const swallow=astra||name==='Swallow';
  const sweep=swallow?.41:gull?.15:.29;
  const cadence=1.68+.021*rate;
  const king=name==='Kingfisher',finch=name==='Finch';
  const settle=gull?.44:king?.29:finch?.18:.24;
  const breath=gull?2.3:king?3.04:finch?4.21:3.76;
  return t=>{
    const clock=(t+10)%27;
    const air=astra?1:ease(clock,7,8.2)*(1-ease(clock,24.7,26.8));
    const extend=astra?1:ease(clock,7,7.81)*(1-ease(clock,25.36,26.89));
    const hop=ease(clock,jump,land)*(1-ease(clock,10,11)),arc=sin(PI*hop);
    const launch=astra?0:ease(clock,7.46,8.2);
    const landing=astra?0:ease(clock,25.71,26.8);
    const rise=astra?1:launch*(1-landing);
    const effort=ease(sin(t*(astra?3.8:gull?.84:1.76)),-.38,.47);
    const coast=swallow?.52:.085;
    const force=air*(coast+(1-coast)*effort);
    const phase=t*rate;
    // The shoulders can unfold and beat before takeoff. Body roll, yaw
    // and heave only start once the support is moving away.
    const flight=air*rise;
    const bank=flight*(astra?-.248+.142*cos(1.53*t):.314*sin(.89*t));
    // Look, hold, then face the landing point before the sideways hop.
    // A kingfisher watches below for longer. A finch checks both sides.
    const watch=astra?0:ease(clock,0,.32)*(1-ease(clock,6.42,7));
    const look=at=>ease(clock,at,at+settle);
    const scan=-.41*look(.37)+(finch?1.02:.83)*look(1.47)
      -(finch?.61:.42)*look(2.46)+.28*look(3.93)-.53*look(finch?4.89:5.76);
    const glance=watch*ease(clock,4,4+settle)*(1-ease(clock,king?5.96:5.28,6.4));
    const quiet=watch*(1-arc);
    const inhale=quiet*sin(breath*t+.13*sin(1.39*t));
    head.position.y=.083+.003*inhale;
    const load=astra?0:depth*(press(clock,26.8,26.87,27)+press(clock,jump-.23,jump-.085,jump)
      +.76*press(clock,land,land+.075,land+.25)+press(clock,7,7.32,7.46));
    bird.position.set(bird.scale.x*(1-rise)*(ease(hop,.07,.93)-.5)*.113,
      bird.scale.y*(height*arc*(1-rise)+.031*force*rise*sin(phase-.8)-load),0);
    bird.rotation.set(.078*flight*cos(1.43*t),.376*flight*sin(.89*t-.51),bank,'YXZ');
    perch.position.y=-rise*bird.scale.y*.84;perch.visible=rise<.83;
    perch.material.opacity=1-ease(rise,.31,.83);
    // Unwrap the opposed digits before pitching the entire leg past
    // the branch. The gull keeps the web together as it lifts.
    // Reach forward on final approach, then settle to the planted angle
    // before the digits close. Departure retains the trailing tuck.
    const reach=astra?0:press(clock,25.71,26.44,26.8);
    const legPitch=gull?.26*arc:.68*arc*arc;
    feet.rotation.x=(gull?1.58:1.893)*rise-.43*reach+legPitch*(1-rise);
    bend?.(load,.42*ease(arc+rise*5,0,.72)*(1-ease(rise,.12,.44)));
    // Counter the torso pitch and roll while tracking the landing spot.
    const focus=astra?0:press(clock,24.7,26.6,27);
    head.rotation.set(.21*(1-air)+(king?.64:gull?.28:.48)*glance+.055*cos(4*t)*(1-quiet)-.72*bird.rotation.x+.13*focus,
      (watch*scan+.151*sin(2.41*t)*(1-watch)-.53*bank)*(1-.85*focus),
      -.88*bank+.069*sin(4*t)*(1-.9*quiet));
    eye.scale.y=1-.945*(1-focus)*ease(sin(t*cadence+.49+.021*rate+.19*sin(.83*t)),.984,1);
    tail.rotation.set(-.099+.071*force*sin(phase-.91),.31*bank,.17*bank);
    tail.scale.x=.88+.29*force+.23*(1-air);
    // Retract on the rising half-stroke. The outer feathers trail
    // the wrist, with a smaller sweep on the broad gull wing.
    const recovery=force*ease(cos(phase-.22),-.45,.92);
    for(const {side,wing,tip,fan} of wings){
      const fold=1-extend;
      const lift=.101+.693*force*sin(phase)-side*.16*bank;
      const tuck=sweep*recovery;
      fan(recovery,force*ease(-cos(phase-.22),-.45,.92));
      wing.position.x=side*(.084+.037*fold);
      wing.scale.set(1-.42*fold,1,1-.53*fold);
      wing.rotation.set(-1.09*fold+.099*force*cos(phase),side*(1.52*fold+.08*tuck),side*lift,'YXZ');
      tip.rotation.set(.057*force*cos(phase-.7),side*(.25*fold+tuck),side*(.27*force*sin(phase-.94)-.093));
    }
  };
}
