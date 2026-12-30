import * as T from 'three';

// Studio Hummin only. Ratios are fractions of standing height. The People
// build stays on the source rig; this pass runs on the upgrade copy before
// the walk controller records limb lengths.
export const HUMMIN_STUDIO_HEIGHT = 1.55;

const LOCAL_HEIGHT = 1.078;
const TARGET = {
  shoulder: 0.67,
  upperArm: 0.100,
  forearm: 0.126,
  hip: 0.45,
  knee: 0.243,
  shin: 0.133,
  footLength: 0.30,
  footWidth: 0.16,
  upperArmGirth: 0.080,
  elbowGirth: 0.055,
  forearmGirth: 0.065,
  wristGirth: 0.045,
  thighGirth: 0.11,
  kneeGirth: 0.09,
  shinGirth: 0.125,
  ankleGirth: 0.06,
};

function scaleGeometry(geometry, sx, sy, sz, dy = 0) {
  if (!geometry) return;
  geometry.scale(sx, sy, sz);
  if (dy) geometry.translate(0, dy, 0);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

function eachMesh(joint, fn) {
  for (const child of joint.children) {
    if (!child.isMesh) continue;
    fn(child);
    if (child.userData.mobileGeometry) scaleGeometry(child.userData.mobileGeometry, 1, 1, 1);
  }
}

function scaleJointMeshes(joint, sx, sy, sz, dy = 0) {
  for (const child of joint.children) {
    if (!child.isMesh) continue;
    scaleGeometry(child.geometry, sx, sy, sz, dy);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      scaleGeometry(child.userData.mobileGeometry, sx, sy, sz, dy);
  }
}

function meshSpan(joint, axis) {
  let min = Infinity, max = -Infinity;
  for (const child of joint.children) {
    if (!child.isMesh) continue;
    const pos = child.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = axis === 'x' ? pos.getX(i) : axis === 'y' ? pos.getY(i) : pos.getZ(i);
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  return max - min;
}

function armMeshes(joint, skipName) {
  return joint.children.filter(child => child.isMesh && child.name !== skipName);
}

function sliceWidthX(meshes, yPlane) {
  let minX = Infinity, maxX = -Infinity, hits = 0;
  const consider = (ay, ax, by, bx) => {
    if ((ay - yPlane) * (by - yPlane) > 0) return;
    const dy = by - ay;
    if (Math.abs(dy) < 1e-12) {
      if (ax < minX) minX = ax;
      if (ax > maxX) maxX = ax;
      if (bx < minX) minX = bx;
      if (bx > maxX) maxX = bx;
      hits += 2;
      return;
    }
    const t = (yPlane - ay) / dy;
    if (t < -1e-6 || t > 1 + 1e-6) return;
    const x = ax + t * (bx - ax);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    hits++;
  };
  for (const mesh of meshes) {
    const pos = mesh.geometry.attributes.position;
    const idx = mesh.geometry.index;
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      consider(pos.getY(i0), pos.getX(i0), pos.getY(i1), pos.getX(i1));
      consider(pos.getY(i1), pos.getX(i1), pos.getY(i2), pos.getX(i2));
      consider(pos.getY(i2), pos.getX(i2), pos.getY(i0), pos.getX(i0));
    }
  }
  return hits ? maxX - minX : 0;
}

function mapArmGeometry(joint, skipName, fn) {
  for (const child of joint.children) {
    if (!child.isMesh || child.name === skipName) continue;
    fn(child.geometry);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      fn(child.userData.mobileGeometry);
  }
}

function meshYRange(geometry) {
  const pos = geometry.attributes.position;
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < min) min = y;
    if (y > max) max = y;
  }
  return { min, max };
}

function lerpKeys(keys, t) {
  if (t <= keys[0].t) return keys[0].s;
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const u = (t - keys[i - 1].t) / (keys[i].t - keys[i - 1].t || 1);
      return keys[i - 1].s + (keys[i].s - keys[i - 1].s) * u;
    }
  }
  return keys[keys.length - 1].s;
}

function warpArmGirth(joint, skipName, yProx, yDist, stations) {
  const meshes = armMeshes(joint, skipName);
  const span = yDist - yProx;
  const keys = stations.map(station => {
    const width = sliceWidthX(meshes, yProx + station.t * span);
    const target = station.girth * LOCAL_HEIGHT;
    return { t: station.t, s: width > 1e-6 ? target / width : 1 };
  });
  mapArmGeometry(joint, skipName, geometry => {
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = T.MathUtils.clamp((pos.getY(i) - yProx) / span, 0, 1);
      const s = lerpKeys(keys, t);
      pos.setX(i, pos.getX(i) * s);
      pos.setZ(i, pos.getZ(i) * s);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  });
}

function closeArmEnds(joint, skipName, yProx, yDist) {
  mapArmGeometry(joint, skipName, geometry => {
    const { min, max } = meshYRange(geometry);
    if (!(max > min)) return;
    const pos = geometry.attributes.position;
    const reach = 0.28 * (max - min);
    const distalEnough = min < yProx + 0.62 * (yDist - yProx);
    // Seat the distal cuff on the wrist socket without driving the shell
    // through the placeholder hand. Elbow drums stay at the joint.
    if (distalEnough && min > yDist + 1e-5) {
      const y1 = min + reach;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y >= y1) continue;
        const k = (y1 - y) / (y1 - min || 1);
        pos.setY(i, y1 + k * (yDist - y1));
      }
    } else if (distalEnough && min < yDist - 1e-5) {
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) < yDist) pos.setY(i, yDist);
      }
    }
    // Close only a short proximal gap so the elbow drum stays visible.
    if (max < yProx - 1e-5 && max > yProx - 0.012) {
      const y1 = max - reach;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y <= y1) continue;
        const k = (y - y1) / (max - y1 || 1);
        pos.setY(i, y1 + k * (yProx - y1));
      }
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  });
}

function localY(rig, node) {
  rig.root.updateWorldMatrix(true, true);
  const p = node.getWorldPosition(new T.Vector3());
  return rig.root.worldToLocal(p).y;
}

// Lathe a short puck with a painted rim and a stepped well. Axis is +Y
// toward the outer face; fitEars rotates that onto the helmet X axis.
function receiverPuckGeometry(radius, depth, radialScale) {
  const face = depth * 0.5;
  const ringFloor = face - depth * 0.15;
  const coreFloor = face - depth * 0.26;
  const lip = depth * 0.055;
  const profile = [
    [0, coreFloor],
    [radius * 0.46, coreFloor],
    [radius * 0.46, ringFloor],
    [radius * 0.65, ringFloor],
    [radius * 0.65, face],
    [radius * 0.97, face],
    [radius, face - lip],
    [radius, -face + lip],
    [radius * 0.93, -face],
    [0, -face],
  ].map(([x, y]) => new T.Vector2(x, y));
  const geometry = new T.LatheGeometry(profile, 64);
  geometry.scale(1, 1, radialScale);
  geometry.computeVertexNormals();
  return geometry;
}

function fitEars(rig) {
  const housing = rig.head.getObjectByName('Helmet housing');
  if (!housing) return;
  const ears = housing.children.filter(node => node.name === 'Service receiver');
  if (ears.length !== 2) return;

  let enamel = null, rubber = null, cyan = null;
  housing.traverse(node => {
    if (!node.isMesh || !node.material?.color) return;
    const hex = node.material.color.getHexString();
    if (!enamel && hex === 'fffae4') enamel = node.material;
    if (!rubber && hex === '0a0d0c') rubber = node.material;
    if (!cyan && node.material.emissive && node.material.emissive.getHexString() === '3fc9bd')
      cyan = node.material;
  });
  if (!enamel || !rubber || !cyan) return;

  // Head bounds in the helmet's own space, ignoring the old receivers.
  housing.updateWorldMatrix(true, true);
  const inv = housing.matrixWorld.clone().invert();
  const headBox = new T.Box3();
  const point = new T.Vector3();
  rig.head.traverse(node => {
    if (!node.isMesh) return;
    let parent = node.parent;
    while (parent && parent !== housing) {
      if (parent.name === 'Service receiver') return;
      parent = parent.parent;
    }
    const pos = node.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld).applyMatrix4(inv);
      headBox.expandByPoint(point);
    }
  });
  const headH = headBox.max.y - headBox.min.y;
  const headD = headBox.max.z - headBox.min.z;
  const eyeY = (headBox.max.y + headBox.min.y) / 2;
  const midZ = (headBox.max.z + headBox.min.z) / 2;
  const halfW = Math.max(Math.abs(headBox.min.x), Math.abs(headBox.max.x));
  // Helmet housing scale is (1.17, 1.427, 1.15). Author an ellipse in that
  // space so the puck reads circular, with diameter 0.60 of head height.
  const radiusY = 0.5 * 0.60 * headH;
  const radiusZ = radiusY * housing.scale.y / housing.scale.z;
  const radialScale = radiusZ / radiusY;
  // Depth and protrusion are X lengths, so convert the visual ratios
  // through the housing's X scale against head height on Y.
  const depth = 0.35 * 2 * radiusY * housing.scale.y / housing.scale.x;
  const protrusion = 0.17 * headH * housing.scale.y / housing.scale.x;
  const earZ = midZ - 0.30 * headD;
  // Seat the inner face into the dome. The shell curves in behind the
  // midline, so the puck has to overlap farther than the front half-width.
  const earX = halfW + protrusion - depth * 0.72;

  for (const ear of ears) {
    const side = Math.sign(ear.position.x) || 1;
    for (const child of [...ear.children]) {
      ear.remove(child);
      child.geometry?.dispose();
    }
    ear.rotation.set(0, 0, 0);
    ear.scale.set(1, 1, 1);
    ear.position.set(side * earX, eyeY, earZ);

    const housingMesh = new T.Mesh(receiverPuckGeometry(radiusY, depth, radialScale), enamel);
    housingMesh.rotation.z = -side * Math.PI / 2;
    housingMesh.name = 'Ear housing';
    housingMesh.castShadow = housingMesh.receiveShadow = true;

    // Soft join into the dome. Keep the bevel inside the housing radius
    // so the cylinder, not the flare, sets the 0.60 diameter.
    const bevel = new T.Mesh(new T.CylinderGeometry(radiusY * 0.98, radiusY * 0.90, depth * 0.18, 48), enamel);
    bevel.scale.z = radialScale;
    bevel.rotation.z = Math.PI / 2;
    bevel.position.x = -side * depth * 0.46;
    bevel.name = 'Ear bevel';
    bevel.castShadow = bevel.receiveShadow = true;

    // Recessed cyan ring in the well. Same cyan material instance as the
    // source ear ring, so a later material pass can still find this slot.
    const ringFloor = depth * 0.5 - depth * 0.15;
    const coreFloor = depth * 0.5 - depth * 0.26;
    const ring = new T.Mesh(new T.RingGeometry(radiusY * 0.46, radiusY * 0.65, 64), cyan);
    ring.scale.x = radialScale;
    ring.rotation.y = side * Math.PI / 2;
    ring.position.x = side * (ringFloor + depth * 0.012);
    ring.name = 'Ear ring';
    ring.castShadow = ring.receiveShadow = true;

    const core = new T.Mesh(new T.CircleGeometry(radiusY * 0.46, 64), rubber);
    core.scale.x = radialScale;
    core.rotation.y = side * Math.PI / 2;
    core.position.x = side * (coreFloor + depth * 0.012);
    core.name = 'Ear core';
    core.castShadow = core.receiveShadow = true;

    ear.add(housingMesh, bevel, ring, core);
  }

  if (rig.blueprint?.groom) {
    rig.blueprint.groom.parts = [
      ...(rig.garments?.surfaces?.head || []),
      ...ears,
    ];
  }
}

function refreshCloth(geometry) {
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

function mapCloth(mesh, fn) {
  const apply = geometry => {
    if (!geometry?.attributes?.position) return;
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) fn(pos, i);
    pos.needsUpdate = true;
    refreshCloth(geometry);
  };
  apply(mesh.geometry);
  const tucked = mesh.geometry.morphAttributes.position?.[0];
  if (tucked) {
    for (let i = 0; i < tucked.count; i++) fn(tucked, i);
    tucked.needsUpdate = true;
  }
  if (mesh.userData.mobileGeometry && mesh.userData.mobileGeometry !== mesh.geometry)
    apply(mesh.userData.mobileGeometry);
}

function eachSurface(rig, keys, fn) {
  for (const key of keys) {
    for (const mesh of rig.garments?.surfaces?.[key] || []) fn(mesh, key);
  }
}

function fitCloth(rig) {
  // Scarf and apron were cut for the source torso. The chest stays put and
  // the hips drop, so the bib reaches the new waist while the skirt, belt
  // and pouches ride the hip joint they are already parented to.
  const hipDrop = 0.52 - rig.hips.position.y;

  eachSurface(rig, ['scarf'], mesh => {
    mapCloth(mesh, (pos, i) => {
      pos.setX(i, pos.getX(i) * 1.035);
      pos.setZ(i, pos.getZ(i) * 1.028);
    });
  });

  settleHumminScarf(rig);

  eachSurface(rig, ['bib', 'badgePocket', 'strapL', 'strapR'], (mesh, key) => {
    mapCloth(mesh, (pos, i) => {
      const y = pos.getY(i);
      const follow = key.startsWith('strap')
        ? T.MathUtils.smoothstep(-y, -0.09, 0.055)
        : T.MathUtils.smoothstep(-y, -0.02, 0.08);
      const drop = hipDrop + (key.startsWith('strap') ? 0 : 0.004);
      pos.setY(i, y - drop * follow);
      if (follow) pos.setX(i, pos.getX(i) * (1 + 0.035 * follow));
    });
  });

  eachSurface(rig, ['rearPack'], mesh => {
    mapCloth(mesh, (pos, i) => {
      const y = pos.getY(i);
      const follow = T.MathUtils.smoothstep(-y, -0.02, 0.12);
      pos.setY(i, y - hipDrop * follow);
    });
  });

  eachSurface(rig, ['apronSkirt', 'frontBelt'], mesh => {
    mapCloth(mesh, (pos, i) => {
      const x = pos.getX(i);
      const gore = T.MathUtils.smoothstep(Math.abs(x), 0.07, 0.12);
      pos.setX(i, x * (1.045 + 0.05 * gore));
      const z = pos.getZ(i);
      if (z > -0.02) pos.setZ(i, z + 0.005);
    });
  });
  eachSurface(rig, ['belt'], mesh => {
    mapCloth(mesh, (pos, i) => {
      pos.setX(i, pos.getX(i) * 1.04);
    });
  });
}

export function settleHumminScarf(rig) {
  const tail = rig?.secondary?.hummin?.scarf;
  if (!tail || tail.userData.humminScarfSettled) return;
  tail.userData.humminScarfSettled = true;
  const hipDrop = 0.52 - rig.hips.position.y;
  tail.traverse(node => {
    if (!node.isMesh) return;
    const pos = node.geometry.attributes.position;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const span = Math.max(1e-5, maxY - minY);
    mapCloth(node, (attr, i) => {
      const y = attr.getY(i);
      attr.setY(i, y - hipDrop * ((maxY - y) / span));
    });
  });
}

export function fitHumminAnatomy(rig) {
  if (!rig || rig.name !== 'hummin' || rig.humminAnatomy) return rig;
  rig.humminAnatomy = true;

  const height = HUMMIN_STUDIO_HEIGHT;
  rig.height = height;
  rig.root.scale.setScalar(height / LOCAL_HEIGHT);

  const hipY = TARGET.hip * LOCAL_HEIGHT;
  const kneeY = TARGET.knee * LOCAL_HEIGHT;
  const ankleY = (TARGET.knee - TARGET.shin) * LOCAL_HEIGHT;
  const shoulderY = TARGET.shoulder * LOCAL_HEIGHT;
  const elbowDrop = TARGET.upperArm * LOCAL_HEIGHT;
  const wristDrop = TARGET.forearm * LOCAL_HEIGHT;

  const chestWorld = rig.hips.position.y + rig.chest.position.y;
  rig.hips.position.y = hipY;
  rig.chest.position.y = chestWorld - hipY;

  for (const side of ['L', 'R']) {
    const sign = side === 'L' ? 1 : -1;
    const arm = rig['upperArm' + side];
    const fore = rig['forearm' + side];
    const hand = rig['hand' + side];
    const thigh = rig['thigh' + side];
    const shin = rig['shin' + side];
    const foot = rig['foot' + side];

    arm.position.y = shoulderY - chestWorld;
    arm.position.x = sign * 0.125;
    fore.position.y = -elbowDrop;
    hand.position.y = -wristDrop;

    thigh.position.y = 0;
    shin.position.y = kneeY - hipY;
    foot.position.y = ankleY - kneeY;

    const upperLen = Math.abs(fore.position.y);
    const foreLen = Math.abs(hand.position.y);
    const thighLen = Math.abs(shin.position.y);
    const shinLen = Math.abs(foot.position.y);

    // Source shells were authored to the previous joint spacing.
    const upperScaleY = upperLen / 0.1472;
    const foreScaleY = foreLen / 0.1171;
    const thighScaleY = thighLen / 0.245;
    const shinScaleY = shinLen / 0.228;

    const upperGirth = (TARGET.upperArmGirth * LOCAL_HEIGHT) / 0.070;
    // Source mid-thigh reads narrower than the old 0.110 stand-in, so the
    // divisor is the measured shell width that lands the 0.11 H target.
    const thighGirth = (TARGET.thighGirth * LOCAL_HEIGHT) / 0.084;
    const shinGirth = (TARGET.shinGirth * LOCAL_HEIGHT) / 0.0746;

    scaleJointMeshes(arm, upperGirth, upperScaleY, upperGirth);
    // Keep the authored forearm taper. A uniform girth scale misses the
    // elbow, mid-shaft and wrist stations.
    scaleJointMeshes(fore, 1, foreScaleY, 1);
    scaleJointMeshes(thigh, thighGirth, thighScaleY, thighGirth);
    scaleJointMeshes(shin, shinGirth, shinScaleY, shinGirth);

    closeArmEnds(arm, 'pauldron' + side, 0, -upperLen);
    closeArmEnds(fore, null, 0, -foreLen);
    warpArmGirth(arm, 'pauldron' + side, 0, -upperLen, [
      { t: 0.50, girth: TARGET.upperArmGirth },
    ]);
    warpArmGirth(arm, 'pauldron' + side, 0, -upperLen, [
      { t: 0.50, girth: TARGET.upperArmGirth },
    ]);
    const forearmStations = [
      { t: 0.00, girth: TARGET.elbowGirth },
      { t: 0.12, girth: 0.052 },
      { t: 0.35, girth: TARGET.forearmGirth },
      { t: 0.50, girth: TARGET.forearmGirth },
      { t: 0.82, girth: 0.0438 },
      { t: 0.94, girth: TARGET.wristGirth },
    ];
    warpArmGirth(fore, null, 0, -foreLen, forearmStations);
    warpArmGirth(fore, null, 0, -foreLen, forearmStations);

    // Hands stay the source placeholders. Swarm M mounts replacements on
    // humminWristL / humminWristR. Do not scale or restyle the hand meshes.

    // Only the knee drum sits across the joint. The shin shell also
    // reaches y≈0, so a max.y test would shrink the whole shaft.
    for (const child of shin.children) {
      if (!child.isMesh) continue;
      child.geometry.computeBoundingBox();
      const box = child.geometry.boundingBox;
      if (box.max.y > -0.02 && box.min.y > -0.04)
        scaleGeometry(child.geometry, 0.70, 1, 0.70);
    }

    // Taper the shin shell to the ankle cuff and stretch its distal rings
    // down into the boot so the side view has no open gap.
    const ankleTarget = TARGET.ankleGirth * LOCAL_HEIGHT;
    const taperShin = geometry => {
      if (!geometry) return;
      const pos = geometry.attributes.position;
      geometry.computeBoundingBox();
      const minY = geometry.boundingBox.min.y;
      const maxY = geometry.boundingBox.max.y;
      if (maxY < -0.04) return;
      let cuffMin = Infinity, cuffMax = -Infinity;
      const cuffY = minY + 0.008;
      for (let i = 0; i < pos.count; i++) {
        if (Math.abs(pos.getY(i) - cuffY) > 0.01) continue;
        cuffMin = Math.min(cuffMin, pos.getX(i));
        cuffMax = Math.max(cuffMax, pos.getX(i));
      }
      const cuffWidth = cuffMax - cuffMin;
      const cuffScale = cuffWidth > 1e-4 ? ankleTarget / cuffWidth : 1;
      const reach = -shinLen + 0.002;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const along = T.MathUtils.clamp((maxY - y) / Math.max(1e-4, maxY - minY), 0, 1);
        const taper = 1 + (cuffScale - 1) * T.MathUtils.smoothstep(along, 0.55, 1);
        const kneePinch = 1 - 0.19 * (1 - T.MathUtils.smoothstep(-y, 0.0, 0.038));
        x *= taper * kneePinch;
        z *= taper * kneePinch;
        if (y < -shinLen * 0.62) {
          const u = T.MathUtils.clamp((-shinLen * 0.62 - y) / Math.max(1e-4, -shinLen * 0.62 - minY), 0, 1);
          y = y + (reach - minY) * u;
        }
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    };
    for (const child of shin.children) {
      if (!child.isMesh) continue;
      taperShin(child.geometry);
      if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
        taperShin(child.userData.mobileGeometry);
    }

    const footLen = meshSpan(foot, 'z') || 0.17;
    const footWid = meshSpan(foot, 'x') || 0.11;
    const footSX = (TARGET.footWidth * LOCAL_HEIGHT) / footWid;
    const footSZ = (TARGET.footLength * LOCAL_HEIGHT) / footLen;
    // Widen and lengthen the boot, and drop only the sole so the cuff
    // stays on the raised ankle. Raise the cuff from the ankle plane so
    // it still meets the boot body and closes on the lowered shin.
    const soleSY = ankleY / 0.047;
    const cuffLift = 0.012;
    const fitBoot = geometry => {
      if (!geometry) return;
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const lifted = y > 0 ? y + cuffLift * Math.min(1, y / 0.03) : y;
        pos.setXYZ(i, pos.getX(i) * footSX, y < 0 ? y * soleSY : lifted, pos.getZ(i) * footSZ);
      }
      pos.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    };
    for (const child of foot.children) {
      if (!child.isMesh) continue;
      fitBoot(child.geometry);
      if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
        fitBoot(child.userData.mobileGeometry);
    }
    // Boots are wider than the source stance. Open the hips so the soles
    // clear each other.
    thigh.position.x = sign * 0.104;
  }

  fitEars(rig);
  fitCloth(rig);
  attachWristSockets(rig);
  rig.root.updateWorldMatrix(true, true);
  return rig;
}

// Wrist contract for the Hummin revision actor. Do not rename these sockets.
// humminWristL and humminWristR sit on the forearm's distal end, at the
// wrist joint. Socket +Y points up the forearm toward the elbow. The hand
// mounts as a child at the socket origin. Local units are the rig units
// where 1.078 equals the 1.55 m standing height; the root scale converts
// those units to metres. The source hand stays parented here as a placeholder.
function attachWristSockets(rig) {
  for (const side of ['L', 'R']) {
    const fore = rig['forearm' + side];
    const hand = rig['hand' + side];
    const socket = new T.Object3D();
    socket.name = 'humminWrist' + side;
    socket.position.copy(hand.position);
    socket.quaternion.identity();
    socket.scale.set(1, 1, 1);
    fore.add(socket);
    hand.position.set(0, 0, 0);
    socket.add(hand);
    rig['humminWrist' + side] = socket;
  }
}

export function measureHumminAnatomy(rig) {
  rig.root.updateWorldMatrix(true, true);
  const box = new T.Box3().setFromObject(rig.root);
  const height = box.max.y - box.min.y;
  const y = node => (node.getWorldPosition(new T.Vector3()).y - box.min.y) / height;
  const shoulder = y(rig.upperArmL);
  const elbow = y(rig.forearmL);
  const wrist = y(rig.humminWristL || rig.handL);
  const hip = y(rig.thighL);
  const knee = y(rig.shinL);
  const ankle = y(rig.footL);
  return {
    height,
    heightIn: height * 39.3700787,
    upperArm: shoulder - elbow,
    forearm: elbow - wrist,
    shin: knee - ankle,
    knee,
    ankle,
    hip,
    shoulder,
    sole: box.min.y,
    crown: box.max.y,
  };
}
