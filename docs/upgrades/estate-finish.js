import * as T from 'three';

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
  const xyz=[],rgb=[],tri=[];
  const width=40,rows=32;
  for(const s of [-1,1]) {
    for(let j=0;j<=rows;j++)for(let i=0;i<width;i++) {
      const a=i*PI*2/width,t=j*PI/rows,r=sin(t);
      const x=r*sin(a),y=r*cos(a),w=cos(t);
      const rim=bell((r-.845)/.128);
      const bowl=bell((x+.195)/.359)*bell((y+.06)/.374);
      const lobe=bell((y+.74)/.242);
      const fold=bell((x-.36+.58*(y+.02)**2)/.149)*bell((y-.05)/.576);
      const fork=bell((y-.36+.34*x)/.101)*bell((x-.045)/.38);
      const tragus=bell((x+.53)/.173)*bell((y+.085)/.147);
      const relief=w>0?.324*rim+.196*fold+.125*fork+.312*tragus-.419*bowl+.157*lobe:0;
      // Seat the lobe in the jaw, tipping the upper helix outward.
      const u=1.54*x*(1+.15*y),z=.89*w+relief;
      xyz.push(.01035*s*(7.46+.88*z+.414*u+.299*y),.01*(-1+2.875*y),.01*(.46+.448*z-.89*u-.388*y));
      const shade=w>0?.83+.17*rim+.156*fold-.584*bowl+.105*lobe:.72;
      rgb.push(skin.r*shade*1.018,skin.g*shade*.916,skin.b*shade*.931);
      if(j) {
        const p=xyz.length/3-1,q=i===width-1?p-i:p+1;
        if(s>0)tri.push(p-width,q-width,p,p,q-width,q);
        else tri.push(p-width,p,q-width,p,q,q-width);
      }
    }
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  shell.setIndex(tri);
  shell.computeVertexNormals();
  const ear=new T.Mesh(shell,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.64}));
  ear.name='Ear skin';
  mesh.add(ear);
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
