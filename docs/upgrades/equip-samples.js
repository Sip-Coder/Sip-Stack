import * as T from 'three';

const tau=2*Math.PI;
const {sin,cos,exp,hypot}=Math;
const smooth=T.MathUtils.smoothstep;

// A brushed ferrule, a slim stainless stem and the original cylindrical
// grip. The raised and recessed grip markings are painted so a finger
// never has to pass through a knurl or a second handle.
function handleFinish(lab) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=lab?'#165750':'#85431e';
  ctx.fillRect(0,0,256,256);
  if (lab) {
    for(let y=0;y<256;y+=8){
      ctx.fillStyle='#072f32'; ctx.fillRect(0,y,256,2);
      ctx.fillStyle='#428178'; ctx.fillRect(0,y+2,256,1);
    }
  } else {
    for(let i=0;i<95;i++){
      ctx.beginPath();
      for(let y=0;y<=256;y+=4){
        const a=i/95*tau;
        ctx.lineTo(i*256/95+4*sin(a+y*.023)+2*sin(a*5-y*.016),y);
      }
      ctx.strokeStyle=i%3?'#40241788':'#e7a763aa';
      ctx.lineWidth=.65+.49*cos(i*4.2);
      ctx.stroke();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,roughness:lab?.77:.41});
}

// A contact icon and a depth bar respond only to actual immersion. No
// temperature, pH or other measurement is available from these clips.
function indicator(tool) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const display=new T.Mesh(new T.PlaneGeometry(.030,.029), new T.MeshBasicMaterial({map,toneMapped:false}));
  display.name='Immersion indicator';
  display.position.set(0,.221,.0161);
  tool.add(display);
  // The public face carries the immersion gauge. The technician sees a
  // matching status lamp on the opposite side of the sealed enclosure.
  const lamp=new T.Mesh(new T.CircleGeometry(.0048,24),new T.MeshBasicMaterial({toneMapped:false}));
  lamp.position.set(0,.221,-.0161);
  lamp.rotation.y=Math.PI;
  lamp.name='Operator light';
  tool.add(lamp);
  let previous;
  return immersion=>{
    const level=Math.round(immersion*32);
    if(previous===level) return;
    previous=level;
    ctx.fillStyle='#092229';
    ctx.fillRect(0,0,128,128);
    const ink=level?'#8affea':'#f2ad57';
    lamp.material.color.set(ink);
    ctx.lineWidth=6;
    ctx.lineCap='round';
    ctx.strokeStyle=ink;
    ctx.beginPath();
    ctx.moveTo(48,17);
    ctx.bezierCurveTo(44,31,22,46,22,62);
    ctx.bezierCurveTo(22,99,74,99,74,62);
    ctx.bezierCurveTo(74,46,52,31,48,17);
    ctx.closePath();
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle=ink;
    ctx.fillRect(18,88-level*2,60,65);
    ctx.restore();
    for(let i=0;i<5;i++){
      ctx.fillStyle=level>i*6.4?ink:'#29545c';
      ctx.fillRect(89,79-15*i,21,10);
    }
    ctx.strokeStyle=ink;
    ctx.beginPath();
    for(let i=15;i<115;i++) ctx.lineTo(i,107+4*sin(i*.176));
    ctx.stroke();
    map.needsUpdate=true;
  };
}

export function instrument(root,lab,assembly) {
  const tool=new T.Mesh(new T.CylinderGeometry(.017,.017,.109,32).translate(0,.14,0),handleFinish(lab));
  tool.name=lab?'Probe':'Mixing rod';
  root.add(tool);
  const fittings=assembly(tool,'Steel fittings',(box,round,add)=>{
    const steel=0xc4cbd0, brass=0xe4ac61;
    round(steel,.004,.086,0,.043,0);
    round(brass,.018,.009,0,.089,0);
    round(steel,.008,.010,0,.079,0,.005);
    for(let i=0;i<4;i++) round(0x465761,.0041,.00085,0,.073-.005*i,0);
    if(lab){
      round(0xb7c9cb,.005,.009,0,.0045,0,.003);
      for(const x of [-.011,.011]) {
        add(new T.CylinderGeometry(.002,.002,.002,12).rotateX(Math.PI/2),steel,x,.201,.016);
        box(0x293537,.0026,.00055,.0004,x,.201,.017);
      }
      box(0x428f88,.010,.005,.002,0,.201,.016);
      add(new T.CylinderGeometry(.0064,.0064,.0009,24).rotateX(Math.PI/2),steel,0,.221,-.01555);
    } else {
      round(brass,.018,.012,0,.195,0);
      round(steel,.014,.003,0,.202,0,.016);
      round(0x354448,.010,.023,0,.010,0);
      for(let i=0;i<3;i++) round(steel,.01005,.0014,0,.003+i*.007,0);
    }
  });
  fittings.material.roughness=.27;
  fittings.material.metalness=.62;
  if(lab) {
    const shell=new T.Shape();
    shell.moveTo(-.013,-.024);
    shell.lineTo(.013,-.024);
    shell.quadraticCurveTo(.0175,-.024,.0175,-.019);
    shell.lineTo(.0175,.019);
    shell.quadraticCurveTo(.0175,.024,.013,.024);
    shell.lineTo(-.013,.024);
    shell.quadraticCurveTo(-.0175,.024,-.0175,.019);
    shell.lineTo(-.0175,-.019);
    shell.quadraticCurveTo(-.0175,-.024,-.013,-.024);
    const body=new T.Mesh(new T.ExtrudeGeometry(shell,{
      depth:.027,bevelSize:.002,bevelThickness:.002,bevelSegments:3,curveSegments:4
    }),new T.MeshStandardMaterial({color:0x243b40,roughness:.38}));
    body.name='Sealed meter housing';
    body.position.set(0,.216,-.0135);
    tool.add(body);
  }
  return {tool,indicate:lab?indicator(tool):null};
}

// A thin broken foam edge and microbubbles on the liquid surface. Paint
// once per sample, with broader crema streaks reserved for milk and coffee.
function surfaceFilm(line,foam) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.translate(128,128);
  const coffee=line==='Coffee';
  ctx.fillStyle=coffee?'#945d38':'#e2e6e9';
  ctx.fillRect(-128,-128,256,256);
  let seed=line.charCodeAt(0)*313+line.length;
  const random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
  if(foam) {
    const film=ctx.createImageData(256,256);
    const base=coffee?[122,68,34]:[224,222,212];
    for(let y=0;y<256;y++) for(let x=0;x<256;x++){
      const p=x-128,q=y-128, a=Math.atan2(q,p),r=hypot(p,q)/128;
      const turn=2*a-10*r+.26*sin(4*a+6*r);
      const swirl=sin(turn+.72*sin(turn*3))+.31*sin(30*r+turn)+.19*sin(85*r+2*a);
      const blend=smooth(r,0,.26)*(.07+.1*swirl+.28*r*r)+.077*random();
      const i=4*(256*y+x);
      for(let c=0;c<3;c++) film.data[i+c]=base[c]+blend*(255-base[c]);
      film.data[i+3]=255;
    }
    ctx.putImageData(film,0,0);
  }
  const bubbles=foam||/Kombucha|Carbonated|Energy/.test(line);
  for(let j=0;j<(bubbles?19:4);j++){
    const start=tau*random();
    for(let k=0;k<(bubbles?16:4);k++){
      const a=start+random()*.34, r=120-random()**3*(bubbles?21:9);
      const x=r*sin(a),y=r*cos(a), size=.75+2.6*random()**3;
      ctx.fillStyle='#402c1a60';
      ctx.beginPath();
      ctx.arc(x,y,size,0,tau);
      ctx.fill();
      ctx.lineWidth=.85;
      ctx.strokeStyle='#ffffffcf';
      ctx.beginPath();
      ctx.arc(x,y,size*.83,2.77,4.73);
      ctx.stroke();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.center.set(.5,.5);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// The studio has no reflection map. Let the disturbed normals pick up a
// pair of broad light sources. Reflections shift with the orbit camera.
function wetHighlights(shader) {
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 toEye = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
    vec3 ray = inverseTransformDirection(reflect(-toEye,normal),viewMatrix);
    float grazing=pow(1.-clamp(dot(toEye,normal),0.,1.),4.);
    float soft=1.-smoothstep(.03,.28,abs(ray.x+.36*ray.z+.17));
    float band=1.-smoothstep(.018,.11,abs(ray.z+.69-.24*ray.x));
    outgoingLight+=vec3(.87,.96,1.)*(.058+.23*grazing)*(.16+soft+.86*band)+vec3(.17)*pow(soft*band,3.);
    #include <opaque_fragment>`);
}

// The turned interior is 90% of the measured cup radius. Use the same
// 64 angular divisions as the wall. Tighter rings resolve surface tension
// at the edge without a second disc underneath.
const segments=64;
const rings=[.075,.15,.225,.30,.375,.45,.525,.60,.675,.75,.825,.88,.92,.96,.982,1];
export function sampleLiquid(root,held,line,instrument) {
  const {position,color}=root.geometry.attributes;
  const radius=.90*position.getZ(48);
  const pigment=new T.Color().fromBufferAttribute(color,120);
  if(line==='Water') pigment.multiply(new T.Color(0x99d8ff));
  const foam=/Coffee|Brewery|Milk|Protein|dairy/.test(line);
  const geometry=new T.BufferGeometry();
  const n=1+rings.length*segments;
  const points=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage);
  const colors=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(2*n),2);
  const coords=[[0,0,0]];
  const indices=[];
  for(const rho of rings) {
    for(let j=0;j<segments;j++) {
      const angle=tau*j/segments, i=coords.length, next=j===segments-1?i+1-segments:i+1;
      coords.push([rho*radius*sin(angle),rho*radius*cos(angle),rho]);
      if(i<=segments) indices.push(0,i,next);
      else indices.push(i-segments,i,next,i-segments,next,next-segments);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',points);
  geometry.setAttribute('color',colors);
  coords.forEach(([x,z],i)=>uv.setXY(i,.5+.5*x/radius,.5+.5*z/radius));
  geometry.setAttribute('uv',uv);
  const map=surfaceFilm(line,foam);
  const mesh=new T.Mesh(geometry,new T.MeshPhysicalMaterial({
    map,vertexColors:true,roughness:foam?.34:.21,
    transparent:line==='Water',opacity:line==='Water'?.63:1,depthWrite:line!=='Water',clearcoat:1,clearcoatRoughness:.15
  }));
  mesh.material.onBeforeCompile=wetHighlights;
  mesh.name='Sample surface';
  held.add(mesh);

  const inverse=new T.Quaternion(), up=new T.Vector3(), tip=new T.Vector3(), axis=new T.Vector3();
  const tool=instrument?.tool;
  const stir=tool?.name==='Mixing rod';
  // Express gravity in vessel coordinates after the original clip, cup
  // turn and hand motion. Leave headspace at the widest measured tilt.
  held.userData.levelSample=cycle=>{
    inverse.copy(held.quaternion).invert();
    up.set(0,1,0).applyQuaternion(inverse).multiply(held.scale);
    const sx=-up.x/up.y, sz=-up.z/up.y;
    const level=.033;
    let immersion=0, hitX=0, hitZ=0, depth=0, displacement=0;
    if(tool){
      tip.subVectors(tool.position,held.position).applyQuaternion(inverse).divide(held.scale);
      axis.set(0,1,0).applyQuaternion(tool.quaternion).applyQuaternion(inverse);
      const slope=axis.y-sx*axis.x-sz*axis.z;
      const h=level+sx*tip.x+sz*tip.z-tip.y;
      const tipLength=stir?.023:.009, tipRadius=stir?.010:.005;
      // Divide the submerged stem and wider end volumes by the actual
      // vessel area. Feed the raised level back into the measured depth.
      for(let pass=0;pass<3;pass++){
        const length=Math.max(0,(h+displacement)/slope);
        const end=Math.min(length,tipLength);
        displacement=(end*tipRadius**2+(length-end)*.004**2)/(radius*radius);
      }
      depth=h+displacement;
      const along=depth/slope;
      hitX=tip.x+axis.x*along;
      hitZ=tip.z+axis.z*along;
      immersion=T.MathUtils.clamp(along/.041,0,1);
      instrument.indicate?.(immersion);
    }
    // Derive the contact ring, displaced volume, stir wake and the
    // decaying ripples on entry/withdrawal from the same absolute pose.
    const phase=stir?Math.atan2(tip.z,tip.x):0;
    const agitation=stir?immersion*smooth(hypot(tip.x,tip.z),0,.011):0;
    // The mixer, rotating in +XZ, entrains a slower surface film. One
    // turn per cycle returns seamlessly to the same map on replay.
    const spin=stir?tau*smooth((cycle+.42)%tau,1.38,5.91):0;
    map.rotation=spin;
    const entry=tool?exp(-((depth/.017)**2)):0;
    const outward=Math.tanh(8*sin(cycle+.42));
    const wet=tool?smooth(depth,-.001,.005):0;
    const shaft=stir?.010-.006*smooth(depth,.018,.025):.004;
    for(let i=0;i<n;i++){
      const [x,z,r]=coords[i];
      const dx=x-hitX, dz=z-hitZ;
      const d=tool?hypot(dx,dz):0;
      const edge=exp(-radius*(1-r)/.0018);
      const stem=wet?wet*exp(-(((d-shaft)/.0022)**2)):0;
      const ripple=entry?entry*sin(670*d-95*outward*depth)*exp(-d/.019):0;
      const wake=stir?agitation*((r*r-.5)+.49*sin(350*d+.8)*exp(-d/.018)
        +.34*(x*sin(phase)-z*cos(phase))/radius):0;
      const y=level+sx*x+sz*z+displacement+.00115*edge+.00066*stem+.0013*ripple+.00125*wake;
      const expand=1+Math.max(0,y-.038)/.63;
      points.setXYZ(i,x*expand,y,z*expand);
      const froth=foam?.37*smooth(r,.72,1)*(.82+.18*sin(i*4.831+spin)):0;
      const light=1-.30*r**4-.34*stem+.27*wake+.18*ripple;
      // Reflections concentrate on the curved edge above the bulk sample.
      const glint=.52*edge*(.12+smooth((x-z*.42)/radius,.42,1));
      colors.setXYZ(i,pigment.r*light+froth+glint,pigment.g*light+.86*froth+glint,pigment.b*light+.69*froth+glint);
    }
    points.needsUpdate=colors.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}
