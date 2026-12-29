// Individual studio swimmers. Use the shoal's shapes but pose from bind
// coordinates, never from the previous tick or the outdoor instance shader.
import * as T from 'three';
import {dispose} from '../people/models.js';
import {fishShape} from '../campus/river-fish.js';
import {manta} from '../campus/river-visitors.js';
import {harborSeal} from './campus-seal.js';

const {sin,cos,PI,abs}=Math;
const smooth=T.MathUtils.smoothstep;

// Integrate unit tangents from a fixed trunk station. A lateral displacement
// alone lengthens a curved body and makes the tail pop on the power stroke.
function backbone(length) {
  const n=240,dx=length/n;
  const X=new Float32Array(n+1),Z=new Float32Array(n+1),A=new Float32Array(n+1);
  const middle=n/2;
  function pose(angle) {
    A[middle]=angle(0);
    for(const side of [-1,1]) for(let j=1;j<=middle;j++) {
      const i=middle+j*side;
      A[i]=angle(side*j*dx);
      const theta=(A[i]+A[i-side])*.5;
      X[i]=X[i-side]+side*dx*cos(theta);
      Z[i]=Z[i-side]-side*dx*sin(theta);
    }
  }
  function bend(p,i,x,y,z) {
    const u=x/dx+middle,j=Math.floor(u),f=u-j;
    const a=A[j]+f*(A[j+1]-A[j]);
    p.setXYZ(i,X[j]+f*(X[j+1]-X[j])+z*sin(a),y,Z[j]+f*(Z[j+1]-Z[j])+z*cos(a));
  }
  return {pose,bend};
}

// Pigment and grain live on the unbent animal. Feed the normal studio
// treatment controls and keep the raw Three material usable on its own.
function finish(mesh,name,fragment,paint=false) {
  const g=mesh.geometry,p=g.attributes.position,material=mesh.material;
  p.setUsage(T.DynamicDrawUsage);
  g.setAttribute('labRest',new T.BufferAttribute(p.array.slice(),3));
  material.customProgramCacheKey=()=>name;
  material.onBeforeCompile=shader=>{
    if(mesh.material===material)return;
    shader.vertexShader='attribute vec3 field; varying vec3 skinField,bodyPoint;\n'+shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nskinField=field; bodyPoint=labRest;');
    if(paint) {
      shader.vertexShader='attribute vec2 spots; varying vec2 flecks;\n'+shader.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nflecks=spots;');
      shader.fragmentShader='varying vec2 flecks;\n'+shader.fragmentShader;
    }
    shader.fragmentShader='varying vec3 skinField,bodyPoint;\n'+shader.fragmentShader
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb=labInk;\n'+fragment);
  };
  return g.attributes.labRest;
}

const scales=/* glsl */`
  float x=bodyPoint.x;
  float flank=skinField.z;
  if (flank>0.) {
    // Staggered crescent rims, wrapped around the taper of the fish.
    float circum=atan(skinField.y,skinField.x)*5.729578;
    float row=floor(circum);
    vec2 uv=vec2(-x*40.+.5*mod(row,2.),circum);
    float r=fract(uv.y)-.5;
    float tile=uv.x+.78*r*r;
    float aa=min(.5,fwidth(tile));
    float arc=abs(fract(tile)-.5);
    float rim=1.-smoothstep(.012,.088+aa,arc);
    float strength=smoothstep(-.43,-.33,x)*(1.-smoothstep(.228,.305,x))*(1.-smoothstep(.14,.55,aa));
    float glint=cos(6.283185*(tile-.31))*.063;
    float stripe=exp(-350.*pow(abs(skinField.x-.17),2.));
    diffuseColor.rgb*=1.+labDetail*strength*(glint-.195*rim+.018+.103*stripe);
    labSatin+=.075*glint*labDetail;
  } else if (flank==0. && skinField.x>.5 && skinField.x<1.5) {
    float glint=1.-smoothstep(.0022,.0048+fwidth(x),length(bodyPoint.xy-vec2(.397,.029)));
    diffuseColor.rgb+=vec3(.86,.91,.89)*glint;
    labSatin=.45;
  } else if (flank<0.) {
    float rib=labLine(143.*skinField.x);
    diffuseColor.rgb*=1.+labDetail*(.105*rib+.051*labLine(284.*skinField.x));
  }
`;

// Replace the shoal's octagonal eyes, open jaw end and overlapping flat
// mouth disk. The lip contracts around an inset opening on each gulp.
function detail(g,field,koi,lipStart) {
  const {position,color,spots,flutter}=g.attributes;
  const xyz=[...position.array],rgb=[...color.array],fields=[...field.array],indices=[];
  const eyeStarts=[700,700+(koi?154:450)];
  const base=xyz.length/3;
  for(let j=0;j<g.index.count;j+=3) {
    const i=g.index.getX(j);
    if(eyeStarts.some(start=>i>=start&&i<start+110)||i>=lipStart&&i<lipStart+30)continue;
    indices.push(i,g.index.getX(j+1),g.index.getX(j+2));
  }
  function add(x,y,z,tone,tag=0) {
    rgb.push(tone.r,tone.g,tone.b);
    fields.push(tag,0,0);
    return xyz.push(x,y,z)/3-1;
  }
  const iris=new T.Color(koi?0xb17431:0x8f7c45),ring=new T.Color(0x493227),eye=new T.Color(0x091018);
  const slim=koi?1:.78;
  for(const side of [-1,1]) {
    const n=32;
    for(const [j,[r,w,c]] of [[1.09,-.005,ring],[.98,.008,iris],[.81,.013,iris],
      [.71,.015,ring],[.675,.016,eye],[.49,.019,eye],[.23,.021,eye],[0,.022,eye]].entries()) {
      for(let k=0;k<n;k++) {
        const a=2*PI*k/n,tone=c.clone();
        if(c===iris)tone.multiplyScalar(.94+.18*sin(9*a)-.24*sin(a));
        const i=add(.391+.027*r*cos(a),.022+.026*r*sin(a),side*(.068*slim+w-.007*r*cos(a)-.005*r*sin(a)),tone,1);
        if(j){
          const b=k===n-1?i-k:i+1;
          if(!r){
            const center=i-k;
            if(side===1)indices.push(i-n,b-n,center);
            else indices.push(i-n,center,b-n);
          } else if(side===1)indices.push(i-n,b-n,i,i,b-n,b);
          else indices.push(i-n,i,b-n,i,b,b-n);
        }
      }
    }
  }
  let previous=0;
  for(const [x,h,w,hex] of [[.514,.009,.018,koi?0xbc724c:0x88755a],[.515,.005,.015,0x704735],
    [.504,.004,.013,0x391e1c],[.5,0,0,0x1c1514]]) {
    const start=xyz.length/3;
    for(let i=0;i<20;i++) {
      const a=2*PI*i/20;
      add(x,-.021+h*cos(a),w*sin(a),new T.Color(hex),2);
      const k=(i+1)%20;
      indices.push(previous+i,previous+k,start+i,start+i,previous+k,start+k);
    }
    previous=start;
  }
  const stroke=new Float32Array(xyz.length/3),paint=new Float32Array(stroke.length*2).fill(-2);
  stroke.set(flutter.array);
  paint.set(spots.array);
  g.deleteAttribute('normal');
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('field',new T.Float32BufferAttribute(fields,3));
  g.setAttribute('spots',new T.BufferAttribute(paint,2));
  g.setAttribute('flutter',new T.BufferAttribute(stroke,1));
  g.setIndex(indices);
  return base;
}

function fish(root,id) {
  const pond=id===14,koi=id!==16;
  const g=fishShape(T,koi);
  const pos=g.attributes.position;
  // river-fish.js: 34 body sections × 20, two paired fan sets,
  // eye and cheek markings, then the mouth and dorsal ridge.
  const field=new T.BufferAttribute(new Float32Array(3*pos.count),3);
  for(let i=0;i<34*20;i++) {
    const a=2*PI*(i%20)/20;
    field.setXYZ(i,cos(a),sin(a),1);
  }
  // Fan vertices share a base. Send evenly spaced ray IDs along the edge.
  function fan(start,n) {
    field.setXYZ(start,0,0,-1);
    for(let j=1;j<n;j++)field.setXYZ(start+j,j/n-.5,0,-1);
    return start+n;
  }
  let start=680;
  for(let side=0;side<2;side++) {
    // Seat the ventral fin base in the belly even on the slim salmon.
    const s=side===0?-1:1;
    pos.setXYZ(start+16,-.075,-.047,.034*s);
    pos.setXYZ(start+17,-.106,-.107,.112*s);
    pos.setXYZ(start+18,-.189,-.134,.131*s);
    pos.setXYZ(start+19,-.162,-.071,.035*s);
    start=fan(fan(fan(start,9),7),4);
    start+=110+20+(koi?4:12*25); // eye, gill, barbels or back spots
  }
  fan(start+30,7);
  const eyes=detail(g,field,koi,start);
  const {position:p,flutter}=g.attributes;
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.55,color:0xdadada,side:T.DoubleSide
  }));
  mesh.name=pond?'Lily pond koi':koi?'River koi':'Atlantic salmon';
  if(pond)mesh.scale.setScalar(.702);
  root.add(mesh);
  root.userData.upgradeAction=pond?'Probe the shallows and fan the fins':koi?'Turn, scull and coast':'Surge upstream and glide';
  const islands=pond ? `
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.179,.015),smoothstep(-.16,.14,flecks.x));`:`
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.125,.012),smoothstep(-.11,.13,flecks.x));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.019,.029),smoothstep(-.1,.1,flecks.y));`;
  const rest=finish(mesh,mesh.name,koi?islands+scales:scales,koi),spine=backbone(1.4);
  return t=>{
    const phase=(pond ? 4.08 : koi ? 5.8 : 8.18)*t+.39*sin(1.35*t);
    const stroke=.28+.72*smooth(sin(1.26*t+(pond ? .29 : koi ? 1.7 : .6)),-.65,.6);
    const turn=sin((pond ? .89 : koi ? 1.12 : .78)*t);
    const probe=pond?smooth(-cos(1.15*t),.12,.9):0;
    const breathe=.5+.5*sin((koi?4.1:5.6)*t-.6);
    mesh.position.y=(pond?-.056:0)+.021*sin(t)-.056*probe;
    mesh.rotation.set(.14*turn,-.087+.31*turn+.035*stroke*sin(phase),.058*sin(1.5*t)-.226*probe,'YXZ');
    spine.pose(x=>{
      const taper=smooth(.36-x,0,1);
      return taper*((koi ? .62 : .71)*stroke*sin(phase+5.85*x)-.29*turn);
    });
    const operculum=.5+.5*sin((koi?4.1:5.6)*t-1.56);
    for(let i=0;i<p.count;i++) {
      let x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i);
      const gill=(1-smooth(abs(x-.3),.008,.056))*smooth(abs(z),.032,.062);
      const jaw=smooth(x,.421,.498)*(1-smooth(y,-.026,-.017));
      // Eyes track slightly into a turn, then settle as the body follows.
      if(i>=eyes&&i<eyes+512)x+=.0036*sin(1.86*t+.37)*Math.sign(z);
      const fin=flutter.getX(i)*smooth(abs(z),.072,.22);
      const fan=.61*phase+2*x+.47*turn*Math.sign(z);
      y+=.048*fin*sin(fan)-jaw*(.009+.007*probe)*breathe;
      z=z*(1+.048*gill*operculum)-.024*fin*Math.sign(z)*cos(fan);
      spine.bend(p,i,x+.023*fin*cos(fan),y,z);
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  };
}

const raySkin=/* glsl */`
  vec2 d=bodyPoint.xz;
  float span=abs(d.y);
  float ventral=skinField.x;
  float plankton=labSpeck(d*vec2(110.,160.));
  vec2 fleck=d*vec2(21.,19.)+.21*sin(d.yx*27.);
  float grain=labSpeck(fleck);
  float daub=1.-smoothstep(.13,.23+length(fwidth(fleck)),length(fract(fleck)-.5));
  float spot=daub*smoothstep(.12,.3,grain);
  float marks=smoothstep(.15,.52,span)*(1.-smoothstep(.82,1.55,span));
  if(ventral>0.) {
    // Five paired gill slits under the head and characteristic belly spots.
    float gill=d.x+.61*pow(abs(span-.31),2.);
    float arc=abs(fract((gill-.051)/.092)-.5);
    float notch=(1.-smoothstep(.065,.18+fwidth(gill)*11.,arc))*step(.051,gill)*step(gill,.511);
    notch*=smoothstep(.12,.178,span)*(1.-smoothstep(.427,.48,span));
    float belly=marks*(1.-smoothstep(-.15,.1,d.x));
    diffuseColor.rgb*=1.-.80*notch-.72*belly*spot*labDetail;
  } else if(ventral<0.) {
    diffuseColor.rgb+=vec3(.052,.078,.085)*marks*spot*labDetail;
  }
  diffuseColor.rgb*=1.+.11*plankton*labDetail;
`;

function ray(root) {
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62});
  const {mesh}=manta(T,material);
  const g=mesh.geometry,p=g.attributes.position,field=new Float32Array(3*p.count);
  const sheet=33*13;
  for(let i=0;i<sheet*2;i++)field[i*3]=i<sheet?1:-1;
  g.setAttribute('field',new T.BufferAttribute(field,3));
  const rest=finish(mesh,'manta markings',raySkin);
  root.add(mesh);
  root.userData.upgradeAction='Bank and glide on a travelling wing stroke';
  const tail=backbone(4.8);
  return t=>{
    const phase=2.41*t+.215*sin(t),turn=sin(.81*t);
    const force=.49+.51*smooth(cos(.957*t),-.86,.48);
    mesh.rotation.set(.265*turn,-1.18+.264*sin(.81*t-.35),-.292+.092*cos(phase-.71),'YXZ');
    mesh.position.y=-.043*force*sin(phase-.64);
    // Follow the leading edge with a softer trailing edge. Carry a shared
    // neutral axis through the span so top and bottom meet at the same tip.
    for(const side of [-1,1]) {
      let Y=0,Z=0;
      for(let k=0;k<=16;k++) {
        const u=(k-.5)/16;
        const a=smooth(u,.16,.93)*(.98*force*sin(phase-1.33*u)+.13*turn*side);
        if(k) {
          const rise=.055*(2*k-1)/256;
          Y+=.105*sin(a)+rise*cos(a);
          Z+=.105*cos(a)-rise*sin(a);
        }
        for(let j=0;j<13;j++) {
          const i=(16+side*k)*13+j;
          const curl=.108*(j/6-1)*force*sin(phase-1.33*u+.78)*smooth(u,.1,.84)*(1-smooth(u,.64,.99));
          for(const n of [i,i+sheet]) {
            const y=rest.getY(n)-.055*k*k/256+curl;
            p.setXYZ(n,rest.getX(n),Y+y*cos(a),side*(Z-y*sin(a)));
          }
        }
      }
    }
    tail.pose(x=>smooth(-x,.82,2.35)*(.24*sin(1.57*t+2.6*x)-.21*turn));
    for(let i=sheet*2;i<p.count;i++) {
      const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i);
      const feed=smooth(x,.86,1.11)*smooth(abs(z),.18,.24);
      const curl=feed*sin(2.13*t+.46*Math.sign(z));
      tail.bend(p,i,x,y+.029*curl,z-.028*curl*Math.sign(z));
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  };
}

export function campusRiver(root,id) {
  const old=root.children[0];
  root.remove(old);
  dispose(old);
  if(id===18)return harborSeal(root,backbone(2.5),finish);
  if(id===17)return ray(root);
  return fish(root,id);
}
