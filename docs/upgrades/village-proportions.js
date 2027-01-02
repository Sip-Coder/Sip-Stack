// Studio-only village proportion fit. Bones, bind positions and skinned
// vertices move together so the authored gait and foot plant still solve.
import {BODY_CANON, canonFor, mix} from './body-proportions.js';

const smooth = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};

function femaleOf(variant) {
  return [2, 4, 6].includes(variant);
}

function mapY(y, keys) {
  if (y <= keys[0][0]) return y + (keys[0][1] - keys[0][0]);
  for (let i = 1; i < keys.length; i++) {
    if (y <= keys[i][0]) {
      const [y0, n0] = keys[i - 1];
      const [y1, n1] = keys[i];
      const t = (y - y0) / Math.max(1e-6, y1 - y0);
      return n0 + (n1 - n0) * t;
    }
  }
  const last = keys[keys.length - 1];
  return y + (last[1] - last[0]);
}

function warpAttribute(attribute, keys, scaleAt) {
  for (let i = 0; i < attribute.count; i++) {
    const y = attribute.getY(i);
    const next = mapY(y, keys);
    attribute.setY(i, next);
    const x = attribute.getX(i);
    attribute.setX(i, x * scaleAt(y));
  }
  attribute.needsUpdate = true;
}

function warpMorphs(geometry, keys) {
  const morphs = geometry.morphAttributes?.position;
  if (!morphs) return;
  for (const morph of morphs) {
    for (let i = 0; i < morph.count; i++) {
      const y = morph.getY(i);
      // Relative deltas follow the local vertical scale of the bind map.
      const y0 = mapY(y - 0.002, keys);
      const y1 = mapY(y + 0.002, keys);
      morph.setY(i, morph.getY(i) * ((y1 - y0) / 0.004));
    }
    morph.needsUpdate = true;
  }
}

export function fitVillageProportions(worker) {
  if (!worker || worker.proportioned) return;
  const rig = worker.rig;
  const variant = rig.portrait?.variant ?? 0;
  const sex = femaleOf(variant) ? 'female' : 'male';
  const age = variant === 3 || variant === 6 ? 62 : 34;
  const canon = canonFor({sex, age});
  const stature = 1.766;
  const side = rig.sides[0];
  const bind = rig.bind;
  const upper = bind[side.arm].distanceTo(bind[side.elbow]);
  const forearm = bind[side.elbow].distanceTo(bind[side.hand]);
  const thigh = bind[side.thigh].distanceTo(bind[side.shin]);
  const shank = bind[side.shin].distanceTo(bind[side.ankle]);
  // Arm length stays close to the authored grip. A full canon blend pulls
  // the palm off the glass and the rake, so the studio keeps most of the
  // solved reach and only eases the upper-arm to forearm ratio.
  const upperNext = mix(upper, canon.upperArmOverStature * stature, 0.12);
  const foreNext = mix(forearm, canon.forearmOverStature * stature, 0.12);
  const thighNext = mix(thigh, canon.thighOverStature * stature, 0.25);
  const shankNext = mix(shank, canon.shankOverStature * stature, 0.25);
  const ankleY = bind[side.ankle].y;
  const kneeY = ankleY + shankNext;
  const hipY = kneeY + thighNext;
  const hipDelta = hipY - bind[rig.hip].y;
  const neckNext = mix(bind[rig.head].y - bind[rig.neck].y, Math.max(bind[rig.head].y - bind[rig.neck].y, canon.neckOverStature * stature), 0.25);
  const neckDelta = neckNext - (bind[rig.head].y - bind[rig.neck].y);
  const shoulderHalf = Math.abs(bind[side.arm].x);
  const shoulderTarget = canon.biacromialOverStature * stature * 0.5;
  const shoulderNext = mix(shoulderHalf, shoulderTarget, 0.4);
  const shoulderScale = shoulderNext / shoulderHalf;

  const keys = [
    [ankleY, ankleY],
    [bind[side.shin].y, kneeY],
    [bind[rig.hip].y, hipY],
    [bind[side.arm].y, bind[side.arm].y + hipDelta],
    [bind[rig.neck].y, bind[rig.neck].y + hipDelta],
    [bind[rig.head].y, bind[rig.head].y + hipDelta + neckDelta],
    [1.78, 1.78 + hipDelta + neckDelta],
  ];

  const scaleAt = (y) => {
    const shoulderY = bind[side.arm].y;
    const hip = bind[rig.hip].y;
    if (y < hip - 0.02 || y > shoulderY + 0.08) return 1;
    const rise = smooth((y - hip) / Math.max(0.05, shoulderY - hip));
    return 1 + (shoulderScale - 1) * rise;
  };

  const previous = bind.map((point) => point.clone());
  for (const point of bind) {
    point.y = mapY(point.y, keys);
    point.x *= scaleAt(point.y);
  }

  // Arms keep the authored hang. Lengthen each segment along its bind axis
  // after the torso lift, then carry the hand and fingers with the wrist.
  for (const limb of rig.sides) {
    const shoulder = bind[limb.arm];
    const elbow = bind[limb.elbow];
    const wrist = bind[limb.hand];
    const upperDir = elbow.clone().sub(shoulder).normalize();
    const foreDir = wrist.clone().sub(elbow).normalize();
    const elbowNext = shoulder.clone().addScaledVector(upperDir, upperNext);
    const wristNext = elbowNext.clone().addScaledVector(foreDir, foreNext);
    const elbowDelta = elbowNext.clone().sub(elbow);
    const wristDelta = wristNext.clone().sub(wrist);
    elbow.copy(elbowNext);
    wrist.copy(wristNext);
    // Carry the entire grip with the wrist. The torso warp has already
    // moved individual knuckles by different amounts along the hip line.
    const gripDelta = wrist.clone().sub(previous[limb.hand]);
    for (const digit of limb.fingers) {
      for (const joint of digit) bind[joint].copy(previous[joint]).add(gripDelta);
    }
    bind[limb.foreTwist].add(elbowDelta.clone().multiplyScalar(0.5)).add(wristDelta.clone().multiplyScalar(0.5));
    bind[limb.armTwist].add(elbowDelta.clone().multiplyScalar(0.5));
    bind[limb.elbowTip].add(elbowDelta);
    bind[limb.deltoid].y = mapY(bind[limb.deltoid].y, keys);
  }

  const bones = rig.bones;
  // The rig is authored with identity rest rotations. Its bind points are
  // absolute in actor space. Preserve the shared inverse objects held by
  // reduced palettes, excluding stair placement, seat rotation and scale.
  const skeleton = worker.skeleton;
  for (const [i, bone] of bones.entries()) {
    bone.position.copy(bind[i]);
    if (bone.parent?.isBone) bone.position.sub(bind[bones.indexOf(bone.parent)]);
    const {x,y,z} = bind[i];
    skeleton.boneInverses[i].makeTranslation(-x,-y,-z);
  }

  const warpMesh = (mesh) => {
    if (!mesh || mesh.userData.proportioned) return;
    const position = mesh.geometry.attributes.position;
    const skinIndex = mesh.geometry.attributes.skinIndex;
    const skinWeight = mesh.geometry.attributes.skinWeight;
    if (skinIndex && skinWeight) {
      for (let i = 0; i < position.count; i++) {
        let dx = 0, dy = 0, dz = 0;
        for (let k = 0; k < 4; k++) {
          const bone = mesh.skeleton.bones[skinIndex.getComponent(i, k)];
          const id = rig.bones.indexOf(bone);
          const weight = skinWeight.getComponent(i, k);
          if (id < 0 || !weight) continue;
          dx += (bind[id].x - previous[id].x) * weight;
          dy += (bind[id].y - previous[id].y) * weight;
          dz += (bind[id].z - previous[id].z) * weight;
        }
        position.setXYZ(i, position.getX(i) + dx, position.getY(i) + dy, position.getZ(i) + dz);
      }
      position.needsUpdate = true;
    } else {
      warpAttribute(position, keys, scaleAt);
    }
    warpMorphs(mesh.geometry, keys);
    mesh.userData.proportioned = true;
  };
  for (const tier of worker.tiers) for (const mesh of tier) warpMesh(mesh);

  worker.g.updateWorldMatrix(true,true);
  // Dual-quaternion skinning caches the bind palette. Rebuild it from the
  // new inverses before the next pose, or the head lifts off the neck.
  rig.restore?.();
  rig.update?.();
  if (skeleton?.boneTexture) skeleton.boneTexture.needsUpdate = true;

  const select = worker.setLOD?.bind(worker);
  if (select) {
    worker.setLOD = (level, mobile) => {
      select(level, mobile);
      for (const tier of worker.tiers) for (const mesh of tier) warpMesh(mesh);
    };
  }

  worker.proportioned = true;
  worker.g.userData.proportionFit = worker.proportionFit = {upper, forearm, sex, upperNext, foreNext, thighNext, shankNext, neckDelta, shoulderScale};
}
