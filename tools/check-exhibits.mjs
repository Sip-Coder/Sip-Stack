// node tools/check-exhibits.mjs — build the outdoor benches without a GPU.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {makeKit} from '../docs/campus/kit.js';
import {navigation,spots} from '../docs/campus/world.js';

// Exercise the touch texture path. Skip painting, but preserve the size of
// each atlas that reaches Three so we can check its mobile footprint.
const T=globalThis.THREE=createRequire(import.meta.url)('../docs/isg/three.min.js');
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.window={matchMedia:()=>({matches:true})};
globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');
  const context=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
    {get:(obj,key)=>obj[key]??noop});
  return {getContext:()=>context};
}};
const {exhibits}=await import('../docs/campus/exhibits.js');
const {workshopMetal}=await import('../docs/campus/workshop-metal.js');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,9/16,.05,200);
const k=makeKit(scene,camera,{quality:'light'},navigation());
const metal=workshopMetal(k);
exhibits(k,metal);
metal.finish();
k.flush();

const tables=spots.filter(s=>s.guild||s.id==='lab'||s.id==='service');
assert.equal(tables.length,17);
const meshes=[];
let triangles=0;
scene.traverse(o=>{
  if(!o.isMesh)return;
  meshes.push(o);
  const {attributes:a,index}=o.geometry,name=o.name||o.geometry.type;
  const n=a.position.count;
  assert(n>0 && index?.count>0 && index.count%3===0 && index.array.every(i=>i<n),name+' indices');
  if(!o.material.isMeshBasicMaterial)assert(a.normal && a.normal.count===n,name+' normals');
  for(const [key,attr] of Object.entries(a)){
    assert.equal(attr.count,attr.isInstancedBufferAttribute?o.count:n,name+' '+key);
    assert(attr.array.every(Number.isFinite),name+' nonfinite '+key);
  }
  if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite),name+' instances');
  const sheet=o.material.map?.image;
  if(sheet)assert(Math.max(sheet.width,sheet.height)<=1024,name+' oversized mobile atlas');
  triangles+=index.count/3*(o.count??1);
});
// Allow solid, glass, lettering and shadow batches plus shared instruments.
assert(meshes.length<=tables.length*5,'Check exhibit batching: '+meshes.length+' meshes');
assert(triangles<300000,'Check exhibit tessellation: '+triangles+' triangles');
assert(meshes.some(o=>o.geometry.attributes.dialCell),'Missing shared instrument faces');

const point=new T.Vector3();
function visit(origin,distance){
  camera.position.copy(origin).add(new T.Vector3(0,.75,distance));
  camera.lookAt(origin);
  camera.updateMatrixWorld();
  k.frame(0,0);
}
for(const {id,x,z,guild,angle} of tables){
  const parts=meshes.filter(o=>o.name===id+' exhibit');
  const origin=new T.Vector3(x,k.ground(x,z)+.94+(guild==='Steep'?.06:0),z);
  const solid=parts.find(o=>o.geometry.attributes.finish&&!o.material.transparent);
  assert(solid,id+' missing solid batch');
  visit(origin,80);
  const outline=solid.geometry.drawRange.count;
  assert(solid.visible && outline>0 && parts.every(o=>o===solid||!o.visible),id+' distant counter');
  visit(origin,24);
  const far=solid.geometry.drawRange.count;
  assert(solid.visible && far>outline && far<solid.geometry.index.count,id+' missing reduced silhouette');
  visit(origin,2);
  for(const o of parts){
    assert(o.position.distanceTo(origin)<.001 && Math.abs(o.rotation.y-angle)<.001,id+' misplaced');
    const g=o.geometry;
    assert(o.visible && g.drawRange.start===0 && g.drawRange.count===g.index.count,id+' missing close detail');
  }
  if(id==='beer')assert(meshes.some(o=>o.geometry.name==='Hop cone' && o.visible && o.count>0),
    'Missing hops at the brew kettle');
  // Ignore counter, rail and shadow when measuring the equipment.
  const hull=new T.Box3(),coil=new Set(),rim=new Set();
  const {position:p,finish}=solid.geometry.attributes;
  let neck=false;
  for(let i=0;i<p.count;i++){
    const {x,y,z}=point.fromBufferAttribute(p,i);
    if(y>.14)hull.expandByPoint(point);
    if(id!=='spirits'||finish.getX(i)!==1)continue;
    if(Math.abs(x)<.04 && y>.76)neck=true;
    // The coil has to turn inside the rolled lip on all four sides.
    const dx=x-.423,dz=z+.068,r=Math.hypot(dx,dz);
    const quadrant=(dx>0?2:0)+(dz>0?1:0);
    if(y>.35 && y<.54 && r>.09 && r<.145)coil.add(quadrant);
    if(y>.61 && y<.66 && r>.16 && r<.20)rim.add(quadrant);
  }
  const size=hull.getSize(point);
  assert(size.x>.28 && size.z>.12 && hull.max.y>.36,id+' empty or incomplete display');
  assert(hull.min.x>=-.78 && hull.max.x<=.78 && hull.min.z>=-.46 && hull.max.z<=.46 &&
    hull.max.y<1.5,id+' equipment exceeds counter bounds');
  if(id==='spirits')assert(neck && coil.size===4 && rim.size===4,'Missing swan neck, tub or internal coil');
}
console.log(JSON.stringify({tables:tables.length,meshes:meshes.length,triangles}));
