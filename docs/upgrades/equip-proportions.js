import * as T from 'three';

// Local Equip canon. Keep these names easy to move into
// docs/upgrades/body-proportions.js once that shared helper lands.
// Do not add a second generic helper with that filename or purpose.
export const EQUIP_CANON = {
  headsPerHeight: 7.6,
  biacromialOverHeight: 0.242,
  biacromialOverHeadMale: 2.0,
  biacromialOverHeadFemale: 1.84,
  upperArmOverForearm: 1.192,
  femurOverTibia: 1.22,
  thighRest: 0.445,
  shinRest: 0.434,
  torsoShoulderOverHeight: 0.252,
  neckRise: 0.014,
  torsoDepthScale: 0.982
};

const LEG = EQUIP_CANON.thighRest + EQUIP_CANON.shinRest;
const THIGH = LEG * EQUIP_CANON.femurOverTibia / (1 + EQUIP_CANON.femurOverTibia);
const SHIN = LEG - THIGH;
const THIGH_SCALE = THIGH / EQUIP_CANON.thighRest;
const SHIN_SCALE = SHIN / EQUIP_CANON.shinRest;
const axis = new T.Vector3(), bend = new T.Vector3();

function findPanels(root) {
  if (root.userData.equipPanels) return root.userData.equipPanels;
  const {position, skinIndex} = root.geometry.attributes;
  let waist;
  const arms = [];
  for (let i = 0; i < position.count - 2; i++) {
    if (position.getX(i) || position.getX(i+2)) continue;
    const a = position.getY(i), b = position.getY(i+2);
    if (a === Math.fround(.041) && b === Math.fround(.080)) waist = skinIndex.getX(i);
    if (a === Math.fround(-.262) && b === Math.fround(-.240)) arms.push(skinIndex.getX(i));
  }
  const stride = arms[1] - arms[0], neck = arms[0] - 8;
  if (arms.length !== 2 || ![10,11].includes(stride) || ![2,3].includes(neck-waist)) {
    throw new Error('Unknown staff rig');
  }
  root.userData.equipPanels = new T.Vector4(waist, neck, ...arms);
  return root.userData.equipPanels;
}

function maleCoded(row) {
  return /beard|moustache|mustache/i.test(`${row?.look || ''} ${row?.name || ''}`);
}

function stature(root, waist, neck, last) {
  const v = new T.Vector3();
  let sole = 1e9, crown = -1e9;
  root.updateMatrixWorld(true);
  for (let i = 0; i < root.geometry.attributes.position.count; i++) {
    const joint = root.geometry.attributes.skinIndex.getX(i);
    if (joint < waist || joint > last) continue;
    root.getVertexPosition(i, v);
    sole = Math.min(sole, v.y);
    crown = Math.max(crown, v.y);
  }
  return Math.max(0.8, crown - sole);
}

function placeKnee(hip, knee, helper, ankle, thighLen, shinLen) {
  axis.subVectors(ankle.position, hip.position);
  const distance = axis.length();
  axis.normalize();
  const length = Math.min(distance, thighLen + shinLen - .00035);
  const along = (thighLen ** 2 - shinLen ** 2 + length ** 2) / (2 * length);
  const radius = Math.sqrt(Math.max(0, thighLen ** 2 - along ** 2));
  bend.subVectors(knee.position, hip.position);
  bend.addScaledVector(axis, -bend.dot(axis));
  if (bend.lengthSq() < 1e-8) bend.set(0, 0, 1);
  else bend.normalize();
  knee.position.copy(hip.position).addScaledVector(axis, along).addScaledVector(bend, radius);
  helper.position.copy(knee.position);
}

function applyFit(root, row, seated) {
  const bones = root.skeleton.bones;
  const panels = findPanels(root);
  const waist = panels.x, neck = panels.y, left = panels.z, right = panels.w;
  const hips = bones[waist], chest = bones[waist + 1];
  const hem = neck - waist === 3 ? bones[waist + 2] : null;
  const last = right + (right - left) - 1;
  const sides = [left, right].map(i => ({
    hip: bones[i - 4], knee: bones[i - 3], helper: bones[i - 2], ankle: bones[i - 1],
    shoulder: bones[i], elbow: bones[i + 1]
  }));

  const height = root.userData.equipStature || stature(root, waist, neck, last);
  root.userData.equipStature = height;

  for (const side of sides) {
    side.hip.scale.y *= THIGH_SCALE;
    side.knee.scale.y *= SHIN_SCALE;
    side.helper.scale.y *= SHIN_SCALE;
  }

  const torsoNow = 0.5 * (sides[0].shoulder.position.y + sides[1].shoulder.position.y) - hips.position.y;
  const torsoScale = T.MathUtils.clamp(
    1 + 0.55 * (EQUIP_CANON.torsoShoulderOverHeight * height / Math.max(0.2, torsoNow) - 1),
    1.02, 1.08);
  chest.scale.y *= torsoScale;
  chest.scale.z *= EQUIP_CANON.torsoDepthScale;
  const rise = 0.55 * (torsoScale - 1) * Math.max(torsoNow, 0.3);
  chest.position.y += rise * 0.42;
  if (hem) hem.position.y += rise * 0.18;
  for (let i = 0; i < 4; i++) bones[neck + i].position.y += rise + EQUIP_CANON.neckRise;
  for (const side of sides) {
    side.shoulder.position.y += rise;
    side.elbow.position.y += rise * 0.35;
  }

  const span = sides[1].shoulder.position.x - sides[0].shoulder.position.x;
  const shoulderTarget = height * EQUIP_CANON.biacromialOverHeight *
    (maleCoded(row) ? 1 : EQUIP_CANON.biacromialOverHeadFemale / EQUIP_CANON.biacromialOverHeadMale);
  const target = Math.max(span, Math.min(shoulderTarget, span * 1.09));
  const grow = T.MathUtils.clamp(1 + 0.62 * (target / span - 1), 1, 1.08);
  const mid = 0.5 * (sides[0].shoulder.position.x + sides[1].shoulder.position.x);
  for (const side of sides) {
    side.shoulder.position.x = mid + (side.shoulder.position.x - mid) * grow;
  }
  chest.scale.x *= 1 + (grow - 1) * 0.5;
  hips.scale.x *= 1 + (grow - 1) * 0.22;

  if (seated) {
    for (const side of sides) {
      placeKnee(side.hip, side.knee, side.helper, side.ankle,
        EQUIP_CANON.thighRest * side.hip.scale.y, EQUIP_CANON.shinRest * side.knee.scale.y);
    }
  }
}

// Wrap the recorded clip so every later studio pass sees the reshaped
// joints. Rest vertices stay in People export order for finish-data masks.
export function fitStaff(root, row) {
  findPanels(root);
  const sample = root.userData.animate;
  const seated = root.userData.action === 'Talk and listen' || root.userData.action === 'Follow a line of text';
  root.userData.animate = time => {
    sample(time);
    applyFit(root, row, seated);
  };
  root.userData.equipCanon = EQUIP_CANON;
  root.userData.animate(0);
  return root;
}
