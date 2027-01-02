import {oralBounce,lipFinish,lining} from './studio-mouths.js';
import {fitMandible,turnJaw} from './mandible.js';
import * as T from 'three';
import {guideHand} from './guide-hand.js';
import {guideHair} from './guide-hair.js';

// Only the two upgraded Villa Solara guides use this adapter. Their pose
// packets are shared with the estate builder, so change the local Three
// buffers only, after the expression and blink keys have been interpolated.
const {abs,sin,cos,PI}=Math;
const ramp=T.MathUtils.smoothstep;
const beat=(t,start,rise,hold,fall)=>ramp(t,start,start+rise)*
  (1-ramp(t,start+rise+hold,start+rise+hold+fall));

// Astra emits six vertices per patch quad, ordered 00 01 11 00 11 10.
// Keep these surface coordinates fixed while the character moves.
function strip(uv,first,w,h,kind) {
  const offsets=[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]];
  let n=first;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)
    for(const [i,j] of offsets)uv.setXYZ(n++,(x+i)/w,(y+j)/h,kind);
  return n;
}

function prepare(node,region,shaderCode,uniforms) {
  const {geometry:g}=node;
  g.setAttribute('guideCoord',region);
  // Astra's hand-authored relief normals point outwards on both sides,
  // but the mirrored quads have opposite winding. Double-sided Three
  // materials invert one brow, cheek and lower lid unless they agree.
  const indices=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3();
  const {position,normal}=g.attributes;
  for(let i=0;i<g.drawRange.count;i+=3) {
    if(region.getZ(i)<0)continue;
    a.fromBufferAttribute(position,i);
    b.fromBufferAttribute(position,i+1).sub(a);
    c.fromBufferAttribute(position,i+2).sub(a);
    v.fromBufferAttribute(normal,i);
    const reverse=b.cross(c).dot(v)<0;
    indices.push(i,reverse?i+2:i+1,reverse?i+1:i+2);
  }
  g.setIndex(indices);
  const material=node.material[0].clone();
  node.material=[material,node.material[1]];
  material.customProgramCacheKey=()=>node.name;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    const varying='varying vec3 estateUV, estatePoint;\n';
    shader.vertexShader=varying+'attribute vec3 guideCoord;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nestateUV=guideCoord; estatePoint=position*1000.;');
    shader.fragmentShader=lining+varying+'uniform vec4 guideLook; uniform float irisScale, pupilScale;\n'+
      shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+shaderCode);
    if(shaderCode===skinLight)oralBounce(shader,'estateUV.z>=5. && estateUV.z<=7.');
    if(shaderCode===skinLight)lipFinish(shader,
      'estateUV.z==3. || estateUV.z==4. ? vec3(estateUV.x*2.-1.,estateUV.z==3.?estateUV.y:1.-estateUV.y,estateUV.z-3.) : vec3(-1.)');
  };
}

// The old iris and pupil were multiple disks clipped to the same lid edge.
// Sample iris fibres, pupil and window light on the cornea itself. A partial
// blink now actually occludes all of them, including the reflected light.
const eyeLight=/* glsl */`
  vec2 atlas=estateUV.xy;
  if(estateUV.z==1.){
    vec2 axis=estatePoint.x<0.?guideLook.xy:guideLook.zw;
    vec2 delta=(estatePoint.xy-axis)/irisScale;
    float r=length(delta), ang=atan(delta.y,delta.x+1.e-5);
    float aa=clamp(.5*fwidth(r),.003,.22);
    float crease=ang*34.+1.15*sin(ang*17.+r*3.3);
    float stria=.55*cos(crease)+.36*cos(ang*88.+r*6.)+.4*sin(ang*133.-crease);
    float rings=1.-smoothstep(.016,.069,abs(r-.67-.045*stria));
    float fade=1.-smoothstep(.012,.09,aa);
    vec3 brown=vec3(.195,.065,.022)*(1.03-.58*delta.y+.32*fade*stria);
    brown+=vec3(.109,.059,.013)*rings;
    vec3 iris=mix(vec3(.013,.005,.004),brown,smoothstep(pupilScale-aa,pupilScale+.016+aa,r));
    iris*=1.-.78*smoothstep(.846,1.,r);
    float duct=1.-smoothstep(.013,.26,atlas.x);
    vec3 sclera=mix(vec3(.82,.766,.693),vec3(.57,.29,.19),duct);
    vec3 tissue=mix(iris,sclera,smoothstep(.98-aa,1.+aa,r));
    // Limbal shadow, moisture at the lower rim, large and small catchlights.
    tissue*=1.-.53*pow(atlas.y,4.)-.16*pow(1.-atlas.y,7.);
    vec2 key=(delta-vec2(-.294,.344))*vec2(1.,1.28);
    vec2 fill=(delta-vec2(.343,-.282))*vec2(1.,1.35);
    tissue+=vec3(1.2,1.29,1.37)*exp(-dot(key,key)*67.);
    tissue+=vec3(.39,.46,.53)*exp(-dot(fill,fill)*210.);
    tissue+=vec3(.058,.062,.081)*(1.-smoothstep(0.,.4,abs(r-.74)))*max(0.,-delta.y);
    diffuseColor.rgb=tissue+vec3(.051,.045,.048)*exp(-pow(abs(atlas.y-.039)*33.,2.));
  } else if(estateUV.z==2. || estateUV.z==3.) {
    diffuseColor.rgb*=mix(estateUV.z==2.?.91:.81,1.,smoothstep(0.,.78,atlas.y));
  }
`;

const skinLight=/* glsl */`
  vec2 uv=estateUV.xy;
  float x=abs(estatePoint.x),y=estatePoint.y;
  if(estateUV.z==1.) {
    float arch=exp(-pow(abs(x-61.)/43.,2.));
    float socket=arch*exp(-pow(abs(y-6.)/27.,2.));
    float flush=exp(-pow(abs(x-79.)/37.,2.)-pow(abs(y+46.)/21.,2.));
    float philtrum=exp(-pow(x/8.,2.)-pow(abs(y+74.)/8.,2.));
    float under=exp(-pow(x/42.,2.)-pow(abs(y+114.)/9.,2.));
    diffuseColor.rgb*=vec3(.987,.981,.956)*(1.-.13*socket-.082*philtrum-.076*under);
    diffuseColor.gb*=1.-.039*flush;
  } else if(estateUV.z==2.) {
    float stroke=314.*uv.x+2.1*sin(127.*uv.x)+uv.y*(1.+17.*uv.x);
    float fine=cos(stroke)*(1.-smoothstep(.58,3.6,fwidth(stroke)));
    float edge=smoothstep(.23,.51,abs(uv.y-.5));
    float hair=cos(109.*uv.x+1.6*sin(44.*uv.x)+uv.y*6.);
    diffuseColor.rgb*=1.+.34*fine+.16*uv.y+.097*hair;
    diffuseColor.rgb+=vec3(.082,.037,.018)*edge*(.7+.24*hair);
  } else if(estateUV.z==3. || estateUV.z==4.) {
    float line=cos(502.*uv.x+.64*uv.y)*(1.-smoothstep(.6,3.3,fwidth(502.*uv.x)));
    float fold=estateUV.z==3.?1.-uv.y:uv.y;
    diffuseColor.rgb*=(1.-.27*pow(fold,4.))*(1.+.052*line);
    if(estateUV.z==4.) diffuseColor.rgb+=vec3(.038,.023,.019)*
      exp(-pow(abs(uv.y-.64)*4.,2.))*sin(3.14159*uv.x);
  } else if(estateUV.z==5.) {
    // Warm enamel with a soft cervical shadow and curved incisor margins.
    float phase=x*.197+.008*uv.y*x;
    float gap=pow(abs(cos(phase)),38.)*(1.-smoothstep(.12,1.27,fwidth(phase)));
    float shade=.94-.31*pow(1.-uv.y,2.)-.23*smoothstep(19.,51.,x)-.115*gap;
    diffuseColor.rgb*=vec3(.94,.926,.897)*shade;
  } else if(estateUV.z==6. || estateUV.z==7.) {
    diffuseColor.rgb=oralLining(diffuseColor.rgb,2.*uv.x-1.,estateUV.z==7.?.32:.65,.65);
  }
`;

// Read the moving lid margin directly from the eyeliner ribbon. The roots
// stay on the curve even halfway through a wink and the tips fan downwards.
function lashFan(eye,lids,roma) {
  const pos=eye.geometry.attributes.position;
  const g=new T.BufferGeometry(),strokes=[],triangles=[],tint=[];
  for(const [i,side] of [-1,1].entries())for(const upper of [false,true]) {
    const count=upper?(roma?102:71):32;
    for(let j=0;j<count;j++) {
      const u=(j+.5)/count,curve=sin(u*PI);
      const f=(upper?.21:.24)+.74*u+.005*cos(j*73.7);
      const k=26*f,cell=Math.floor(k);
      const base=lids[i][+upper]+6*cell;
      const fan=roma&&upper&&u>.61?.68+.091*Math.round((u-.68)/.091):0;
      const flare=fan?1-ramp(abs(fan-u),0,.044):0;
      const length=(1+.48*flare)*(upper?(roma?.0118:.0079):.0042)*(.49+.47*curve+.36*u)*(.96+.15*sin(j*17.1));
      const sweep=side*(.075+.54*u+.17*sin(41*j)+.58*flare);
      const group=side*(fan-u)*.059*flare;
      const w=upper&&roma?.00038+.00036*flare:upper?.000276:.000192;
      const ink=upper?new T.Color(0x2e1616):new T.Color(0x773f30);
      strokes.push({base,p:k-cell,length,sweep,group,w,upper,i});
      for(let r=0;r<=5;r++){
        const n=tint.length/3;
        tint.push(ink.r,ink.g,ink.b,ink.r,ink.g,ink.b);
        if(r) triangles.push(n-2,n-1,n,n,n-1,n+1);
      }
    }
  }
  const p=new T.BufferAttribute(new Float32Array(tint.length),3);
  p.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',p);
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  g.setIndex(triangles);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.77,side:T.DoubleSide
  }));
  mesh.name='Guide lashes';
  mesh.frustumCulled=false;
  eye.add(mesh);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  return open=>{
    let n=0;
    for(const {base,p:f,length,sweep,group,w,upper,i} of strokes) {
      a.fromBufferAttribute(pos,base).lerp(b.fromBufferAttribute(pos,base+1),.5);
      c.fromBufferAttribute(pos,base+5).lerp(b.fromBufferAttribute(pos,base+2),.5);
      a.lerp(c,f);
      for(let k=0;k<=5;k++) {
        const u=k/5,d=length*u;
        const x=a.x+d*sweep+group*u*u,z=a.z+d*(1-.39*u);
        const y=a.y+d*(upper?.27+.64*u-1.46*(1-open[i]):-.49-.28*u);
        const r=w*(1-.98*u);
        p.setXYZ(n++,x-r,y,z);
        p.setXYZ(n++,x+r,y,z);
      }
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  };
}

function eyes(node,roma) {
  const {position,astraSurface}=node.geometry.attributes;
  const half=node.geometry.drawRange.count/2;
  node.geometry.userData.eyeStride=half;
  const uv=new T.BufferAttribute(new Float32Array(position.count*3),3);
  const lids=[],disks=[];
  // The same 26-column aperture is emitted for open, closed and turning
  // eyes. The old clipped iris strips still provide the authored fixation.
  for(const start of [0,half]) {
    const white=strip(uv,start,26,7,1);
    const disk=white+6*6;
    disks.push(disk+6*(3*22+11));
    const rim=start+half-19*6-(roma?4*5*6:0)-2*26*5*6;
    for(let k=disk;k<rim;k++)uv.setZ(k,-1);
    const lower=strip(uv,rim,26,4,2);
    const upper=strip(uv,lower+26*6,26,4,3);
    if(roma)for(let k=upper+26*6;k<start+half-19*6;k++)uv.setZ(k,-1);
    lids.push([lower,upper]);
  }
  const look=new T.Vector4(),open=[0,0],pupil={value:.568};
  const radius=roma?24.11:22.3;
  node.name='Guide eyes';
  prepare(node,uv,eyeLight,{guideLook:{value:look},irisScale:{value:radius},pupilScale:pupil});
  const lashes=lashFan(node,lids,roma);
  return t=>{
    const phase=t*PI/12;
    const welcome=beat(t,.22,.32,1.39,.49);
    // A small shift from one eye of the visitor to the other, distinct
    // from the larger authored looks down the path and toward Hummin.
    const shift=beat(t,.79,.089,.48,.12)-beat(t,5.8,.107,.62,.107)
      +beat(t,14.04,.082,1.29,.105)-beat(t,18.1,.094,.45,.114);
    const lift=beat(t,6.7,.13,.47,.12)+beat(t,17.19,.114,.36,.14);
    const drift=(roma?1:-1)*shift*.94+.11*sin(phase*16);
    const turn=2.7*welcome+drift;
    for(const [i,base] of disks.entries()) {
      const [lower,upper]=lids[i];
      open[i]=ramp(position.getY(upper+13*6)-position.getY(lower+13*6),-.002,roma?.035:.029);
      const x=position.getX(base)*1000+turn;
      const y=position.getY(base)*1000+.72*welcome-1.24*lift+.13*sin(phase*13);
      look.setComponent(i*2,x);
      look.setComponent(i*2+1,y);
      // The neutral Astra material ID is shared with props. Never let
      // a wardrobe palette tint the sclera or the iris.
      astraSurface.array.fill(4,i*half,i*half+26*7*6);
    }
    pupil.value=.566+.022*welcome+.035*beat(t,8.18,.53,1.47,.95)+.012*cos(phase*3);
    astraSurface.needsUpdate=true;
    lashes(open);
  };
}

// During a grin-to-curiosity transition the endpoints move across a curved
// cheek. Linear interpolation in space cuts the lip corners into that arc.
// Intersect the moving latitude rings and the actual diagonal of their
// covering triangle to keep the mouth just outside the head at every blend.
export function cheekDepth(p) {
  // The lower rings are no longer planar. Bin actual projected triangles
  // by height once per pose, then take the frontmost hit in each column.
  const bands=new Map();
  for(let i=0;i<56*360;i+=3){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const a=p.getX(i+1)-x,b=p.getY(i+1)-y,c=p.getX(i+2)-x,d=p.getY(i+2)-y;
    const det=a*d-b*c;
    if(!det||Math.min(y,y+b,y+d)>-.01||Math.max(z,p.getZ(i+1),p.getZ(i+2))<0)continue;
    const hit={x,y,z,a,b,c,d,det,dz:p.getZ(i+1)-z,ez:p.getZ(i+2)-z,
      left:x+Math.min(0,a,c),right:x+Math.max(0,a,c)};
    const last=Math.floor(Math.max(y,y+b,y+d)*200);
    for(let row=Math.floor(Math.min(y,y+b,y+d)*200);row<=last;row++){
      if(!bands.has(row))bands.set(row,[]);
      bands.get(row).push(hit);
    }
  }
  return (x,y)=>{
    let depth=-Infinity;
    for(const h of bands.get(Math.floor(y*200))||[]){
      if(x<h.left||x>h.right)continue;
      const dx=x-h.x,dy=y-h.y;
      const u=(dx*h.d-dy*h.c)/h.det,v=(dy*h.a-dx*h.b)/h.det;
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)
        depth=Math.max(depth,h.z+u*h.dz+v*h.ez);
    }
    return depth;
  };
}

function smile(node,roma) {
  const g=node.geometry,{position:p,astraSurface}=g.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*3),3);
  // Two 4-row lip rolls followed by three single rows of teeth, cavity
  // and tongue. Both sections share the same moving corners.
  const n=g.drawRange.count, lip=n-40*11*6;
  const face=56*60*6,side=(lip-face)/2;
  for(let k=0;k<face;k++)if(p.getZ(k)>0)uv.setZ(k,1);
  for(const end of [face+side,lip]){
    const marks=end-(roma?25:17)*7*3;
    const brow=marks-10*6-24*3-28*5*6;
    strip(uv,brow,28,5,2);
    for(let k=marks;k<end;k++)uv.setZ(k,8);
  }
  const lower=strip(uv,lip,40,4,3);
  const teeth=strip(uv,lower,40,4,4);
  const dark=strip(uv,teeth,40,1,5);
  const tongue=strip(uv,dark,40,1,6);
  strip(uv,tongue,40,1,7);
  node.name='Guide expression';
  prepare(node,uv,skinLight,{});
  // The adapter caches stationary keys. Reapply the lower-lip motion
  // from the unmodified blend each frame, including when seeking back.
  const source=new Float32Array(3*(n-lip));
  const point=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  // Each shared grid corner occurs in several unindexed triangles.
  // Accumulate their oriented area vectors before writing normals.
  const groups=new Map(),shared=[];
  for(let k=0;k<face;k++){
    const key=point.fromBufferAttribute(p,k).toArray().join(',');
    if(!groups.has(key))groups.set(key,new T.Vector3());
    shared.push(groups.get(key));
  }
  function fit(){
    for(const v of groups.values())v.setScalar(0);
    for(let k=0;k<face;k++){
      point.fromBufferAttribute(p,k).multiplyScalar(1000);
      fitMandible(point,roma?'guideRoma':'guide');
      turnJaw(point,roma?'guideRoma':'guide');
      p.setXYZ(k,point.x*.001,point.y*.001,point.z*.001);
    }
    const normal=g.attributes.normal;
    for(let k=0;k<face;k+=3){
      a.fromBufferAttribute(p,k);
      b.fromBufferAttribute(p,k+1).sub(a);
      c.fromBufferAttribute(p,k+2).sub(a);
      b.cross(c);
      if(b.dot(a.fromBufferAttribute(normal,k))<0)b.negate();
      for(let j=k;j<k+3;j++)shared[j].add(b);
    }
    for(const v of groups.values())v.normalize();
    for(let k=0;k<face;k++){
      const v=shared[k];
      if(v.lengthSq()>.5)normal.setXYZ(k,v.x,v.y,v.z);
    }
    normal.needsUpdate=true;
  }
  let pose,next,mix,previousLift,depth;
  return t=>{
    const state=node.userData;
    const changed=pose!==state.pose||mix!==state.mix||next!==state.next;
    if(changed) {
      pose=state.pose;mix=state.mix;next=state.next;
      fit();
      depth=cheekDepth(p);
      source.set(p.array.subarray(3*lip,3*n));
      for(let k=face;k<lip;k++)if(uv.getZ(k)===8)astraSurface.setX(k,0);
      astraSurface.array.fill(4,teeth,dark);
      astraSurface.needsUpdate=true;
    }
    const close=beat(t,2.45,.19,.62,.21)+beat(t,20.58,.35,.78,.44);
    // The smile breathes with the two authored laugh pulses. Reduce the
    // opening gently between beats without altering the upper incisors.
    const laugh=beat(t,12.36,.26,.073,.22)+.72*beat(t,13.01,.235,.1,.27);
    const lift=.00157*close+.0043*laugh;
    if(!changed&&lift===previousLift)return;
    previousLift=lift;
    for(let k=lip;k<n;k++) {
      const u=uv.getX(k),v=uv.getY(k),kind=uv.getZ(k);
      const pad=4*u*(1-u);
      const weight=kind===4?1:kind===6?.67*v:kind===7?.67+.33*v:0;
      const y=source[3*(k-lip)+1]+lift*weight*pad;
      const z=depth(p.getX(k),y);
      const fade=kind===3?v:kind===4?1-v:0;
      const margin=.00042-.00057*fade**3;
      p.setXYZ(k,p.getX(k),y,Math.max(z+margin,source[3*(k-lip)+2]));
    }
    p.needsUpdate=true;
  };
}

export function guidePortrait(root,row) {
  const roma=row.name==='Roma';
  guideHair(root,roma);
  const moveHand=guideHand(root,roma);
  // Both portrait streams are initialized at frame zero by tourModel.
  const [face,eye]=root.children.filter(n=>n.userData.pose);
  const moveEyes=eyes(eye,roma),moveMouth=smile(face,roma);
  const animate=root.userData.animate;
  root.userData.animate=t=>{
    animate(t);
    moveHand(t%24);
    moveMouth(t%24);
    moveEyes(t%24);
    // The pose writer restores the unindexed packet range every frame.
    // The guide eye shader omits the old iris strips from the draw index.
    const g=eye.geometry;
    g.setDrawRange(0,g.index.count);
    g.clearGroups();
    g.addGroup(0,g.index.count,0);
  };
  root.userData.animate(0);
}
