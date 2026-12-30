// Shared grip-pose library for the Upgrades studio.
// Named holds follow Napier (power vs precision) and the Feix GRASP chart.
// Joint angles are flexion from straight, in degrees. Each finger keeps its
// own curl; the rest cascade increases toward the little finger. Ring and
// little stay lightly coupled. The thumb rotates at the CMC so the pad
// faces the opposing digits.
//
// Other studio builders can call gripPose, fitGrip, applyHeroGrip,
// applyCampusGrip and attachHeroHolds without rewriting this table.

const DEG = Math.PI / 180;
const FINGERS = ['index', 'middle', 'ring', 'little'];
const DIGITS = ['thumb', ...FINGERS];

// Hard flexion clamps from measured active ROM (index–little) and thumb CMC.
export const JOINT_LIMITS = {
  index:  {mcp: 86.0, pip: 97.2, dip: 81.6},
  middle: {mcp: 86.6, pip: 96.2, dip: 84.5},
  ring:   {mcp: 84.2, pip: 96.0, dip: 82.1},
  little: {mcp: 85.0, pip: 91.8, dip: 84.6},
  thumb:  {cmc: 22, mcp: 55, ip: 80, opposition: 70, rotation: 45}
};

// Ring follows middle and little; little follows ring. Index stays freer.
export const COUPLING = {ringFromMiddle: 0.18, ringFromLittle: 0.16, littleFromRing: 0.12};

const finger = (mcp, pip, dip, spread = 0) => ({mcp, pip, dip, spread});
const thumb = (cmcFlex, cmcAbd, rotation, mcp, ip) =>
  ({cmcFlex, cmcAbd, rotation, mcp, ip, opposition: rotation});

// Contact targets are in the prop frame: origin at the hold centre, Y along
// the prop axis, X toward the palm's radial side. Units are metres.
function contacts(map) { return map; }

export const GRIPS = {
  'wine-glass-stem': {
    id: 'wine-glass-stem',
    grasp: 'precision pad pinch, thumb opposition',
    feix: '9 Palmar Pinch / 24 Tip Pinch',
    prop: {kind: 'cylinder', radius: 0.0056, halfHeight: 0.051, axis: 'y'},
    fingers: {
      index:  finger(38, 42, 16,  2),
      middle: finger(46, 50, 18,  0),
      ring:   finger(28, 38, 14, -3),
      little: finger(24, 34, 12, -6)
    },
    thumb: thumb(12, 28, 32, 14, 16),
    contacts: contacts({
      thumb:  {digit: 'thumb',  point: [ 0.0062,  0.004,  0.000], pad: 0.004},
      index:  {digit: 'index',  point: [-0.0062,  0.006,  0.000], pad: 0.004},
      middle: {digit: 'middle', point: [-0.0058, -0.008,  0.002], pad: 0.004},
      ring:   {digit: 'ring',   point: [-0.0040, -0.028,  0.006], pad: 0.003},
      little: {digit: 'little', point: [-0.0020, -0.040,  0.008], pad: 0.003}
    })
  },
  'mug-handle': {
    id: 'mug-handle',
    grasp: 'index hooked through the handle, thumb on the ridge',
    feix: 'precision hook',
    prop: {kind: 'handle', radius: 0.007, inner: 0.016, halfHeight: 0.028, axis: 'y'},
    fingers: {
      index:  finger(50, 82, 22,  1),
      middle: finger(58, 70, 24, -1),
      ring:   finger(62, 74, 26, -3),
      little: finger(66, 76, 28, -5)
    },
    thumb: thumb(8, 18, 22, 10, 8),
    contacts: contacts({
      thumb:  {digit: 'thumb',  point: [ 0.000,  0.023,  0.000], pad: 0.004},
      index:  {digit: 'index',  point: [ 0.000,  0.000, -0.009], pad: 0.004},
      middle: {digit: 'middle', point: [ 0.000, -0.020, -0.006], pad: 0.003},
      ring:   {digit: 'ring',   point: [ 0.006, -0.028,  0.004], pad: 0.003},
      little: {digit: 'little', point: [ 0.008, -0.034,  0.006], pad: 0.003}
    })
  },
  'pen-tripod': {
    id: 'pen-tripod',
    grasp: 'dynamic tripod, side opposition',
    feix: '20 Writing Tripod',
    prop: {kind: 'cylinder', radius: 0.004, halfHeight: 0.07, axis: 'y'},
    fingers: {
      index:  finger(48, 52, 18,  3),
      middle: finger(58, 62, 22, -2),
      ring:   finger(62, 72, 28, -4),
      little: finger(68, 76, 30, -7)
    },
    thumb: thumb(14, 26, 36, 16, 18),
    contacts: contacts({
      thumb:  {digit: 'thumb',  point: [ 0.0046,  0.010,  0.000], pad: 0.0035},
      index:  {digit: 'index',  point: [-0.0010,  0.012,  0.0044], pad: 0.0035},
      middle: {digit: 'middle', point: [-0.0044,  0.002, -0.001], pad: 0.0035},
      ring:   {digit: 'ring',   point: [ 0.010,  -0.018,  0.012], pad: 0.003},
      little: {digit: 'little', point: [ 0.014,  -0.024,  0.014], pad: 0.003}
    })
  },
  'bottle-wrap': {
    id: 'bottle-wrap',
    grasp: 'power wrap, palm opposition',
    feix: '3 Medium Wrap',
    prop: {kind: 'cylinder', radius: 0.037, halfHeight: 0.09, axis: 'y'},
    fingers: {
      index:  finger(52, 68, 32,  4),
      middle: finger(56, 72, 34,  1),
      ring:   finger(60, 76, 36, -2),
      little: finger(64, 78, 38, -5)
    },
    thumb: thumb(10, 34, 28, 18, 14),
    contacts: contacts({
      thumb:  {digit: 'thumb',  point: [ 0.037,  0.010,  0.012], pad: 0.005},
      index:  {digit: 'index',  point: [-0.030,  0.018, -0.022], pad: 0.005},
      middle: {digit: 'middle', point: [-0.034,  0.004, -0.016], pad: 0.005},
      ring:   {digit: 'ring',   point: [-0.032, -0.010, -0.018], pad: 0.005},
      little: {digit: 'little', point: [-0.026, -0.022, -0.024], pad: 0.004}
    })
  },
  'bottle-pour': {
    id: 'bottle-pour',
    grasp: 'power wrap at the base for a formal pour',
    feix: '1 Large Diameter / 3 Medium Wrap',
    prop: {kind: 'cylinder', radius: 0.037, halfHeight: 0.07, axis: 'y'},
    fingers: {
      index:  finger(48, 64, 30,  5),
      middle: finger(54, 70, 32,  2),
      ring:   finger(58, 74, 34, -1),
      little: finger(62, 76, 36, -4)
    },
    thumb: thumb(8, 38, 26, 16, 12),
    contacts: contacts({
      thumb:  {digit: 'thumb',  point: [ 0.036, -0.020,  0.010], pad: 0.005},
      index:  {digit: 'index',  point: [-0.028,  0.006, -0.024], pad: 0.005},
      middle: {digit: 'middle', point: [-0.034, -0.008, -0.016], pad: 0.005},
      ring:   {digit: 'ring',   point: [-0.032, -0.020, -0.018], pad: 0.005},
      little: {digit: 'little', point: [-0.024, -0.032, -0.026], pad: 0.004}
    })
  },
  'phone-one-hand': {
    id: 'phone-one-hand',
    grasp: 'one-hand phone, fingers behind, thumb on the near edge',
    feix: 'palm support, not a static GRASP cell',
    prop: {kind: 'box', width: 0.074, height: 0.153, depth: 0.012},
    fingers: {
      index:  finger(28, 38, 16,  4),
      middle: finger(32, 42, 18,  1),
      ring:   finger(36, 46, 20, -2),
      little: finger(42, 52, 22, -5)
    },
    thumb: thumb(10, 30, 34, 12, 10),
    contacts: contacts({
      thumb:  {digit: 'thumb',  point: [ 0.028, -0.020,  0.007], pad: 0.003},
      index:  {digit: 'index',  point: [-0.030,  0.040, -0.007], pad: 0.003},
      middle: {digit: 'middle', point: [-0.018,  0.010, -0.007], pad: 0.003},
      ring:   {digit: 'ring',   point: [-0.010, -0.020, -0.007], pad: 0.003},
      little: {digit: 'little', point: [ 0.000, -0.062, -0.004], pad: 0.003}
    })
  }
};

export const GRIP_IDS = Object.keys(GRIPS);

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const copyFinger = f => ({mcp: f.mcp, pip: f.pip, dip: f.dip, spread: f.spread});

export function coupleGrip(pose) {
  const ring = pose.fingers.ring, middle = pose.fingers.middle, little = pose.fingers.little;
  const ringMcp = ring.mcp + COUPLING.ringFromMiddle * (middle.mcp - ring.mcp)
    + COUPLING.ringFromLittle * (little.mcp - ring.mcp);
  const littleMcp = little.mcp + COUPLING.littleFromRing * (ring.mcp - little.mcp);
  ring.mcp = ringMcp;
  little.mcp = littleMcp;
  return pose;
}

export function clampGrip(pose) {
  for (const name of FINGERS) {
    const f = pose.fingers[name], lim = JOINT_LIMITS[name];
    f.mcp = clamp(f.mcp, -25, lim.mcp);
    f.pip = clamp(f.pip, -14, lim.pip);
    f.dip = clamp(f.dip, -8, lim.dip);
    f.spread = clamp(f.spread, -12, 14);
  }
  const t = pose.thumb, lim = JOINT_LIMITS.thumb;
  t.cmcFlex = clamp(t.cmcFlex, -20, lim.cmc);
  t.cmcAbd = clamp(t.cmcAbd, 0, lim.opposition);
  t.rotation = clamp(t.rotation, 0, lim.rotation);
  t.mcp = clamp(t.mcp, -8, lim.mcp);
  t.ip = clamp(t.ip, -12, lim.ip);
  return pose;
}

export function gripPose(id) {
  const src = GRIPS[id];
  if (!src) throw Error('Unknown grip: ' + id);
  const pose = {
    id: src.id,
    grasp: src.grasp,
    feix: src.feix,
    prop: {...src.prop},
    fingers: Object.fromEntries(FINGERS.map(name => [name, copyFinger(src.fingers[name])])),
    thumb: {...src.thumb},
    contacts: Object.fromEntries(Object.entries(src.contacts).map(([k, v]) => [k, {...v, point: v.point.slice()}]))
  };
  return clampGrip(coupleGrip(pose));
}

// Signed distance from a point to the prop surface. Negative is inside.
export function propDistance(prop, x, y, z) {
  if (prop.kind === 'box') {
    const hx = prop.width / 2, hy = prop.height / 2, hz = prop.depth / 2;
    const dx = Math.abs(x) - hx, dy = Math.abs(y) - hy, dz = Math.abs(z) - hz;
    const ox = Math.max(dx, 0), oy = Math.max(dy, 0), oz = Math.max(dz, 0);
    const outside = Math.hypot(ox, oy, oz);
    const inside = Math.min(Math.max(dx, dy, dz), 0);
    return outside + inside;
  }
  if (prop.kind === 'handle') {
    const major = Math.hypot(y, z);
    return Math.hypot(major - prop.inner, x) - prop.radius;
  }
  const radial = Math.hypot(x, z) - prop.radius;
  const cap = Math.abs(y) - prop.halfHeight;
  return Math.hypot(Math.max(radial, 0), Math.max(cap, 0)) + Math.min(Math.max(radial, cap), 0);
}

function surfacePoint(prop, contact) {
  const [x, y, z] = contact.point;
  if (prop.kind === 'box') {
    const hz = prop.depth / 2;
    return [clamp(x, -prop.width / 2, prop.width / 2),
      clamp(y, -prop.height / 2, prop.height / 2),
      Math.sign(z || 1) * hz];
  }
  if (prop.kind === 'handle') {
    const major = Math.hypot(y, z) || prop.inner;
    const ay = y / major, az = z / major;
    const toward = major - prop.inner;
    const tube = Math.hypot(toward, x) || 1;
    return [
      x / tube * prop.radius,
      ay * prop.inner + toward / tube * prop.radius * ay,
      az * prop.inner + toward / tube * prop.radius * az
    ];
  }
  const a = Math.atan2(z, x);
  return [Math.cos(a) * prop.radius, clamp(y, -prop.halfHeight, prop.halfHeight), Math.sin(a) * prop.radius];
}

// Seat each named contact on the prop surface, then keep a pad-thickness gap
// so the fingertip centre sits just outside the solid.
export function fitGrip(id, prop = {}) {
  const pose = gripPose(id);
  pose.prop = {...pose.prop, ...prop};
  const fitted = {};
  for (const [name, contact] of Object.entries(pose.contacts)) {
    const surface = surfacePoint(pose.prop, contact);
    const [sx, sy, sz] = surface;
    const dist = propDistance(pose.prop, sx, sy, sz);
    const pad = contact.pad;
    let point;
    if (pose.prop.kind === 'box') point = [sx, sy, sz + Math.sign(sz || 1) * pad];
    else if (pose.prop.kind === 'handle') {
      const major = Math.hypot(sy, sz) || 1;
      const toward = major - pose.prop.inner;
      const tube = Math.hypot(toward, sx) || 1;
      point = [sx + sx / tube * pad, sy + toward / tube * (sy / major) * pad, sz + toward / tube * (sz / major) * pad];
    } else {
      const nlen = Math.hypot(sx, sz) || 1;
      point = [sx + sx / nlen * pad, sy, sz + sz / nlen * pad];
    }
    fitted[name] = {
      ...contact,
      surface,
      point,
      gap: propDistance(pose.prop, point[0], point[1], point[2]),
      surfaceGap: dist
    };
  }
  pose.fitted = fitted;
  pose.clipped = Object.values(fitted).some(c =>
    propDistance(pose.prop, c.point[0], c.point[1], c.point[2]) < -1e-5);
  return pose;
}

export function tipReport(pose, tolerance = 0.0025) {
  const rows = [];
  for (const [name, contact] of Object.entries(pose.fitted || {})) {
    const gap = propDistance(pose.prop, contact.point[0], contact.point[1], contact.point[2]);
    rows.push({
      digit: name,
      gap,
      clipped: gap < -1e-5,
      seated: gap >= -1e-5 && gap <= tolerance + contact.pad
    });
  }
  return {
    id: pose.id,
    tolerance,
    rows,
    ok: rows.every(r => r.seated && !r.clipped)
  };
}

function digitCurl(pose, digit) {
  if (digit <= 0) return digit === 0 ? pose.thumb.mcp + pose.thumb.ip : 0;
  const f = pose.fingers[FINGERS[digit - 1]];
  return f.mcp + f.pip + f.dip;
}

// Curl a rigid explorer hand toward the named grip. Vertices stay outside
// the prop by the fit step after the joint rotations.
export function applyHeroGrip(mesh, id, options = {}) {
  const pose = fitGrip(id, options.prop);
  const geo = mesh.geometry, pos = geo.attributes.position;
  if (!mesh.userData.gripRest) mesh.userData.gripRest = pos.array.slice();
  const rest = mesh.userData.gripRest;
  const side = options.side === 'L' ? 1 : -1;
  const amount = options.amount ?? 1;
  const p = [0, 0, 0];
  for (let i = 0; i < pos.count; i++) {
    let x = rest[3 * i], y = rest[3 * i + 1], z = rest[3 * i + 2];
    const digit = classifyDigit(x, y, z, side);
    const curl = digitCurl(pose, digit) * DEG * amount;
    const along = Math.max(0, -y - 0.030);
    const w = Math.min(1, along / 0.038);
    const ang = curl * (digit === 0 ? 0.55 : 0.72) * w;
    const cy = y + 0.034;
    const c = Math.cos(ang), s = Math.sin(ang);
    const y2 = cy * c - z * s * 0.15;
    const z2 = z * c + cy * s * (digit === 0 ? -side : 1);
    y = -0.034 + y2;
    z = digit === 0 ? z2 + pose.thumb.rotation * DEG * 0.010 * amount * side : z2;
    if (digit > 0) {
      const spread = pose.fingers[FINGERS[digit - 1]].spread * DEG * amount * w;
      x += Math.sin(spread) * 0.01 * side;
    } else {
      x += side * pose.thumb.cmcAbd * DEG * 0.008 * amount;
    }
    p[0] = x; p[1] = y; p[2] = z;
    pos.setXYZ(i, p[0], p[1], p[2]);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  mesh.userData.gripPose = pose;
  return pose;
}

function classifyDigit(x, y, z, side) {
  if (y > -0.022) return -1;
  if (side * z > 0.012 && y > -0.055) return 0;
  const band = side * z;
  if (band > 0.006) return 1;
  if (band > -0.004) return 2;
  if (band > -0.014) return 3;
  return 4;
}

export function restoreHeroHand(mesh) {
  const rest = mesh.userData.gripRest;
  if (!rest) return;
  mesh.geometry.attributes.position.array.set(rest);
  mesh.geometry.attributes.position.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
}

// Push campus bind-space digit rings out of the prop and seat distal pads
// on the fitted contact radius. Works in the rig's centimetre frame.
export function applyCampusGrip(mesh, id, options = {}) {
  const pose = fitGrip(id, options.prop);
  const scale = options.cm && options.radius == null ? 100 : 1;
  const radius = (options.radius ?? pose.prop.radius ?? 0.02) * scale;
  const pad = options.pad ?? (options.cm ? 0.42 : 0.004);
  const {V, groups} = mesh;
  if (!V || !groups) return pose;
  for (const hand of groups) {
    if (!hand.center || (options.side != null && hand.side !== options.side)) continue;
    const [cx, cy] = hand.center;
    const from = hand.fingers ?? hand.from;
    const to = hand.to;
    for (let i = from; i < to; i += 3) {
      const dx = V[i] - cx, dy = V[i + 1] - cy;
      const r = Math.hypot(dx, dy);
      if (r < 1e-6) continue;
      const target = radius + pad;
      if (r < target) {
        const s = target / r;
        V[i] = cx + dx * s;
        V[i + 1] = cy + dy * s;
      } else if (r > target + pad * 1.8 && options.seat !== false) {
        const s = (target + pad * 0.35) / r;
        const distal = Math.min(1, Math.max(0, (-(V[i + 1] - cy) - radius) / (radius + 2)));
        V[i] = cx + dx * (1 - distal + distal * s);
        V[i + 1] = cy + dy * (1 - distal + distal * s);
      }
    }
  }
  mesh.gripPose = pose;
  return pose;
}

export function gripForCampusJob(id) {
  if ([40, 43, 45, 48, 55, 59, 63, 65].includes(id)) return 'wine-glass-stem';
  if (id === 8) return 'mug-handle';
  if (id === 73) return 'phone-one-hand';
  if (id === 74 || id === 76) return 'bottle-wrap';
  if ([50, 60, 69, 86, 91, 103].includes(id)) return 'bottle-pour';
  return null;
}
