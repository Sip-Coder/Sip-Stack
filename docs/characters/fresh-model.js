import { Group } from 'three';
import { loadHero, setHumminExpression } from '../hero-gallery/models.js';

const joints = ['hips', 'chest', 'head'];
for (const side of ['L', 'R']) {
  for (const segment of ['upperArm', 'forearm', 'hand', 'thigh', 'shin', 'foot']) {
    joints.push(segment + side);
  }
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
    }
  }
  if (name === 'hummin') setHumminExpression(scene);
  return { rig, pose };
}
