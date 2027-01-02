import {humminDisplay} from './hummin-display.js';
import {humminExpressions} from './hummin-face.js';
import * as T from 'three';
import {trainers} from './feet-shoes.js';
import {fitHumminAnatomy, settleHumminScarf} from './hero-anatomy.js';

// The studio copy must finish limb and shoe fitting before the controller
// records joint lengths and the outsole contact profile.
export async function heroRevision(name,signal) {
  const [{loadAvatar}, {createActor}, {createController, FIXED_DT}, {setModelDetail}] =
    await Promise.all([
      import('../characters/avatar-builder.js'), import('../characters/rig.js'),
      import('../characters/motion.js'), import('../characters/model-tier.js')
    ]);
  signal?.throwIfAborted();
  const rig = createActor(name, {sippy:1.78,roma:1.68,hummin:1.85}[name]);
  const build = await loadAvatar(name, 'high');
  signal?.throwIfAborted();
  rig.studio = true;
  const pose = build(rig);
  setModelDetail(rig.root, 'high');
  if(name==='hummin') fitHumminAnatomy(rig);
  else trainers(rig);
  const ctrl = createController(rig);
  await rig.loadSecondary();
  if(name==='hummin') settleHumminScarf(rig);
  const refine = (await import('./hero.js')).heroStudy(rig);
  const track = new T.Group();
  if(name==='hummin'){
    rig.humminFace=humminDisplay(rig);
    track.userData.humminExpression=humminExpressions(rig);
  }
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
    const frame = ctrl.step(FIXED_DT, input);
    if (refine) refine(frame, ticks * FIXED_DT);
    track.userData.humminExpression?.update(frame,ticks*FIXED_DT);
    pose(frame);
    ctrl.finishPose();
    ticks++;
  }
  track.userData.actions = actions;
  track.userData.selectAction = next => {
    mode = next;
    ticks = pending = 0;
    track.position.set(0, 0, 0);
    track.updateMatrixWorld();
    ctrl.reset(0, 0);
    step();
  };
  track.userData.selectAction(mode);
  track.userData.animate = (_, delta) => {
    pending += delta;
    track.position.set(0, 0, 0);
    track.updateMatrixWorld();
    while (pending >= FIXED_DT) {
      step();
      pending -= FIXED_DT;
    }
    track.position.set(0, -.65 * rig.root.position.y, -rig.root.position.z);
  };
  track.userData.action = 'Test floor';
  return track;
}
