// Compare world-space GLB samples with the local metre coordinates from
// the studio before export. Vertex order may change in Blender or glTF.
import {readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const [root,pkg]=process.argv.slice(2);
if(!root)throw Error('Usage: node check_contact.mjs CONTACT [path/to/three]');
const load=path=>import(pathToFileURL(resolve(pkg,path)));
const T=pkg?await load('build/three.module.js'):await import('three');
const {GLTFLoader}=pkg?await load('examples/jsm/loaders/GLTFLoader.js'):
  await import('three/addons/loaders/GLTFLoader.js');
for(const name of ['Sippy','Roma']){
  const source=JSON.parse(await readFile(join(root,name,'seal.json'),'utf8'));
  const bytes=await readFile(join(root,name+'.glb'));
  const {scene,animations}=await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  if(animations.length!==1 || Math.abs(animations[0].duration-1)>1e-5 || source.samples.length!==61)
    throw Error('Unexpected take');
  const mesh=scene.getObjectByName('Contact');
  if(!mesh?.isMesh || mesh.morphTargetDictionary?.Seal!==0)throw Error('Missing shape');
  const mixer=new T.AnimationMixer(scene);
  mixer.clipAction(animations[0]).play();
  const base=source.exterior.flatMap(p=>p.base);
  const end=source.exterior.flatMap(p=>p.contact);
  const ids=mesh.geometry.attributes.uv;
  const order=Array.from({length:ids.count},(_,i)=>Math.floor(ids.getX(i)*base.length));
  if(new Set(order).size!==base.length || order.some(i=>i<0 || i>=base.length))
    throw Error('Missing vertex or temporary UV');
  let driftMm=0,contactMm=0;
  const goal=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3();
  for(let tick=60;tick>=0;tick--){
    mixer.setTime(tick/60);
    scene.updateMatrixWorld(true);
    const u=source.samples[tick].amount;
    const points=[];
    for(let i=0;i<order.length;i++){
      const id=order[i];
      goal.fromArray(base[id]).lerp(q.fromArray(end[id]),u);
      mesh.localToWorld(mesh.getVertexPosition(i,p));
      driftMm=Math.max(driftMm,p.distanceTo(goal)*1000);
      points[id]=p.clone();
    }
    if(tick>=24 && tick<=36){
      const top=base.length/2;
      for(let col=0;col<source.cols;col++){
        const d=points[top+col].distanceTo(points[top-source.cols+col]);
        contactMm=Math.max(contactMm,d*1000);
      }
    }
  }
  console.log(JSON.stringify({name,vertices:base.length,driftMm,contactMm}));
  if(!(driftMm<.001 && contactMm<.001))throw Error('Inspect imported lip geometry');
}
