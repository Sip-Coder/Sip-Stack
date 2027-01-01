import {cornealLight} from './corneal-light.js';
import {fibreMaterial,ribbonTangents,hairTier} from './hair-fibre.js';
import {sipTime} from './village-harbor.js';
import * as T from 'three';

const {abs,sin,cos,sqrt,exp,PI,max,min} = Math;
const bell = x => exp(-x*x);
const sat = x => max(0,min(1,x));
const ramp = (x,a,b) => T.MathUtils.smoothstep(x,a,b);
const mix = T.MathUtils.lerp;

// The portrait is measured in mm relative to the head joint. Every patch
// carries its own diffuse colour and can be lit from any inspection angle.
function patch(parent,name,n,m,point,roughness=.6,moving=false) {
  const geo=new T.BufferGeometry();
  const p=new T.Float32BufferAttribute(new Float32Array(3*(n+1)*(m+1)),3);
  const c=new T.Float32BufferAttribute(new Float32Array(p.array.length),3);
  const ids=[];
  for(let j=0;j<m;j++) for(let i=0;i<n;i++) {
    const a=j*(n+1)+i,b=a+n+1;
    ids.push(a,a+1,b,b,a+1,b+1);
  }
  function draw() {
    for(let j=0,k=0;j<=m;j++) for(let i=0;i<=n;i++,k++){
      const [x,y,z,color]=point(i/n,j/m);
      p.setXYZ(k,x*.001,y*.001,z*.001);
      if(color) c.setXYZ(k,color.r,color.g,color.b);
    }
    p.needsUpdate=c.needsUpdate=true;
    geo.computeVertexNormals();
  }
  geo.setIndex(ids);
  geo.setAttribute('position',p);
  geo.setAttribute('color',c);
  if(moving) p.setUsage(T.DynamicDrawUsage);
  draw();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,material);
  mesh.name=name;
  parent.add(mesh);
  return {mesh,draw};
}

// Bake the normal change for each expression once. Three blends these
// alongside the matching position deltas, including between syllables.
function expressionNormals(geo) {
  const {position,normal}=geo.attributes;
  const rest=position.array.slice(),base=normal.array.slice();
  geo.morphAttributes.normal=geo.morphAttributes.position.map(delta=>{
    for(let i=0;i<rest.length;i++)position.array[i]=rest[i]+delta.array[i];
    geo.computeVertexNormals();
    const offset=normal.array.slice();
    for(let i=0;i<offset.length;i++)offset[i]-=base[i];
    return new T.BufferAttribute(offset,3);
  });
  position.array.set(rest);
  normal.array.set(base);
}

// Smooth, nonuniform cross sections from the jaw to the vault. The head
// profile, eye sockets, brow arches and philtrum share the same depth field.
function facialSurface({skin,female,variant,old},parent) {
  // The workers share the rig, but not the mandible, alae or cheek planes.
  const [jaw,nose,alar,cheek]=[
    [-1,.98,1.13,.9],[6,1,1,1.04],[-7,.91,.96,1.02],[3,1.04,1.12,.74],
    [-4,.93,1.04,1.17],[4,.92,1.24,1],[-2,.98,.96,.93],[0,1.04,1,.92]
  ][variant];
  // Taper the sides between the jaw angle and the cheekbone. The wider
  // mandibles previously extended almost vertically up to the ears.
  const taper=1.5+.55*max(0,jaw);
  const rings=[
    [-8,0,61,61],[-6,19,47,76],[0,33,19,84],[9,48+jaw,-6,87],
    [24,62+jaw-taper*.36,-32,84],[40,71+jaw-taper,-57,85],[64,78+jaw*.6-taper*.82,-76,84],
    [89,82,-88,85],[114,83,-95,87],[132,83,-99,90],
    [157,82,-99,88],[179,79,-93,83],[196,71,-82,76],[213,55,-62,58],
    [222,40,-44,39],[229,0,-5,-5]
  ];
  function section(y,k) {
    let i=1;
    while(i<rings.length-1 && rings[i][0]<y) i++;
    const a=rings[i-1],b=rings[i],prev=rings[max(i-2,0)],next=rings[min(i+1,rings.length-1)];
    const span=b[0]-a[0],t=sat((y-a[0])/span);
    const m=(b[k]-prev[k])/(b[0]-prev[0]),n=(next[k]-a[k])/(next[0]-a[0]);
    return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*span*((1-t)*m-t*n);
  }
  function features(x,y) {
    const a=abs(x);
    const side=bell((a-33)/21);
    const malar=bell((a-44)/23)*bell((y-86)/20);
    const base=7*cheek*malar-4.1*bell((y-113)/11)*side+3.7*bell((y-130)/10)*side
      +5*bell(a/29)*bell((y-45)/16)+2.3*bell(a/17)*bell((y-10)/10);
    const width=10.3*alar+2.1*bell((y-76)/11);
    const bridge=14.5*bell(x/width)*bell((y-93)/27);
    const tip=16.1*bell((x/(10.4*alar))**2)*bell((y-75)/11);
    const ala=12*bell((a/alar-12)/6.9)*bell((y-72)/7.8);
    const pit=3.9*bell((a/alar-8.4)/3.5)*bell((y-66.5-.23*(a/alar-8))/3.1);
    const philtrum=1.48*bell((a-4)/3.4)*bell((y-57)/8);
    const cleft=1.6*bell(a/15)*bell((y-23)/5);
    const hollow=bell((a-54)/17)*bell((y-55)/21)*ramp(a,29,44);
    return base-(1.1+.35*taper)*hollow+nose*(bridge+tip+ala-pit)+philtrum-cleft-
      (old?1.55:.76)*bell((a-20+.48*(y-62))/3)*bell((y-56)/17);
  }
  function depth(x,y) {
    const k=x/max(.001,section(y,1)),q=sqrt(max(0,1-k*k));
    return mix(section(y,2),section(y,3),.5+.5*q**.74)+q*features(x,y);
  }
  const {mesh}=patch(parent,'Face skin',168,148,(u,v)=>{
    const t=(u-.5)*PI*2,angle=t-.65*sin(t);
    // Extra samples through the tip, nostril wings and lower lids.
    const y=-8+237*v+13*sin(2*PI*v),a=abs(section(y,1)*sin(angle));
    const x=section(y,1)*sin(angle),f=cos(angle);
    const z=f>0 ? depth(x,y) : mix(section(y,2),section(y,3),.5-.5*(-f)**.74);
    const color=skin.clone();
    if(f>0) {
      const malar=bell((a-46)/24)*bell((y-86)/21);
      const flush=.22*malar+.17*bell(a/18)*bell((y-72)/12);
      const bags=bell((a-34)/22)*bell((y-106)/9);
      const shadow=.15*bags+.32*bell((a-33)/21)*bell((y-120)/8)
        +.14*bell(a/25)*bell((y-28)/5)+.23*bell(a/20)*bell((y-66)/4);
      const beard=!female && variant!==0 ? .17*ramp(a-y*.35,-2,33)*(1-ramp(y,30,74)) : 0;
      color.r*=1+.35*flush;
      color.g*=1-.86*flush;
      color.b*=1-.68*flush;
      color.multiplyScalar(1-shadow-beard);
      // Pigment under the nasal wings, along the plane turned away from light.
      const nostril=bell((a/alar-9)/3.9)*bell((y-66-.2*(a/alar-9))/2.2);
      color.multiplyScalar(1-.94*nostril);
      // Folds radiate from the outer canthus, with softer pigment in the troughs.
      const crow=bell((a-55)/7)*bell((y-109)/8)*(.5+.5*sin(y*1.65+a*.56));
      const crease=bell((a-19+.42*(y-60))/3.9)*bell((y-53)/13);
      const furrow=bell((y-149)/9)*bell(a/43)*(.5+.5*cos((y-1.8*bell((a-33)/21))*1.09));
      color.multiplyScalar(1-(old?.18:.052)*(crow+.7*crease+.48*furrow));
    }
    return [x,y,z,color];
  });
  // Opening the mouth lowers the mandible while the cheek pads lift and
  // round with a smile. Keep the temples and the attachment to the neck fixed.
  const geo=mesh.geometry,p=geo.attributes.position;
  // Anchor pigment and short beard growth to bind-space skin rather than
  // camera coordinates. Fade individual follicles below screen resolution.
  const stubble=!female && [1,3,5,7].includes(variant);
  mesh.material.customProgramCacheKey=()=> 'village-skin-'+stubble;
  mesh.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 dermis;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ndermis = position*1000.;');
    shader.fragmentShader='varying vec3 dermis;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      vec2 cell=dermis.xy+dermis.z*vec2(.37,-.18);
      vec3 jitter=fract(floor(cell*1.33).xyx*vec3(.1031,.1030,.0973));
      jitter += dot(jitter, jitter.yzx + 33.33);
      vec2 seed=fract((jitter.xx+jitter.yz)*jitter.zy);
      float density=1.-smoothstep(.24,1.9,length(fwidth(cell)));
      float hair=1.-smoothstep(.08,.28,length(fract(cell*1.33)-.5-.68*(seed-.5)));
      float underJaw=1.-smoothstep(26.,69.,dermis.y-.46*abs(dermis.x));
      float cheeks=smoothstep(48.,68.,abs(dermis.x))*(1.-smoothstep(75.,104.,dermis.y));
      float upperLip=(1.-smoothstep(7.,11.,abs(dermis.y-54.)))*(1.-smoothstep(19.,34.,abs(dermis.x)));
      float beard=max(upperLip,max(underJaw,cheeks))*smoothstep(11.,43.,dermis.z);
      diffuseColor.rgb*=1.+density*.057*(seed.x-.5);
      ${stubble ? 'diffuseColor.rgb *= 1.-beard*(.12+density*.48*hair);' : ''}
      `);
  };
  const open=new Float32Array(p.array.length),smile=open.slice();
  for(let i=0;i<p.count;i++){
    const a=abs(p.getX(i))*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000;
    const lower=(1-ramp(y,21,44))*ramp(z,5,66);
    // As the mandible drops, draw the soft tissue below the malar pad
    // inward a little. Keep this clear of the lips, ears and eye sockets.
    const draw=ramp(a,30,51)*bell((y-53)/21)*ramp(z,-10,34);
    open[3*i]=-.0016*draw*Math.sign(p.getX(i));
    open[3*i+1]=-.008*lower-.0013*draw;
    open[3*i+2]=-.002*lower;
    const cheek=bell((a-41)/20)*bell((y-77)/21)*ramp(z,35,69);
    smile[3*i+1]=.004*cheek;
    smile[3*i+2]=.00085*cheek;
  }
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[new T.BufferAttribute(open,3),new T.BufferAttribute(smile,3)];
  expressionNormals(geo);
  mesh.updateMorphTargets();
  for(const s of [-1,1]) {
    // Helix and recessed concha with a fuller lobe below.
    patch(parent,'Ear skin',64,44,(u,v)=>{
      const a=u*2*PI, r=sin(v*PI),x=r*sin(a),y=r*cos(a);
      const f=cos(v*PI),outside=ramp(f,0,.22);
      const fold=bell((r-.83)/.117);
      const helix=bell((r-.5)/.13)*ramp(.23-x+.4*y,-.05,.44);
      const tragus=bell((x-.41)/.2)*bell((y+.16)/.26);
      const bowl=bell((x-.09)/.43)*bell((y+.09)/.5);
      const relief=outside*(3.8*fold+2.2*helix+3.7*tragus-4.4*bowl);
      const color=skin.clone().multiplyScalar(.82+.069*relief-.18*bowl);
      color.g*=.93;
      return [s*(83+f*8+relief+4*y-3*x),95+30*y,1+(16+2.6*y)*x-6*y,color];
    });
  }
  // Cache the small changing patches at 1 mm spacing. The eyelid, brow
  // and lip controls sample the same surface as the static skin.
  const table=new Float32Array(64*152);
  for(let y=0;y<152;y++)for(let x=0;x<64;x++)table[y*64+x]=depth(x,y);
  function relief(x,y) {
    const a=abs(x),i=Math.floor(a),j=Math.floor(y),u=a-i,v=y-j;
    const n=j*64+i;
    return mix(mix(table[n],table[n+1],u),mix(table[n+64],table[n+65],u),v);
  }
  return {depth:relief,section,face:mesh};
}

function coiffure({hair,female,variant,skin},parent,section) {
  // Forehead height, width of the part, sweep and curl vary with each
  // cut. Keep the rear line low enough to meet the bound nape.
  const [forehead,part,wave,comb,curl]=[
    [161,.3,3.2,.6,.1],[175,-.38,2.8,.49,.66],[173,-.13,7,.38,.19],
    [178,.52,3,.57,.25],[157,.65,9,-1.33,.89],[164,-.45,3,-.66,.73],
    [182,.22,7,.24,.24],[164,-.64,6.5,1.28,.37]
  ][variant];
  const low=hairTier()==='low';
  // Head space, in millimetres. Pull the crown off the centre axis and
  // comb the sections into a whorl instead of a radial point.
  const spiral=comb<0?-1:1;
  const grey=variant===3||variant===6;
  function outline(t,v,drop=0,lift=0) {
    const sway=sin(11*t+15*v+variant);
    const crown=ramp(v,.49,1);
    const a=t+(1-v)*v*(comb+.22*curl*sway)+spiral*.81*crown;
    const frontal=ramp(cos(a),.37,.97);
    const widow=3.5*bell((a-.05)/.19);
    const temple=(female?6.5:10.5)*bell((abs(a)-1.22)/.17);
    const edge=mix((female?44:72)+54*ramp(cos(a),-.68,.49),forehead,frontal)
      +4.7*sin(a*5+variant)+1.55*sin(a*13+2*variant)+1.23*sway-temple-widow-.96*sin(19*t+2*variant)
      +(female?3.5:12)*bell((abs(a)-.88)/.21)+.36*sin(t*39);
    // Tuck the temple behind the top of the ear. A thick swept lock
    // otherwise intersects the concha as it curves over the sideburn.
    const ear=ramp(abs(a),1.29,1.56)*(1-ramp(abs(a),1.64,1.93));
    const y=mix(mix(edge,121,ear),228.98,sin(v*PI*.5))-drop;
    const ridge=cos(33*t+v*8+sin(13*t))+.54*sin(52*t-v*7);
    const flow=bell((t-part)/.12);
    const rise=ramp(v,0,.065);
    const d=(-.37+rise*2.13+ramp(v,0,.17)*wave+
      ((ridge+curl*sway)*.8-flow*2.12)*ramp(v,.01,.14))*(1-v**4)+lift;
    const c=cos(a);
    return [(section(y,1)+d)*sin(a)+9*part*crown,
      y+(wave+2)*v-9*flow*v*(1-v),
      mix(section(y,2),section(y,3),.5+.5*Math.sign(c)*abs(c)**.74)+c*d-12*crown];
  }
  const segments=192,rows=32,stride=segments+1;
  const {mesh}=patch(parent,'Swept hair',segments,rows,(u,v)=>{
    const t=(u-.5)*2*PI;
    const color=hair.clone().multiplyScalar((.83+.15*cos(33*t+v*8+sin(13*t))+
      .11*cos(72*t)+.1*sin(11*t+15*v+variant))*(.73+.27*ramp(v,0,.10)));
    color.multiplyScalar(grey?.78:1).lerp(skin,.53*(1-ramp(v,0,.046)));
    return [...outline(t,v),color];
  },.57);
  // Fibres run along the combed sections and fan out near the part.
  // Fade the finest striations on distant silhouettes and at the crown.
  const uv=[];
  for(let j=0;j<=rows;j++) for(let i=0;i<=segments;i++) uv.push(i/segments,j/rows);
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // Each column already describes the path of a lock. Use it for the
  // anisotropic highlight too, including near the horizontal crown.
  const p=mesh.geometry.attributes.position;
  const tangent=new T.BufferAttribute(new Float32Array(p.array.length),3);
  const along=new T.BufferAttribute(new Float32Array(p.count),1);
  const delta=new T.Vector3(),prior=new T.Vector3();
  for(let i=0;i<p.count;i++) {
    const row=Math.floor(i/stride);
    delta.fromBufferAttribute(p,row===rows?i:i+stride);
    prior.fromBufferAttribute(p,row===0?i:i-stride);
    delta.sub(prior).normalize().toArray(tangent.array,3*i);
    along.setX(i,row/rows);
  }
  mesh.geometry.setAttribute('strandTangent',tangent);
  mesh.geometry.setAttribute('strandRoot',along);
  // Strand lanes first, then the fibre highlight wraps that compile.
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.hairPart={value:part};
    shader.vertexShader='varying vec2 sweep;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nsweep=uv;');
    shader.fragmentShader='uniform float hairPart; varying vec2 sweep;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      float t=6.283185*(sweep.x-.5);
      float v=sweep.y;
      float flow=t+.005*sin(12.*t+9.*v)+.003*sin(26.*t-6.*v);
      float bands=.25*cos(28.*flow+3.*v)+.15*cos(56.*flow+5.*v);
      float lines=.15*cos(163.*flow+9.*v)+.19*sin(287.*flow-13.*v);
      float fine=.23*sin(532.*flow+sin(173.*t))+.13*cos(715.*flow-1.7*sin(63.*t));
      float w=fwidth(flow);
      float base=1.-smoothstep(.08,.44,v);
      float strandPart=(1.-smoothstep(.012,.067,abs(t - hairPart+.017*sin(33.*v))))*base;
      diffuseColor.rgb*=1.-.34*strandPart;
      diffuseColor.rgb*=max(.08,1.+bands*(1.-smoothstep(.018,.044,w))+
         lines*1.44*(1.-smoothstep(.012,.028,w))+
         fine*1.22*(1.-smoothstep(.0025,.01,w)));
      `);
  };
  mesh.material.customProgramCacheKey=()=> 'village-coiffure-fibre';
  fibreMaterial(mesh.material,{gain:1.18,key:'village-shell'});
  // Layer short, fine root hairs over the skin transition. Longer locks
  // overlap in loose groups, changing direction through the part. All
  // strips start under the skin or inside the shell and taper at the tip.
  const pos=[],tint=[],indices=[];
  const clusters=low?86:145;
  const count=clusters*4;
  const seed=i=>.5+.5*sin(i*341.563+variant*87.62);
  for(let i=0;i<count;i++){
    const strand=i%4,group=Math.floor(i/4);
    const short=strand!==3;
    const t=(group/clusters-.5)*2*PI+.011*sin(group*42)+(strand-1)*.012;
    const blade=.72+.28*cos(t*7+variant);
    const direction=Math.tanh((t-part)*5);
    const cluster=seed(group*1.94);
    const dip=(.71+.29*sin(t*8+variant))*(.39+.61*cluster);
    const fine=seed(i*1.38);
    const reach=(short?.076+.13*fine:.38+.31*fine)*blade;
    const length=short?9:13;
    const pigment=hair.clone().multiplyScalar((.74+.61*seed(i+1.53))*(grey?.73:1));
    const hairline=short ? (2.7+5.6*seed(i*.69))*dip : 0;
    const spread=short?(strand===1?.0068:.0029)+.002*fine:.004+.006*seed(i*1.67);
    const offset=short ? .023+.116*cluster : .05+.12*fine;
    const base=short?0:.028+seed(i*.93)*.26;
    const peak=short?1.76:1.28+1.66*fine;
    for(let k=0;k<=length;k++){
      const f=k/length;
      const angle=t+offset*direction*f+.025*sin(f*PI)*sin(group*.78);
      const width=spread*(.035+sin(f*PI)**.65);
      const v=base+reach*f;
      const shade=pigment.clone().lerp(skin,short?.66*(1-ramp(f,.04,.48)):0);
      const lift=peak*sin(PI*f)**.72-(short?1.1*f:.89);
      for(const sign of [-1,1]){
        const [x,y,z]=outline(angle+sign*width,v,hairline*(1-f),lift);
        const id=pos.length/3;
        pos.push(.001*x,.001*y,.001*z);
        tint.push(shade.r,shade.g,shade.b);
        if(sign>0 && k)indices.push(id-3,id-2,id-1,id-1,id-2,id);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  ribbonTangents(g);
  const wispMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72});
  fibreMaterial(wispMat,{gain:.83,key:'village-wisp'});
  const fringe=new T.Mesh(g,wispMat);
  fringe.name='Hair wisps';
  parent.add(fringe);
}

// The eyelids redraw the cornea at a modest resolution as they blink.
// Evaluate the iris in millimetres per fragment, independent of that grid,
// so its circular outline stays round during a saccade or a partial blink.
function irisFinish(material,pigment,centre) {
  const fixation=new T.Vector2(centre,113.8);
  // The moving lens below already supplies the wet highlight. Diffuse
  // the underlying iris so a second white reflection cannot hide the pupil.
  material.customProgramCacheKey=()=> 'village-iris-v3';
  material.onBeforeCompile=shader=>{
    shader.uniforms.stroma={value:pigment};
    shader.uniforms.fixation={value:fixation};
    shader.uniforms.socket={value:centre};
    shader.vertexShader='varying vec2 cornealPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncornealPoint=position.xy*1000.;');
    shader.fragmentShader='varying vec2 cornealPoint; uniform vec2 fixation; uniform vec3 stroma;\n'+
      shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 aperture=cornealPoint-fixation;
      float r=length(aperture), theta=atan(aperture.y,aperture.x+.0001);
      float aa=clamp(.5*fwidth(r),.065,2.);
      // Radial folds, the amber collarette, the limbal ring and lid shadow.
      float field=theta*29.+sin(theta*11.+r*.85)+.3*sin(theta*5.-r);
      float ray=.5*sin(field)+.29*sin(theta*83.+field+r*1.5)+.21*cos(theta*53.-r);
      float collarette=1.-smoothstep(.1,.7,abs(r-3.42-.32*ray));
      float contrast=1.-smoothstep(.13,.71,aa);
      vec3 fibres=stroma*(1.09-.097*aperture.y+.48*ray*contrast);
      fibres+=vec3(.074,.032,.005)*collarette;
      vec3 dark=vec3(.007,.004,.003);
      fibres=mix(fibres,dark,1.-smoothstep(2.62-aa,2.78+aa,r));
      fibres=mix(fibres,dark,.89*smoothstep(4.63-aa,5.93+aa,r));
      vec3 coat=vec3(.65,.585,.514);
      float corner=smoothstep(9.,15.6,abs(abs(cornealPoint.x)-33.));
      coat*=mix(vec3(1.),vec3(.88,.46,.39),corner);
      diffuseColor.rgb*=mix(fibres,coat,smoothstep(5.88-aa,6.17+aa,r));
      float bounce=(1.-smoothstep(.0,1.3,abs(r-4.8)))*smoothstep(2.,5.3,-aperture.y);
      diffuseColor.rgb+=vec3(.038,.041,.043)*bounce;
      `);
    cornealLight(shader,{
      uniforms:'uniform vec2 fixation; uniform float socket;',
      xy:'(position.xy*1000.-mix(vec2(socket,113.8),fixation,.42))/7.8',
      mask:'(1.-smoothstep(5.5,8.1,r))*smoothstep(.15,.65,vColor.r)'
    });
  };
  return fixation;
}

// One moving buffer per orbit. Short fine lashes on the lower lid, longer
// fanned upper lashes and tapered brow hairs follow each lid and brow arc.
function eyeHair(parent,{hair,skin,female,old},side) {
  const geo=new T.BufferGeometry(),ids=[],strokes=[],colour=[];
  const steps=4;
  for(const [kind,count] of [['upper',68],['lower',27],['brow',126]]) {
    const brow=kind==='brow',upper=kind==='upper';
    const tint=brow?hair.clone().multiplyScalar(old?.54:.61):new T.Color(0x34201b);
    for(let i=0;i<count;i++) {
      const u=(i+.5)/count,f=sin(PI*u);
      const wave=sin(i*12.783),noise=cos(i*71.3);
      const t=brow?.018+.923*u+.013*noise:side*(-.80+1.76*u+.008*noise);
      const size=(upper?(female?6.1:5.2):3.1)*(.47+.64*f)*(.94+.19*wave);
      const direction=brow?side*mix(.24,1,ramp(u,0,.4)):side*(.54*u+.17*noise-.096*cos(i*.7));
      const v=brow?.36+.31*sin(i*8.73):0;
      strokes.push({brow,upper,t,size,direction,v,noise});
      const ink=tint.clone().lerp(skin,brow?.04+.03*wave:upper?.035:.16);
      for(let k=0;k<=steps;k++) {
        const n=colour.length/3;
        colour.push(ink.r,ink.g,ink.b,ink.r,ink.g,ink.b);
        if(k) ids.push(n-2,n-1,n,n,n-1,n+1);
      }
    }
  }
  const p=new T.BufferAttribute(new Float32Array(colour.length),3);
  p.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',p);
  geo.setAttribute('color',new T.Float32BufferAttribute(colour,3));
  geo.setIndex(ids);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.81,side:T.DoubleSide
  }));
  mesh.name='Lashes and brow hair';
  parent.add(mesh);
  return (aperture,surface,browPoint,centre,width,closure)=>{
    let n=0;
    for(const {brow,upper,t,size,direction,v,noise} of strokes) {
      const [x,y,z]=brow?browPoint(t,v):[centre+width*t,aperture(t,upper),0];
      const edge=brow?z:surface(t,y)+.18;
      for(let k=0;k<=steps;k++) {
        const f=k/steps;
        const r=(1-.95*f)*(brow?.139:upper?.142:.102);
        const dx=(brow?4.9:size)*direction*f;
        const dy=brow?f*(2.55+noise-3.36*t+.5*sin(f*PI)):
          size*f*(upper?.09+.55*f-.89*closure:-.5-.29*f);
        const dz=brow?.16+.38*sin(f*PI)-f*t*t*2.4:size*f*(.95-.21*f);
        const a=(x+dx)*.001,b=(y+dy)*.001,c=(edge+dz)*.001;
        const h=brow?r*.001:0,w=brow?r*.00022:r*.001;
        p.setXYZ(n++,a-w,b+h,c);
        p.setXYZ(n++,a+w,b-h,c);
      }
    }
    p.needsUpdate=true;
    geo.computeVertexNormals();
  };
}

// The lid and vermilion have their own moving topology. Across the soft
// outer edge, align their shading normals to the underlying face. Without
// this the downward-facing underside reads as a hard ring around each eye.
function skinEdge(part,depth,upper,lip=false) {
  const {geometry}=part.mesh,p=geometry.attributes.position;
  const n=geometry.attributes.normal;
  const direction=upper?1:-1;
  const base=new T.Vector3(),normal=new T.Vector3();
  const rows=11,cols=p.count/rows;
  const weights=new Float32Array(p.count);
  for(let i=0;i<p.count;i++) {
    const v=Math.floor(i/cols)/(rows-1),u=2*(i%cols)/(cols-1)-1;
    const ends=ramp(abs(u),.72,1);
    const transition=lip?ramp(v,.32,.86):upper?ramp(v,.52,.9):ramp(v,.12,.66);
    weights[i]=mix(transition,1,ends*(lip?.72:.88));
  }
  return ()=>{
    part.draw();
    for(let i=0;i<p.count;i++) {
      if(!weights[i])continue;
      const x=p.getX(i)*1000,y=p.getY(i)*1000;
      base.set(depth(x-.6,y)-depth(x+.6,y),depth(x,y-.6)-depth(x,y+.6),1.2)
        .normalize().multiplyScalar(direction);
      normal.fromBufferAttribute(n,i).lerp(base,weights[i]).normalize();
      n.setXYZ(i,normal.x,normal.y,normal.z);
    }
    n.needsUpdate=true;
  };
}

function orbit(profile,parent,depth,side) {
  const {skin,hair,iris,female,old}=profile;
  let closure=0,gazeX=0,gazeY=0,raise=0,squint=0;
  const width=female?15.7:15.3;
  const centre=side*33;
  const almond=x=>max(0,1-x*x)**.69;
  const canthus=x=>113.2+side*x*1.15-.7*almond(x);
  function aperture(x,upper) {
    const open=(upper?5.44-1.13*x*side:-3.44-.83*x*side)*(1-squint*(upper?.167:.36));
    return canthus(x)+mix(open,-1.55,closure)*almond(x)+gazeY*.29*almond(x);
  }
  // Project the cornea and both lids onto one shared convex patch. Closing
  // the lids reduces the visible surface instead of pushing through a sphere.
  function surface(u,y) {
    const x=centre+width*u;
    return depth(x,113.2)+.25+4.8*almond(u)-.01*(y-113.2)**2;
  }
  const ink=skin.clone(),duct=new T.Color(0xc87b68);
  const cornea=patch(parent,'Cornea and iris',44,16,(u,v)=>{
    const t=u*2-1,y=mix(aperture(t,false),aperture(t,true),v);
    const x=centre+width*t;
    const light=(1-.81*v**3.5-.17*(1-v)**5)*(1-.48*t*t)*(1-.7*closure);
    ink.setRGB(light,light,light);
    return [x,y,surface(t,y),ink];
  },.76,true);
  const fixation=irisFinish(cornea.mesh.material,iris,centre);
  const hairs=eyeHair(parent,profile,side);
  const lids=[false,true].map(upper=>skinEdge(patch(parent,'Eyelid skin',44,10,(u,v)=>{
    const t=u*2-1,x=centre+width*t, edge=aperture(t,upper);
    const y=mix(edge,canthus(t)+(upper?15:-13.5)*(almond(t)+.24),v);
    const crease=bell((v-(upper?.39:.62))/.136)*almond(t);
    // Fade back into the cheek on its own tangent. A spherical lower lid
    // here would leave a sharp circular bag around the orbit.
    const p=depth(x,y),join=1-ramp(v,0,.87);
    const z=p+join*(surface(t,edge)+.15-depth(x,edge))-.18*v**6+
      (upper?1.08:.37)*sin(PI*v)*almond(t)*join-crease*(upper?.9:.21);
    ink.copy(skin).multiplyScalar((upper?.86:.93)+.04*v-(upper?.16:old?.12:.065)*crease);
    ink.lerp(skin,ramp(v,.54,.97));
    if(!upper) {
      const colour=bell((abs(x)-46)/24)*bell((y-86)/21)*v;
      ink.g*=1-.21*colour;
      ink.b*=1-.16*colour;
      ink.multiplyScalar(1-.14*bell((y-106)/9)*v);
    }
    if(v===0) ink.multiplyScalar(upper?.095:.66);
    if(v<=.11 && !upper) ink.lerp(duct,.35);
    return [x,y,z,ink];
  },.54,true),depth,upper));
  function browPoint(u,v) {
    const x=side*(12+46*u);
    const arc=sin(PI*(.18+.97*u));
    const y=129+arc*4.3+raise*(1.05-.62*u)+(v-.5)*(female?4.4:6.1)*sin(PI*u)**.52;
    const z=depth(x,y)+.58+.79*sin(PI*v)*sin(PI*u);
    const edge=ramp(abs(v-.5),.17,.52)+.48*(1-ramp(u,0,.13));
    ink.copy(hair).lerp(skin,min(1,.085+.67*edge)).multiplyScalar(.79+.09*sin(u*137-v*4));
    return [x,y,z,ink];
  }
  const brow=patch(parent,'Brow hair',48,8,browPoint,.67,true);
  return (blink,dx,dy,expression,smile)=>{
    closure=blink;
    gazeX=dx; gazeY=dy; raise=expression; squint=smile;
    fixation.set(centre+gazeX,113.8+gazeY);
    hairs(aperture,surface,browPoint,centre,width,closure);
    cornea.draw();
    for(const draw of lids) draw();
    brow.draw();
  };
}

function mouth({skin,female,variant},parent,depth,paired) {
  let jaw=0,smile=0,purse=0,round=0,corner=0;
  const lip=skin.clone().lerp(new T.Color(0x993e42),female?.48:.31);
  const ink=lip.clone(),teeth=new T.Color(0xe6d8c8),interior=new T.Color(0x40161b);
  const width=()=>24.2+smile*3.4-3.2*purse-5.6*round;
  const bias=.51*sin(variant*3.87);
  // Rounded vowels close from the corners inward. The central opening
  // is shorter and the upper edge lifts without pulling the jaw along.
  const line=t=>42.2+(.74+smile*6.5)*t*t-.49*cos(2*PI*t)+bias*t*(.7+smile)+corner*t**3
    +1.25*jaw*(1-t*t)+max(0,round)*jaw*2.6*(1-t*t)**2;
  // A listener seals the lips at rest. On taking a breath they part
  // softly, before the jaw begins to carry a voiced syllable.
  const rest=()=>paired?.052+.31*ramp(jaw,.03,.22):.49;
  const gap=t=>(rest()+jaw*10.4)*max(0,1-t*t*(1+1.56*max(0,round)))**(paired?.67:.84)+.07;
  const columns=paired?96:64;
  const cavity=patch(parent,'Smile',columns,10,(u,v)=>{
    const t=2*u-1,x=width()*t,y=line(t)-gap(t)*(1-v);
    // The lower edge of the incisors stays with the upper jaw. Recess
    // the canines and mute the enamel in the shadow of the lip.
    const f=abs(t),a=abs(x),tooth=sin(a*.41);
    if(paired) {
      // Incisors stay fixed to the maxilla as the lips widen. The lower
      // edge of each tooth is rounded where it meets its neighbour.
      const slot=a<8.5?a/8.5:1+(a-8.5)/6.64;
      const seam=bell((slot-Math.round(slot))/.081);
      const edge=40+.0029*x*x+.49*seam+.45*ramp(slot,.91,1.19);
      const light=(1-ramp(a,13.1,20.9))*ramp(jaw,.17,.49)*ramp(y,edge-.22,edge+.41);
      ink.copy(interior).multiplyScalar(1-.64*f*f);
      ink.r+=.048*bell((v-.18)/.14)*bell(t/.55)*ramp(jaw,.32,.78);
      ink.lerp(teeth,light*(.83-.28*seam-.22*f)*(1-.6*v**4));
    } else {
      const edge=39.64+1.48*f*f+.34*tooth*tooth+1.46*round;
      const expose=(1-ramp(f,.58,.84))*ramp(jaw,.21,.57)*ramp(y,edge-.3,edge+.44);
      ink.copy(interior).multiplyScalar((1-.56*f*f)*(1+.32*bell((v-.17)/.18)));
      ink.lerp(teeth,expose*(.82-.46*f-.14*tooth**8)*(1-.64*v**6));
    }
    return [x,y,depth(x,y)+.45+(2.4*purse+2.7*max(0,round))*(1-t*t),ink];
  },.56,true);
  const vermilion=[false,true].map(upper=>skinEdge(patch(parent,'Lip skin',columns,10,(u,v)=>{
    const t=2*u-1,x=width()*t,taper=max(0,1-t*t)**.62;
    const thickness=upper?4.9+1.98*bell((abs(t)-.29)/.24):7.68;
    const y=line(t)-(upper?0:gap(t))+(upper?1:-1)*v*thickness*taper;
    const bulge=(upper?1.49:2.12)*sin(PI*v)+1.72*purse*(1-v)+3.07*max(0,round)*(1-v*v);
    const z=depth(x,y)+taper*(1.4*(1-v)+bulge)+.43-1.04*v**3-.54*t**8;
    const grain=.024*sin(74*t+v*1.2)+.016*sin(101*t-v);
    ink.copy(lip).multiplyScalar((upper?.8:1.01)*(1-.33*(1-v)**4+grain));
    ink.lerp(skin,ramp(v,.38,.95));
    if(!female && variant!==0)ink.multiplyScalar(1-.14*ramp(v,.33,1));
    return [x,y,z,ink];
  },.44,true),depth,upper,true));
  return (open,happy,taste,shape,lift=0)=>{
    corner=lift;
    jaw=open; smile=happy; purse=taste; round=shape;
    cavity.draw();
    for(const draw of vermilion) draw();
  };
}

// Voiced beats in seconds, duration, jaw excursion and lip rounding.
// The caller holds his vowels over the dock. In the cantina, each reply
// anticipates the hand beat and takes a breath at a different point.
const neighbour=[
  [.58,.13,.53,.46],[.83,.089,.35,-.14],[1.16,.16,.79,-.21],
  [1.53,.09,.48,.26],[1.84,.15,.66,.69],[2.08,.08,.33,.03],
  [2.79,.11,.42,-.32],[3.02,.13,.78,.39],[3.35,.095,.59,-.19],
  [3.69,.15,.69,-.46],[4.09,.12,.43,-.21]
];
const reply=[
  [.49,.094,.42,.14],[.76,.11,.49,.68],[1.06,.14,.86,-.42],
  [1.36,.083,.46,.17],[1.63,.108,.53,-.15],
  [2.42,.145,.67,.56],[2.77,.105,.53,-.25],[2.98,.106,.35,-.14],
  [3.31,.16,.81,-.32],[3.66,.11,.54,.68],[3.95,.16,.6,.06],[4.29,.1,.33,-.1]
];
const call=[
  [.69,.19,.56,.19],[1.12,.19,.72,-.4],[1.64,.27,.94,.26],
  [2.02,.12,.41,.71],[2.93,.19,.84,.88],[3.42,.15,.53,-.26],[3.94,.29,.88,-.46]
];
const verdict=[
  [.55,.144,.48,.26],[.86,.16,.83,-.33],[1.21,.101,.41,.52],[1.49,.092,.49,-.28],
  [2.31,.14,.61,.66],[2.58,.103,.49,-.22],[2.87,.137,.73,.11],[3.34,.19,.77,-.47],
  [3.64,.126,.45,.63]
];
function articulation(time,guest,dock,terrace=false) {
  const t=(time+(guest?5.9:0))%12;
  let opening=0,round=0,accent=0;
  for(const [when,span,drop,shape] of (dock?call:terrace?verdict:guest?reply:neighbour)) {
    const progress=(t-when)/span;
    opening+=drop*bell(progress);
    round+=shape*bell((progress+.29)*.81);
    accent+=drop*drop*bell((progress+.6)*.46);
  }
  return {opening:sat(opening),round,accent:sat(accent)};
}

// Offset speaking and listening windows for the neighbouring villagers.
// The eyes anticipate a turn, the chin follows and the hand settles last.
function beat(t,start,attack,hold,release) {
  return ramp(t,start,start+attack)*(1-ramp(t,start+attack+hold,start+attack+hold+release));
}
export function conversation(time,guest) {
  const t=(time+(guest?5.9:0))%12;
  const speak=beat(t,.27,.27,3.75,.42);
  const emphasize=beat(t,.62,.65,.56,.62);
  const point=guest? .61*emphasize+beat(t,2.23,.48,.65,.83):
    emphasize+.81*beat(t,2.6,.36,.65,.89);
  const breakPhrase=guest?beat(t,1.61,.22,.32,.16):beat(t,2.09,.16,.28,.18);
  const glance=beat(t,guest?2.09:2.43,.11,.41,.17);
  const listen=beat(t,guest?7.3:8.53,.13,.45,.15);
  const reflect=beat(t,guest?4.61:4.93,.16,.58,.21);
  const follow=beat(t,guest?7.39:8.62,.223,.21,.34);
  const acknowledge=beat(t,guest?8.01:9.24,.32,.21,.49);
  const inhale=beat((t+.5)%12,guest?.065:.11,.38,.18,.29);
  // Answer the end of the partner’s phrase with a silent nod before
  // inhaling. The guest answers promptly, the neighbour weighs the reply.
  const receive=beat(t,guest?10.25:10.67,guest?.18:.25,.04,.36);
  const nod=(guest?.81:.56)*beat(t,guest?6.78:7.15,.21,.04,.25)
      + (guest?.59:.9)*beat(t,guest?8.04:9.31,.19,.047,.28);
  const smile=.83*beat(t,3.24,.6,1.25,1.17)+.63*beat(t,7.09,.67,2.37,1.14);
  return {speak,point,nod,smile,emphasize,breakPhrase,glance,listen,reflect,follow,acknowledge,inhale,receive};
}

// Use the 12 s dialogue clock for both views of a pair. The inherited
// crowd blink advances on the last frame sampled and can miss a closure
// on a seek. Here each pause begins just before a change of attention.
// Times are onset and duration. The taster's longer closure on the sip
// comes from the glass action below.
const pauses={
  neighbor:[[2.16,.176],[4.82,.215],[8.42,.185],[11.56,.19]],
  guest:[[1.29,.191],[5.63,.208],[7.94,.174]],
  pier:[[1.84,.167],[5.28,.214],[9.19,.195]],
  terrace:[[.87,.187],[8.09,.19],[10.82,.212]]
};
function responseBlink(t,events,eye) {
  for(const [start,duration] of events) {
    const u=(t%12-start-.007*eye)/duration;
    if(u>=0 && u<=1)return beat(u,0,.333,.148,.519);
  }
  return 0;
}

export function portrait(worker,row,paired=false) {
  const {rig}=worker, profile=rig.portrait;
  const head=rig.bones[rig.head];
  const {depth,section,face}=facialSurface(profile,head);
  coiffure(profile,head,section);
  const eyes=rig.sides.map(s=>orbit(profile,head,depth,s.s));
  const lips=mouth(profile,head,depth,paired);
  const guest=rig.style==='scarf',dock=row.image.includes('pier-hand');
  const phase=.87*profile.variant+(dock?1.72:0);
  const events=dock ? pauses.pier : row.image.includes('terrace-taster') ? pauses.terrace :
    guest ? pauses.guest : pauses.neighbor;
  const sight=new T.Vector3(),finger=new T.Vector3();
  return (t,partner,gesture)=>{
    const talk=worker.action==='talk';
    const tasting=worker.action==='taste';
    const terrace=paired&&tasting;
    const harbor=terrace||dock;
    const cycle=terrace?sipTime(t):t%(2*PI/1.23);
    const sip=tasting?ramp(-cos(1.23*cycle),.45,.96):0;
    const savor=terrace ? beat(cycle,2.19,.2,.36,.61)
      : tasting ? beat(cycle,2.19,.2,.32,.26) : 0;
    const after=tasting?beat(cycle,guest?3.35:3.14,.47,.27,.71):0;
    const rowing=worker.action==='row';
    const strain=worker.vat ? ramp(worker.vat.depth,0,.104)
      : rowing ? worker.stroke.load
      : worker.staveFocus ? .48+.36*cos(1.34*t+.35)
      : worker.harvest ? rig.studioWalk.reach : 0;
    const focus=['inspect','pick','row'].includes(worker.action);
    const {speak,smile,breakPhrase,glance,listen,follow,reflect,inhale,acknowledge}=conversation(t,guest);
    // Follow the bowl into the sip. The pier hand looks back up first
    // to see the taster's reaction, then she turns to him to answer.
    const watch=terrace ? beat(t%12,2.33,.23,2.64,.26)
      : dock ? beat(t%12,2.01,.18,1.52,.2) : listen;
    if(partner) {
      // Fixate successive features in the moving face. Cross the bridge
      // of the nose on a pause, then follow a nod before glancing down.
      const turn=(t+(guest?5.9:0))%12;
      const shift=beat(turn,guest?1.79:2.25,.074,1.42,.095)+beat(turn,6.61,.081,.68,.098);
      const focusX=(guest?1:-1)*(.012-.027*shift);
      const focusY=.113-.014*beat(turn,8.13,.103,.36,.097);
      partner.localToWorld(sight.set(focusX,focusY,.083));
      head.worldToLocal(sight);
      sight.y-=.113;
      sight.z-=.083;
      if(watch) {
        // Fixate the other person's moving index knuckle, then reacquire
        // the eyes while the head is still on its way back.
        if(harbor) {
          const bowl=terrace?worker.wine.liquid.parent:gesture;
          bowl.localToWorld(finger.set(0,.145,0));
          head.worldToLocal(finger);
        } else head.worldToLocal(gesture.getWorldPosition(finger));
        finger.y-=.113;
        finger.z-=.083;
      }
    } else if(tasting) {
      // Pick up the glass with the eyes first. Relax focus at contact,
      // then look past the bowl while considering the taste.
      worker.wine.liquid.parent.localToWorld(sight.set(0,.15,0));
      head.worldToLocal(sight);
      const look=1-.8*after;
      sight.x=look*3.55*Math.tanh(4.6*sight.x);
      sight.y=look*3.16*Math.tanh(5.6*(sight.y-.113))+.48*after;
    } else if(worker.harvest) {
      // Acquire the actual bunch just ahead of the head turn. Follow
      // the pinch, then release the gaze as the fruit falls out of sight.
      worker.harvest.berry.localToWorld(sight.set(0,-.027,0));
      head.worldToLocal(sight);
    } else if(worker.vat||worker.staveFocus) {
      if(worker.vat) worker.rake.localToWorld(sight.set(0,-.46,0));
      else sight.copy(worker.staveFocus);
      head.worldToLocal(sight);
      sight.y=12*T.MathUtils.clamp(Math.atan2(sight.y-.113,Math.hypot(sight.x,sight.z-.083)),-.32,.16);
      sight.x=12*T.MathUtils.clamp(Math.atan2(sight.x,sight.z-.083),-.3,.3);
    }
    const voice=talk||terrace?speak*(1-breakPhrase):0;
    const {opening,round,accent}=voice?articulation(t,guest,dock,terrace):{opening:0,round:0,accent:0};
    const exertion=worker.action==='carry' ? .57 : worker.motion?.tread ? .58*worker.motion.contact : strain;
    const breath=.5+.5*sin(1.79*t+phase);
    // Press the lips briefly after the glass drops. One taster considers
    // the sip for longer while the host signals approval sooner.
    // Wait until the rim has cleared the lower lip before sealing it.
    // Let the brow settle before the verdict, without moving the glass.
    const swallow=terrace ? beat(cycle,3.04,.13,.17,.22)
      : tasting ? beat(cycle,2.91,.14,.11,.23) : 0;
    // Keep the listener's lips together through the glance. Let the brows
    // follow the eyes, leaving the breath before a reply on its own cue.
    const intake=partner?(1-sip)*(1-voice)*(.097*inhale+.059*breakPhrase):0;
    const listening=terrace ? .92*follow : 1.1*listen+.6*follow;
    const open=talk||terrace ? voice*opening+intake+.089*sip*(1-swallow)
      : tasting ? .045+.069*sip-.037*swallow : .017+(.04+.092*exertion)*breath;
    const happy=terrace?.11+.58*after+.53*smile:talk?.11+.97*smile-.06*reflect:tasting?.11+(guest?.46:.63)*after:
      focus?.082+.062*breath:.25+.12*sin(1.18*t+phase)-.18*exertion;
    const corner=partner?(guest?-1:1)*(.97*acknowledge-.33*voice*accent):0;
    lips(open,happy,sip+.28*swallow,voice*round,corner);
    // The jaw has more inertia than the lips. Keep the chin moving
    // through quick closures instead of tracing every vowel exactly.
    const carry=partner && voice ? articulation(t-.048,guest,dock,terrace).opening : 0;
    face.morphTargetInfluences[0]=partner?.57*open+.43*voice*carry:open;
    face.morphTargetInfluences[1]=happy;
    for(const [i,side] of rig.sides.entries()) {
      const eye=rig.bones[side.eye];
      const close=paired ? responseBlink(t,events,i) : ramp(-eye.position.z+.077,0,.0024);
      const blink=Math.max(close,.21*sip,savor,.16*strain);
      const track=eye.rotation;
      const lift=terrace?1.58*after-.61*sip-.92*swallow+voice*(.88+2.6*accent)+.73*smile:talk?voice*(.88+2.64*accent)+.95*smile-.72*reflect:
        tasting?1.68*after-.61*sip:focus?-1.27-.86*strain:.56*cos(1.8*t+phase)-.88*exertion;
      if(partner) {
        // Each eye turns from its own centre. The hands often pass
        // substantially closer to the listener than the speaker's face.
        const x=sight.x-side.s*.033;
        let dx=12*Math.atan2(x,sight.z)+(guest?-2.3:2.1)*reflect*(terrace?.077:harbor?.45:1);
        let dy=12*Math.atan2(sight.y,Math.hypot(x,sight.z))-2.7*glance*(harbor?.22:1)-(terrace?.105:.85)*reflect;
        if(watch) {
          // The near edge of the glass passes within a few centimetres
          // of her nose. Relax convergence and look beyond the rim there.
          const depth=terrace?Math.max(finger.z,.406):finger.z;
          const u=finger.x-side.s*.033;
          const pitch=Math.atan2(finger.y,Math.hypot(u,depth));
          const yaw=Math.atan2(u,depth);
          dx=mix(dx,12*(terrace?T.MathUtils.clamp(yaw,-.24,.27):yaw),watch);
          dy=mix(dy,12*T.MathUtils.clamp(pitch,terrace?-.251:-.54,.31),watch);
        }
        const respond=.85*inhale+.73*acknowledge*side.s*(guest?-1:1);
        eyes[i](blink,dx,dy,(lift+listening)*(1+.15*side.s)+respond,happy+.27*reflect);
        continue;
      }
      if(worker.harvest) {
        const {trackBunch,reach,drop}=rig.studioWalk;
        const weight=worker.harvest.berry.visible ? trackBunch : 0;
        const x=sight.x-side.s*.033,z=sight.z-.083;
        const pitch=Math.atan2(sight.y-.113,Math.hypot(x,z));
        const yaw=Math.atan2(x,z);
        const dy=mix(-1.3-1.8*reach,12*T.MathUtils.clamp(pitch,-.40,.16),weight);
        const dx=mix((2.1-4.2*drop)*reach-side.s*.18,12*T.MathUtils.clamp(yaw,-.3,.3),weight);
        eyes[i](blink,dx,dy,lift*(1+.15*side.s),happy+.51*exertion+.27*reflect);
        continue;
      }
      const directed=tasting||worker.vat||worker.staveFocus;
      const dx=directed ? sight.x : rowing ? 2.65*worker.courseGlance+.31*sin(1.8*t) : talk ? (guest?1.8:-1.8)+sin(t*2.9+phase)*.69
        : worker.motion?.tread ? 1.1*sin(t*1.5)
        : track.y*12;
      const dy=directed ? sight.y : rowing ? .23-.55*sin(t*2) : talk ? -.25+.44*cos(t*2+phase)
        : worker.motion?.tread ? -3.2*worker.motion.contact
        : -track.x*9;
      eyes[i](blink,dx-side.s*.18,dy,lift*(1+.15*side.s),happy+.51*exertion+.27*reflect);
    }
  };
}
