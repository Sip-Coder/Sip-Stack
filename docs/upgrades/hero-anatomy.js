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

function meshBounds(mesh) {
  mesh.geometry.computeBoundingBox();
  return mesh.geometry.boundingBox;
}

// Shoulder caps, pauldrons and the small side pips sit on the joint. They
// must not take the arm-shaft length or girth scale, or they leave the cup.
function isShoulderHardware(mesh) {
  if ((mesh.name || '').startsWith('pauldron')) return true;
  const box = meshBounds(mesh);
  const span = box.max.y - box.min.y;
  return box.max.y > -0.02 && box.min.y > -0.05 && span < 0.08;
}

function scaleJointMeshes(joint, sx, sy, sz, dy = 0, skip) {
  for (const child of joint.children) {
    if (!child.isMesh || skip?.(child)) continue;
    scaleGeometry(child.geometry, sx, sy, sz, dy);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      scaleGeometry(child.userData.mobileGeometry, sx, sy, sz, dy);
  }
}

function seatShoulderHardware(joint) {
  // Keep the source caps on the joint, grown only enough to cover the
  // rescaled arm. A uniform seat leaves the side pips on the cup.
  const grow = 1.05;
  for (const child of joint.children) {
    if (!child.isMesh || !isShoulderHardware(child)) continue;
    scaleGeometry(child.geometry, grow, grow, grow);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      scaleGeometry(child.userData.mobileGeometry, grow, grow, grow);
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
  return joint.children.filter(child => child.isMesh && child.name !== skipName && !isShoulderHardware(child));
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
    if (!child.isMesh || child.name === skipName || isShoulderHardware(child)) continue;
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

function narrowForearmCuff(fore, yDist) {
  // yDist is the wrist, negative. Taper the distal cuff so it stays
  // inside the shaft instead of flaring past the forearm.
  const apply = geometry => {
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = T.MathUtils.clamp(pos.getY(i) / yDist, 0, 1);
      const s = 1 - 0.18 * T.MathUtils.smoothstep(t, 0.42, 1);
      pos.setX(i, pos.getX(i) * s);
      pos.setZ(i, pos.getZ(i) * s);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  };
  for (const child of fore.children) {
    if (!child.isMesh) continue;
    apply(child.geometry);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      apply(child.userData.mobileGeometry);
  }
}

function slimLimb(joint, amount, ankleTaper = 0) {
  const apply = geometry => {
    const pos = geometry.attributes.position;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const span = Math.max(1e-4, maxY - minY);
    for (let i = 0; i < pos.count; i++) {
      const down = (maxY - pos.getY(i)) / span;
      const s = amount * (1 - ankleTaper * down);
      pos.setX(i, pos.getX(i) * s);
      pos.setZ(i, pos.getZ(i) * s);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  };
  for (const child of joint.children) {
    if (!child.isMesh) continue;
    apply(child.geometry);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      apply(child.userData.mobileGeometry);
  }
}

function tuckCollarTies(rig) {
  // The chassis ties are short enamel rods at the collar. After the scarf
  // refit their outer ends read as white bars past the knit. Draw those
  // ends back under the scarf and leave the chest shell alone.
  const apply = geometry => {
    if (!geometry?.attributes?.position) return;
    const pos = geometry.attributes.position;
    const inner = 0.088, outer = 0.142, target = 0.062;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      if (y < 0.124 || Math.abs(x) <= inner) continue;
      const u = Math.min(1, (Math.abs(x) - inner) / (outer - inner));
      pos.setX(i, Math.sign(x) * (inner + u * (target - inner)));
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  };
  for (const child of rig.chest.children) {
    if (!child.isMesh || child.material?.color?.getHexString() !== 'fffae4') continue;
    apply(child.geometry);
    if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry)
      apply(child.userData.mobileGeometry);
  }
}

function removeFlaredPads(rig) {
  // Black shoulder ovals and the hip rubber rings are not on the sheet.
  // After the rescale they flare past the pauldrons and the apron.
  const drop = [];
  for (const side of ['L', 'R']) {
    for (const child of rig['upperArm' + side].children) {
      if (!child.isMesh || child.material?.color?.getHexString() !== '0a0d0c') continue;
      child.geometry.computeBoundingBox();
      const box = child.geometry.boundingBox;
      if (box.max.y > -0.02 && box.min.y > -0.05) drop.push(child);
    }
  }
  for (const child of rig.hips.children) {
    if (!child.isMesh || child.material?.color?.getHexString() !== '0a0d0c') continue;
    drop.push(child);
  }
  for (const mesh of drop) {
    mesh.parent.remove(mesh);
    mesh.geometry?.dispose();
    if (mesh.userData.mobileGeometry && mesh.userData.mobileGeometry !== mesh.geometry)
      mesh.userData.mobileGeometry.dispose();
  }
}

function warpArmGirth(joint, skipName, yProx, yDist, stations) {
  const meshes = armMeshes(joint, skipName);
  const span = yDist - yProx;
  const keys = stations.map(station => {
    const width = sliceWidthX(meshes, yProx + station.t * span);
    const target = station.girth * LOCAL_HEIGHT;
    const raw = width > 1e-4 ? target / width : 1;
    return { t: station.t, s: T.MathUtils.clamp(raw, 0.72, 1.35) };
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
  // space so the puck reads circular.
  // Sheet ears are shallow pucks seated on the dome. The disc is nearly as
  // tall as the visor, about 0.58 of head height, and stays on the eye line.
  const radiusY = 0.5 * 0.58 * headH;
  const radiusZ = radiusY * housing.scale.y / housing.scale.z;
  const radialScale = radiusZ / radiusY;
  // Depth and protrusion are X lengths, so convert the visual ratios
  // through the housing's X scale against head height on Y.
  // Thin puck: the sheet reads the housing as a shallow disc, not a drum.
  // The seat stays on the eye line.
  // Depth has to exceed the visible protrusion or the puck leaves the dome.
  const depth = 0.22 * 2 * radiusY * housing.scale.y / housing.scale.x;
  const overlap = 0.04 * headH * housing.scale.y / housing.scale.x;
  const earZ = midZ - 0.30 * headD;
  // Inner face sits inside the shell. The outer face stands about 0.10 of
  // head height proud, so the front view is a rim, a recessed ring and a
  // dark center rather than a long cylinder.
  const earX = halfW - overlap + depth * 0.5;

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
    // so the housing sets the puck diameter.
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

    ear.add(housingMesh, ring, core);
  }

  // Housing scale is non-uniform, so finish the seat in world space.
  // Shallow puck: depth about 0.20 of the diameter, outer face just past
  // the dome so the front and back views barely clear the head outline.
  rig.root.updateWorldMatrix(true, true);
  const headWorld = new T.Box3();
  rig.head.traverse(node => {
    if (!node.isMesh) return;
    let parent = node.parent;
    while (parent) {
      if (parent.name === 'Service receiver') return;
      parent = parent.parent;
    }
    headWorld.expandByObject(node);
  });
  const headWorldH = headWorld.max.y - headWorld.min.y;
  for (const ear of ears) {
    const side = Math.sign(ear.position.x) || 1;
    let box = new T.Box3().setFromObject(ear);
    const diameter = box.max.y - box.min.y;
    const depthNow = box.max.x - box.min.x;
    const depthWant = 0.20 * diameter;
    if (depthNow > 1e-5) ear.scale.x *= depthWant / depthNow;
    ear.updateMatrix();
    // Bake the depth into the puck meshes. The idle pose restores the
    // source receiver scale, which would otherwise undo the thin seat.
    const depthBake = new T.Matrix4().makeScale(ear.scale.x, ear.scale.y, ear.scale.z);
    for (const child of ear.children) {
      if (!child.isMesh) continue;
      child.updateMatrix();
      const baked = child.matrix.clone().premultiply(depthBake);
      child.geometry.applyMatrix4(baked);
      child.geometry.computeVertexNormals();
      child.geometry.computeBoundingBox();
      child.geometry.computeBoundingSphere();
      if (child.userData.mobileGeometry && child.userData.mobileGeometry !== child.geometry) {
        child.userData.mobileGeometry.applyMatrix4(baked);
      }
      child.position.set(0, 0, 0);
      child.rotation.set(0, 0, 0);
      child.scale.set(1, 1, 1);
    }
    ear.scale.set(1, 1, 1);
    ear.updateWorldMatrix(true, true);
    box = new T.Box3().setFromObject(ear);
    const outer = side > 0 ? box.max.x : box.min.x;
    const want = side > 0
      ? headWorld.max.x + 0.030 * headWorldH
      : headWorld.min.x - 0.030 * headWorldH;
    const world = ear.getWorldPosition(new T.Vector3());
    world.x += want - outer;
    ear.parent.worldToLocal(world);
    ear.position.copy(world);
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
      pos.setX(i, x * (1.02 + 0.02 * gore));
      const z = pos.getZ(i);
      if (z > -0.02) pos.setZ(i, z + 0.005);
    });
  });
  eachSurface(rig, ['belt'], mesh => {
    mapCloth(mesh, (pos, i) => {
      pos.setX(i, pos.getX(i) * 1.02);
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

    // Length follows the new joints. Widths stay near the source, then
    // the thighs and shins slim toward the sheet and the shin tapers
    // into the ankle.
    scaleJointMeshes(arm, 1, upperScaleY, 1, 0, isShoulderHardware);
    seatShoulderHardware(arm);
    scaleJointMeshes(fore, 1, foreScaleY, 1);
    scaleJointMeshes(thigh, 1, thighScaleY, 1);
    scaleJointMeshes(shin, 1, shinScaleY, 1);
    slimLimb(thigh, 0.86);
    slimLimb(shin, 0.84, 0.10);

    closeArmEnds(arm, 'pauldron' + side, 0, -upperLen);
    closeArmEnds(fore, null, 0, -foreLen);
    narrowForearmCuff(fore, -foreLen);

    // Hands stay the source placeholders. Swarm M mounts replacements on
    // humminWristL / humminWristR. Do not scale or restyle the hand meshes.

    // Keep the source boot shape. The ankle rose, so drop the whole boot
    // until the sole meets the floor, then lift only the collar back up
    // to the shin. Stretching the wall made the stacked boots.
    let soleMin = Infinity, bootTop = -Infinity, shinBottom = Infinity;
    for (const child of foot.children) {
      if (!child.isMesh) continue;
      const box = meshBounds(child);
      soleMin = Math.min(soleMin, box.min.y);
      bootTop = Math.max(bootTop, box.max.y);
    }
    for (const child of shin.children) {
      if (!child.isMesh) continue;
      shinBottom = Math.min(shinBottom, meshBounds(child).min.y);
    }
    const drop = -ankleY - soleMin;
    const collarTarget = shinBottom - foot.position.y + 0.014;
    const fitBoot = geometry => {
      if (!geometry) return;
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + drop);
      const newTop = bootTop + drop;
      const lift = Math.max(0, collarTarget - newTop);
      if (lift > 0) {
        const collar = newTop - 0.026;
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i);
          if (y <= collar) continue;
          const u = (y - collar) / Math.max(1e-4, newTop - collar);
          pos.setY(i, y + lift * u);
        }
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
    // Rounded boot, a little narrower than the source shell.
    slimLimb(foot, 0.90);
    thigh.position.x = sign * 0.071;
  }

  removeFlaredPads(rig);
  tuckCollarTies(rig);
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
