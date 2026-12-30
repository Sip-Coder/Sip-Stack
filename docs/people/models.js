import * as T from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const decoder = new DRACOLoader().setDecoderPath('./vendor/').setWorkerLimit(2);

// Hero controllers use world-space foot contacts. Let the actor travel on the
// test floor, then follow its stride and part of its jump with the camera framing.
async function explorer(name, upgraded) {
  const [{loadAvatar}, {createActor}, {createController, FIXED_DT}, {setModelDetail}] =
    await Promise.all([
      import('../characters/avatar-builder.js'), import('../characters/rig.js'),
      import('../characters/motion.js'), import('../characters/model-tier.js')
    ]);
  const rig = createActor(name, { sippy:1.78, roma:1.68, hummin:1.85 }[name]);
  const build = await loadAvatar(name, 'high');
  rig.studio = upgraded;
  const pose = build(rig);
  setModelDetail(rig.root, 'high');
  // Anatomy has to land before the controller records Hummin's limb lengths.
  if (upgraded && name === 'hummin')
    (await import('../upgrades/hero-anatomy.js')).fitHumminAnatomy(rig);
  const ctrl = createController(rig);
  await rig.loadSecondary();
  const refine = upgraded && (await import('../upgrades/hero.js')).heroStudy(rig);
  const track = new T.Group();
  track.add(rig.root);
  const actions = ['Sequence', 'Walk', 'Run', 'Jump', 'Roll', 'Emote', 'Idle'];
  const input = {x:0, z:0, run:false, jump:false, roll:false, emote:false};
  let mode = 'Sequence', ticks = 0, pending = 0;
  function step() {
    const beat = ticks % 810;
    const cycle = mode === 'Sequence';
    input.run = cycle ? beat >= 210 && beat < 360 : mode === 'Run';
    input.z = Number(input.run || (cycle ? beat < 210 : mode === 'Walk'));
    input.jump = cycle ? beat === 390 : mode === 'Jump' && ticks % 112 === 5;
    input.roll = cycle ? beat === 506 : mode === 'Roll' && ticks % 112 === 5;
    input.emote = cycle ? beat === 635 : mode === 'Emote' && ticks % 150 === 5;
    const frame = ctrl.step(FIXED_DT,input);
    if (refine) refine(frame, ticks * FIXED_DT);
    pose(frame);
    ctrl.finishPose();
    ticks++;
  }
  track.userData.actions = actions;
  track.userData.selectAction = next => {
    mode = next;
    ticks = pending = 0;
    track.position.set(0,0,0);
    track.updateMatrixWorld();
    ctrl.reset(0,0);
    step();
  };
  track.userData.selectAction(mode);
  track.userData.animate = (_, delta) => {
    pending += delta;
    track.position.set(0,0,0);
    track.updateMatrixWorld();
    while (pending >= FIXED_DT) {
      step();
      pending -= FIXED_DT;
    }
    // Keep the same framing for walking and jumping. Preserve the lift
    // of the feet while following enough of the jump to keep the head in view.
    track.position.set(0,-.65 * rig.root.position.y,-rig.root.position.z);
  };
  track.userData.action = 'Test floor';
  return track;
}

export async function model(row, signal, upgraded = false) {
  const key = row.image.split('/').pop().replace('.webp','');
  switch (row.tab) {
    case 'Heroes': return explorer(key.slice(5),upgraded);
    case 'Village': return (await import('./village-live.js')).villageModel(row,upgraded);
    case 'Sip Equip': return (await import('./equip-live.js')).equipModel(row, signal);
    case 'Uni':
    case 'Sip Academy': return (await import('./campus-live.js')).campusModel(row, signal, upgraded);
    case 'Astra':
    case 'ISG': return (await import('./tour-live.js')).tourModel(row, signal, upgraded);
  }
  // Cathedral ornament and the museum collection have no source motion.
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
  root.userData.dispose?.();
  const items = new Set();
  root.traverse(node => {
    if (node.geometry) items.add(node.geometry);
    if (node.skeleton) items.add(node.skeleton);
    // Village skinning uses a joint texture in a shader uniform. It belongs
    // to the actor and is shared by its colour, depth and distance passes.
    if (node.userData.dualPalette?.isTexture) items.add(node.userData.dualPalette);
    if (node.customDepthMaterial) items.add(node.customDepthMaterial);
    if (node.customDistanceMaterial) items.add(node.customDistanceMaterial);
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
