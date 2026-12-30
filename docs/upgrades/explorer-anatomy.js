import * as T from 'three';

const {abs, exp, hypot, sign} = Math;
const ramp = T.MathUtils.smoothstep;
const bell = (v, w) => exp(-(v * v) / (w * w));

// Half-widths in the head frame. Leave room for the skin to cover the
// socket edges. Evaluate the apparent opening with the lids, lashes and
// iris in place, since the socket dimensions alone miss that occlusion.
export const CANON = {
  sippy: {oldX: 0.0244, oldY: 0.075, oldW: 0.0178, newX: 0.0228, newW: 0.0121, face: 0.056, browDrop: 0.0052},
  roma: {oldX: 0.0274, oldY: 0.081, oldW: 0.0198, newX: 0.0277, newW: 0.01435, face: 0.068, browDrop: 0.0046},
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
        // Keep the upper lid in contact with the iris after widening.
        eye.userData.lidOpen = 1.045;
      }
      placeFeature(eye, spec);
      const closed = rig.head.getObjectByName('closed eyelid ' + side);
      if (closed) closed.userData.canonFlat = true;
      placeFeature(closed, spec);
      const brow = rig.head.getObjectByName('brow ' + side);
      if (brow) brow.position.x = side * spec.newX;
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
      // Move dome, rims and both moving lids together. The bridge
      // previously hid more of the inner corner than the outer one.
      socket.position.z += 0.00042;
    }
    for (const side of ['L', 'R']) {
      const brow = face.getObjectByName('sippy-brow-' + side);
      if (brow) {
        brow.position.x = (side === 'L' ? 1 : -1) * spec.newX;
        // The authored animator writes the absolute brow height every
        // tick. Keep the studio offset outside it, present even in the
        // first shadow or colour pass and independent of draw count.
        const arch = new T.Group();
        arch.position.y = -spec.browDrop;
        brow.parent.add(arch);
        arch.add(brow);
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
