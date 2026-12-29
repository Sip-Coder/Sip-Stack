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

// Smooth, nonuniform cross sections from the jaw to the vault. The head
// profile, eye sockets, brow arches and philtrum share the same depth field.
function facialSurface({skin,female,variant,old},parent) {
  const jaw=(female?-5:2)+2*sin(variant*2);
  const nose=(female?.92:1.03)+.05*cos(variant*4);
  const rings=[
    [-8,0,61,61],[-6,19,47,76],[0,33,19,84],[9,48+jaw,-6,87],
    [24,62+jaw,-32,84],[40,71+jaw,-57,85],[64,78+jaw*.6,-76,84],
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
    const base=7*malar-5*bell((y-113)/11)*side+5*bell((y-130)/10)*side
      +5*bell(a/29)*bell((y-45)/16)+2.3*bell(a/17)*bell((y-10)/10);
    const width=10.2+1.4*bell((y-76)/10);
    const bridge=17*bell(x/width)*bell((y-93)/26);
    const tip=22*bell(x/11)*bell((y-75)/10);
    const ala=13*bell((a-12)/6)*bell((y-71)/6.5);
    const philtrum=2.1*bell((a-4)/2.9)*bell((y-58)/8);
    return base+nose*(bridge+tip+ala)+philtrum-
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
      const nostril=bell((a-9)/3.5)*bell((y-66-.2*(a-9))/1.85);
      color.multiplyScalar(1-.94*nostril);
      if(old) color.multiplyScalar(1-.12*bell((a-57)/9)*bell((y-106)/10)*(.5+.5*sin(y*1.4+a*.3)));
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
    open[3*i+1]=-.008*lower;
    open[3*i+2]=-.002*lower;
    const cheek=bell((a-41)/20)*bell((y-77)/21)*ramp(z,35,69);
    smile[3*i+1]=.004*cheek;
    smile[3*i+2]=.002*cheek;
  }
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[new T.BufferAttribute(open,3),new T.BufferAttribute(smile,3)];
  mesh.updateMorphTargets();
  for(const s of [-1,1]) {
    // Helix and recessed concha with a fuller lobe below.
    patch(parent,'Ear skin',32,16,(u,v)=>{
      const a=u*2*PI, r=sin(v*PI),x=r*sin(a),y=r*cos(a);
      const fold=bell((r-.79)/.16),f=cos(v*PI);
      const color=skin.clone().multiplyScalar(.76+.25*fold-.36*bell(r/.45));
      return [s*(83+f*8+fold*4+4*y),95+30*y,1+16*x-6*y,color];
    });
  }
  // Cache the small changing patches at 1 mm spacing. The eyelid, brow
  // and lip controls sample the same surface as the static skin.
  const table=new Float32Array(64*144);
  for(let y=0;y<144;y++)for(let x=0;x<64;x++)table[y*64+x]=depth(x,y);
  function relief(x,y) {
    const a=abs(x),i=Math.floor(a),j=Math.floor(y),u=a-i,v=y-j;
    const n=j*64+i;
    return mix(mix(table[n],table[n+1],u),mix(table[n+64],table[n+65],u),v);
  }
  return {depth:relief,section,face:mesh};
}

function coiffure({hair,female,variant},parent,section) {
  const part=variant%2 ? .54 : -.62;
  const wave=female ? 8:5;
  function outline(t,v) {
    const a=t+(1-v)*v*(part>.1 ? .83:-.83), side=abs(a);
    const frontal=ramp(cos(a),.4,.99);
    const edge=(female?44:72)+54*ramp(cos(a),-.68,.49)
      +frontal*(female?67:38)+6*sin(a*5+.2)-15*bell((side-1.16)/.14);
    const y=mix(edge,228.98,sin(v*PI*.5));
    const ridge=cos(33*t+v*8+sin(13*t))+.54*sin(52*t-v*7);
    const flow=bell((t-part)/.12);
    const d=(.9+ramp(v,0,.17)*wave+ridge*1.35*sat(v*12)-flow*3*sat(v*7))*(1-v**4);
    const c=cos(a);
    return [(section(y,1)+d)*sin(a),y+8*v-3*flow*v,
      mix(section(y,2),section(y,3),.5+.5*Math.sign(c)*abs(c)**.74)+c*d];
  }
  patch(parent,'Swept hair',192,28,(u,v)=>{
    const t=(u-.5)*2*PI;
    const color=hair.clone().multiplyScalar(.78+.21*cos(33*t+v*8+sin(13*t))+.13*cos(72*t));
    return [...outline(t,v),color];
  },.69);
  // A fringe of tapered ribbons breaks the perfectly even hairline.
  const pos=[],tint=[],indices=[];
  for(let i=0;i<296;i++) {
    const a=(i/296-.5)*2*PI;
    const ink=hair.clone().multiplyScalar(.84+.35*sin(i*13.45));
    for(let k=0;k<=12;k++) {
      const f=k/12, v=.32*f;
      const t=a+.025*cos(2*a+i)*f;
      for(const side of [-1,1]) {
        const [x,y,z]=outline(t+.007*side*(.08+sin(f*PI)),v);
        const id=pos.length/3;
        const fly=(.34+.27*cos(i*23.12))*(1-f);
        pos.push((x+sin(t)*fly)*.001,(y-1.5*fly*bell(f/.12))*.001,(z+cos(t)*fly)*.001);
        tint.push(ink.r,ink.g,ink.b);
        if(side>0 && k) indices.push(id-3,id-2,id-1,id-1,id-2,id);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const fringe=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}));
  fringe.name='Hair wisps';
  parent.add(fringe);
}

// The eyelids redraw the cornea at a modest resolution as they blink.
// Evaluate the iris in millimetres per fragment, independent of that grid,
// so its circular outline stays round during a saccade or a partial blink.
function irisFinish(material,pigment,centre) {
  const fixation=new T.Vector2(centre,113.8);
  material.customProgramCacheKey=()=> 'village-iris';
  material.onBeforeCompile=shader=>{
    shader.uniforms.stroma={value:pigment};
    shader.uniforms.fixation={value:fixation};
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
      // Window catch and the weaker reflection from below.
      vec2 spot=(aperture-vec2(-2.24,1.96))*vec2(.89,1.2);
      float glint=exp(-dot(spot,spot)/1.28);
      float fleck=exp(-13.*pow(length(aperture-vec2(-.5,2.6)),2.));
      float bounce=(1.-smoothstep(.0,1.3,abs(r-4.8)))*smoothstep(2.,5.3,-aperture.y);
      diffuseColor.rgb+=vec3(.92,.99,1.)*(.77*glint+.43*fleck+.041*bounce);
      `);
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
      const t=brow?.006+.923*u:side*(-.80+1.76*u+.008*noise);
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
        const r=(1-.95*f)*(brow?.145:upper?.142:.102);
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

function orbit(profile,parent,depth,side) {
  const {skin,hair,iris,female,old}=profile;
  let closure=0,gazeX=0,gazeY=0,raise=0,squint=0;
  const width=female?15.7:15.3;
  const centre=side*33;
  const almond=x=>max(0,1-x*x)**.69;
  const canthus=x=>113.2+side*x*1.15-.7*almond(x);
  function aperture(x,upper) {
    const open=(upper?5.64-1.19*x*side:-3.18-.89*x*side)*(1-squint*.23);
    return canthus(x)+mix(open,-1.55,closure)*almond(x)+gazeY*.29*almond(x);
  }
  // Project the cornea and both lids onto one shared convex patch. Closing
  // the lids reduces the visible surface instead of pushing through a sphere.
  function surface(u,y) {
    const x=centre+width*u;
    return depth(x,113.2)+.25+6.2*almond(u)-.006*(y-113.2)**2;
  }
  const ink=skin.clone(),duct=new T.Color(0xc87b68);
  const cornea=patch(parent,'Cornea and iris',44,16,(u,v)=>{
    const t=u*2-1,y=mix(aperture(t,false),aperture(t,true),v);
    const x=centre+width*t;
    const light=(1-.81*v**3.5-.17*(1-v)**5)*(1-.48*t*t)*(1-.7*closure);
    ink.setRGB(light,light,light);
    return [x,y,surface(t,y),ink];
  },.37,true);
  const fixation=irisFinish(cornea.mesh.material,iris,centre);
  const hairs=eyeHair(parent,profile,side);
  const lids=[false,true].map(upper=>patch(parent,'Eyelid skin',44,10,(u,v)=>{
    const t=u*2-1,x=centre+width*t, edge=aperture(t,upper);
    const y=mix(edge,canthus(t)+(upper?14:-12)*(almond(t)+.16),v);
    const crease=bell((v-(upper?.43:.62))/.15);
    const p=depth(x,y);
    const z=mix(surface(t,edge)+.15,p-.24,ramp(v,0,1))+
      (upper?1.14:.47)*sin(PI*v)*almond(t)-crease*(upper?.92:.43);
    ink.copy(skin).multiplyScalar((upper?.90:1.03)+.055*v-(upper?.16:old?.11:.045)*crease);
    ink.lerp(skin,ramp(v,.66,.97));
    if(v===0) ink.multiplyScalar(upper?.095:.66);
    if(v<=.11 && !upper) ink.lerp(duct,.35);
    return [x,y,z,ink];
  },.54,true));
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
    for(const lid of lids) lid.draw();
    brow.draw();
  };
}

function mouth({skin,female},parent,depth) {
  let jaw=0,smile=0,purse=0;
  const lip=skin.clone().lerp(new T.Color(0x993e42),female?.54:.32);
  const ink=lip.clone(), teeth=new T.Color(0xe1cdb6),interior=new T.Color(0x3d131a);
  const width=()=>24.2+smile*2.4-3.2*purse;
  const line=u=>42.2+(1.25+smile*5.9)*u*u-.37*cos(2*PI*u)+.54*smile*u;
  const gap=u=>.72+jaw*9*max(0,1-u*u)**.9;
  const cavity=patch(parent,'Smile',38,10,(u,v)=>{
    const t=2*u-1, x=width()*t;
    const y=line(t)-gap(t)*(1-v);
    ink.copy(interior);
    if(abs(t)<.76) ink.lerp(teeth,.71*ramp(jaw,.29,.8)*ramp(v,.52+.19*abs(t),.68+.19*abs(t))*(1-ramp(v,.83,1)));
    return [x,y,depth(x,y)+.5+2.4*purse*(1-t*t),ink];
  },.72,true);
  const vermilion=[false,true].map(upper=>patch(parent,'Lip skin',40,10,(u,v)=>{
    const t=2*u-1,x=width()*t,taper=max(0,1-t*t)**.72;
    const thickness=upper?4.7+1.9*bell((abs(t)-.29)/.24):7;
    const y=line(t)-(upper?0:gap(t))+(upper?1:-1)*v*thickness*taper;
    const z=depth(x,y)+taper*(1.03*(1-v)+(upper?1.66:2.34)*sin(PI*v)+1.72*purse*(1-v))+.52-1.3*v**5;
    ink.copy(lip).multiplyScalar((upper?.79:1.02)*(1-.32*(1-v)**4));
    ink.lerp(skin,ramp(v,.62,1));
    return [x,y,z,ink];
  },.44,true));
  return (open,happy,taste)=>{
    jaw=open; smile=happy; purse=taste;
    cavity.draw();
    for(const part of vermilion)part.draw();
  };
}

// Offset speaking and listening windows for the neighbouring villagers.
// The eyes anticipate a turn, the chin follows and the hand settles last.
function beat(t,start,attack,hold,release) {
  return ramp(t,start,start+attack)*(1-ramp(t,start+attack+hold,start+attack+hold+release));
}
export function conversation(time,guest,dock) {
  const t=(time+(guest?5.9:0))%12;
  const speak=beat(t,.27,.27,3.75,.42);
  const emphasize=beat(t,.62,.65,.56,.62);
  const point=guest? .61*emphasize+beat(t,2.23,.48,.65,.83):
    emphasize+.81*beat(t,2.6,.36,.65,.89);
  const breakPhrase=guest?beat(t,1.61,.22,.32,.16):beat(t,2.09,.16,.28,.18);
  const glance=beat(t,guest?2.09:2.43,.11,.41,.17);
  const listen=beat(t,guest?7.3:8.53,.13,.45,.15);
  const reflect=beat(t,guest?4.61:4.93,.16,.58,.21);
  const nod=beat(t,6.83,.23,.04,.29)+.64*beat(t,7.45,.18,.02,.24);
  const smile=.83*beat(t,3.24,.6,1.25,1.17)+.63*beat(t,7.09,.67,2.37,1.14);
  const hail=dock?beat(t,1.2,.66,1.64,.91):0;
  return {speak,point,nod,smile,hail,emphasize,breakPhrase,glance,listen,reflect};
}

export function portrait(worker,row) {
  const {rig}=worker, profile=rig.portrait;
  const head=rig.bones[rig.head];
  const {depth,section,face}=facialSurface(profile,head);
  coiffure(profile,head,section);
  const eyes=rig.sides.map(s=>orbit(profile,head,depth,s.s));
  const lips=mouth(profile,head,depth);
  const guest=rig.style==='scarf',dock=row.image.includes('pier-hand');
  const phase=.87*profile.variant+(dock?1.72:0);
  const sight=new T.Vector3();
  return (t,partner)=>{
    const talk=worker.action==='talk';
    const tasting=worker.action==='taste';
    const sip=tasting?ramp(-cos(1.23*t),.45,.96):0;
    const cycle=t%(2*PI/1.23);
    const savor=tasting?beat(cycle,2.19,.2,.32,.26):0;
    const after=tasting?beat(cycle,3.14,.47,.27,.71):0;
    const rowing=worker.action==='row';
    const strain=worker.vat ? ramp(worker.vat.depth,0,.104) : rowing ? ramp(cos(2*t-.23),.07,.94) : 0;
    const focus=['inspect','pick','row'].includes(worker.action);
    const {speak,smile,hail,breakPhrase,glance,listen,reflect}=conversation(t,guest,dock);
    if(partner) {
      // Aim at the bridge between the partner's eyes in the moving
      // head frame. Shift to the hands briefly when a gesture lands.
      partner.localToWorld(sight.set(0,.113,.083));
      head.worldToLocal(sight);
      sight.y-=.113;
      sight.z-=.083;
      const distance=Math.hypot(sight.x,sight.z);
      sight.x=12*Math.atan2(sight.x,sight.z)+.13*sin(5.3*t+phase)+(guest?-2.3:2.1)*reflect;
      sight.y=12*Math.atan2(sight.y,distance)-2.7*glance-2.15*listen-.85*reflect;
    } else if(tasting) {
      // Pick up the glass with the eyes first. Relax focus at contact,
      // then look past the bowl while considering the taste.
      worker.wine.liquid.parent.localToWorld(sight.set(0,.15,0));
      head.worldToLocal(sight);
      const look=1-.8*after;
      sight.x=look*3.55*Math.tanh(4.6*sight.x);
      sight.y=look*3.16*Math.tanh(5.6*(sight.y-.113))+.48*after;
    } else if(worker.vat||worker.staveFocus) {
      if(worker.vat) worker.rake.localToWorld(sight.set(0,-.46,0));
      else sight.copy(worker.staveFocus);
      head.worldToLocal(sight);
      sight.y=12*T.MathUtils.clamp(Math.atan2(sight.y-.113,Math.hypot(sight.x,sight.z-.083)),-.32,.16);
      sight.x=12*T.MathUtils.clamp(Math.atan2(sight.x,sight.z-.083),-.3,.3);
    }
    const syllable=.44+.26*sin(18.75*t+phase)+.19*sin(29.3*t)+.11*cos(9.4*t);
    const open=talk?speak*sat(syllable)*(1-breakPhrase):.038+.07*sip;
    const happy=talk?.16+.84*smile:tasting?.14+.41*after:focus?.075:.24+.12*sin(1.18*t+phase);
    lips(open,happy,sip);
    face.morphTargetInfluences[0]=open;
    face.morphTargetInfluences[1]=happy;
    for(const [i,side] of rig.sides.entries()) {
      const eye=rig.bones[side.eye];
      const blink=Math.max(ramp(-eye.position.z+.077,0,.0024),.21*sip,savor,.16*strain);
      const track=eye.rotation;
      const lift=talk?3.1*speak*(.45+.55*cos(4.4*t+phase))+.8*smile:
        tasting?1.68*after-.61*sip:focus?-1.27-.86*strain:.56*cos(1.8*t+phase);
      const directed=partner||tasting||worker.vat||worker.staveFocus;
      const dx=directed ? sight.x : rowing ? 2.65*worker.courseGlance+.31*sin(1.8*t) : talk ? (guest?1.8:-1.8)+2.3*hail+sin(t*2.9+phase)*.69
        : worker.motion?.tread ? 1.1*sin(t*1.5)
        : worker.harvest ? (2.1-4.2*rig.studioWalk.drop)*rig.studioWalk.reach : track.y*12;
      const dy=directed ? sight.y : rowing ? .23-.55*sin(t*2) : talk ? -.25+.44*cos(t*2+phase)
        : worker.motion?.tread ? -3.2*worker.motion.contact
        : worker.harvest ? -1.3-1.8*rig.studioWalk.reach : -track.x*9;
      eyes[i](blink,dx-side.s*(partner?.39:.18),dy,lift*(1+.15*side.s),happy);
    }
  };
}
