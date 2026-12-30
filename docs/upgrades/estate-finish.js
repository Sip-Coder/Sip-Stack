import * as T from 'three';
import {makeEar, tintEar} from './human-ear.js';

const {sin,cos,exp,abs,PI,sign,max}=Math;
const bell=x=>exp(-x*x);

// Replace the coarse nested discs and wire around each ear with one
// continuous folded surface. Work in the portrait's local centimetres.
// The jewellery, lashes and temple pieces belong to separate sweeps.
function pinnae(mesh,m,skin) {
  const {geometry}=mesh;
  const ears=m.eyeRegions.map(({from})=>from/3);
  const span=9*7+6*5+4*11;
  const visible=[];
  const I=m.indices;
  for(let k=0;k<I.length;k+=3) {
    if(ears.some(end=>I[k]>=end-span&&I[k]<end))continue;
    visible.push(I[k],I[k+1],I[k+2]);
  }
  geometry.setIndex(visible);
  // Portrait positions are already metres: brow near +2.4 cm, nose base near -4.2 cm.
  const top=.028, bottom=-.044, x=.072, z=.004;
  for(const s of [-1,1]) {
    const ear=makeEar('Ear skin', {side:s, top, bottom, x, z}, skin);
    tintEar(ear, skin);
    mesh.add(ear);
  }
}

// The plaits follow the crown up and the brim out, including the turn
// above the working eyes. Use head-local coordinates, never world-space
// UVs that would slide during a glance. Average unresolved rows away.
const straw=/* glsl */`
if(campusLock.z>.44&&campusLock.z<.49) {
  vec2 xz=vec2(vEstate.x,(vEstate.z+1.95)*.86);
  float az=atan(xz.x,xz.y+.00001);
  float r=length(xz);
  if(campusLock.z<.47) {
    float radial=smoothstep(.24,.94,abs(vEstate.w));
    float pitch=mix(vEstate.y,r,radial)+.017*sin(8.*az);
    float course=pitch*18.85;
    float pick=128.*az;
    float row=1.-smoothstep(1.,3.8,fwidth(course));
    float aa=(1.-smoothstep(1.,3.8,fwidth(pick)))*smoothstep(.94,2.,r);
    float thread=.72*cos(course-pick)+.48*sin(pick+course);
    float groove=.101*cos(course)*row;
    diffuseColor.rgb*=vec3(.99,.96,.928)*(.975+groove+.178*thread*aa*row+.026*sin(21.*az+pitch));
  } else {
    float edge=abs(vEstate.y-6.26);
    float stitch=smoothstep(-.57,.12,cos(87.*az))*(1.-smoothstep(.019,.097,abs(edge-.822)));
    diffuseColor.rgb+=vec3(.18,.105,.045)*stitch*(1.-smoothstep(.013,.04,fwidth(az)));
  }
}`;

export function estateFinish(mesh,m,role,tone) {
  const skin=new T.Color(tone);
  pinnae(mesh,m,skin);
  const {color,locks,astraSurface}=mesh.geometry.attributes;
  const n=new T.Vector3(),g=new T.Vector3();
  // Tuck the side locks behind the upper helix. Short hair otherwise
  // passes right through the ear bowl when viewed in profile. Ease the
  // sharp parallel highlights on the underlayer below the fine strands.
  for(let i=m.groups[1].vert;i<(m.groups[2]?.vert??color.count);i++) {
    const j=i*3,x=m.V[j],y=m.V[j+1]-m.head,z=m.V[j+2];
    const side=T.MathUtils.smoothstep(abs(x),5.4,6.6);
    const range=((z-.39+.14*y)/1.93)**2+((y+.51)/3.05)**2;
    const inset=side*(1-T.MathUtils.smoothstep(range,.57,1.89));
    m.V[j]-=sign(x)*inset*max(0,abs(x)-6.71);
    m.V[j+1]+=.61*inset;
    g.set(x,y*.69,z+2.14).normalize();
    n.fromArray(m.N,j);
    if(n.dot(g)>-.31)n.lerp(g,.39).normalize().toArray(m.N,j);
  }
  if(['picker','hall','cellarWalk'].includes(role)) {
    // Let the skin show through a short beard, especially on the high
    // cheek where the painted boundary otherwise makes a hard dark band.
    const ink=new T.Color();
    for(let i=0;i<m.eyeRegions[0].from/3;i++) {
      const j=3*i,x=m.V[j],y=m.V[j+1]-m.head;
      const edge=-y+.053*x*x-6;
      if(edge<-.12||m.V[j+2]<-.8||y>-2.3)continue;
      const density=T.MathUtils.smoothstep(abs(x)/2.1+abs(y+6.2)/1.45,1.24,1.77);
      ink.fromBufferAttribute(color,i).lerp(skin,density*(.245+.192*bell(edge/.77)));
      color.setXYZ(i,ink.r,ink.g,ink.b);
    }
  }
  const group=m.groups.find(g=>g.name==='Sun hat');
  if(!group)return;
  for(let i=group.vert;i<color.count;i++) {
    const leather=color.getX(i)<.214;
    locks.setZ(i,leather?.48:.46);
    if(leather)astraSurface.setX(i,2);
  }
  const mat=mesh.material,prior=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-straw';
  mat.onBeforeCompile=(shader,renderer)=>{
    prior(shader,renderer);
    shader.vertexShader='varying vec4 vEstate;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvEstate=vec4(position*100.,normal.y);');
    shader.fragmentShader='varying vec4 vEstate;\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+straw);
  };
}
