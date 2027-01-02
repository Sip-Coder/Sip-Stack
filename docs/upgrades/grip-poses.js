// Shared grip-pose library for the Upgrades studio.
// Named holds follow Napier (power vs precision) and the Feix GRASP chart.
// Joint angles are flexion from straight, in degrees. Each finger keeps its
// own curl; the rest cascade increases toward the little finger. Ring and
// little stay lightly coupled. The thumb rotates at the CMC so the pad
// faces the opposing digits.
//
// Adapted from Sip-Stack #210. Angles and contact maps are rig targets.

const FINGERS = ['index', 'middle', 'ring', 'little'];

// Production flexion caps, in degrees.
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

// Estimated wraps. Radii and half heights are in scene units.
for(const [id,radius,flex] of [['spoon-stir',.015,6],['bottle-neck-carry',.014,11]]){
  const pose=structuredClone(GRIPS['bottle-wrap']);
  pose.id=id;
  pose.grasp=id+' (estimate)';
  pose.prop.radius=radius;
  for(const joint of Object.values(pose.fingers))joint.pip+=flex;
  for(const {point} of Object.values(pose.contacts)){
    point[0]*=radius/.037;
    point[2]*=radius/.037;
  }
  GRIPS[id]=pose;
}

// Fit in mirrored wrist space, in thousandths of standing height. Each
// joint triplet is absolute MCP flexion then relative PIP and DIP flexion.
// Register the shaft to the distal pads, independent of the forearm pose.
export const heroFits={
  'wine-glass-stem':{scale:.56,origin:[29.186,45.364,-0.001],tilt:[0.11749,0.29272],
    thumb:[-8.143,0.452,-2.062],curl:[[42.58,74.25,34.81],[54.37,78.15,44.97],[60,58,31],[64,55,30]]},
  'pen-tripod':{scale:.7,origin:[33.437,58.523,4],tilt:[-0.35685,-0.75691],
    thumb:[-8.156,-12.929,-6.599],curl:[[36.18,86.8,49.67],[40.03,53.7,47.03],[61.29,67.59,46.06],[67,67,45]]},
  'mug-handle':{scale:.76,origin:[24.848,43.046,-4.484],tilt:[0.04591,0.21516],
    thumb:[-6.117,-4.589,14.423],curl:[[49.03,80.05,48.72],[51.83,81.22,50.2],[58,65,40],[60,62,41]]},
  'bottle-neck-carry':{scale:.55,origin:[24.31,43.384,-63],tilt:[0.05371,0.19145],
    thumb:[-23.777,-0.542,-16.059],curl:[[60.6,80.95,56.73],[73.03,84.56,53.65],[73.11,77.49,48.93],[61.09,72.71,49.42]]},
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
