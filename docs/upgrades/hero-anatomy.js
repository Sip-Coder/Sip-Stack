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

function fitCloth(rig) {
  // Scarf and apron were cut for the source torso. Drop the hem with the
  // hips and ease the collar so both still sit on the shorter figure.
  const hipDrop = 0.52 - rig.hips.position.y;
  const dropped = new Set();
  for (const key of ['apronSkirt', 'frontBelt', 'towel', 'pouchL', 'pouchR', 'toolPocket', 'penPocket', 'rearPack']) {
    for (const mesh of rig.garments?.surfaces?.[key] || []) {
      const host = mesh.parent;
      if (!host || dropped.has(host) || host === rig.chest || host === rig.hips) continue;
      dropped.add(host);
      host.position.y -= hipDrop;
    }
  }
  const scarf = rig.garments?.surfaces?.scarf?.[0];
  if (scarf) {
    const pos = scarf.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setX(i, pos.getX(i) * 1.04);
      pos.setZ(i, pos.getZ(i) * 1.03);
    }
    pos.needsUpdate = true;
    scarf.geometry.computeVertexNormals();
    const tucked = scarf.geometry.morphAttributes.position?.[0];
    if (tucked) {
      for (let i = 0; i < tucked.count; i++) {
        tucked.setX(i, tucked.getX(i) * 1.04);
        tucked.setZ(i, tucked.getZ(i) * 1.03);
      }
      tucked.needsUpdate = true;
    }
  }
  settleHumminScarf(rig);

  for (const key of ['apronSkirt', 'bib', 'belt', 'frontBelt', 'badgePocket', 'strapL', 'strapR']) {
    for (const mesh of rig.garments?.surfaces?.[key] || []) {
      const pos = mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        // Keep the chest seam and let the skirt follow the lowered hip.
        const follow = T.MathUtils.smoothstep(-y, -0.02, 0.16);
        pos.setY(i, y - hipDrop * follow);
        pos.setX(i, pos.getX(i) * (1 + 0.04 * follow));
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }
  }
}

export function settleHumminScarf(rig) {
  const tail = rig?.secondary?.hummin?.scarf;
  if (!tail || tail.userData.humminScarfSettled) return;
  tail.userData.humminScarfSettled = true;
  tail.position.y -= (0.52 - rig.hips.position.y) * 0.15;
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
    const foreGirth = (TARGET.forearmGirth * LOCAL_HEIGHT) / 0.054;
    const thighGirth = (TARGET.thighGirth * LOCAL_HEIGHT) / 0.110;
    const shinGirth = (TARGET.shinGirth * LOCAL_HEIGHT) / 0.071;

    scaleJointMeshes(arm, upperGirth, upperScaleY, upperGirth);
    scaleJointMeshes(fore, foreGirth, foreScaleY, foreGirth);
    scaleJointMeshes(thigh, thighGirth, thighScaleY, thighGirth);
    scaleJointMeshes(shin, shinGirth, shinScaleY, shinGirth);

    // Hands stay the source placeholders. Swarm M mounts replacements on
    // humminWristL / humminWristR. Do not scale or restyle the hand meshes.

    // Widen the elbow and knee drums a little past the limb shaft.
    const elbowBoost = TARGET.elbowGirth / TARGET.forearmGirth;
    const kneeBoost = TARGET.kneeGirth / TARGET.shinGirth;
    for (const child of fore.children) {
      if (!child.isMesh) continue;
      child.geometry.computeBoundingBox();
      if (child.geometry.boundingBox.max.y > -0.01)
        scaleGeometry(child.geometry, elbowBoost, 1, elbowBoost);
    }
    for (const child of shin.children) {
      if (!child.isMesh) continue;
      child.geometry.computeBoundingBox();
      if (child.geometry.boundingBox.max.y > -0.02)
        scaleGeometry(child.geometry, kneeBoost, 1, kneeBoost);
    }

    const footLen = meshSpan(foot, 'z') || 0.17;
    const footWid = meshSpan(foot, 'x') || 0.11;
    const footSX = (TARGET.footWidth * LOCAL_HEIGHT) / footWid;
    const footSZ = (TARGET.footLength * LOCAL_HEIGHT) / footLen;
    // Widen and lengthen the boot, and drop only the sole so the cuff
    // stays on the raised ankle.
    const soleSY = ankleY / 0.047;
    const fitBoot = geometry => {
      if (!geometry) return;
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        pos.setXYZ(i, pos.getX(i) * footSX, y < 0 ? y * soleSY : y, pos.getZ(i) * footSZ);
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
    thigh.position.x = sign * 0.098;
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
