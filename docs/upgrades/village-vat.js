import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SCENE_M } from '../life/scale.js';
import { seed } from '../life/forms.js';

const ease=T.MathUtils.smoothstep;
const up=new T.Vector3(0,1,0);
const period=3.85;

// Sip Village's red lane has an open 1 m tall, 1.5 m wide fermenter.
// Build in the actor's frame so the posed feet and vat share a floor.
function cooperage(parent,radius,height) {
  const wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  const metal=new T.MeshStandardMaterial({color:0x554d47,roughness:.4,metalness:.57});
  const pieces=[];
  const count=40,angle=2*Math.PI/count;
  const random=seed(4542);
  for(let i=0;i<count;i++) {
    const theta=angle*i,a=theta-angle*.491,b=theta+angle*.491;
    const block=new T.BoxGeometry(1,1,1);
    const p=block.attributes.position;
    const tint=new T.Color(0x945b34).multiplyScalar(.82+.33*random());
    const color=new T.Float32BufferAttribute(new Float32Array(p.count*3),3);
    for(let j=0;j<p.count;j++){
      const y=p.getY(j)>0?height:0;
      const outside=p.getZ(j)>0;
      const r=outside?radius:radius-.045;
      const t=p.getX(j)>0?b:a;
      p.setXYZ(j,r*Math.sin(t),y,r*Math.cos(t));
      const f=(outside?1:.71)*(y?1.15:.66);
      color.setXYZ(j,tint.r*f,tint.g*f,tint.b*f);
    }
    block.computeVertexNormals();
    block.setAttribute('color',color);
    pieces.push(block);
  }
  const staves=new T.Mesh(mergeGeometries(pieces),wood);
  for(const g of pieces)g.dispose();
  staves.name='Oak staves';
  parent.add(staves);
  // Uneven vertical rays and a darkened ring where juice wets the oak.
  wood.customProgramCacheKey=()=> 'vat-staves';
  wood.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 stave;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nstave=position;');
    shader.fragmentShader='varying vec3 stave;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      float theta=atan(stave.x,stave.z);
      float streak=theta*420.+1.3*sin(7.*stave.y+theta*36.)+.7*cos(stave.y*11.+theta*94.);
      float pore=.076*sin(streak)+.048*sin(streak*2.+stave.y)+.04*sin(theta*133.);
      diffuseColor.rgb*=1.+pore*(1.-smoothstep(.6,3.,fwidth(streak)));
      float stain=(1.-smoothstep(.939,.974,stave.y/${height.toFixed(5)}+.01*sin(theta*37.)))*
        (1.-smoothstep(${(radius-.027).toFixed(5)},${(radius-.009).toFixed(5)},length(stave.xz)));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.21,.29),stain);
      `);
  };
  const bands=[];
  for(const y of [.085,.51,.939]) {
    const hoop=new T.CylinderGeometry(radius+.004,radius+.004,.052,80,1,true);
    bands.push(hoop.translate(0,y*height,0));
    for(let k=0;k<16;k++){
      const t=Math.PI*k/8;
      bands.push(new T.SphereGeometry(.009,7,5).translate(
        (radius+.004)*Math.sin(t),y*height,(radius+.004)*Math.cos(t)));
    }
  }
  bands.push(new T.CylinderGeometry(radius-.022,radius-.022,.033,64).translate(0,.021,0));
  parent.add(new T.Mesh(mergeGeometries(bands),metal));
  for(const g of bands)g.dispose();
}

function cap(worker,unit) {
  const vat=new T.Group();
  const radius=.75*unit,height=.936*unit,level=.885*unit;
  vat.name='Red wine fermenter';
  vat.position.set(-.074,0,.315+radius);
  worker.g.add(vat);
  cooperage(vat,radius,height);

  const width=radius-.043;
  const juice=new T.Mesh(new T.CircleGeometry(width,96).rotateX(-Math.PI*.5),
    new T.MeshStandardMaterial({color:0x821a30,roughness:.19}));
  juice.position.y=level;
  juice.name='Red must';
  vat.add(juice);
  // Low amplitude circular ripples around the immersed tool. Keep the
  // actual liquid plane level as the wet cap rolls up around it.
  const waves={value:new T.Vector4()};
  juice.material.customProgramCacheKey=()=> 'fermenter-ripples';
  juice.material.onBeforeCompile=shader=>{
    shader.uniforms.ripples=waves;
    shader.vertexShader='varying vec2 pool;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\npool=position.xz;');
    shader.fragmentShader='varying vec2 pool;uniform vec4 ripples;\n'+shader.fragmentShader.replace(
      '#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      vec2 delta=pool-ripples.xy;
      float r=length(delta);
      float falloff=exp(-r*6.)*ripples.w;
      float slope=(.24*cos(201.*r-ripples.z)+.09*sin(112.*r-ripples.z*1.6))*falloff;
      vec2 grad=slope*delta/max(.001,r);
      normal=normalize(normal+mat3(viewMatrix)*vec3(grad.x,0.,grad.y));
      diffuseColor.rgb*=.62+slope+.13*sin(340.*r-ripples.z)*falloff;
      `);
  };

  const random=seed(5021);
  const pomace=new T.PlaneGeometry(2*width,2*width,60,60).rotateX(-Math.PI*.5);
  const positions=pomace.attributes.position;
  const colors=new T.Float32BufferAttribute(new Float32Array(positions.count*3),3);
  const rest=new Float32Array(positions.count);
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i);
    const r=Math.hypot(x,z);
    if(r>width) positions.setXYZ(i,x*width/r,0,z*width/r);
    rest[i]=level+.003+.018*random()+.003*Math.sin(50*x+11*z);
    const c=new T.Color(0x631735).lerp(new T.Color(0x310e23),random());
    colors.setXYZ(i,c.r,c.g,c.b);
  }
  pomace.setAttribute('color',colors);
  positions.setUsage(T.DynamicDrawUsage);
  const fruit=new T.Mesh(pomace,new T.MeshStandardMaterial({vertexColors:true,roughness:.43}));
  fruit.name='Floating skins';
  vat.add(fruit);

  // Crushed fruit retains irregular flecks of flesh, seeds and broken
  // skins. Instance them together and move only the patch under the rake.
  const count=1940;
  const fragments=new T.InstancedMesh(new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({roughness:.36}),count);
  fragments.name='Marc';
  fragments.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const frame=new T.Object3D(),tint=new T.Color();
  for(let i=0;i<count;i++) {
    const a=i*2.399963+.023*random(),r=(width-.021)*Math.sqrt((i+.1)/count);
    const pip=random()<.025;
    const s=pip?.005:.007+.010*random();
    frame.position.set(r*Math.sin(a),level+.012+.013*random(),r*Math.cos(a));
    frame.rotation.set(random()-.5,a,random()-.5);
    frame.scale.set(1.39*s,.67*s,s);
    frame.updateMatrix();
    fragments.setMatrixAt(i,frame.matrix);
    tint.set(pip?0xc29147:random()<.22?0x942641:random()<.5?0x541636:0x3f162d);
    fragments.setColorAt(i,tint.multiplyScalar(.58+.7*random()));
  }
  vat.add(fragments);
  const home=fragments.instanceMatrix.array.slice();
  const active=fragments.instanceMatrix.array;
  const state=worker.vat={vat,level,juice,fruit,fragments,radius,height};
  return (time,toe)=>{
    const x=toe.x-vat.position.x,z=toe.z-vat.position.z;
    // Sustain the hollow briefly after withdrawal while the skins float
    // up again. The same pressure field moves the fruit and its surface.
    const depth=Math.max(0,level+.044-toe.y);
    const deep=depth/.110;
    const pulse=ease((time/period)%1,.61,.77)*(1-ease((time/period)%1,.81,.99));
    const down=depth+.036*pulse;
    state.depth=depth;
    waves.value.set(x,z,time*14,Math.min(1,down/.085));
    function offset(dx,dz) {
      const d=dx*dx/.0231+dz*dz/.009;
      if(d>7) return 0;
      const around=Math.exp(-4*(d-2.66)**2);
      return -down*(1-ease(d,.98,2.32))+.021*deep*around;
    }
    for(let i=0;i<positions.count;i++) {
      const dx=positions.getX(i)-x,dz=positions.getZ(i)-z;
      positions.setY(i,rest[i]+offset(dx,dz));
    }
    for(let i=0;i<active.length;i+=16) {
      const dx=home[i+12]-x,dz=home[i+14]-z;
      const delta=offset(dx,dz);
      active[i+13]=home[i+13]+delta;
      active[i+12]=home[i+12]-1.5*dx*delta;
      active[i+14]=home[i+14]-2.7*dz*delta;
    }
    positions.needsUpdate=fragments.instanceMatrix.needsUpdate=true;
    pomace.computeVertexNormals();
  };
}

function implement(shaft) {
  const iron=new T.MeshStandardMaterial({color:0xb6baba,metalness:.38,roughness:.32});
  const collar=new T.Mesh(new T.CylinderGeometry(.022,.029,.078,20),iron);
  collar.position.y=-.423;
  shaft.add(collar);
  const plate=new T.Group();
  plate.name='Punch-down rake';
  plate.position.y=-.46;
  shaft.add(plate);
  const parts=[new T.BoxGeometry(.263,.022,.032)];
  for(let i=-4;i<=4;i++) parts.push(new T.BoxGeometry(.017,.014,.099).translate(i*.0305,-.012,0));
  plate.add(new T.Mesh(mergeGeometries(parts),iron));
  for(const g of parts)g.dispose();
  return plate;
}

// Fingers have unequal lengths. Fit three bends individually around the
// 38 mm pole. The opposed thumb crosses the shaft from the wrist side.
const graspAngles=[[.725,.904,.748],[.725,1.013,.771],[.741,.918,.763],[.761,.637,.666]];
function closeGrip({bones,sides},load) {
  for(const {fingers,s} of sides){
    const force=.017*(1-load);
    for(let d=0;d<4;d++) {
      const [a,b,c]=fingers[d],bend=graspAngles[d];
      bones[a].rotation.set(0,0,-s*(bend[0]-force));
      bones[b].rotation.z=-s*(bend[1]-force);
      bones[c].rotation.z=-s*(bend[2]-2*force);
    }
    const [base,mid,tip]=fingers[4];
    bones[base].rotation.set(.147,-s*.629,-s*(.639+force));
    bones[mid].rotation.set(.425,-s*.39,-s*.029);
    bones[tip].rotation.set(.377,-s*.305,-s*.082);
  }
}

export function punchDown(worker) {
  const shaft=worker.rake,stand=shaft.parent;
  const {bones,hip,spine,chest,head}=worker.rig;
  const grips=worker.targets.slice();
  const unit=SCENE_M.village/worker.g.scale.y;
  const displace=cap(worker,unit);
  const plate=implement(shaft);
  const toe=new T.Vector3(),axis=new T.Vector3();
  const {position:body}=bones[hip];
  let load=0,reach=0,cross=0;
  shaft.position.set(0,.46,0);
  for (const [i,grip] of grips.entries()) {
    grip.position.set(0,i?.554:.319,0);
    grip.rotation.set(-Math.PI/2,0,i?-.94:.53);
    grip.userData.orientPalm=true;
    worker.palms[i].position.set(i?-.036:.036,-.078,.007);
  }
  worker.rig.studioPose=t=>{
    body.x=-.008+.036*cross-.018*load;
    body.y=.856-.061*load-.013*reach;
    body.z=-.026+.026*load-.018*reach;
    bones[hip].rotation.set(.043*load,-.05+.056*cross,0);
    bones[spine].rotation.set(.083+.133*load+.041*reach,0,.016*load);
    bones[chest].rotation.set(.027+.038*reach,.127+.054*cross-.129*load,.031+.016*load);
    bones[head].rotation.set(.342-.066*load,-.028+.08*cross,.01);
  };
  return t=>{
    const p=(t/period)%1;
    const swing=Math.cos(Math.PI*t/period);
    const press=ease(p,.09,.44)*(1-ease(p,.59,.88));
    load=ease(p,.059,.398)*(1-ease(p,.559,.83));
    reach=ease(p,.03,.30)*(1-ease(p,.422,.805));
    cross=-swing;
    toe.set(-.154+.037*cross,unit*.885+.129-.195*press,.565+.052*reach);
    axis.set(.287,1,-.338-.122*reach).normalize();
    stand.position.copy(toe);
    stand.quaternion.setFromUnitVectors(up,axis);
    plate.quaternion.copy(stand.quaternion).invert();
    worker.dynamics.load(1.1+1.72*load,0,1.32,.365);
    worker.pose(t,'inspect');
    worker.grasp(grips);
    closeGrip(worker.rig,load);
    worker.dynamics.finish();
    displace(t,toe);
  };
}
