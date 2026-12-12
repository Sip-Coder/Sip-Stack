import { Euler, Group, MathUtils, Quaternion } from 'three';
import { loadHero, setHumminExpression } from '../hero-gallery/models.js';

const joints = ['hips', 'chest', 'head'];
for (const side of ['L', 'R']) {
  for (const segment of ['upperArm', 'forearm', 'hand', 'thigh', 'shin', 'foot']) {
    joints.push(segment + side);
  }
}

// Turn the upper arm out so the forearm can bend toward the head.
const waveShoulder = new Quaternion().setFromEuler(new Euler(-.25, 1.12, 1.12, 'ZXY'));
const waveElbow = new Quaternion().setFromEuler(new Euler(-1.63, 0, 0));

function wave(rig, progress) {
  const lift = MathUtils.smoothstep(progress, 0, .23) * (1 - MathUtils.smoothstep(progress, .72, 1));
  const sweep = Math.sin(progress * 8 * Math.PI) * lift;
  // The controller supplies a fresh locomotion pose each tick. Blend from it
  // so the hand returns smoothly to the current gait as the gesture ends.
  rig.upperArmL.quaternion.slerp(waveShoulder, lift);
  rig.forearmL.quaternion.slerp(waveElbow, lift);
  rig.forearmL.rotateX(.22 * sweep);
  rig.handL.rotateZ(.34 * sweep);
  rig.head.rotation.z -= .08 * lift;
}

export async function loadFreshActor(name, height) {
  const { scene } = await loadHero(name);
  const root = new Group();
  root.name = name;
  root.scale.setScalar(height);
  root.add(scene);

  // The controller operates in standing-height units. Keep the Blender joint
  // hierarchy and rest positions, while normalizing rigid mesh leaf geometry.
  scene.traverse(node => {
    node.position.divideScalar(height);
    if (node.isMesh) {
      node.scale.divideScalar(height);
      node.castShadow = node.receiveShadow = true;
    }
  });
  const rig = { name, height, root, joints: [] };
  for (const name of joints) {
    const joint = scene.getObjectByName(name);
    if (!joint) throw new Error(`Missing GLB joint ${name}`);
    rig[name] = joint;
    rig.joints.push(joint);
  }
  const secondary = scene.getObjectByName('hair');
  let current;
  function pose(frame, reducedMotion) {
    if (secondary) {
      secondary.rotation.x = reducedMotion ? 0 : .022 * Math.sin(frame.time * 1.55) * (1 + Math.min(frame.speed, 2));
      secondary.rotation.z = reducedMotion ? 0 : .018 * Math.sin(frame.time * 1.22 + .5);
    }
    if (name === 'hummin') {
      const next = frame.emote >= 0 ? 'heart' : frame.state === 'roll' ? 'thinking' : 'happy';
      if (current !== next) setHumminExpression(scene, current = next);
    } else if (frame.emote >= 0 && frame.state !== 'roll') {
      wave(rig, frame.emote);
    }
  }
  if (name === 'hummin') setHumminExpression(scene);
  return { rig, pose };
}
