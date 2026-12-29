export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const radians = degrees => degrees * Math.PI / 180;

/** Small seeded generator (mulberry32): the same seed always gives the same sequence. */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Repeatable 0..1 value for a grid cell. */
export function cellRandom(x, y, salt) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(salt | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const vec = {
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  length: a => Math.hypot(a[0], a[1], a[2]),
  unit: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
};

/** Column-major 4×4 matrices. */
export const mat = {
  multiply(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3];
    }
    return o;
  },
  /** World to view for an eye with the given unit axes. */
  view(eye, right, up, forward) {
    return new Float32Array([
      right[0], up[0], -forward[0], 0, right[1], up[1], -forward[1], 0, right[2], up[2], -forward[2], 0,
      -vec.dot(right, eye), -vec.dot(up, eye), vec.dot(forward, eye), 1,
    ]);
  },
  perspective(tanHalf, aspect, near, far) {
    const f = 1 / tanHalf, o = new Float32Array(16);
    o[0] = f / aspect; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = 2 * far * near / (near - far);
    return o;
  },
  ortho(radius, near, far) {
    const o = new Float32Array(16);
    o[0] = o[5] = 1 / radius; o[10] = 2 / (near - far); o[14] = (far + near) / (near - far); o[15] = 1;
    return o;
  },
  /** The six clip planes of a view-projection matrix, normalised, for sphere tests. */
  planes(m) {
    return [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2], [-1, 2]].map(([sign, row]) => {
      const p = [0, 1, 2, 3].map(c => m[c * 4 + 3] + sign * m[c * 4 + row]), l = Math.hypot(p[0], p[1], p[2]) || 1;
      return p.map(v => v / l);
    });
  },
};

export const inPlanes = (planes, x, y, z, radius) => planes.every(p => p[0] * x + p[1] * y + p[2] * z + p[3] > -radius);

export const hex = code => [1, 3, 5].map(i => parseInt(code.slice(i, i + 2), 16) / 255);

/** "35 ft" for long lengths, "3 ft 4 in" and "8 in" for short ones. */
export function feet(length) {
  const sign = length < 0 ? '−' : '', v = Math.abs(length);
  if (v >= 10) return `${sign}${Math.round(v)} ft`;
  const inches = Math.round(v * 12), ft = Math.floor(inches / 12), rest = inches % 12;
  return sign + [ft && `${ft} ft`, (rest || !ft) && `${rest} in`].filter(Boolean).join(' ');
}
