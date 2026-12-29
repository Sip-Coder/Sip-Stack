import * as T from 'three';
import {cornea} from './eye-detail.js';

const {sin, cos, abs, exp} = Math;
const ease = T.MathUtils.smoothstep;
const field = (x,y) => exp(-x*x-y*y);

// Coordinates are centimetres in the unposed head, origin between the eyes.
// Precompute expression weights once so we never integrate offsets over time.
export function expression(mesh,m,id) {
  const {V, head, groups, eyeRegions, eyes} = m;
  const rest = V.slice(0,groups[1].vert*3);
  const {color,astraSurface} = mesh.geometry.attributes;
  const weights = [];
  for (let k=0;k<rest.length;k+=3) {
    const x=rest[k], u=abs(x), y=rest[k+1]-head, z=rest[k+2];
    if (z < 3.6 || y>4.3 || u>6.7) continue;
    const eye=eyes.findIndex(([start,end])=>k>=start && k<end);
    const corner = field((u-2.43)/1.57,(y+5.91)/1.31);
    const cheek = field((u-3.98)/1.92,(y+3.48)/1.62);
    const jaw = field(x/3.86,(y+8.36)/2.64);
    const brow = field((u-3.31)/2.32,(y-1.99)/.96);
    const pinch = field((u-1.54)/1.42,(y-1.46)/1.19);
    // One corner of the mouth leads slightly. The cheeks gather before
    // the corners rise, without lifting the nose or pulling the eyelids.
    const bias=Math.sign(x)*sin(3.197*id);
    const lift = (.32+.067*bias)*corner+.14*cheek;
    weights.push({k,eye,dx:Math.sign(x)*.19*corner,lift,jaw,brow,pinch});
  }
  const irises=eyeRegions.map(({from,to,x,iris})=>{
    astraSurface.array.fill(4,from/3,to/3);
    return {from,to,x,ink:new T.Color(iris)};
  });
  const gaze=cornea(mesh,rest,head,irises);
  // The lids sweep from the top, meeting along a shallow arc. The iris
  // stays round behind them, disappearing progressively as the gap closes.
  function eyesAt(x,y,closed) {
    gaze.set(x,y,closed);
    for (const {from,to,x:center,ink} of irises) {
      for (let k=from;k<to;k+=3) {
        const u=V[k]-center-x, v=V[k+1]-head-y;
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
    color.needsUpdate=true;
  }
  // Each museum visitor starts partway through its source track.
  // Avoid a frozen mid-blink when the user requests reduced motion.
  const period=10.92+.13*(id%7);
  const start=id<36?id*3.15+.81:0;
  const phase=(start+id*1.761)%period;
  const shift=[1.91,6.39,9.5].some(b=>phase>b-.18&&phase<b+.29)?.5:0;
  return (time,x,y,smile,effort,interest)=>{
    // A fast downstroke and a slower reopening. Pauses vary by identity.
    const t=(time+id*1.761+shift)%period;
    const pulse = d=>ease(d,0,.081)*(1-ease(d,.093,.227));
    const blink=pulse(t-1.91)+pulse(t-6.39)+pulse(t-9.5);
    const glance=Math.tanh(6*sin(time*1.71+id*3.2+.36*sin(time*1.58)));
    const squeeze=.092*effort+.074*smile;
    const close=1-(1-squeeze)*(1-.986*blink);
    for(const {k,eye,dx,lift,jaw,brow,pinch} of weights){
      V[k]=rest[k]+dx*smile;
      let h=rest[k+1]+lift*smile-.107*jaw*interest+.21*brow*interest-.18*pinch*effort;
      if(eye>=0) {
        const offset=(rest[k]-irises[eye].x)/1.5;
        const seam=head-.177+.17*offset*offset+.042*offset*Math.sign(rest[k]);
        h+=(seam-h)*close;
      }
      V[k+1]=h;
      V[k+2]=rest[k+2]+.17*lift*smile+.035*jaw*interest;
    }
    eyesAt(x+.049*glance,y+.026*sin(time*2.2+id),close);
  };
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
    surface.array.fill(type,g.vert,m.groups[i+1]?.vert);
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
  // Marker only. It contributes no geometry to the framing bounds.
  const grip=new T.Object3D();
  const basis=new T.Matrix4(), body=new T.Matrix4();
  const origin=new T.Vector3(), axis=()=>new T.Vector3();
  const X=axis(), Y=axis(), Z=axis();
  let effort=0;
  function socket(H,lower,force,bend,midpoint) {
    if (midpoint) {
      grip.name='Estate grip';
      grip.position.fromArray(midpoint);
    }
    // Orient the new head from the worker's existing neck, including its
    // full local pitch. The body stream and separate head use one transform.
    origin.fromArray(H(0,.117,.018));
    X.fromArray(H(1,.117,.018)).sub(origin);
    Y.fromArray(H(0,1.117,.018)).sub(origin);
    Z.fromArray(H(0,.117,1.018)).sub(origin);
    basis.makeBasis(X,Y,Z).setPosition(origin);
    effort=Math.min(1,lower+force*.74+.45*bend);
  }
  function pose(t,world) {
    const inspect=role==='pour'||role==='cellar';
    const gaze=inspect?.5-.5*cos(t*1.1855):0;
    const walking=[3,4,6,8].includes(id);
    const glance=.5+.5*sin(t*1.07+id);
    const smile=walking?.34*glance:inspect?.61*gaze:.21*(1-effort);
    const aim=walking?.18*sin(t*1.18+id):role==='picker'?-.18:role==='pour'?.115:0;
    emote(t,aim,walking?.054:-.129+.09*gaze,smile,effort,walking?.52*glance:gaze*.42);
    for(let i=0;i<m.V.length;i+=3){
      position.setXYZ(i/3,m.V[i]*.01035,(m.V[i+1]-m.head)*.01,m.V[i+2]*.01);
    }
    position.needsUpdate=true;
    body.fromArray(world);
    if (grip.name) grip.position.applyMatrix4(body);
    mesh.matrix.multiplyMatrices(body,basis);
    mesh.matrixWorldNeedsUpdate=true;
  }
  return {mesh,grip,socket,pose};
}
