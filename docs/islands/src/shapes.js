// Meshes for everything that stands on an island, built from formulas at start-up. Lengths are feet at scale 1, except for
// stones (radius 1) and sea stacks (height 1). A vertex is: position 3, normal 3, uv 2, four numbers for its shader.
import { clamp, lerp, random, vec } from './math.js';

const TAU = Math.PI * 2, GOLDEN = 2.399963;
export const VERTEX = [[0, 3], [1, 3], [2, 2], [3, 4]];

/** What the solid shader paints a vertex as (first of its four numbers). */
export const STUFF = { bark: 0, palm: 1, core: 2, coconut: 3, drift: 4, shell: 5, pearl: 6, pebble: 7 };

class Shape {
  constructor() { this.verts = []; this.index = []; this.count = 0; }

  add(p, n, uv, more) { this.verts.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], ...more); return this.count++; }

  quad(a, b, c, d) { this.index.push(a, b, c, b, d, c); }

  /** A bent pipe along `path`; `radius(t)` is its thickness. The third number of a vertex runs along it in feet. */
  tube(path, radius, sides, stuff, shade = 1, cap = false) {
    let side = [1, 0, .01], length = 0, last = null;
    path.forEach((p, i) => {
      const ahead = vec.unit(vec.sub(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]));
      side = vec.unit(vec.sub(side, ahead.map(v => v * vec.dot(side, ahead))));
      const up = vec.cross(ahead, side), r = radius(i / (path.length - 1)), ring = [];
      if (i) length += vec.length(vec.sub(p, path[i - 1]));
      for (let k = 0; k <= sides; k++) {
        const a = k / sides * TAU, n = [0, 1, 2].map(c => side[c] * Math.cos(a) + up[c] * Math.sin(a));
        ring.push(this.add(vec.add(p, n, r), n, [k / sides, i / (path.length - 1)], [stuff, shade, length, r]));
      }
      if (last) for (let k = 0; k < sides; k++) this.quad(last[k], last[k + 1], ring[k], ring[k + 1]);
      last = ring;
    });
    if (cap) {
      const tip = this.add(path[path.length - 1], vec.unit(vec.sub(path[path.length - 1], path[path.length - 2])), [.5, 1], [stuff, shade, length, 0]);
      for (let k = 0; k < sides; k++) this.index.push(last[k], last[k + 1], tip);
    }
  }

  /** A squashed ball of `rows` rings. */
  ball(at, r, rows, stuff, shade = 1, lump = () => 1) {
    const sides = rows * 2, rings = [];
    for (let j = 0; j <= rows; j++) {
      const ring = [], v = j / rows * Math.PI;
      for (let i = 0; i <= sides; i++) {
        const a = i / sides * TAU, n = [Math.sin(v) * Math.cos(a), Math.cos(v), Math.sin(v) * Math.sin(a)], s = lump(n);
        ring.push(this.add([0, 1, 2].map(c => at[c] + n[c] * r[c] * s), vec.unit(n.map((q, c) => q / r[c])), [i / sides, j / rows], [stuff, shade, 0, 0]));
      }
      rings.push(ring);
      if (j) for (let i = 0; i < sides; i++) this.quad(rings[j - 1][i], rings[j - 1][i + 1], ring[i], ring[i + 1]);
    }
  }

  /** Four corners at one spot: the shader spreads them into a card that faces the eye. more: size, turn, atlas cell, depth inside the crown. */
  card(at, n, more) {
    const [a, b, c, d] = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(uv => this.add(at, n, uv, more));
    this.quad(a, b, c, d);
  }

  done() { return { data: new Float32Array(this.verts), index: this.count > 65535 ? new Uint32Array(this.index) : new Uint16Array(this.index) }; }
}

const bow = (a, b, sag, steps) => Array.from({ length: steps + 1 }, (_, i) => {
  const t = i / steps, p = vec.mix(a, b, t);
  p[1] += Math.sin(t * Math.PI) * sag;
  return p;
});

// ---------------------------------------------------------------- crowns

// Leaf masses: x, y, z, radius. One leads and smaller ones crowd around it, with air left between some.
const TREES = [
  { masses: [[0, 20, 0, 8.6], [-8.6, 16, 2.6, 6.4], [8.4, 16.6, -3, 6], [3, 13.6, 8.2, 4.9], [-2.6, 14.4, -8.6, 5.4], [13.2, 12.8, 3, 3.7]], flat: .74, fork: 8, trunk: 1.15 }, // parasol
  { masses: [[.6, 21, 0, 7.6], [-5.4, 15.4, 2.6, 5.8], [6.2, 16.2, -1.8, 5.2], [.4, 13.2, -6.2, 4.4], [3, 12.2, 6.2, 3.8]], flat: .92, fork: 7, trunk: 1.0 }, // tall and round
  { masses: [[-4.6, 19, 0, 8.4], [7.4, 17.4, 1.8, 7.2], [.4, 14.4, -9, 5.4], [1, 13.2, 9, 4.4], [15.4, 13, -2, 4.2], [-13.6, 13.8, 3, 4.6]], flat: .70, fork: 7.4, trunk: 1.3 }, // wide
  { masses: [[1.6, 19.4, 0, 6.8], [9.6, 17.4, 2, 7.6], [18.2, 14.2, -1, 4.6], [-4, 15, -2, 4.4], [6.8, 13.4, -7.6, 4.6], [7.4, 12.8, 8.4, 3.6]], flat: .70, fork: 7.8, trunk: 1.15, swept: 3.4 }, // bent by the wind
];
const BUSHES = [
  { masses: [[-.6, 3.0, 0, 3.0], [2.5, 1.9, .7, 2.2], [-2.9, 1.5, .9, 1.9], [.4, 1.6, -2.6, 2.0], [.7, 1.1, 2.9, 1.5]], flat: .92, cells: [4, 5] },
  { masses: [[-1.9, 2.8, 0, 3.2], [2.7, 2.1, .6, 2.8], [-5.2, 1.2, .6, 2.0], [.3, 1.4, 3.3, 2.1], [5.6, .9, -.6, 1.6], [0, 1.6, -3.1, 2.3]], flat: .84, cells: [4, 5] },
  { masses: [[0, 3.2, 0, 2.9], [2.3, 2.3, .8, 2.0], [-2.4, 2.1, -.4, 1.9], [.1, 1.5, 2.4, 1.6], [0, 1.7, -2.4, 1.8]], flat: .92, cells: [4, 7, 7] }, // in bloom
];

const inside = (m, flat, p) => Math.hypot((p[0] - m[0]) / m[3], (p[1] - m[1]) / (m[3] * flat * (p[1] < m[1] ? .7 : 1)), (p[2] - m[2]) / m[3]);

/** Cards spread evenly over the outside of all masses, `share` of them, each larger when there are fewer. */
function crown({ masses, flat, cells = [0, 1, 2, 3] }, seed, count, size) {
  const shape = new Shape(), next = random(seed), area = masses.reduce((sum, m) => sum + m[3] * m[3], 0), cards = [];
  const low = Math.min(...masses.map(m => m[1] - m[3] * flat)), high = Math.max(...masses.map(m => m[1] + m[3] * flat));
  const heart = [0, 1, 2].map(c => masses.reduce((sum, m) => sum + m[c] * m[3], 0) / masses.reduce((sum, m) => sum + m[3], 0));
  for (const m of masses) {
    const share = Math.round(count * m[3] * m[3] / area);
    for (let i = 0; i < share; i++) {
      const y = 1 - 1.72 * (i + .5) / share, a = i * GOLDEN + next() * .9, s = Math.sqrt(Math.max(1 - y * y, 0)), n = [Math.cos(a) * s, y, Math.sin(a) * s];
      const out = .80 + next() * .20, p = [m[0] + n[0] * m[3] * out, m[1] + n[1] * m[3] * flat * out * (y < 0 ? .7 : 1), m[2] + n[2] * m[3] * out];
      let depth = 0;
      for (const o of masses) if (o !== m) depth = Math.max(depth, smoothIn(1.02, .62, inside(o, flat, p)));
      if (depth > .92) continue;
      // Light follows the mass first and the crown as a whole second.
      const n2 = vec.unit(vec.add(vec.unit([n[0], n[1] / flat, n[2]]), vec.unit(vec.sub(p, heart)), .45));
      const gloom = clamp(depth * .8 + .62 * smoothIn(.15, -.85, y) + .30 * smoothIn(.45, .05, (p[1] - low) / (high - low)));
      cards.push([p, n2, [size * lerp(.78, 1.22, next()) * lerp(.9, 1.1, m[3] / masses[0][3]), next() * TAU, cells[Math.floor(next() * cells.length)], gloom]]);
    }
  }
  // Outer and upper cards first, which lets the depth test skip most of what lies behind them.
  cards.sort((a, b) => b[0][1] - a[0][1]);
  for (const c of cards) shape.card(...c);
  return shape.done();
}
const smoothIn = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Trunk, limbs and the dark cores that keep a crown from being see-through. */
function wood({ masses, flat, fork, trunk, swept = 0 }, seed, detail) {
  const shape = new Shape(), next = random(seed), sides = [7, 5, 4][detail], steps = [6, 4, 2][detail];
  const crotch = [swept * .45 + (next() - .5) * 1.4, fork, (next() - .5) * 1.4];
  const stem = bow([0, -1.6, 0], crotch, 0, steps).map((p, i) => [p[0] + Math.sin(i * 1.9 + seed) * .22, p[1], p[2] + Math.cos(i * 1.7 + seed) * .22]);
  shape.tube(stem, t => trunk * (1.55 * Math.exp(-t * 5.5) + 1 - .32 * t), sides, STUFF.bark);
  masses.forEach((m, i) => {
    if (detail === 2 && i > 1) return;
    const end = [m[0] * .84, m[1] - m[3] * flat * .30, m[2] * .84], from = vec.add(crotch, [0, 1, 0], -.35 - i * .22), thick = trunk * (i ? .36 : .56) * Math.sqrt(m[3] / masses[0][3]);
    shape.tube(bow(from, end, i ? -.8 : 0, steps), t => thick * (1.15 - .72 * t), Math.max(sides - 2, 3), STUFF.bark, .9);
  });
  for (const m of masses) shape.ball([m[0], m[1] - m[3] * flat * .04, m[2]], [m[3] * .74, m[3] * flat * .70, m[3] * .74], [6, 4, 3][detail], STUFF.core, .8);
  return shape.done();
}

function thicket({ masses, flat }, detail) {
  const shape = new Shape();
  for (const m of masses) shape.ball([m[0], m[1] - m[3] * flat * .1, m[2]], [m[3] * .74, m[3] * flat * .72, m[3] * .74], [6, 4, 3][detail], STUFF.core, .8);
  return shape.done();
}

// ---------------------------------------------------------------- palms and plants

/** One arching leaf: two strips hanging from a midrib. more: 0 fresh .. 1 dry, shade, along, flap. */
function blade(shape, { at, yaw, rise, length, wide, droop, steps, cell, fold = .5, dry = 0, shade = 1, twist = 0, taper = null }) {
  const out = [Math.cos(yaw), 0, Math.sin(yaw)], across = [-Math.sin(yaw), 0, Math.cos(yaw)], rib = [];
  let p = at, pitch = rise;
  for (let i = 0; i <= steps; i++) {
    rib.push([p, pitch]);
    pitch = rise - droop * ((i + 1) / steps) ** 1.25;
    p = vec.add(vec.add(p, out, Math.cos(pitch) * length / steps), [0, 1, 0], Math.sin(pitch) * length / steps);
  }
  for (const side of [-1, 1]) {
    let last = null;
    rib.forEach(([q, angle], i) => {
      const t = i / steps, half = wide * (taper ? taper(t) : Math.sin(Math.PI * clamp(.10 + t * .86) ** .75) ** .7), hang = fold + twist * side * t;
      const up = [-out[0] * Math.sin(angle), Math.cos(angle), -out[2] * Math.sin(angle)];
      const reach = vec.add(across.map(v => v * side * Math.cos(hang)), up, -Math.sin(hang)), n = vec.unit(vec.add(up.map(v => v * Math.cos(hang)), across, side * Math.sin(hang)));
      const uv = cell === 'frond' ? [[t * .985, .5], [t * .985, .745]] : cell === 'broad' ? [[t * .5, .875], [t * .5, .875 + side * .121]] : [[.5 + t * .5, .875], [.5 + t * .5, .875 + side * .121]];
      const a = shape.add(q, n, uv[0], [dry, shade, t, 0]), b = shape.add(vec.add(q, reach, half), n, uv[1], [dry, shade, t, 1]);
      if (last) side > 0 ? shape.quad(last[0], last[1], a, b) : shape.quad(last[1], last[0], b, a);
      last = [a, b];
    });
  }
}

export const PALM_TOP = 22;
function fronds(seed, detail) {
  const shape = new Shape(), next = random(seed * 31 + 7), count = [19, 14, 10][detail], steps = [9, 5, 3][detail];
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1), rise = lerp(1.25, -.42, u ** .85) + (next() - .5) * .22, dry = u > .9 && detail < 2 ? .5 + next() * .5 : 0;
    blade(shape, {
      at: [0, PALM_TOP + lerp(.5, -.15, u), 0], yaw: i * GOLDEN + (next() - .5) * .5, rise, length: lerp(8.6, 11.6, next()) * lerp(.88, 1, Math.min(u * 3, 1)), wide: lerp(2.5, 3.1, next()) * [1, 1.08, 1.3][detail],
      droop: lerp(1.35, 1.75, next()) * lerp(1, .72, u), steps, cell: 'frond', fold: lerp(.45, .95, next()), dry, shade: lerp(1, .55, u), twist: (next() - .5) * .5,
    });
  }
  return shape.done();
}

function palmStem(seed, detail) {
  const shape = new Shape(), next = random(seed * 17 + 3), steps = [12, 6, 3][detail];
  shape.tube(bow([0, -1.5, 0], [0, PALM_TOP, 0], 0, steps), t => .62 * Math.exp(-t * 9) + lerp(.62, .40, t) + (t > .97 ? .12 : 0), [9, 6, 4][detail], STUFF.palm);
  if (detail < 2) {
    const nuts = 4 + Math.floor(next() * 3);
    for (let i = 0; i < nuts; i++) { const a = i * GOLDEN + next(); shape.ball([Math.cos(a) * .72, PALM_TOP - .75 - next() * .5, Math.sin(a) * .72], [.42, .50, .42], detail ? 3 : 5, STUFF.coconut); }
  }
  return shape.done();
}

function plant(kind, detail) {
  const shape = new Shape(), next = random(kind * 53 + 11), steps = [6, 4, 2][detail];
  if (kind === 0) { // broad leaves on stalks
    const count = [11, 8, 6][detail];
    for (let i = 0; i < count; i++) {
      const u = i / count, yaw = i * GOLDEN + (next() - .5) * .4, rise = lerp(1.2, .30, u) + (next() - .5) * .2, stalk = lerp(1.3, .7, u), at = [Math.cos(yaw) * Math.cos(rise + .3) * stalk, Math.sin(rise + .3) * stalk, Math.sin(yaw) * Math.cos(rise + .3) * stalk];
      blade(shape, { at, yaw, rise: rise + .1, length: lerp(2.0, 3.0, next()), wide: lerp(.62, .88, next()), droop: lerp(1.2, 1.7, next()), steps, cell: 'broad', fold: .35, shade: lerp(1, .6, u), taper: () => 1 });
    }
  } else if (kind === 1) { // rosette of swords
    const count = [22, 15, 10][detail];
    for (let i = 0; i < count; i++) {
      const u = i / count, yaw = i * GOLDEN + (next() - .5) * .3, rise = lerp(1.45, .18, u) + (next() - .5) * .16;
      blade(shape, { at: [0, .1, 0], yaw, rise, length: lerp(2.7, 3.8, next()) * lerp(.85, 1, u), wide: .27, droop: lerp(.3, .8, next()), steps: Math.max(steps - 1, 2), cell: 'sword', fold: .55, shade: lerp(1, .55, u), taper: () => 1 });
    }
  } else { // tall tuft
    const count = [34, 22, 12][detail];
    for (let i = 0; i < count; i++) {
      const u = i / count, yaw = i * GOLDEN + next(), rise = lerp(1.5, .72, u) + (next() - .5) * .3, r = Math.sqrt(next()) * .5;
      blade(shape, { at: [Math.cos(yaw) * r, 0, Math.sin(yaw) * r], yaw, rise, length: lerp(2.2, 3.9, next()), wide: [.085, .12, .2][detail], droop: lerp(.5, 1.5, next()), steps: Math.max(steps - 2, 2), cell: 'sword', fold: .7, dry: next() < .14 ? .8 : 0, shade: lerp(1, .7, u), taper: () => 1 });
    }
  }
  return shape.done();
}

// ---------------------------------------------------------------- stone

/** The solid left of a block after planes (unit normal, distance) have cut it, as flat faces. */
function cut(shape, planes, box, stuff) {
  let faces = [];
  for (const axis of [0, 1, 2]) for (const s of [-1, 1]) {
    const n = [0, 0, 0], u = [0, 0, 0], w = [0, 0, 0];
    n[axis] = s; u[(axis + 1) % 3] = s; w[(axis + 2) % 3] = 1;
    faces.push({ n, points: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0, 1, 2].map(c => (n[c] + u[c] * a + w[c] * b) * box[c])) });
  }
  for (const [n, d] of planes) {
    const rim = [], kept = [];
    for (const face of faces) {
      const points = [];
      face.points.forEach((p, i) => {
        const q = face.points[(i + 1) % face.points.length], a = vec.dot(n, p) - d, b = vec.dot(n, q) - d;
        if (a <= 0) points.push(p);
        if (a < 0 !== b < 0) { const x = vec.mix(p, q, a / (a - b)); points.push(x); rim.push(x); }
      });
      if (points.length > 2) kept.push({ n: face.n, points });
    }
    if (rim.length > 2) {
      const mid = rim.reduce((sum, p) => vec.add(sum, p), [0, 0, 0]).map(v => v / rim.length), u = vec.unit(Math.abs(n[1]) < .9 ? vec.cross(n, [0, 1, 0]) : vec.cross(n, [1, 0, 0])), w = vec.cross(n, u);
      const angle = p => Math.atan2(vec.dot(vec.sub(p, mid), w), vec.dot(vec.sub(p, mid), u));
      kept.push({ n, points: rim.sort((p, q) => angle(p) - angle(q)) });
    }
    faces = kept;
  }
  for (const { n, points } of faces) {
    const ids = points.map(p => shape.add(p, n, [0, 0], stuff));
    for (let i = 2; i < ids.length; i++) shape.index.push(ids[0], ids[i - 1], ids[i]);
  }
}

/** Shapes 0 to 2 are broken blocks, 3 and 4 have been rounded by the sea. */
function stone(kind) {
  const shape = new Shape(), next = random(kind * 97 + 5);
  if (kind < 3) {
    const planes = [], around = [7, 6, 8][kind];
    for (let i = 0; i < around; i++) {
      const a = (i + (next() - .5) * .6) / around * TAU, tilt = lerp(-.05, .42, next()), c = Math.cos(tilt);
      planes.push([[Math.cos(a) * c, Math.sin(tilt), Math.sin(a) * c], lerp(.70, 1.0, next())]);
    }
    for (let i = 0; i < 4; i++) { const a = next() * TAU, tilt = lerp(.75, 1.35, next()), c = Math.cos(tilt); planes.push([[Math.cos(a) * c, Math.sin(tilt), Math.sin(a) * c], lerp(.46, .74, next())]); }
    cut(shape, planes, [1.15, .95, 1.15], [0, 1, 0, 0]);
    if (kind === 2) { // a smaller block leaning on it
      const small = new Shape(), more = Array.from({ length: 9 }, (_, i) => { const a = i / 6 * TAU + next() * .5, tilt = i < 6 ? lerp(0, .5, next()) : lerp(.7, 1.3, next()), c = Math.cos(tilt); return [[Math.cos(a) * c, Math.sin(tilt), Math.sin(a) * c], lerp(.34, .52, next())]; });
      cut(small, more, [.6, .6, .6], [0, 1, 0, 0]);
      const from = shape.count;
      for (let i = 0; i < small.count; i++) shape.add([small.verts[i * 12] + .92, small.verts[i * 12 + 1] - .12, small.verts[i * 12 + 2] + .45], small.verts.slice(i * 12 + 3, i * 12 + 6), [0, 0], [0, 1, 0, 0]);
      small.index.forEach(i => shape.index.push(i + from));
    }
  } else {
    const bumps = Array.from({ length: 7 }, () => [vec.unit([next() - .5, next() * .8 - .2, next() - .5]), lerp(.10, .26, next())]), flat = kind === 3 ? .62 : .78;
    shape.ball([0, 0, 0], [1, flat, .86], 9, 0, 1, n => .86 + bumps.reduce((sum, [d, h]) => sum + h * Math.max(vec.dot(n, d), 0) ** 4, 0) - .05 * Math.abs(n[0] * n[2]));
    smoothNormals(shape);
    for (let i = 0; i < shape.count; i++) { shape.verts[i * 12 + 8] = 1; shape.verts[i * 12 + 9] = 1; }
  }
  return shape.done();
}

/** Recomputes normals from the faces, shared where vertices meet. */
function smoothNormals(shape) {
  const sums = new Map(), key = i => [0, 1, 2].map(c => Math.round(shape.verts[i * 12 + c] * 512)).join();
  const at = i => shape.verts.slice(i * 12, i * 12 + 3);
  for (let i = 0; i < shape.index.length; i += 3) {
    const [a, b, c] = shape.index.slice(i, i + 3), n = vec.cross(vec.sub(at(b), at(a)), vec.sub(at(c), at(a)));
    for (const v of [a, b, c]) { const k = key(v); sums.set(k, vec.add(sums.get(k) || [0, 0, 0], n)); }
  }
  for (let i = 0; i < shape.count; i++) {
    const old = shape.verts.slice(i * 12 + 3, i * 12 + 6), n = vec.unit(sums.get(key(i)) || old);
    shape.verts.splice(i * 12 + 3, 3, ...(vec.dot(n, old) < 0 ? n.map(v => -v) : n));
  }
}

/** A sea stack: upright blocks of uneven height leaning on one another. */
function stack(kind) {
  const shape = new Shape(), next = random(kind * 71 + 29), pillars = [[0, 0, .25, 1]];
  const count = 4 + kind;
  for (let i = 0; i < count; i++) { const a = i / count * TAU + next() * .8, far = lerp(.12, .25, next()); pillars.push([Math.cos(a) * far, Math.sin(a) * far, lerp(.11, .19, next()), lerp(.22, .80, next() ** 1.4)]); }
  for (const [x, z, r, h] of pillars) {
    const planes = [], around = 6 + Math.floor(next() * 3), turn = next() * TAU;
    for (let i = 0; i < around; i++) { const a = turn + (i + (next() - .5) * .5) / around * TAU, tilt = lerp(.06, .24, next()), c = Math.cos(tilt); planes.push([[Math.cos(a) * c, Math.sin(tilt), Math.sin(a) * c], r * lerp(.86, 1.12, next()) + Math.sin(tilt) * h * .55]); }
    for (let i = 0; i < 3; i++) { const a = next() * TAU, tilt = lerp(.75, 1.42, next()), c = Math.cos(tilt); planes.push([[Math.cos(a) * c, Math.sin(tilt), Math.sin(a) * c], Math.sin(tilt) * h * lerp(.86, 1, next()) + c * r * .3]); }
    const block = new Shape();
    cut(block, planes, [r * 2.4, h * 1.02, r * 2.4], [0, 1, 0, 0]);
    const from = shape.count;
    for (let i = 0; i < block.count; i++) shape.add([block.verts[i * 12] + x, block.verts[i * 12 + 1], block.verts[i * 12 + 2] + z], block.verts.slice(i * 12 + 3, i * 12 + 6), [0, 0], [0, 1, 0, 0]);
    block.index.forEach(i => shape.index.push(i + from));
  }
  return shape.done();
}

// ---------------------------------------------------------------- the beach

function shell(kind) {
  const shape = new Shape();
  if (kind === 0) { // scallop
    const cols = 22, rows = 7, grid = [];
    for (let j = 0; j <= rows; j++) {
      const row = [], v = j / rows;
      for (let i = 0; i <= cols; i++) {
        const u = i / cols * 2 - 1, a = u * 1.22, rib = Math.cos(i * Math.PI), r = v * (1 + .035 * rib) * (1 - .10 * u * u), y = .34 * Math.sin(clamp(v * 1.05) * Math.PI * .86) * (1 - .55 * u * u) * (1 + .10 * rib * v) + .03;
        row.push(shape.add([Math.sin(a) * r, y, .62 - Math.cos(a) * r * 1.12], [Math.sin(a) * v * .5 + rib * .22 * u, 1, -Math.cos(a) * (v - .4)].map((q, c, n) => q / Math.hypot(...n)), [i / cols, v], [STUFF.shell, 1, i * .5, 0]));
      }
      if (j) for (let i = 0; i < cols; i++) shape.quad(grid[j - 1][i], grid[j - 1][i + 1], row[i], row[i + 1]);
      grid.push(row);
    }
  } else if (kind === 1) { // whelk
    const turns = 3.6, steps = 46, path = [], sizes = [];
    for (let i = 0; i <= steps; i++) { const t = i / steps, a = t * turns * TAU, k = Math.exp(-t * 2.5), r = .36 * k; path.push([.95 - 1.7 * (1 - k) - .25 * k, .30 * k + Math.sin(a) * r, Math.cos(a) * r]); sizes.push(.34 * k + .012); }
    shape.tube(path, t => sizes[Math.round(t * steps)], 9, STUFF.pearl, 1, true);
  } else shape.ball([0, .1, 0], [.62, .34, .46], 6, STUFF.pebble, 1, n => 1 + .08 * Math.sin(n[0] * 3 + n[2] * 4));
  return shape.done();
}

function driftwood(kind) {
  const shape = new Shape(), next = random(kind * 41 + 2);
  const trunk = kind === 0 ? [[-3.4, .25, 0], [-1.6, .38, .35], [.2, .42, .1], [1.8, .62, -.4], [3.4, 1.25, -.3]] : [[-2.6, .3, .2], [-.9, .34, -.25], [.8, .5, 0], [2.3, .95, .5], [3.0, 1.7, .8]];
  shape.tube(trunk, t => lerp(.30, .10, t) * (1 + .18 * Math.sin(t * 17)), 7, STUFF.drift, 1, true);
  const branch = (from, to, r) => shape.tube(bow(from, to, .15 + next() * .2, 4), t => r * (1.1 - .85 * t), 5, STUFF.drift, 1, true);
  branch(trunk[2], [1.5, 1.5, 1.3], .15);
  branch(trunk[3], [2.2, 1.9, -1.2], .12);
  if (kind) branch(trunk[1], [-1.4, 1.2, -1.2], .13);
  return shape.done();
}

// ---------------------------------------------------------------- all of them

/** For every species its shapes, for every shape its levels of detail (fine to coarse), for every level its parts by shader. */
export function buildShapes() {
  const levels = make => [0, 1, 2].map(make);
  return {
    tree: TREES.map((spec, k) => levels(d => ({ leaf: crown(spec, k * 13 + 5, [560, 190, 64][d], [1.95, 3.0, 4.6][d]), solid: wood(spec, k + 1, d) }))),
    palm: [0, 1, 2].map(k => levels(d => ({ frond: fronds(k, d), solid: palmStem(k, d) }))),
    bush: BUSHES.map((spec, k) => levels(d => ({ leaf: crown(spec, k * 29 + 90, [240, 84, 30][d], [.80, 1.25, 1.9][d]), solid: thicket(spec, d) }))),
    plant: [0, 1, 2].map(k => levels(d => ({ frond: plant(k, d) }))),
    stone: [0, 1, 2, 3, 4].map(k => [{ rock: stone(k) }]),
    stack: [0, 1, 2].map(k => [{ rock: stack(k) }]),
    shell: [0, 1, 2].map(k => [{ solid: shell(k) }]),
    drift: [0, 1].map(k => [{ solid: driftwood(k) }]),
  };
}
