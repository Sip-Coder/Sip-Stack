import {tourShoes} from './feet-shoes.js';
import {wristBlend} from './joint-blend.js';
import {scarfMotion} from './museum-scarf.js';
import {museumPack} from './museum-pack.js';
import {museumPace} from './museum-pace.js';
import {visitorStride} from './visitor-stride.js';
import {museumHands} from './museum-hands.js';
import {expression} from './portrait.js';
import * as T from 'three';

// Label the original pattern pieces once, in their unposed coordinates.
// The visitor renderer reuses one draw for the entire body including props.
function tailor(mesh,{V, N, groups, man, spec}) {
  const rest = Float32Array.from(V,x => .01*x);
  const surface = new Float32Array(V.length/3);
  for (const g of groups) {
    const n = g.name;
    const kind = /Hair/.test(n) ? 3 : /Spectacles|^Brass/.test(n) ? 5 :
      /Hand|Portrait|Neck|Forearm/.test(n) ? 0 : /Folded guide/.test(n) ? 9 :
      /bag|backpack|belt|^Leather/.test(n) || g.shoe ? 2 : /Cuff/.test(n) ? 12 :
      /Sleeve/.test(n) ? 11 : /coat|sweater|jacket/.test(n) ? 13 : 1;
    surface.fill(kind,g.from/3,g.to/3);
    if (kind >= 11) {
      for (let i=g.from; i<g.to; i+=3) {
        // Map shoulder embroidery at the same distance below the seam.
        rest[i+1] -= man ? .06 : 0;
        if (kind!==12) {
          // Gather the sleeve into the armhole and ease the hem over the belt.
          const u = rest[i+1], sleeve = kind===11;
          // Taper the loose inside fold towards the elbow. Keep the
          // sleeve attachment, turned cuff and guide grip in place.
          if(sleeve && !g.held){
            const inside=1-ease(Math.abs(rest[i]),man?.206:.179,man?.251:.224);
            V[i]+=g.side*.87*inside*Math.exp(-(((u-1.066)/.105)**2));
          }
          const d = (u - (sleeve ? 1.257 : 1.063))/.058;
          const fold = .0036*Math.exp(-d*d)*Math.sin(d*7 + rest[i]*40);
          for (let k=0;k<3;k++) V[i+k] += 100*fold*N[i+k];
        }
      }
    }
  }
  mesh.geometry.setAttribute('labRest',new T.BufferAttribute(rest,3));
  mesh.geometry.setAttribute('astraSurface',new T.BufferAttribute(surface,1));
  mesh.material.userData.cut = spec.style;
}

const {sin,cos,PI}=Math;
const {clamp,lerp,smoothstep:ease}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));

// The guide readers bow well past the walking pose. Ease the front
// of each collar as the chin drops, keeping all trim and rolled edges
// on their fabric and leaving the nape at full height. Units are cm.
function collar({V,N,groups,man}) {
  const knit=groups.some(g=>g.name==='Jacquard sweater');
  const points=[];
  const slope=t=>6*t*(1-t);
  for(const g of groups) {
    if(!/sweater|coat|scarf/i.test(g.name))continue;
    for(let i=g.from;i<g.to;i+=3) {
      const y=V[i+1],z=V[i+2];
      const u=clamp((y-(man?141:135))/8.8,0,1),v=clamp((z+5)/10,0,1);
      if(!u||!v)continue;
      const h=ease(u,0,1),front=ease(v,0,1);
      points.push({i,x:V[i],y,z,a:N[i],b:N[i+1],c:N[i+2],weight:h*front,
        dy:slope(u)*front/8.8,dz:slope(v)*h/10});
    }
  }
  return nod=>{
    // High Jacquard ribs can fold further than a lined coat facing.
    const pressure=ease(nod,.01,.72);
    const drop=knit?.81+1.65*pressure:.86*pressure;
    // A lowered knit meets a broader section of neck. Flare it a
    // little to the sides and let the folded edge roll forward.
    const roll=knit?.30*drop:0,spread=knit?.031*drop:0;
    for(const {i,x,y,z,a,b,c,weight,dy,dz} of points) {
      V[i]=x*(1+spread*weight);
      V[i+1]=y-drop*weight;
      V[i+2]=z+roll*weight;
      // Inverse transpose of the local compression, from the rest pose.
      const nx=a/(1+spread*weight);
      const dot=(x*spread*nx-drop*b+roll*c)/(1-drop*dy+roll*dz);
      const ny=b-dy*dot,nz=c-dz*dot;
      const scale=1/(Math.hypot(nx,ny,nz)||1);
      N[i]=nx*scale;N[i+1]=ny*scale;N[i+2]=nz*scale;
    }
  };
}

// The reverse of the folded paper is a 17 x 25 grid in bind centimetres.
// Read across the printed lines on the bent sheet, from the reader's left.
// Carry is the elbow rotation also applied to the thumb, fingers and paper.
function leaflet(m) {
  const base=m.groups.find(g=>g.name==='Folded guide').vert+17*25;
  const v=new T.Vector3(), row=new T.Vector3(), next=new T.Vector3();
  const point=(k,u,out)=>out.fromArray(m.V,3*k).lerp(v.fromArray(m.V,3*k+3),u);
  return (u,y,carry,out)=>{
    const x=16*u, z=24*y, i=Math.floor(x), j=Math.floor(z), a=base+17*j+i;
    point(a,x-i,row);
    point(a+17,x-i,next);
    out.copy(row).lerp(next,z-j);
    const elbow=107.3+(m.man?6:0);
    const h=out.y-elbow, d=out.z-1.3;
    out.y=elbow+cos(carry)*h+sin(carry)*d;
    out.z=1.3+cos(carry)*d-sin(carry)*h;
  };
}

export function museumStudy(mesh) {
  const spec=mesh.userData.wardrobe;
  delete mesh.userData.wardrobe;
  const {reader,id,style,man}=spec;
  const wide=!reader && id%4<2, side=reader||!(style%2)?1:-1;
  const pace=(id*17%29)/28, curiosity=(id*11%31)/30, quiet=(id*7%13)/12;
  const beat=.028*(pace-.5);
  const read=u=>hold(u,0,.174+beat,.326+beat,.49)+hold(u,.567,.718+beat,.831+beat,1);
  const study=u=>hold(u,0,.21+beat,.76+beat,1);
  const focus=reader?read:study;
  spec.studioStep = visitorStride;
  const pause=(reader?4.4:wide?3.7:2.85)+((id*11)%9)*.11;
  spec.studioTiming = museumPace(id,pause,focus);
  mesh.userData.studioTiming = spec.studioTiming;
  mesh.userData.upgradeAction=reader ? 'Compare the guide with the artwork' :
    wide ? 'Follow the artwork across the wall' : 'Pause for a closer look';
  const ray=new T.Vector3(), page=new T.Vector3(), direction=new T.Vector3();
  const xAxis=new T.Vector3(1,0,0), yAxis=new T.Vector3(0,1,0), zAxis=new T.Vector3(0,0,1);
  let blend, hands, handPhase, emote, guide, fit, scarf, pack, carryPhase;
  spec.studioPose=(m,t,walk,cycle,action)=>{
    if(!emote) {
      tailor(mesh,m);
      tourShoes(mesh,m);
      scarf=scarfMotion(m);
      if(spec.pack)pack=museumPack(mesh,m);
      if(reader)fit=collar(m);
      emote=expression(mesh,m,id);
      hands=museumHands(mesh,m);
      blend=wristBlend(m.groups,mesh.geometry);
      if(reader) guide=leaflet(m);
    }
    const stride=2*PI*cycle, u=action.progress, look=action.studyArt;
    const f=sin(.79*t), g=sin(1.39*t+.64);
    const across=wide?hold(u,.275+beat,.638+beat,.755,.98):0;
    const detail=!reader&&!wide?hold(u,.195,.366+beat,.523+beat,.86):0;
    const compare=reader?hold(u,.331+beat,.486,.568,.715+beat):0;
    const examined=reader?compare:wide?across:detail;
    // Let the weight settle, then turn the shoulders, keeping a relaxed
    // counter-swing in the unoccupied arm. No elbow or wrist offsets are
    // added to the hand holding the leaflet.
    const settle=side*(look*(reader?.085:.218)-.317*across+.158*compare);
    // The base rig already counter-rotates the chest and swings each arm.
    // Keep the shoulder close to that arc. Let the upper arm trail it and
    // the forearm follow in turn, without adding a second full swing.
    const shoulder=settle+.009*walk*cos(stride-1.12);
    const tilt=side*(.028*sin(t*1.03+id)+(.039+.071*curiosity)*detail-.038*compare);
    const bank=.035*side*look+.005*walk*sin(stride-.3);
    const carry=reader?-.106+.379*hold(u,.002,.163,.832,.999)-.142*compare
      +.016*sin(2.19*t+id)+.023*walk*cos(stride-1.03):0;
    const gesture=hold(u,.298+beat,.47,.654,.864);
    const elbow=-.111-.093*pace-(.333+.306*curiosity)*detail-.181*compare
      -.016*walk*cos(stride-.77)-.113*gesture;
    const swing=walk*((.212+.018*pace)*cos(stride-.428)-.251*cos(stride-.31))-.053*gesture;
    // The gaze moves ahead of the neck. Aim at the guide from the
    // pivot below the eyes, accounting for the shoulder turn.
    const height=3+(reader?5.7*look:0);
    // Integrate a short smooth acceleration and deceleration around
    // a steady middle speed. Both acceleration and speed finish at zero.
    const sweep=(a,b)=>{
      const p=clamp((u-a)/(b-a),0,1), q=Math.min(p,1-p), r=.393, v=q/r;
      const step=(v<1 ? r*v*v*v*(1-.5*v) : q-.5*r)/(1-r);
      return p<.5?step:1-step;
    };
    const arc=(a,b,c,d)=>sweep(a,b)*(1-sweep(c,d));
    const forward=.121*sin(.91*t+id*2.4);
    const level=.047+.021*sin(1.21*t+id);
    const wall=side*(.49+.213*curiosity), high=-(.098+.188*pace);
    const headYaw=yaw=>yaw-.164*Math.tanh(yaw*2.24);
    const headPitch=pitch=>pitch-.199*Math.tanh(pitch*2.51);
    let neck, bow;
    if(reader) {
      const second=u>.52;
      const line=clamp((u-(second?.714:.156)-beat)/(second?.126:.184),0,1);
      const scan=.33*(ease(line,.12,.2)+ease(line,.38,.46)+ease(line,.71,.79));
      // Below the thumb, the visible line ends at the middle fold.
      const px=second?.476-.211*scan:.82-.51*scan;
      const py=.787-.043*(second?5+id%2:Math.floor(id/3)%3);
      guide(px,py,carry,page);
      page.y-=m.head-height;
      page.z+=.57;
      page.applyAxisAngle(zAxis,-tilt);
      // Only the eyes track each word. Use the centre of the line at
      // reading height for the neck, even while the page is being raised.
      guide(second?.37:.57,py,.273+.016*sin(2.19*t+id),direction);
      direction.y-=m.head-8.7;
      direction.z+=.57;
      direction.applyAxisAngle(zAxis,-tilt);
      const pageYaw=Math.atan2(direction.x,direction.z);
      const span=direction.length();
      const pageNod=Math.asin(-direction.y/span)+Math.asin(8.7/span);
      // The line switches while the neck is fully turned to the wall.
      const room=1-arc(0,.208+beat,.798+beat,1);
      const painting=arc(.297+beat,.516,.524,.752+beat);
      const paper=1-room-painting;
      neck=headYaw(forward)*room+headYaw(pageYaw)*paper+headYaw(wall-.158)*painting;
      bow=headPitch(level+3/266)*room+headPitch(pageNod)*paper+headPitch(high+3/266)*painting;
      // Interpolate sight angles and inverse distance separately. The
      // two holds still target the moving paper at the printed line.
      const track=hold(u,0,.174+beat,.326+beat,.472)+hold(u,.541,.718+beat,.831+beat,.986);
      const art=hold(u,.21,.30,.75,.80);
      const yaw=lerp(lerp(forward,wall-settle,art),Math.atan2(page.x,page.z),track);
      const nod=lerp(lerp(level,high,art),Math.asin(-page.y/page.length()),track);
      const range=1/lerp(1/266,1/page.length(),track);
      ray.set(sin(yaw)*cos(nod),-sin(nod),cos(yaw)*cos(nod)).multiplyScalar(range);
    } else {
      const glance=hold(u,.202,.319,.398,.542);
      const yaw=lerp(forward,wall,look)-side*(.807+.244*pace)*across+.092*side*glance-settle;
      const pitch=lerp(level,high,look)+.175*detail+.139*across;
      ray.set(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(266).applyAxisAngle(zAxis,-tilt);
      // The eyes move between nearby details while the neck follows
      // a broader path and dips gently in recognition.
      const art=arc(0,.297+beat,.688+beat,1);
      const pan=wide?arc(.275+beat,.668+beat,.699,1):0;
      const studyLow=wide?0:arc(.202,.409+beat,.526+beat,.897);
      const dip=arc(.49+beat,.651+beat,.668+beat,.861+beat);
      neck=headYaw(lerp(forward,wall-.218*side,art)-side*(.49+.244*pace)*pan
        +.042*side*arc(.201,.356,.377,.574));
      bow=headPitch(lerp(level,high,art)+.175*studyLow+.139*pan+3/266)
        +(.021+.042*curiosity)*dip;
    }
    // Counter the upper torso turn and incline during a step. A small
    // amount of movement still follows each footfall.
    const localTurn=neck-.075*walk*cos(stride-.54);
    const localNod=clamp(bow-walk*(.039+.009*sin(2*stride)),-.35,.877);
    fit?.(localNod);
    scarf?.(action.elapsed);
    handPhase=[t,walk,cycle,study(u)];
    if(pack)carryPhase={walk,cycle,progress:u,nod:localNod};
    direction.copy(ray).applyAxisAngle(yAxis,-localTurn).applyAxisAngle(xAxis,-localNod);
    direction.y-=height;
    direction.z-=7.27;
    const range=direction.length();
    direction.setLength(1.2);
    // A brief brow lift precedes recognition. Reactions differ in onset
    // and strength, with a small pursing of the lips while concentrating.
    const lift=hold(u,.135+beat,.261,.312,.494);
    const recall=hold(u,.495+beat,.605,.721,.857);
    // Some visitors smile on recognising a detail. Others narrow the
    // eyes to study it, then lift a brow as they compare the two works.
    const reflective=id%5===1||id%5===3;
    const delight=hold(u,.395+beat,.589+beat,.732,.945);
    const smile=.083+.097*quiet+.057*sin(t*1.79+id)
      +(.23+.465*quiet)*delight-.164*look*(1-examined)-(reflective?.245*recall:0);
    const interest=.12*sin(1.41*t+id)+(.42+.36*pace)*lift+.34*examined+(reflective?.42*recall:0);
    const focusEffort=(reader?.58:.43)*look*(1-.61*delight)+(reflective?.33*gesture:0);
    emote(t,clamp(direction.x,-.422,.422),clamp(direction.y,-.335,.316),
      smile,focusEffort,interest,range*.01);
    return {liveEyes:true,shoulder,bank,localTurn,localNod,tilt:tilt-(man?-.044:.062),
      carry:reader?carry-(man?.11:.105)*g-.048*f:0,elbow,swing};
  };
  const pose=mesh.userData.animate;
  mesh.userData.animate=seconds=>{
    pose(seconds);
    emote.afterPose();
    pack?.(carryPhase);
    hands(...handPhase);
    blend();
  };
  mesh.userData.animate(0);
}
