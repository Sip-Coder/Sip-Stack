import * as T from 'three';

// Procedural pinna for the Upgrade copies. Local frame before seating:
// +X outward, +Y up the long axis, +Z toward the face. Height is 1 and
// the front-to-back width is half of that. Anatomy is relief on a closed
// shell: helix, antihelix with its fork, concha, tragus, antitragus, lobe.
const {sin, cos, exp, PI, abs} = Math;
const bell = (x, y = 0) => exp(-x * x - y * y);
const TILT = 17.5 * PI / 180;

export function earMaterial() {
  const material = new T.MeshStandardMaterial({
    vertexColors: true, roughness: .64, metalness: 0, color: 0xffffff
  });
  material.userData.surfaceDetail = {kind: 'skin'};
  return material;
}

export function pinnaGeometry(rows = 36, cols = 48) {
  const pos = [], rgb = [], index = [];
  const push = (u, v, w) => {
    const edge = Math.hypot(u, v);
    const face = T.MathUtils.smoothstep(w, .02, .28);
    const helix = bell((edge - .86) / .09) * (1 - bell((v + .92) / .28));
    const antihelix = bell((u + .18 + .42 * (v - .02) ** 2) / .13, (v - .02) / .55);
    const fork = bell((u + .02 + .55 * (v - .42)) / .11, (v - .48) / .18)
      + .72 * bell((u - .22) / .12, (v - .52) / .16);
    const concha = bell((u - .02) / .34, (v + .06) / .32);
    const canal = bell((u - .16) / .14, (v + .10) / .12);
    const tragus = bell((u - .46) / .13, (v + .12) / .16);
    const antitragus = bell((u - .18) / .12, (v + .38) / .12);
    const lobe = bell(u / .55, (v + .78) / .22);
    const relief = face * (
      .096 * helix + .068 * antihelix + .048 * fork
      - .110 * concha - .048 * canal
      + .072 * tragus + .052 * antitragus + .030 * lobe
    );
    const flare = .010 + .108 * Math.max(0, w) + .014 * lobe;
    const x = (w >= 0 ? flare : .012 * w) + relief;
    pos.push(x, .5 * v, .25 * u * (1 + .06 * lobe));
    const warmth = .08 + face * (.42 * concha + .22 * canal + .16 * helix + .18 * lobe + .1 * tragus);
    const lift = 1 + face * (.05 * helix - .34 * concha - .24 * canal);
    // Shade multipliers stay near 1. tintEar applies the face tone once.
    rgb.push(lift * (1 + .05 * warmth), lift * (1 - .07 * warmth), lift * (1 - .05 * warmth));
  };
  // One vertex at each pole keeps the shell closed without zero-area fans.
  push(0, -1, 0);
  for (let j = 1; j < rows; j++) {
    const lat = PI * (j / rows - .5);
    const v = sin(lat), ring = cos(lat);
    for (let i = 0; i < cols; i++) {
      const a = 2 * PI * i / cols;
      push(ring * sin(a), v, ring * cos(a));
    }
  }
  push(0, 1, 0);
  const top = 1 + (rows - 1) * cols;
  for (let i = 0; i < cols; i++) {
    const a = 1 + i, b = 1 + (i + 1) % cols;
    index.push(0, a, b);
    const c = 1 + (rows - 2) * cols + i, d = 1 + (rows - 2) * cols + (i + 1) % cols;
    index.push(top, d, c);
  }
  for (let j = 0; j < rows - 2; j++) {
    for (let i = 0; i < cols; i++) {
      const a = 1 + j * cols + i, b = 1 + j * cols + (i + 1) % cols;
      index.push(a, a + cols, b, b, a + cols, b + cols);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Seat a unit pinna so the helix top meets `top` and the lobe meets `bottom`.
// `x` is the skull attachment, `z` is the jaw-ramus line in profile.
export function seatPinna(geometry, {side, top, bottom, x, z, tilt = TILT, scale = 1}) {
  const height = (top - bottom) * scale;
  const pos = geometry.attributes.position;
  const c = cos(tilt), s = sin(tilt);
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    let px = pos.getX(i) * height;
    let py = pos.getY(i) * height;
    let pz = pos.getZ(i) * height;
    // Tip the long axis back so the helix sits behind the lobe.
    const y2 = py * c - pz * s;
    const z2 = py * s + pz * c;
    py = y2; pz = z2;
    px = side * (x + px);
    pos.setXYZ(i, px, py, z + pz);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
  }
  const mid = (top + bottom) / 2;
  const span = Math.max(1e-6, maxY - minY);
  const shift = mid - (minY + maxY) / 2;
  const gain = (top - bottom) / span;
  for (let i = 0; i < pos.count; i++) {
    const py = mid + (pos.getY(i) + shift - mid) * gain;
    pos.setY(i, py);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  if (side < 0) {
    const idx = geometry.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t;
    }
    geometry.index.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return geometry;
}

export function makeEar(name, seat, tone) {
  const geometry = seatPinna(pinnaGeometry(), seat);
  const mesh = new T.Mesh(geometry, earMaterial());
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (tone) tintEar(mesh, tone);
  return mesh;
}

export function tintEar(mesh, tone) {
  const color = mesh.geometry.attributes.color;
  if (!mesh.geometry.userData.earShade) {
    mesh.geometry.userData.earShade = Float32Array.from(color.array);
  }
  const shade = mesh.geometry.userData.earShade;
  for (let i = 0; i < color.count; i++) {
    color.setXYZ(i, tone.r * shade[i * 3], tone.g * shade[i * 3 + 1], tone.b * shade[i * 3 + 2]);
  }
  color.needsUpdate = true;
}

// Read brow and nose-base from a face mesh already in the ear's parent frame.
export function faceSpan(mesh, {mid = .012, drop = .03} = {}) {
  const p = mesh.geometry.attributes.position;
  let tip = null;
  for (let i = 0; i < p.count; i++) {
    if (abs(p.getX(i)) > mid) continue;
    if (!tip || p.getZ(i) > tip.z) tip = {y: p.getY(i), z: p.getZ(i)};
  }
  if (!tip) return null;
  let base = null, brow = null, side = 0, ramus = null;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (abs(x) < mid * 1.4 && y < tip.y - drop * .15 && y > tip.y - drop * 1.15 && z > tip.z - drop * .72) {
      if (!base || y < base.y) base = {y, z};
    }
    if (abs(x) < mid * 2.4 && y > tip.y + drop && y < tip.y + drop * 2.6 && z > tip.z - drop * 1.6) {
      if (!brow || y > brow.y) brow = {y, z};
    }
    if (brow && base && abs(y - (brow.y + base.y) / 2) < drop * .55 && z < tip.z - drop * .35 && z > tip.z - drop * 3.4) {
      if (abs(x) > side) { side = abs(x); ramus = {z}; }
    }
  }
  if (!base || !brow || brow.y - base.y < drop) return null;
  return {
    top: brow.y,
    bottom: base.y,
    x: Math.max(side * .99, .04),
    z: ramus ? ramus.z - drop * .12 : tip.z - drop * 2.4
  };
}
