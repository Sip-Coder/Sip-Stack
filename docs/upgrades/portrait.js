import * as T from 'three';
import {lowerTravel} from './orbital-motion.js';
import {estateNape,flexNape} from './nape.js';
import {cornea} from './eye-detail.js';
import {relief} from './tour-features.js';
import {estateFinish} from './estate-finish.js';

const {sin, cos, abs, exp} = Math;
const ease = T.MathUtils.smoothstep;
const field = (x,y) => exp(-x*x-y*y);

// Coordinates are centimetres in the unposed head, origin between the eyes.
// Precompute expression weights once so we never integrate offsets over time.
export function expression(mesh,m,id) {
  const {V, head, groups, eyeRegions, eyes} = m;
  const {lower,upper,half,sweep,finish,afterPose}=relief(mesh,m,id);
  const rest = V.slice(0,groups[1].vert*3);
  const {color,astraSurface} = mesh.geometry.attributes;
  const weights = [];
  const complexion = [];
  for (let k=0;k<rest.length;k+=3) {
    const x=rest[k], u=abs(x), y=rest[k+1]-head, z=rest[k+2];
    if (z < 3.6 || y>4.3 || u>6.7) continue;
    if(eyes.some(([start,end])=>k>=start && k<end))continue;
    const corner = field((u-half)/1.43,(y+5.91)/1.31);
    const cheek = field((u-3.98)/1.92,(y+3.48)/1.62);
    const jaw = field(x/3.86,(y+8.36)/2.64);
    const brow = field((u-3.31)/2.32,(y-1.99)/.96);
    const pinch = field((u-1.54)/1.42,(y-1.46)/1.19);
    // One corner of the mouth leads slightly. The cheeks gather before
    // the corners rise, without lifting the nose or pulling the eyelids.
    const bias=Math.sign(x)*sin(3.197*id);
    const lift = (.409+.067*bias)*corner+.229*cheek;
    const nostril=field((u-1.35)/.69,(y+3.44)/.52);
    const seal=field(u/2.16,(y+6.17)/.61)*(y+6.17);
    const span=Math.max(0,1-(u/half)**2);
    const gape=k>=lower.from&&k<lower.to ? span : k>=upper.from&&k<upper.to ? -.173*span :
      ease(-y,5.91,7.32)*(1-ease(u,3.65,6.14));
    weights.push({k,dx:Math.sign(x)*.21*corner,lift,jaw,brow,pinch,nostril,seal,gape});
    if(id<36 && k<eyes[0][0]) {
      // The visitor base colours already include a deep nose shadow.
      // Ease its overlap with the studio key and gather a cheek fold
      // when smiling. Keep eyes, beard strands and cosmetics separate.
      const tip=field(x/2.35,(y+3.97)/.51);
      const fold=field((u-1.68+.33*(y+3.76))/.308,(y+5.24)/1.55);
      if(tip+fold+cheek>.012) {
        const j=k/3, base=1+.247*tip;
        complexion.push({j,cheek,fold,r:color.getX(j)*base,g:color.getY(j)*base,b:color.getZ(j)*base});
      }
    }
  }
  const irises=eyeRegions.map(({from,to,x,iris})=>{
    astraSurface.array.fill(4,from/3,to/3);
    return {from,to,x,ink:new T.Color(iris)};
  });
  // ISG poses the head inside a combined mesh. Estate workers already
  // rotate the entire head mesh, so their local frame stays at identity.
  const skullFrame=new T.Matrix3();
  const gaze=cornea(mesh,rest,head,irises,skullFrame);
  const tension=finish();
  const opening=mesh.geometry.attributes.eyeOpening;
  mesh.userData.gaze=gaze;
  opening.setUsage(T.DynamicDrawUsage);
  // The lids sweep from the top, meeting along a shallow arc. The iris
  // stays round behind them, disappearing progressively as the gap closes.
  function eyesAt(x,y,closed,distance) {
    gaze.set(x,y,closed);
    opening.clearUpdateRanges();
    for (const {from,to,x:center,ink} of irises) {
      // Converge gently on a near stem or handle. Only send the two
      // optical patches to the GPU, never a copy of the whole portrait.
      const near=1.2*center/Math.max(30,distance*100);
      opening.addUpdateRange(from,to-from);
      for (let k=from;k<to;k+=3) {
        opening.setX(k/3,rest[k]-center+near);
        const u=V[k]-center-x+near, v=V[k+1]-head-y;
        const r=Math.sqrt(u*u+v*v);
        const sclera=ease(r,.558,.632);
        const edge=ease(r,.471,.575);
        const iris=ease(r,.236,.327)*(1-.72*edge);
        const ray=sin(26*Math.atan2(v,u)+2*sin(r*23));
        const light=.67+.19*ray-.44*v;
        const glint=field((u+.149)/.082,(v-.173)/.076);
        const wet=.003+(.003+.82*glint)*(1-sclera);
        const shade=(1-.39*ease(V[k+1]-head,.12,.57))*(1-.91*closed);
        const base=shade*sclera*(.566-.23*ease(abs(u),.61,1.49));
        const ring=shade*iris*light*(1-sclera);
        color.setXYZ(k/3,base*.96+ring*ink.r+wet,base*.86+ring*ink.g+wet,base*.79+ring*ink.b+wet);
      }
    }
    opening.needsUpdate=true;
    color.needsUpdate=true;
  }
  // Each museum visitor starts partway through its source track.
  // Avoid a frozen mid-blink when the user requests reduced motion.
  const period=10.92+.13*(id%7);
  const start=id<36?id*3.15+.81:0;
  const phase=(start+id*1.761)%period;
  const shift=[1.91,6.39,9.5].some(b=>phase>b-.18&&phase<b+.29)?.5:0;
  function emote(time,x,y,smile,effort,interest,distance){
    // A fast downstroke and a slower reopening. Pauses vary by identity.
    const t=(time+id*1.761+shift)%period;
    const pulse = d=>ease(d,0,.081)*(1-ease(d,.093,.227));
    const blink=pulse(t-1.91)+pulse(t-6.39)+pulse(t-9.5);
    const glance=Math.tanh(6*sin(time*1.71+id*3.2+.36*sin(time*1.58)));
    const smileClose=(id<36?.16:.074)*smile;
    const squeeze=.092*effort+smileClose+.14*ease(-y,.03,.30)+(id<36?.055:0);
    const close=1-(1-squeeze)*(1-blink);
    const breath=.5+.5*sin(1.79*time+id);
    // Discovery parts the lips briefly. Under load they narrow first,
    // then admit a breath. Neither gesture turns into idle speech.
    const part=.021+.379*ease(smile,.19,.861)+.17*ease(interest,.22,.84)+
      .17*ease(effort,.32,.92)*ease(breath,.51,.96);
    tension.set(smile,interest,close,effort);
    for(const {k,dx,lift,jaw,brow,pinch,nostril,seal,gape} of weights){
      V[k]=rest[k]+dx*smile;
      let h=rest[k+1]+lift*smile-.107*jaw*interest+.21*brow*interest-.18*pinch*effort;
      // Compress the lips under load, flare the nostrils on inhalation
      // and let one brow lead a small questioning lift.
      V[k]+=Math.sign(rest[k])*(nostril*(.041*breath+.067*effort)-.049*pinch*effort);
      h+=.077*brow*Math.sign(rest[k])*interest-.34*effort*seal-.048*jaw*breath;
      V[k+1]=h-part*gape;
      V[k+2]=rest[k+2]+.17*lift*smile+.035*jaw*interest-.078*part*Math.max(0,gape);
    }
    const bottom=lowerTravel(close,smileClose,blink,.245);
    for(const lid of sweep) lid(close,bottom);
    for(const {j,cheek,fold,r,g,b} of complexion) {
      const warmth=.088*cheek*smile, shadow=1-.126*fold*smile;
      color.setXYZ(j,r*(shadow+warmth*.4),g*(shadow-warmth),b*(shadow-.57*warmth));
    }
    eyesAt(x+.019*glance,y+.013*sin(time*2.2+id),close,distance);
  }
  const nape=id<36?flexNape(mesh,m,skullFrame):null;
  emote.afterPose=()=>{nape?.();afterPose();};
  return emote;
}

const crew = [
  ['picker',0,'straw'],['carrier',1,'straw'],['press',3,'cap'],['path',4],
  ['garden',0,'straw'],['pour',2],['hall',1,'straw'],['stir',2],
  ['cellarWalk',3,'cap'],['cellar',4]
];
const skin=[0xb47756,0x864e34,0xd59775,0xaa6949,0xc58c68];
const hair=[0x3a2722,0x241d1c,0x5a3427,0x2c211e,0xbcb5a8];

export function estatePortrait(createPortrait,key) {
  const id=Number(key.slice(5))-1;
  const [role,style,hat]=crew[id];
  const m=createPortrait({role,man:style!==2,hat,glasses:id===3||id===8,skin:skin[style],hair:hair[style]});
  const geo=new T.BufferGeometry();
  const position = new T.BufferAttribute(new Float32Array(m.V.length),3).setUsage(T.DynamicDrawUsage);
  const color = new T.BufferAttribute(new Float32Array(m.V.length),3);
  const surface = new T.BufferAttribute(new Float32Array(color.count),1);
  const source=new T.BufferAttribute(m.colors,3,true), ink=new T.Color();
  for(let i=0;i<source.count;i++)ink.fromBufferAttribute(source,i).convertSRGBToLinear().toArray(color.array,3*i);
  for(const [i,g] of m.groups.entries()) {
    const type=g.name==='Portrait'?0:g.name==='Hair'?3:g.name==='Spectacles'?5:1;
    const end=m.groups[i+1]?.vert ?? color.count;
    surface.array.fill(type,g.vert,end);
    if(g.name==='Sun hat' && (role==='picker'||role==='carrier')) {
      // A rolled front edge keeps the wearer's downward field of view
      // open. Deform only the woven brim, including its bound edge.
      const normal=new T.Vector3();
      const height=role==='picker'?2.42:1.32;
      for(let k=g.vert*3;k<end*3;k+=3) {
        const u=T.MathUtils.clamp((m.V[k+2]-11.7)/5.4,0,1);
        m.V[k+1]+=height*u*u;
        normal.fromArray(m.N,k);
        normal.z-=normal.y*2*height*u/5.4;
        normal.normalize().toArray(m.N,k);
      }
    }
  }
  geo.setIndex(new T.BufferAttribute(m.indices,1));
  geo.setAttribute('color',color);
  geo.setAttribute('normal',new T.BufferAttribute(m.N,3));
  geo.setAttribute('position',position);
  geo.setAttribute('astraSurface',surface);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.66,side:T.DoubleSide}));
  mesh.name='Estate portrait';
  mesh.matrixAutoUpdate=false;
  const emote=expression(mesh,m,id+36);
  estateFinish(mesh,m,role,skin[style]);
  // Marker only. It contributes no geometry to the framing bounds.
  const grip=new T.Object3D();
  const basis=new T.Matrix4(), body=new T.Matrix4();
  const axis=()=>new T.Vector3();
  const origin=axis(), Z=axis();
  // Work in the same actor-local frame as the arm solver. Pitch and yaw
  // pivot at the neck, not at the pupils. A fixed eye-to-neck offset keeps
  // the face, hair, glasses and hat together as the worker turns.
  const neck=axis(), target=axis(), optical=axis(), look=axis(), v=axis();
  const rotate=new T.Euler(0,0,0,'YXZ');
  const {clamp}=T.MathUtils;
  const walking=[3,4,6,8].includes(id), carrier=role==='carrier';
  const side=id%2?-1:1;
  const beat=(t,start,rise,hold,end)=>ease(t,start,rise)*(1-ease(t,hold,end));
  mesh.userData.estateRole=role;
  mesh.userData.attention=target;
  let effort=0, tilt=0;
  function socket(H,lower,force,bend,midpoint,subject) {
    if (midpoint) {
      grip.name='Estate grip';
      grip.position.fromArray(midpoint);
    }
    if (subject) target.fromArray(subject);
    neck.fromArray(H(0,.043));
    Z.fromArray(H(0,.043,1)).sub(neck);
    effort=Math.min(1,lower+force*.74+.45*bend);
    tilt=bend*.81;
  }
  const nape=estateNape(mesh,skin[style],style!==2);
  socket.collar=nape.collar;
  function pose(t,world) {
    body.fromArray(world);
    if (grip.name) grip.position.applyMatrix4(body);
    neck.applyMatrix4(body);
    Z.transformDirection(body);
    const cycle=(t+id*1.61)%8.8;
    const notice=beat(cycle,1.12,1.68,2.48,3.27);
    const greet=beat(cycle,1.47,2.18,2.83,3.97);
    const load=carrier?beat(cycle,4.89,5.84,6.24,7.17):0;
    const turn=(walking||carrier)?side*notice:0;
    if(walking||carrier) {
      // Check the route, glance to one side, then acknowledge someone
      // there. The carrier also looks down at the grapes between strides.
      target.set(.28*sin(.93*t+id)+1.82*turn,1.48+.1*notice,3.11);
      if (carrier) {
        v.copy(grip.position); v.z+=.184;
        target.sub(neck).normalize().lerp(v.sub(neck).normalize(),load)
          .setLength(3.1-load*2.36).add(neck);
      }
    } else target.applyMatrix4(body);

    // Sight line through the centre of the eye sockets. Reserve a few
    // degrees for the eyes to move independently of the head. The head
    // turns through a smaller arc than the paddle sweeps across the vat.
    v.subVectors(target,neck);
    const wantYaw=Math.atan2(v.x,v.z);
    const wantPitch=Math.atan2(-v.y,Math.hypot(v.x,v.z))+Math.asin(.074/Math.max(.1,v.length()));
    const restPitch=Math.asin(-Z.y);
    const restYaw=Math.atan2(Z.x,Z.z);
    const yaw=role==='stir'?wantYaw-.324*Math.tanh(wantYaw*2.15)
      :wantYaw-.152*Math.tanh((wantYaw-restYaw)*2.85);
    const nod=(walking||carrier)?.057*beat(cycle,1.66,1.88,1.92,2.24):0;
    // A close valve knob needs more of the turn to come from the neck.
    const reserve=role==='cellar' ? .12 : (role==='picker'||carrier) ? .198 : .163;
    const pitch=clamp(wantPitch-reserve*Math.tanh((wantPitch-restPitch)*3.21)+nod,-.28,.71+tilt);
    const roll=-.115*yaw+.017*sin(1.91*t+id)+.039*turn;
    basis.makeRotationFromEuler(rotate.set(pitch,yaw,roll));
    origin.set(0,.074,.018).applyMatrix4(basis).add(neck);
    mesh.matrix.copy(basis).setPosition(origin);
    mesh.matrixWorldNeedsUpdate=true;
    nape.pose(body);
    optical.set(0,0,.067).applyMatrix4(mesh.matrix);
    look.subVectors(target,optical).transformDirection(basis.transpose());

    // Release a furrow as the work eases. In service the smile arrives
    // with the wine, while the stirrer squints on the outward stroke.
    const serve=role==='pour'?beat(t%5.3,.75,1.87,3.15,4.5):0;
    const attention=walking||carrier ? notice : .31+.19*sin(t*1.1855+id);
    const exert=clamp(effort+(role==='stir'?.29+.19*sin(t*1.08):.18*load),0,1);
    const smile=walking||carrier ? .07+.79*greet : .21+.46*serve-.43*exert+.058*sin(t*1.42+id);
    emote(t,clamp(1.2*look.x,-.418,.418),clamp(1.2*look.y,-.323,.306),
      smile,exert,attention+.17*sin(t*2.13+id),optical.distanceTo(target));
    for(let i=0;i<m.V.length;i+=3){
      position.setXYZ(i/3,m.V[i]*.01035,(m.V[i+1]-m.head)*.01,m.V[i+2]*.01);
    }
    position.needsUpdate=true;
    emote.afterPose();
  }
  return {mesh,grip,socket,pose};
}
