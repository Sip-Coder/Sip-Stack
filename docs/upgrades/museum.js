import {visitorStride} from './visitor-stride.js';
import {expression} from './portrait.js';
import {makeEar, tintEar, faceSpan, seatPinna} from './human-ear.js';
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
  spec.studioTiming = {
    ramp:.27+.06*(id%3), walk:4.43+((id*7)%13)*.108,
    pause:(reader?4.4:wide?3.7:2.85)+((id*11)%9)*.11, focus
  };
  mesh.userData.studioTiming = spec.studioTiming;
  mesh.userData.upgradeAction=reader ? 'Compare the guide with the artwork' :
    wide ? 'Follow the artwork across the wall' : 'Pause for a closer look';
  const ray=new T.Vector3(), page=new T.Vector3(), direction=new T.Vector3();
  const xAxis=new T.Vector3(1,0,0), yAxis=new T.Vector3(0,1,0), zAxis=new T.Vector3(0,0,1);
  let emote, guide, fit;
  spec.studioPose=(m,t,walk,cycle,action)=>{
    if(!emote) {
      tailor(mesh,m);
      if(reader)fit=collar(m);
      emote=expression(mesh,m,id);
      visitorEars(mesh,m);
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
    const shoulder=settle + .047*walk*cos(stride-.8);
    const tilt=side*(.028*sin(t*1.03+id)+(.039+.071*curiosity)*detail-.038*compare);
    const bank=.035*side*look+.022*walk*sin(stride-.3);
    const carry=reader?-.106+.379*hold(u,.002,.163,.832,.999)-.142*compare
      +.016*sin(2.19*t+id)+.034*walk*cos(stride-.92):0;
    const gesture=hold(u,.298+beat,.47,.654,.864);
    const elbow=-.117-.112*pace-(.333+.306*curiosity)*detail-.181*compare
      -.086*walk*cos(stride-.77)-.113*gesture;
    const swing=.061*walk*cos(stride-.6)-.053*gesture;
    // The gaze moves from printed line to printed line or to a second
    // detail in the painting. The torso moves less than the neck, and
    // the eyes arrive before either settles.
    const checking=reader?compare:look;
    const prior=Math.max(0,u-.062/spec.studioTiming.pause);
    const lead=checking-(reader?hold(prior,.331+beat,.486,.568,.715+beat):study(prior));
    const dip=look-focus(prior);
    const fixed=reader?0:hold(u,.245,.318,.405,.49);
    const scan=sin(.91*t+id*2.4);
    const yaw=side*((.49+.213*curiosity)*checking-(.807+.244*pace)*across
      +.092*fixed)-settle+.121*scan*(1-study(u));
    const pitch=(.047+.021*sin(1.21*t+id))*(1-study(u))
      -(.098+.188*pace)*checking+.175*detail+.139*across;
    const height=3+(reader?5.7*look:0);
    ray.set(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch));
    let distance=266, textOffset=0;
    if(reader) {
      const second=u>.54;
      const line=clamp((u-(second?.714:.156)-beat)/(second?.126:.184),0,1);
      const scan=.33*(ease(line,.12,.2)+ease(line,.38,.46)+ease(line,.71,.79));
      // Below the thumb, the visible line ends at the middle fold.
      const px=second?.476-.211*scan:.82-.51*scan;
      const py=.787-.043*(second?5+id%2:Math.floor(id/3)%3);
      // Let the eyes do the scanning. Keep the neck near the middle
      // of the line instead of nodding in sync with each short fixation.
      guide(px,py,carry,page);
      guide(second?.37:.57,py,carry,direction);
      textOffset=look*(Math.atan2(page.x,page.z+.57)-Math.atan2(direction.x,direction.z+.57));
      page.y-=m.head-height;
      page.z+=.57;
      distance=1/lerp(1/distance,1/page.length(),look);
      ray.lerp(page.normalize(),look).normalize();
    }
    ray.multiplyScalar(distance).applyAxisAngle(zAxis,-tilt);
    const turn=Math.atan2(ray.x,ray.z);
    const nod=Math.atan2(-ray.y,Math.hypot(ray.x,ray.z))+Math.asin(height/distance);
    const resolve=reader?0:hold(u,.54+beat,.62+beat,.64+beat,.776+beat);
    const nodDepth=.025+.065*curiosity;
    const localTurn=turn-.164*Math.tanh(turn*2.24)-.05*walk*cos(stride-.54)
      -.55*textOffset-.357*lead*side;
    const localNod=clamp(nod-.199*Math.tanh(nod*2.51)+nodDepth*resolve
      -.021*walk*sin(2*stride)-(reader?.423*dip:.092*lead),-.35,.877);
    fit?.(localNod);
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
  mesh.userData.animate=seconds=>{pose(seconds);emote.afterPose();mesh.userData.followEars?.();};
  mesh.userData.animate(0);
}

// Source visitors wear ball ears. Hide those on the studio copy and seat a
// pinna that follows the skull through the walk and the glance.
function visitorEars(mesh, m) {
  const {V, head, indices} = m;
  const hidden = [];
  for (let i = 0; i < V.length; i += 3) {
    const y = V[i+1] - head, z = V[i+2];
    if (Math.abs(V[i]) > 6.3 && y > -4.2 && y < 2.6 && z > -1.2 && z < 2.4) hidden.push(i/3);
  }
  const hide = new Set(hidden);
  const next = [];
  const index = mesh.geometry.index;
  for (let k = 0; k < index.count; k += 3) {
    const a = index.getX(k), b = index.getX(k+1), c = index.getX(k+2);
    if (hide.has(a) && hide.has(b) && hide.has(c)) next.push(a, a, a);
    else next.push(a, b, c);
  }
  mesh.geometry.setIndex(next);
  const tone = new T.Color().fromBufferAttribute(mesh.geometry.attributes.color, Math.max(0, (m.eyeRegions?.[0]?.from/3 || 8) - 4));
  const ears = [];
  for (const side of [-1, 1]) {
    const ear = makeEar('Ear skin', {side, top: 1.30, bottom: 1.19, x: .074, z: .02}, tone);
    tintEar(ear, tone);
    ear.matrixAutoUpdate = false;
    mesh.add(ear);
    ears.push(ear);
  }
  const origin = new T.Vector3(), ax = new T.Vector3(), ay = new T.Vector3(), az = new T.Vector3();
  const frame = new T.Matrix4(), bind = new T.Matrix4();
  const p = mesh.geometry.attributes.position;
  const row = m.eyeRegions[0].from;
  function bone() {
    origin.fromBufferAttribute(p, row/3);
    ax.fromBufferAttribute(p, row/3 + 18).sub(origin);
    ay.fromBufferAttribute(p, row/3 + 40).sub(origin);
    az.crossVectors(ax, ay).normalize();
    ax.normalize();
    ay.crossVectors(az, ax).normalize();
    return frame.makeBasis(ax, ay, az).setPosition(origin);
  }
  // Positions are still in the builder until the first pose. Bind after that pose.
  let ready = false;
  mesh.userData.followEars = () => {
    if (!ready) {
      const span = faceSpan(mesh, {mid: .02, drop: .035});
      if (span) {
        for (const [i, ear] of ears.entries()) {
          const side = i ? 1 : -1;
          seatPinna(ear.geometry, {...span, side, x: Math.max(span.x * .9, .068)});
        }
      }
      bind.copy(bone()).invert();
      ready = true;
    }
    const posed = bone();
    for (const ear of ears) {
      ear.matrix.multiplyMatrices(posed, bind);
      ear.matrixWorldNeedsUpdate = true;
    }
  };
}
