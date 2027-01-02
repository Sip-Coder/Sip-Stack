import * as T from 'three';

import {BODY_CANON, canonFor, blendToward, mix} from './body-proportions.js';

// Explicit fitting templates keyed by the appearance in cast.js. These
// select a pattern block, not an identity inferred from face or grooming.
// The narrow block includes the café guest A and the espresso barista.
const broad = new Set([
  3,4,7,10,11,12,13,14,18,19,20,21,22,27,30,31,33,35,36,40,43,
  49,51,57,59,63,64,65,66,73,75,80,81,88,89,97,99,105,107,113,115,119,120,121,122
]);
const thighRest = .445, shinRest = .434;

const axis = new T.Vector3(), bend = new T.Vector3();

function legScales(canon) {
  const leg = thighRest + shinRest;
  const ratio = mix(thighRest/shinRest, canon.thighOverShank);
  const thigh = leg * ratio / (1 + ratio);
  const shin = leg - thigh;
  return {thigh: thigh / thighRest, shin: shin / shinRest};
}

function stature(root, waist, last) {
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

function applyFit(root, canon, seated) {
  const bones = root.skeleton.bones;
  const panels = root.userData.equipPanels;
  const waist = panels.x, neck = panels.y, left = panels.z, right = panels.w;
  const hips = bones[waist], chest = bones[waist + 1];
  const hem = neck - waist === 3 ? bones[waist + 2] : null;
  const last = right + (right - left) - 1;

  const scale = legScales(canon);
  const sides = [left, right].map(i => ({
    hip: bones[i - 4], knee: bones[i - 3], helper: bones[i - 2], ankle: bones[i - 1],
    shoulder: bones[i], elbow: bones[i + 1]
  }));

  // A seated bounding box loses the horizontal thigh. Reconstruct
  // standing height from the two calibrated leg lengths instead.
  const height = root.userData.equipStature || (seated
    ? (thighRest*sides[0].hip.scale.y + shinRest*sides[0].knee.scale.y)/.50
    : stature(root, waist, last));
  root.userData.equipStature = height;

  for (const side of sides) {
    side.hip.scale.y *= scale.thigh;
    side.knee.scale.y *= scale.shin;
    side.helper.scale.y *= scale.shin;
  }

  const torsoNow = 0.5 * (sides[0].shoulder.position.y + sides[1].shoulder.position.y) - hips.position.y;
  // This rig uses a waistband origin above the hip joint. Preserve the
  // authored waistband offset when fitting the shoulder line.
  const torsoTarget = (canon.acromialOverStature - canon.trochanterOverStature - .06) * height;
  const rise = mix(torsoNow,torsoTarget) - torsoNow;
  chest.position.y += rise * .42;
  if (hem) hem.position.y += rise * .18;
  const current = Math.abs(sides[1].shoulder.position.x - sides[0].shoulder.position.x);
  const target = blendToward({biacromial:current, neck:.04*height},height,canon);
  const neckRise = target.neck - .04*height;
  for (let i=0;i<4;i++) bones[neck+i].position.y += rise + neckRise;
  const mid = (sides[0].shoulder.position.x+sides[1].shoulder.position.x)/2;
  for(const side of sides) {
    const shoulder = side.shoulder.position;
    shoulder.y += rise;
    shoulder.x = mid + (shoulder.x-mid)*target.biacromial/current;
  }
  root.userData.proportionFit = {sex:canon.sex, height, current, span:target.biacromial, rise, neckRise};

  if (seated) {
    for (const side of sides) {
      placeKnee(side.hip, side.knee, side.helper, side.ankle,
        thighRest * side.hip.scale.y, shinRest * side.knee.scale.y);
    }
  }
}

// The sampler overwrites all absolute transforms. Apply once per sample,
// before the existing arm, grip, strap and shoulder solvers.
export function fitStaff(root, row) {
  const appearance = Number(row.image.match(/shots-(\d+)/)[1]);
  const sex = row.sex ?? row.appearance?.sex ?? (broad.has(appearance) ? 'male' : 'female');
  const canon = canonFor({sex});
  const sample = root.userData.animate;
  const seated = ['Talk and listen','Follow a line of text'].includes(root.userData.action);
  if (BODY_CANON[canon.sex] === undefined) throw Error('Missing body canon');
  return time => {
    sample(time);
    applyFit(root, canon, seated);
  };
}
