// Studio-only holds for Sippy, Roma and Hummin. People factories stay
// unchanged. Props appear on Idle so Walk, Run and Emote keep their
// authored contacts. The shared grip library supplies the joint pose.
import * as T from 'three';
import {applyHeroGrip, fitGrip, restoreHeroHand} from './grip-poses.js';

const HOLDS = {
  sippy: [
    {hand: 'R', grip: 'wine-glass-stem', prop: 'wineGlass'},
    {hand: 'L', grip: 'pen-tripod', prop: 'pen'}
  ],
  roma: [
    {hand: 'R', grip: 'mug-handle', prop: 'mug'},
    {hand: 'L', grip: 'bottle-wrap', prop: 'bottle'}
  ],
  hummin: [
    {hand: 'R', grip: 'phone-one-hand', prop: 'phone'}
  ]
};

function lathe(points, color, extras = {}) {
  const geo = new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), 28);
  return new T.Mesh(geo, new T.MeshStandardMaterial({color, roughness: 0.28, ...extras}));
}

function wineGlass() {
  const g = new T.Group();
  g.name = 'Grip wine glass';
  const glass = {transparent: true, opacity: 0.28, roughness: 0.08, depthWrite: false};
  g.add(lathe([[0, -0.062], [0.032, -0.062], [0.033, -0.058], [0.006, -0.050],
    [0.0056, 0.048], [0.028, 0.062], [0.036, 0.118], [0.034, 0.124], [0, 0.124]], 0xc5e4ea, glass));
  const wine = lathe([[0, 0.070], [0.030, 0.074], [0.031, 0.108], [0, 0.108]], 0x7a1830,
    {transparent: true, opacity: 0.82, roughness: 0.18});
  g.add(wine);
  return g;
}

function mug() {
  const g = new T.Group();
  g.name = 'Grip mug';
  g.add(lathe([[0, -0.042], [0.034, -0.042], [0.036, -0.038], [0.038, 0.040],
    [0.036, 0.044], [0.032, 0.044], [0.032, -0.036], [0, -0.036]], 0xf3efe4, {roughness: 0.42}));
  const handle = new T.Mesh(new T.TorusGeometry(0.018, 0.0055, 10, 22, Math.PI),
    new T.MeshStandardMaterial({color: 0xf3efe4, roughness: 0.42}));
  handle.rotation.y = Math.PI / 2;
  handle.position.set(0.038, 0.002, 0);
  handle.name = 'Mug handle';
  g.add(handle);
  const coffee = lathe([[0, 0.028], [0.031, 0.028], [0.031, 0.034], [0, 0.034]], 0x4a2a18, {roughness: 0.35});
  g.add(coffee);
  return g;
}

function pen() {
  const g = new T.Group();
  g.name = 'Grip pen';
  const body = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.132, 14),
    new T.MeshStandardMaterial({color: 0x1d3d62, roughness: 0.34}));
  const tip = new T.Mesh(new T.ConeGeometry(0.004, 0.016, 12),
    new T.MeshStandardMaterial({color: 0xc9c2b0, metalness: 0.4, roughness: 0.28}));
  tip.position.y = -0.074;
  tip.rotation.x = Math.PI;
  g.add(body, tip);
  return g;
}

function bottle() {
  const g = new T.Group();
  g.name = 'Grip bottle';
  g.add(lathe([[0, -0.11], [0.036, -0.11], [0.037, -0.10], [0.037, 0.04],
    [0.018, 0.09], [0.014, 0.13], [0.015, 0.145], [0, 0.145]], 0x1d4a32,
    {transparent: true, opacity: 0.72, roughness: 0.16}));
  return g;
}

function phone() {
  const g = new T.Group();
  g.name = 'Grip phone';
  const body = new T.Mesh(new T.BoxGeometry(0.074, 0.153, 0.012),
    new T.MeshStandardMaterial({color: 0x1a1d22, roughness: 0.38}));
  const screen = new T.Mesh(new T.PlaneGeometry(0.066, 0.140),
    new T.MeshStandardMaterial({color: 0x12383d, roughness: 0.22}));
  screen.position.z = 0.0062;
  g.add(body, screen);
  return g;
}

const BUILD = {wineGlass, mug, pen, bottle, phone};

function placeProp(prop, grip, side) {
  const pose = fitGrip(grip);
  const sign = side === 'L' ? 1 : -1;
  // Hand local -Y runs toward the fingertips. Flip the vessels so the
  // bowl, rim and bottle neck stay above the hold when the arm hangs.
  // Seat the hold in the distal finger cluster. Right-hand clusters sit
  // near x 0.018, y -0.044; the left hand mirrors x.
  const holdX = sign < 0 ? 0.018 : -0.018;
  if (grip === 'wine-glass-stem') {
    prop.position.set(holdX + 0.016, -0.040, 0.004);
    prop.rotation.set(Math.PI, 0, sign * 0.06);
  } else if (grip === 'mug-handle') {
    // Handle sits on local +X of the mug. Shift the cup so that handle
    // lands in the finger cluster.
    prop.position.set(holdX + 0.004, -0.038, -0.006);
    prop.rotation.set(Math.PI, Math.PI / 2, 0);
  } else if (grip === 'pen-tripod') {
    prop.position.set(holdX, -0.046, -0.008);
    prop.rotation.set(0.55, 0.2, sign * 0.35);
  } else if (grip === 'bottle-wrap') {
    prop.position.set(holdX + (sign < 0 ? 0.012 : -0.012), -0.040, -0.004);
    prop.rotation.set(Math.PI, 0, 0);
  } else {
    prop.position.set(holdX - 0.004, -0.052, -0.008);
    prop.rotation.set(0.05, 0.15, 0.02);
  }
  prop.userData.grip = pose;
  return prop;
}

function handMesh(rig, side) {
  const hand = rig['hand' + side];
  return hand.getObjectByName((side === 'L' ? 'Left' : 'Right') + ' hand')
    || hand.children.find(n => n.isMesh);
}

const worldUp = new T.Vector3(0, 1, 0);
const localUp = new T.Vector3();
function upright(prop, grip) {
  if (grip === 'pen-tripod' || grip === 'phone-one-hand') return;
  prop.parent.updateWorldMatrix(true, false);
  localUp.copy(worldUp).transformDirection(prop.parent.matrixWorld.clone().invert());
  prop.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), localUp.normalize());
  // Turn the mug so the handle opens toward the palm, on local +X.
  if (grip === 'mug-handle') prop.rotateY(Math.PI / 2);
}

export function attachHeroHolds(rig) {
  const holds = HOLDS[rig.name];
  if (!holds) return () => {};
  const items = holds.map(spec => {
    const prop = placeProp(BUILD[spec.prop](), spec.grip, spec.hand);
    prop.visible = false;
    rig['hand' + spec.hand].add(prop);
    const hand = rig['hand' + spec.hand];
    const meshes = rig.name === 'hummin'
      ? hand.children.filter(node => node.isMesh)
      : [handMesh(rig, spec.hand)].filter(Boolean);
    return {...spec, prop, mesh: meshes[0], meshes};
  });
  rig.root.userData.gripHolds = items.map(i => i.grip);
  let idleHold = false;
  const curl = (item, idle) => {
    const meshes = item.meshes;
    for (const mesh of meshes) {
      if (idle) applyHeroGrip(mesh, item.grip, {side: item.hand, amount: item.grip === 'bottle-wrap' || item.grip === 'mug-handle' || item.grip === 'phone-one-hand' ? 0.78 : 0.62});
      else restoreHeroHand(mesh);
    }
  };
  // Hummin's servo pass rebuilds the finger plates during pose(), after
  // this hold runs. Reapply the phone curl once those plates are written.
  if (rig.name === 'hummin' && rig.gloveContact) {
    const servo = rig.gloveContact;
    rig.gloveContact = frame => {
      servo(frame);
      if (idleHold) for (const item of items) curl(item, true);
    };
  }
  return frame => {
    const idle = frame.state === 'idle' && frame.emote < 0;
    idleHold = idle;
    for (const item of items) {
      item.prop.visible = idle;
      // Roma's left hand opens through a morph. Drop that morph on Idle
      // so the bottle curl is the pose the studio draws.
      if (idle && item.mesh?.morphTargetInfluences) item.mesh.morphTargetInfluences[0] = 0;
      curl(item, idle);
    }
    if (!idle) return;
    // Keep the authored arm pose. The check measures wrist continuity
    // from the first emote frame, so the hold must not add a lift.
    for (const item of items) upright(item.prop, item.grip);
  };
}

export function heroGripIds(name) {
  return (HOLDS[name] || []).map(h => h.grip);
}
