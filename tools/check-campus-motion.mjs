// Node 24, no browser or npm packages. Run from the repo root:
//   node tools/check-campus-motion.mjs
//   level=2 frames=225 node tools/check-campus-motion.mjs 0 31 32 33 37
//   level=0 wide=1 node tools/check-campus-motion.mjs
//
// Without IDs, check the complete roster. IDs select the original cast order.
// This exercises the simulation and vertex buffers, not the rendered pixels.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {makeKit} from '../docs/campus/kit.js';
import {navigation} from '../docs/campus/world.js';
import {buildWorkshops} from '../docs/campus/workshops.js';

const level=Number(process.env.level??1);
const frames=Number(process.env.frames??48);
const wide=process.env.wide==='1';
// One 6.8-second greeting plus the transition into the next wave.
const guideFrames=!wide&&process.env.frames===undefined?225:frames;
const ids=process.argv.slice(2).map(Number);
assert.ok([0,1,2].includes(level),'Choose level=0, 1 or 2');
assert.ok(Number.isInteger(frames)&&frames>0,'Choose a positive frame count');
const T=globalThis.THREE=createRequire(import.meta.url)('../docs/isg/three.min.js');

// The scene paints labels, cloth swatches and ground shadows onto canvases.
// Allocate the scratch pixel array used by the cloth generator and omit drawing.
const noop=()=>{};
globalThis.Path2D=class {};
globalThis.document={
  createElement(tag){
    assert.equal(tag,'canvas');
    const context=new Proxy({
      createRadialGradient:()=>({addColorStop:noop}),
      createLinearGradient:()=>({addColorStop:noop}),
      getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})
    },{get:(obj,key)=>obj[key]??noop});
    return {getContext:()=>context};
  }
};

// Capture the actual solved joints and orientation frames in memory, before
// skinning. A forearm can flip around its axis without moving its center.
const source=new URL('../docs/campus/students.js',import.meta.url);
const people=new URL('people.js',source);
const absolute=(file,name)=>JSON.stringify(new URL(name,file).href);
const imports=/from\s*['"](\.\.?\/[^'"]+)['"]/g;
const rig=readFileSync(people,'utf8')
  .replace(imports,(_,name)=>'from '+absolute(people,name))
  .replace('function poseArm(m, group, arm, D, J) {','$& group.solved=arm;');
assert.ok(rig.includes('group.solved='),'Could not instrument poseArm');
const asModule=text=>'data:text/javascript;base64,'+Buffer.from(text).toString('base64');
const probe=readFileSync(source,'utf8')
  .replace(imports,(_,name)=>'from '+(name.split('?')[0]==='./people.js'?JSON.stringify(asModule(rig)):absolute(source,name)))
  .replace('const projection=new','k.audit={actors,outfit,animate,walk,activity,crateGrip}; const projection=new');
assert.ok(probe.includes('k.audit='),'Could not instrument students.js');
const {students}=await import(asModule(probe));
const camera=new T.PerspectiveCamera(60,1,.1,100);
const k=makeKit(new T.Scene(),camera,{quality:'auto',reduced:false},navigation());
k.workers=[];
k.beacon=k.pool=noop;
buildWorkshops(k);
students(k);
const {actors,outfit,animate,walk,activity,crateGrip}=k.audit;
assert.equal(actors.length,70,'Review the expected campus cast size');
assert.equal(new Set(actors.map(a=>a.obj.name)).size,actors.length,'Duplicate actor names');
// A coordinate hash can differ on one vertex. Also check that the authored
// shapes differ before any personal offsets, age, pigments or accessories.
const profiles=new Set(actors.map(({spec:{identity:f}})=>[f.outline,f.nasal,f.eye].join('/')));
assert.equal(profiles.size,actors.length,'Repeated outline, nose and eye combination');
const selected=ids.length?[...new Set(ids)]:actors.map((_,i)=>i);
const faces=new Map(),errors=[];
function finite(buffer){
  for(let i=0;i<buffer.length;i++)if(!Number.isFinite(buffer[i]))return false;
  return true;
}
const stride=(I,g)=>Math.max(I[g.start+1],I[g.start+2])-I[g.start];

// Hash the actual neutral skull grid, excluding ears, separate features,
// hair, clothing, pigments and placement. This catches exact duplicates.
function checkMesh(a,head){
  const {positions:p,indices:I}=a.rig;
  assert.equal(a.spec.identity?.name,a.obj.name,'Missing or misassigned face identity');
  const n=p.length/3;
  assert.ok(Number.isInteger(n)&&I.length%3===0,'Invalid mesh sizes');
  for(const [key,attr] of Object.entries(a.geo.attributes)){
    assert.equal(attr.count,n,key+' vertex count');
    assert.ok(finite(attr.array),'Nonfinite '+key);
  }
  for(let j=0;j<I.length;j++)
    if(!Number.isInteger(I[j])||I[j]<0||I[j]>=n)throw Error('Invalid vertex index '+I[j]+' at '+j);
  const width=stride(I,head),rows=level===2?61:28;
  assert.equal(width,level===2?72:32,'Unexpected head columns');
  const end=head.from+3*width*rows;
  assert.ok(end<=head.to,'Incomplete head grid');
  const key=createHash('sha256').update(p.subarray(head.from,end)).digest('hex');
  if(!faces.has(key))faces.set(key,[]);
  faces.get(key).push(a.obj.name);
}

// Signed clearance in mm at the chin's height along the current neck axis.
// Interpolate adjacent neck rings to measure the front surface, even mid-nod.
function clearance(points,n,chin,forward){
  const mean=ring=>ring.reduce((sum,p)=>sum.add(p),new T.Vector3()).divideScalar(n);
  const base=mean(points.slice(0,n)),up=mean(points.slice(-n)).sub(base).normalize();
  const front=forward.clone().addScaledVector(up,-forward.dot(up)).normalize();
  let distance=Infinity;
  for(let j=n;j<points.length;j++){
    const p=points[j-n],segment=points[j].clone().sub(p),delta=chin.clone().sub(p);
    const t=delta.dot(up)/segment.dot(up);
    if(t>=0&&t<=1)distance=Math.min(distance,delta.addScaledVector(segment,-t).dot(front)*1000);
  }
  return distance;
}

const vector=p=>new T.Vector3(...p);
const angle=(a,b)=>vector(a).angleTo(vector(b))*180/Math.PI;
function joints(arm,prior,stats,side,man){
  const {upper,lower,hand,root,elbow,wrist}=arm;
  const upperCm=vector(root).distanceTo(vector(elbow)),foreCm=vector(elbow).distanceTo(vector(wrist));
  stats.boneError=Math.max(stats.boneError,10*Math.abs(upperCm-(man?30:28)),10*Math.abs(foreCm-26.4));
  // The authored actions all bend forward in local +Z. An inverted elbow
  // can pass both the unsigned flexion test and the segment length checks.
  const bend=upper[1][1]*lower[1][2]-upper[1][2]*lower[1][1];
  assert.ok(bend<=.01,'Elbow bent backwards');
  stats.flex=Math.max(stats.flex,angle(upper[1],lower[1]));
  stats.wrist=Math.max(stats.wrist,angle(lower[1],hand[1]));
  stats.elbowRise=Math.max(stats.elbowRise,elbow[1]-root[1]);
  if(side<0){
    if(wrist[1]-root[1]>stats.high)stats.palmForward=hand[0][2];
    stats.high=Math.max(stats.high,wrist[1]-root[1]);
    stats.low=Math.min(stats.low,wrist[1]-root[1]);
  }
  if(prior)for(const name of ['upper','lower','hand'])for(let i=0;i<3;i++)
    stats.rotation=Math.max(stats.rotation,angle(arm[name][i],prior[name][i]));
}

function checkCarry(a,hands,stats){
  assert.equal(hands.length,2,'Expected two hands on the crate');
  for(const {side,solved} of hands){
    const {root,elbow,wrist,hand}=solved;
    // Joint coordinates are in cm. Keep the upper arms down and the
    // forearms directed forward with a nearly straight wrist.
    assert.ok(root[1]-elbow[1]>20,'Crate elbow lifted away from the ribs');
    assert.ok(wrist[2]-elbow[2]>20,'Forearm does not reach forward to the crate');
    assert.ok(stats.wrist<25,'Crate wrist bent more than 25 degrees');
    assert.ok(hand[2][1]>.99,'Crate grip is not upright');
    const palm=vector(wrist).addScaledVector(vector(hand[1]),a.spec.man?-8.25:-7.5).multiplyScalar(.01);
    const handle=new T.Vector3(side*crateGrip,0,0).applyQuaternion(a.tool.quaternion).add(a.tool.position);
    stats.toolErr=Math.max(stats.toolErr,1000*palm.distanceTo(handle));
  }
}

function measure(id){
  const a=actors[id],{obj}=a;
  if(a.level!==level)outfit(a,level);
  const {positions:p,normals,indices:I,groups}=a.rig;
  const head=groups.find(g=>g.name==='Portrait'),neck=groups.find(g=>g.name==='Neck');
  checkMesh(a,head);
  if(obj.name==='Retail specialist'){
    assert.equal(a.spec.shirt,0xffffff);
    assert.equal(a.spec.neckwear,'tie');
    assert.ok(!groups.some(g=>g.name==='Harvest pouch'),'Shop uniform has a field pouch');
  }
  const w=stride(I,head),ring=head.from+3*w*Math.round(w*.42);
  const arms=groups.filter(g=>/^(Hand|Forearm|Sleeve)/.test(g.name));
  const prev=new Map(),last=new Map(),buffer=new Float32Array(p.length),vec=i=>new T.Vector3().fromArray(p,i);
  const stats={id,name:obj.name,chinMin:Infinity,chinMax:-Infinity,pitchMin:90,pitchMax:-90,
    jump:0,wristGap:0,toolErr:0,offs:0,rotation:0,flex:0,wrist:0,boneError:0,
    elbowRise:-Infinity,high:-Infinity,low:Infinity,vertexStep:0};
  const count=a.spec.job==='welcome'?guideFrames:frames;
  for(let frame=0;frame<count;frame++){
    const t=frame*(wide?.319:1/30);
    if(a.route)walk(a,t,1/30);
    a.distance=1.6;
    camera.position.set(Math.sin(obj.rotation.y)*1.5,1.61,Math.cos(obj.rotation.y)*1.5).add(obj.position);
    animate(a,t);
    if(!finite(p)||!finite(normals))throw Error('Nonfinite motion buffer at frame '+frame);
    const chin=vec(head.from),face=vec(ring+3*w/2);
    const forward=face.clone().sub(vec(ring)).normalize();
    const points=[];
    for(let i=neck.from;i<neck.to;i+=3)points.push(vec(i));
    const gap=clearance(points,stride(I,neck),chin,forward);
    if(Number.isFinite(gap)){
      stats.chinMin=Math.min(stats.chinMin,gap);
      stats.chinMax=Math.max(stats.chinMax,gap);
    }
    const pitch=-Math.asin(T.MathUtils.clamp(forward.y,-1,1))*180/Math.PI;
    stats.pitchMin=Math.min(stats.pitchMin,pitch);
    stats.pitchMax=Math.max(stats.pitchMax,pitch);
    const distance=chin.distanceTo(face);
    if(frame===0)stats.face=distance;
    stats.offs=Math.max(stats.offs,Math.abs(distance-stats.face)*1000);
    for(const g of arms){
      if(g.name.startsWith('Hand')&&g.solved){
        joints(g.solved,last.get(g),stats,g.side,a.spec.man);
        last.set(g,g.solved);
      }
      // Proximity of the first palm vertex to the nearest forearm vertex.
      // This is a seam proxy, not an exact wrist joint separation.
      if(g.name.startsWith('Hand')&&g.wrist){
        const fore=arms.find(o=>o.name.startsWith('Forearm')&&o.side===g.side);
        const hand=vec(g.from);
        let closest=Infinity;
        for(let j=fore.from;j<fore.to;j+=3)closest=Math.min(closest,hand.distanceTo(vec(j)));
        stats.wristGap=Math.max(stats.wristGap,closest*1000);
      }
      const center=new T.Vector3();
      for(let j=g.from;j<g.to;j+=3){
        center.add(vec(j));
        if(frame){
          const dx=p[j]-buffer[j],dy=p[j+1]-buffer[j+1],dz=p[j+2]-buffer[j+2];
          stats.vertexStep=Math.max(stats.vertexStep,1000*Math.sqrt(dx*dx+dy*dy+dz*dz));
        }
      }
      buffer.set(p.subarray(g.from,g.to),g.from);
      center.multiplyScalar(3/(g.to-g.from));
      if(prev.has(g)){
        const jump=center.distanceTo(prev.get(g))*1000;
        if(jump>stats.jump){stats.jump=jump;stats.when=t;stats.limb=g.name}
      }
      prev.set(g,center);
    }
    if(a.spec.job==='carrier')checkCarry(a,arms.filter(g=>g.name.startsWith('Hand')),stats);
    // Check both requested grasp positions in the current paddle frame.
    // Actual finger-to-handle contact needs a separate visual inspection.
    if(a.spec.job==='stir'){
      const tip=a.tool.position.clone(),axis=new T.Vector3(0,1,0).applyQuaternion(a.tool.quaternion);
      const target=activity(a,t+a.phase,camera.position);
      const [right,left]=a.spec.reach===.76?[.758,.505]:[.661,.403];
      for(const [hand,d] of [['right',right],['left',left]]){
        const gap=tip.clone().addScaledVector(axis,d).distanceTo(new T.Vector3(...target[hand]));
        stats.toolErr=Math.max(stats.toolErr,gap*1000);
      }
    }
  }
  return stats;
}

const round=(key,value)=>typeof value==='number'?Number(value.toFixed(3)):value;
const records=[];
for(const id of selected){
  assert.ok(Number.isInteger(id)&&actors[id],'Unknown actor '+id);
  try{
    const stats=measure(id);
    records.push(stats);
    if(ids.length)console.log(JSON.stringify(stats,round));
    assert.ok(Number.isFinite(stats.chinMin),'No chin/neck cross section sampled');
    assert.ok(stats.chinMin>0,'Chin penetrated neck');
    assert.ok(stats.toolErr<.1,'Tool missed grip target by >= 0.1 mm');
    assert.ok(stats.offs<2,'Face span changed by >= 2 mm');
    assert.ok(stats.wristGap<35,'Wrist proxy exceeded 35 mm');
    if(!wide)assert.ok(stats.jump<90,'Arm center moved >= 90 mm in one frame');
    assert.ok(stats.boneError<2,'Arm segment stretched by >= 2 mm');
    assert.ok(stats.flex<151,'Excessive elbow flexion');
    assert.ok(stats.wrist<70,'Excessive wrist bend');
    if(!wide){
      assert.ok(stats.rotation<25,'Arm frame turned >= 25 degrees in 1/30 second');
      assert.ok(stats.vertexStep<100,'Sleeve, forearm or hand vertex moved >= 100 mm in one frame');
    }
    if(actors[id].spec.job==='welcome'){
      assert.ok(Number.isFinite(stats.high)&&stats.elbowRise<0,'Guide raised an elbow above the shoulder');
      if(guideFrames>=225&&!wide){
        assert.ok(stats.high>0&&stats.low< -10,'Guide did not raise and lower the waving hand');
        assert.ok(stats.palmForward>.65,'Greeting palm did not face the visitor at the peak');
      }
    }
  }catch(error){errors.push({id,name:actors[id].obj.name,message:error.message});}
}
const duplicates=[...faces.values()].filter(names=>names.length>1);
const result={roster:actors.length,checked:selected.length,level,frames,guideFrames,wide,
  authoredProfiles:profiles.size,distinctSkulls:faces.size,duplicates,errors};
if(records.length){
  const nearest=records.reduce((a,b)=>a.chinMin<b.chinMin?a:b);
  result.minChinMm=nearest.chinMin;
  result.minChinActor=nearest.name;
  result.maxPitchDeg=Math.max(...records.map(r=>r.pitchMax));
  result.maxWristProxyMm=Math.max(...records.map(r=>r.wristGap));
  result.maxGripTargetErrorMm=Math.max(...records.map(r=>r.toolErr));
  result.maxFaceChangeMm=Math.max(...records.map(r=>r.offs));
  result.maxArmStepMm=Math.max(...records.map(r=>r.jump));
  result.maxArmVertexStepMm=Math.max(...records.map(r=>r.vertexStep));
  result.maxArmRotationDeg=Math.max(...records.map(r=>r.rotation));
  result.maxElbowFlexDeg=Math.max(...records.map(r=>r.flex));
  result.maxWristBendDeg=Math.max(...records.map(r=>r.wrist));
  result.maxArmLengthErrorMm=Math.max(...records.map(r=>r.boneError));
}
console.log(JSON.stringify(result,round,2));
if(errors.length||duplicates.length)process.exitCode=1;
