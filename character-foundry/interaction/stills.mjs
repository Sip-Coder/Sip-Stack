import {villageModel} from '/people/village-live.js';
import {villageStudy} from '/upgrades/village.js';
// Optional evidence renderer. Studio lighting and original palette on the
// Upgrade II models. Camera is fixed between the two frames of each fault.
import * as T from 'three';
import {revision} from '/upgrades/revision.js';
import {createSurface} from '/upgrades/surface.js';
import {lighting} from '/upgrades/studio-light.js';

export async function render({asset,times,view}) {
  const row=cast.find(r=>r.image.endsWith('/'+asset+'.webp'));
  const signal=new AbortController().signal;
  const village=row.tab==='Village';
  const root=village?villageModel(row,true):await revision(row,signal);
  const worker=root.userData.worker;
  if (village) villageStudy(root,row);
  const surface=await createSurface(root,row,signal);
  const scene=new T.Scene(), renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(720,480);
  scene.background=new T.Color(0xdbe5df);
  scene.add(root);
  const light=lighting(scene,renderer,'low');
  light('studio');
  renderer.shadowMap.enabled=false;
  const result=[];
  let camera;
  for (const t of times) {
    if (asset==='cast-porter') {
      for (let k=0;k<=Math.round(t*30);k++) root.userData.animate(k/30,1/30);
    } else root.userData.animate(t,0);
    root.updateMatrixWorld(true);
    surface.apply({detail:1,sheen:1,palette:'original'});
    if (!camera) {
      const at=obj=>obj.getWorldPosition(new T.Vector3());
      let target, size, direction=[.18,.18,1];
      if (asset==='tours-astra01') {
        const node=root.children.find(n=>n.geometry?.attributes.astraSurface && n.geometry.boundingBox?.max.z>19);
        target=new T.Vector3(-3.17,.48,20.46).applyMatrix4(node.matrixWorld);
        size=.54;
        direction=[-.38,1,.85];
      } else if (asset==='shots-1') {
        const glass=root.skeleton.bones[2];
        target=at(glass);
        target.y+=view==='drain'?.105:.174;
        size=view==='drain'?.27:.32;
        direction=[-.12,.18,1];
      } else if (row.tab==='Village') {
        if (worker.rake) {
          target=at(worker.rake.getObjectByName('Punch-down rake'));
          target.y+=.115;
          direction=[.37,.92,1];
          size=.55;
        } else {
          target=at(worker.targets[0].parent);
          target.y+=.10;
          size=.39;
          direction=[.34,.38,1];
        }
      } else {
        target=at(root.getObjectByName(asset==='uni-6'?'Orchard apple':'Beech spoon'));
        if (asset==='uni-0') target.y+=.07;
        size=asset==='uni-6'?.24:.42;
        direction=[-.52,.38,1];
      }
      camera=new T.OrthographicCamera(-.75*size,.75*size,size/2,-size/2,.01,20);
      camera.position.copy(target).addScaledVector(new T.Vector3(...direction).normalize(),3);
      camera.lookAt(target);
    }
    renderer.render(scene,camera);
    result.push({t,image:renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]});
  }
  light.dispose();
  surface.dispose();
  renderer.dispose();
  return result;
}
