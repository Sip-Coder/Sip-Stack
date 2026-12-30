import * as T from 'three';

const {abs, exp, hypot, sign} = Math;
const ramp = T.MathUtils.smoothstep;
const bell = (v, w) => exp(-(v * v) / (w * w));

// Loomis canon: the face is about five eye-widths across, with one
// eye-width between the eyes. Current studio faces sit near 3.4.
// Keep hair, colour and the rest of the skull; shrink the sockets to
// that width and keep the authored spacing, which already sits near
// one eye-width once the openings match canon.
export const CANON = {
  sippy: {oldX: 0.0244, oldY: 0.075, oldW: 0.0178, newX: 0.0224, newW: 0.0112, face: 0.056, browDrop: 0.0052},
  roma: {oldX: 0.0274, oldY: 0.081, oldW: 0.0198, newX: 0.0272, newW: 0.0136, face: 0.068, browDrop: 0.0046},
};

function remapOrbit(x, y, spec) {
  const side = x === 0 ? 0 : sign(x);
  const oldC = side * spec.oldX, newC = side * spec.newX;
  const dx = x - oldC, dy = y - spec.oldY;
  const r = hypot(dx / spec.oldW, dy / (spec.oldW * 0.84));
  if (r > 2.15) return [x, y];
  const t = 1 - ramp(r, 0.18, 2.15);
  const scale = spec.newW / spec.oldW;
  const nx = newC + dx * scale;
  const ny = spec.oldY + dy * scale;
  return [x + (nx - x) * t, y + (ny - y) * t];
}

function planes(x, y, z, roma) {
  const ax = abs(x);
  const front = ramp(z, 0.004, 0.038);
  const temple = -0.00215 * bell(ax - 0.050, 0.012) * bell(y - (roma ? 0.112 : 0.104), 0.017);
  const brow = 0.00185 * bell(ax - 0.026, 0.019) * bell(y - (roma ? 0.102 : 0.094), 0.0065);
  const zygoma = 0.00225 * bell(ax - 0.040, 0.014) * bell(y - (roma ? 0.070 : 0.064), 0.009);
  const buccal = -0.00155 * bell(ax - 0.035, 0.012) * bell(y - (roma ? 0.050 : 0.046), 0.012);
  const mandible = 0.00125 * bell(ax - 0.044, 0.011) * bell(y - 0.028, 0.012);
  const philtrum = -0.00078 * bell(x, 0.0021) * bell(y - (roma ? 0.040 : 0.038), 0.0055);
  const ridge = 0.00052 * bell(ax - 0.0031, 0.0015) * bell(y - (roma ? 0.040 : 0.038), 0.0055);
  return front * (temple + brow + zygoma + buccal + mandible + philtrum + ridge);
}

function warpPoint(x, y, z, spec, roma) {
  const [nx, ny] = remapOrbit(x, y, spec);
  return [nx, ny, z + planes(nx, ny, z, roma)];
}

function warpGeometry(geometry, spec, roma, matrix) {
  const g = geometry;
  const pos = g.attributes.position;
  const local = new T.Vector3();
  const apply = (attr) => {
    for (let i = 0; i < attr.count; i++) {
      local.fromBufferAttribute(attr, i);
      if (matrix) local.applyMatrix4(matrix);
      const [x, y, z] = warpPoint(local.x, local.y, local.z, spec, roma);
      local.set(x, y, z);
      if (matrix) local.applyMatrix4(new T.Matrix4().copy(matrix).invert());
      attr.setXYZ(i, local.x, local.y, local.z);
    }
    attr.needsUpdate = true;
  };
  apply(pos);
  if (g.morphAttributes.position)
    for (const attr of g.morphAttributes.position) apply(attr);
  g.computeVertexNormals();
  if (g.morphAttributes.normal && g.index) {
    g.morphAttributes.normal = g.morphAttributes.position.map(p => {
      const copy = g.clone();
      copy.attributes.position = p;
      copy.computeVertexNormals();
      return copy.attributes.normal;
    });
  }
  g.computeBoundingSphere();
}

function placeFeature(node, spec) {
  if (!node) return;
  const side = node.position.x === 0 ? 0 : sign(node.position.x);
  if (abs(abs(node.position.x) - spec.oldX) < 0.008)
    node.position.x = side * spec.newX;
  const scale = spec.newW / spec.oldW;
  node.scale.x *= scale;
  node.scale.y *= scale;
  // Roma's eye patch is authored on the face plane. Shrinking Z around
  // the group origin pulls that patch back into the skull.
  if (node.userData.canonFlat !== true) node.scale.z *= scale;
  node.userData.canonScale = scale;
  node.userData.canonSign = Math.sign(node.scale.x) || 1;
}

// Pose writes the blink onto scale.y after the studio tick. Reapply the
// canon shrink on draw so the opening stays small without fighting blink.
// This Three.js build calls onBeforeRender on drawn meshes, not groups.
// Pose writes the blink and brow height onto the group, so the hold has
// to run from a child mesh at draw time.
function drawnMesh(node) {
  if (!node) return null;
  if (node.isMesh) return node;
  return node.children.find(child => child.isMesh) || null;
}

function holdCanonScale(node) {
  const canon = node.userData.canonScale;
  const mesh = drawnMesh(node);
  if (!canon || !mesh) return;
  const prior = mesh.onBeforeRender;
  mesh.onBeforeRender = function (...args) {
    prior?.apply(this, args);
    node.scale.x = (node.userData.canonSign || 1) * canon;
    if (node.scale.y === node.userData.canonApplied) return;
    let aperture = node.scale.y;
    if (node.userData.canonApplied == null && Math.abs(aperture - canon) < 1e-5) aperture = 1;
    // Roma's rest lids can open a little past the posed aperture.
    // Blink still drives the close, and the canon width stays put.
    node.scale.y = aperture * canon * (node.userData.lidOpen || 1);
    node.userData.canonApplied = node.scale.y;
  };
}

function holdBrowDrop(node, drop) {
  const mesh = drawnMesh(node);
  if (!mesh) return;
  const prior = mesh.onBeforeRender;
  mesh.onBeforeRender = function (...args) {
    prior?.apply(this, args);
    if (node.position.y === node.userData.canonBrowY) return;
    node.userData.canonBrowY = node.position.y - drop;
    node.position.y = node.userData.canonBrowY;
  };
}

export function reshapeFace(rig) {
  const roma = rig.name === 'roma';
  const spec = roma ? CANON.roma : CANON.sippy;
  const face = rig.head.getObjectByName(roma ? 'face and band' : 'sippy-head');
  const skin = roma
    ? face.children.find(n => n.name === 'Roma face and band' && n.material.metalness < .1)
    : face.getObjectByName('sippy-face-sculpt');
  skin.geometry = skin.geometry.clone();
  warpGeometry(skin.geometry, spec, roma);

  if (roma) {
    for (const side of [-1, 1]) {
      const eye = rig.head.getObjectByName('eye ' + side);
      if (eye) {
        eye.userData.canonFlat = true;
        // Youthful opening, still inside the authored lid range.
        eye.userData.lidOpen = 1.08;
      }
      placeFeature(eye, spec);
      holdCanonScale(eye);
      const closed = rig.head.getObjectByName('closed eyelid ' + side);
      if (closed) closed.userData.canonFlat = true;
      placeFeature(closed, spec);
      const brow = rig.head.getObjectByName('brow ' + side);
      if (brow) {
        brow.position.x = side * spec.newX;
        holdBrowDrop(brow, spec.browDrop);
      }
    }
    const mouth = face.getObjectByName('Roma smile') || rig.head.getObjectByName('Roma smile');
    if (mouth) {
      mouth.geometry = mouth.geometry.clone();
      mouth.updateMatrix();
      warpGeometry(mouth.geometry, spec, roma, mouth.matrix);
    }
  } else {
    for (const socket of face.children) {
      if (!socket.children.some(m => m.material?.userData.blueprintId === 'sclera')) continue;
      placeFeature(socket, spec);
    }
    for (const side of ['L', 'R']) {
      const brow = face.getObjectByName('sippy-brow-' + side);
      if (brow) {
        brow.position.x = (side === 'L' ? 1 : -1) * spec.newX;
        holdBrowDrop(brow, spec.browDrop);
      }
    }
    for (const piece of face.children) {
      if (piece.morphTargetInfluences?.length === 5 && [99, 231].includes(piece.geometry.attributes.position.count)) {
        piece.geometry = piece.geometry.clone();
        piece.updateMatrix();
        warpGeometry(piece.geometry, spec, roma, piece.matrix);
      }
    }
  }

  const span = spec.face * 2, eye = spec.newW * 2;
  const faceCanon = {
    eyeWidths: span / eye,
    eyeWidth: eye,
    spacing: spec.newX * 2 - eye,
  };
  rig.root.userData.faceCanon = faceCanon;
  rig.head.userData.faceCanon = faceCanon;
  return spec;
}
