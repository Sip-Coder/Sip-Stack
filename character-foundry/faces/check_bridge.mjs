// Compare Blender's embedded animation with random access to the source weights.
import {readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {bindFace} from './three.mjs';

const [clips,assets,pkg]=process.argv.slice(2);
if (!assets)throw Error('Usage: node check_bridge.mjs CLIPS GLBS [path/to/three]');
const load=path=>import(pathToFileURL(resolve(pkg,path)));
const T=pkg?await load('build/three.module.js'):await import('three');
const {GLTFLoader}=pkg?await load('examples/jsm/loaders/GLTFLoader.js'):
  await import('three/addons/loaders/GLTFLoader.js');
for (const subject of ['Sippy','Roma','Chef-Leo','Aline']) {
  const data=await readFile(join(assets,subject+'.glb'));
  const source=JSON.parse(await readFile(join(clips,subject+'.json'),'utf8'));
  const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  if(gltf.animations.length!==1)throw Error('Expected one take');
  const clip=gltf.animations[0];
  if(Math.abs(clip.duration-source.duration)>1e-5)throw Error('Duration '+clip.duration);
  const model=gltf.scene;
  let mesh;
  model.traverse(n=>{if(n.isMesh&&n.morphTargetDictionary)mesh=n;});
  const names=Object.keys(mesh.morphTargetDictionary);
  const mixer=new T.AnimationMixer(model);
  mixer.clipAction(clip).play();
  const direct=model.clone(true), binding=bindFace(direct,source);
  const copy=direct.getObjectByName(mesh.name);
  let worst=0, maxDirect=0, marker=0;
  for(let i=480;i>=0;i--){
    mixer.setTime(i/60);
    binding.seek(i/60);
    for(const key of names){
      const j=mesh.morphTargetDictionary[key], value=source.frames[i][key];
      worst=Math.max(worst,Math.abs(mesh.morphTargetInfluences[j]-value));
      maxDirect=Math.max(maxDirect,Math.abs(copy.morphTargetInfluences[j]-value));
      const y=mesh.getVertexPosition(3*j+2,new T.Vector3()).y;
      marker=Math.max(marker,Math.abs(y-(.01+.02*value)));
    }
  }
  binding.restore();
  if(copy.morphTargetInfluences.some(x=>x!==0))throw Error('Rest not restored');
  const stats={subject,controls:names.length,worst,maxDirect,marker};
  console.log(JSON.stringify(stats));
  if(!(names.length===18 && worst<1e-5 && maxDirect<1e-10 && marker<1e-6))
    throw Error('Round-trip mismatch');
}
