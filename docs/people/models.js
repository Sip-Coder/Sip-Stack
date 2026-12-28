import * as T from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const decoder = new DRACOLoader().setDecoderPath('./vendor/').setWorkerLimit(2);

// Keep the original hero skin, hair and clothing materials. Freeze one idle step.
async function explorer(name) {
  const [{loadAvatar}, {createActor}, {createController, FIXED_DT}, {setModelDetail}] =
    await Promise.all([
      import('../characters/avatar-builder.js'), import('../characters/rig.js'),
      import('../characters/motion.js'), import('../characters/model-tier.js')
    ]);
  const rig = createActor(name, { sippy:1.78, roma:1.68, hummin:1.85 }[name]);
  const build = await loadAvatar(name, 'high');
  const pose = build(rig);
  setModelDetail(rig.root, 'high');
  const ctrl = createController(rig);
  ctrl.reset(0,0);
  pose(ctrl.step(FIXED_DT, { x:0, z:0, run:false, jump:false, roll:false, emote:false }));
  ctrl.finishPose();
  return rig.root;
}

// Use the same seeded job names as the three Village dioramas.
const jobs = {
  harvester: [0, 'Harvester', 'walk'], porter: [1, 'Porter', 'walk'],
  taster: [2, 'Taster', 'talk'], 'cellar-worker': [3, 'Cellar worker', 'walk'],
  'stair-walker': [4, 'Stair walker', 'walk'], oarsman: [5, 'Oarsman', 'row'],
  'cantina-guest': [6, 'Cantina guest', 'talk'], talk: [7, 'talk', 'talk'],
  'pier-hand': [7, 'Pier hand', 'talk'], 'terrace-taster': [6, 'Terrace taster', 'talk'],
  cooper: [7, 'Cooper', 'inspect']
};
async function village(name) {
  const group = new T.Group();
  if (jobs[name]) {
    const {worker} = await import('../life/people.js');
    const [index, job, pose] = jobs[name];
    const actor = worker(group, index, 1, job, name === 'talk');
    actor.setLOD(0);
    for (let t = 0; t <= .55; t += .02) {
      actor.pose(t, pose);
      actor.dynamics.finish();
    }
    return actor.g;
  }
  const [{flock}, {trout, insects}] = await Promise.all([
    import('../life/birds.js'), import('../life/wildlife.js')
  ]);
  if (['swallow', 'songbird', 'kingfisher', 'gull'].includes(name)) {
    flock(group, {sceneKey:'village', kind:name, count:1, center:[0,1,0], radii:[2,2], perch:[1,1,2]})(.4);
  } else if (name === 'trout') {
    trout(group, 1, 0, 0, () => 0, 1, 'creek', .35)(.4, false);
  } else {
    insects(group, name, 1, [0,1,0], [.1,.1,.1], 'creek')(.42, false, true);
  }
  const animal = group.children[0];
  if (animal.isInstancedMesh) {
    animal.setMatrixAt(0, new T.Matrix4());
    animal.instanceMatrix.needsUpdate = true;
    animal.computeBoundingSphere();
  }
  animal.position.set(0,0,0);
  animal.rotation.set(0,0,0);
  animal.visible = true;
  return animal;
}

export async function model(row, signal) {
  const key = row.image.split('/').pop().replace('.webp','');
  if (row.tab === 'Heroes') return explorer(key.slice(5));
  if (row.tab === 'Village') return village(key.slice(5));

  const response = await fetch('./models/' + key.replace(/^tours-/, '') + '.drc', {signal});
  if (!response.ok) throw new Error('Mesh unavailable: ' + response.status);
  const bytes = await response.arrayBuffer();
  const geometry = await new Promise((resolve, reject) => {
    decoder.decodeDracoFile(bytes, resolve, null, null, T.LinearSRGBColorSpace, reject);
  });
  // The snapshot encodes linear vertex paint as gamma 2.2 bytes.
  const color = geometry.getAttribute('color');
  for (let i = 0; i < color.array.length; i++) color.array[i] = color.array[i] ** 2.2;
  return new T.Mesh(geometry, new T.MeshStandardMaterial({
    vertexColors:true, roughness:.78, side:T.DoubleSide
  }));
}

export function dispose(root) {
  const items = new Set();
  root.traverse(node => {
    if (node.geometry) items.add(node.geometry);
    if (node.skeleton) items.add(node.skeleton);
    if (node.material) {
      for (const material of [node.material].flat()) {
        items.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) items.add(value);
      }
    }
    if (node.isInstancedMesh) items.add(node);
  });
  for (const item of items) item.dispose();
}
