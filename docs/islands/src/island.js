// The shape of the land. Pure functions on plain arrays, used by the generator worker for whole islands and by the
// page for the few acres under a brush. Lengths are feet; heights are measured from the datum, which is sea level
// until the water slider moves it.
import { clamp, lerp, random, smooth } from './math.js';

export const WORLD = 1280; // side of the square world
export const GRID = 640; //   height samples per side
export const CELL = WORLD / GRID;
export const SHORE = 320; //  shoreline samples per side
export const FLOOR = -58; //  sea bed out in the deep

export const DEFAULTS = { seed: 12, size: 690, peak: 78, rough: .42, cliffs: .55, sea: 0, growth: .55 };

const at = (i, count) => (i + .5) * (WORLD / count) - WORLD / 2;

/** Gradient noise on a seeded lattice, about -1..1. */
export function noise(seed) {
  const next = random(seed), order = Uint8Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const perm = Uint8Array.from({ length: 514 }, (_, i) => order[i & 255]);
  const gx = Float32Array.from(order, v => Math.cos(v / 128 * Math.PI)), gy = Float32Array.from(order, v => Math.sin(v / 128 * Math.PI));
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const a = perm[xi & 255] + (yi & 255), b = perm[(xi & 255) + 1] + (yi & 255);
    const p = perm[a], q = perm[b], r = perm[a + 1], s = perm[b + 1];
    const n0 = gx[p] * fx + gy[p] * fy, n1 = gx[q] * (fx - 1) + gy[q] * fy;
    const n2 = gx[r] * fx + gy[r] * (fy - 1), n3 = gx[s] * (fx - 1) + gy[s] * (fy - 1);
    const top = n0 + (n1 - n0) * u;
    return 1.5 * (top + (n2 + (n3 - n2) * u - top) * v);
  };
}

const softMax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; };
const softMin = (a, b, k) => -softMax(-a, -b, k);

/**
 * The rough plan of an island: discs that melt into one landmass and bays bitten out of it, drawn from the seed.
 * Every disc carries the height of its hill and how likely its coast is to be a cliff.
 */
export function plan(seed, size) {
  const r = random(seed * 7919 + 17), R = size / 2, turnTo = r() * Math.PI * 2;
  const land = [], bays = [];
  const disc = (angle, far, radius, top, cliff, squash = 1) => land.push({
    x: Math.cos(angle + turnTo) * far * R, z: Math.sin(angle + turnTo) * far * R, r: radius * R, top, cliff,
    c: Math.cos(angle + turnTo), s: Math.sin(angle + turnTo), squash,
  });
  const bay = (angle, far, radius) => bays.push({ x: Math.cos(angle + turnTo) * far * R, z: Math.sin(angle + turnTo) * far * R, r: radius * R });
  const spread = (lo, hi) => lerp(lo, hi, r());
  const rocky = chance => (r() < chance ? spread(.75, 1) : 0);
  const pick = r();
  let kind;
  if (pick < .40) {
    kind = 'headlands';
    disc(0, 0, spread(.52, .60), 1, 0, spread(1, 1.25));
    const capes = 4 + Math.floor(r() * 2.6);
    for (let i = 0; i < capes; i++) disc((i + spread(-.26, .26)) * Math.PI * 2 / capes, spread(.56, .72), spread(.21, .32), spread(.32, .8), rocky(.62));
  } else if (pick < .60) {
    kind = 'crescent';
    const steps = 7, sweep = spread(1.7, 2.15);
    for (let i = 0; i < steps; i++) {
      const u = i / (steps - 1) * 2 - 1;
      disc(u * sweep, spread(.54, .62), spread(.25, .30) * (1 - .32 * u * u), 1 - .55 * Math.abs(u) + spread(-.1, .1), Math.abs(u) > .8 ? spread(.8, 1) : rocky(.35));
    }
    bay(Math.PI, .16, spread(.30, .38));
  } else if (pick < .76) {
    kind = 'twins';
    disc(0, .46, spread(.34, .42), 1, rocky(.5), 1.15);
    disc(Math.PI, .50, spread(.27, .35), spread(.55, .85), rocky(.7), 1.15);
    disc(0, .02, .16, .10, 0, .8);
    for (const side of [-1, 1]) disc(side * spread(.5, .9), spread(.66, .78), spread(.14, .2), spread(.3, .5), rocky(.7));
    disc(Math.PI + spread(-.7, .7), .80, .15, .4, rocky(.8));
  } else if (pick < .90) {
    kind = 'ridge';
    const steps = 5, bend = spread(-.5, .5);
    for (let i = 0; i < steps; i++) {
      const u = i / (steps - 1) * 2 - 1;
      disc(Math.atan2(bend * u * u - bend * .4, u), Math.hypot(u, bend * u * u - bend * .4) * .72, spread(.25, .33), spread(.55, 1), Math.abs(u) > .9 ? spread(.8, 1) : rocky(.45));
    }
    bay(Math.PI / 2, .56, .24);
    bay(-Math.PI / 2, .60, .22);
  } else {
    kind = 'islets';
    disc(0, .06, spread(.44, .50), 1, 0, 1.15);
    for (let i = 0; i < 3; i++) disc(i * 2.1 + spread(0, .8), spread(.44, .54), spread(.17, .24), spread(.4, .8), rocky(.6));
    for (let i = 0; i < 5; i++) disc(i * 1.257 + spread(0, .7), spread(.78, .95), spread(.055, .13), spread(.22, .6), rocky(.8));
  }
  for (let i = 0; i < 2; i++) if (r() < .6) bay(r() * 6.28, spread(.74, .92), spread(.12, .19));
  return { kind, land, bays };
}

/**
 * Heights and ground cover of a whole island. Cover: sandiness, growth, rockiness, meadow tone, 128 being neutral.
 * A `step` of 2 computes every other sample and fills in the rest, which is quick enough to follow a slider.
 */
export function grow(params, step = 1) {
  const { seed, size, peak, rough, cliffs } = params, R = size / 2;
  const { land, bays } = plan(seed, size), n = noise(seed * 131 + 5);
  const height = new Float32Array(GRID * GRID), cover = new Uint8Array(GRID * GRID * 4);
  const inland = new Float32Array(GRID * GRID), hill = new Float32Array(GRID * GRID), cape = new Float32Array(GRID * GRID);
  let tallest = 1e-3;

  for (let j = 0; j < GRID; j += step) {
    const z = at(j, GRID);
    for (let k = 0; k < GRID; k += step) {
      const x = at(k, GRID), i = j * GRID + k;
      if (Math.hypot(x, z) > R * 1.32 + 120) { inland[i] = -400; continue; }
      const px = x + n(x / (R * .8) + 11.3, z / (R * .8) - 4.1) * R * .17 + n(x / (R * .27) + 3.7, z / (R * .27) + 8.9) * R * .055;
      const pz = z + n(x / (R * .8) - 7.9, z / (R * .8) + 15.2) * R * .17 + n(x / (R * .27) - 6.1, z / (R * .27) + 2.3) * R * .055;
      let d = -1e4, top = 0, edge = 0;
      for (const b of land) {
        const dx = px - b.x, dz = pz - b.z, e = b.r - Math.hypot(dx * b.c + dz * b.s, (dz * b.c - dx * b.s) * b.squash), u = e / b.r;
        d = softMax(d, e, R * .17);
        top = softMax(top, b.top * smooth(-.35, .92, u), .22);
        if (b.cliff) edge = Math.max(edge, b.cliff * smooth(-.85, -.02, u));
      }
      for (const b of bays) d = softMin(d, Math.hypot(px - b.x, pz - b.z) - b.r, R * .12);
      d += n(x / 47 + 21, z / 47) * 6 * (.5 + rough) + n(x / 20, z / 20 + 9) * 2.4 * (.4 + rough);
      inland[i] = d;
      cape[i] = edge;
      if (d < -30) continue;
      // Rolling ground; roughness folds it into ridges and gullies.
      const broad = n(x / 170 + 5, z / 170 - 2) * .34 + n(x / 84 - 8, z / 84 + 4) * .13;
      const fold = 1 - Math.abs(n(x / 105 + 31, z / 105 + 12)) * 1.5, fine = n(x / 40, z / 40 + 40) * .070 + n(x / 19 + 60, z / 19) * .034 + n(x / 8.5, z / 8.5 - 30) * .013;
      hill[i] = top * Math.max(.18, .74 + broad * lerp(.8, 1.1, rough) + fold * .44 * rough * rough) + fine * (.10 + 2.3 * rough * rough) * smooth(.05, .5, top);
      hill[i] *= smooth(12, 30 + R * .42, d);
      if (hill[i] > tallest) tallest = hill[i];
    }
  }

  const lift = Math.max(peak - 5, 4) / tallest;
  for (let j = 0; j < GRID; j += step) {
    const z = at(j, GRID);
    for (let k = 0; k < GRID; k += step) {
      const x = at(k, GRID), i = j * GRID + k, d = inland[i], c = i * 4;
      if (d < -330) { height[i] = FLOOR; cover[c] = cover[c + 1] = cover[c + 2] = cover[c + 3] = 128; continue; }
      const slow = n(x / 92 + 14, z / 92 + 33), edge = cape[i] * cliffs * 1.75;
      const rocky = smooth(.42, .70, edge + slow * .30);
      let h;
      if (d > -22) {
        const beach = Math.max(d, 0) * (.105 + .035 * slow);
        h = 5.6 * (1 - Math.exp(-beach / 5.6)) + hill[i] * lift;
        if (d <= 0) h = d * .10;
        if (rocky > 0) {
          // Moving the wall in and out by a noise that ignores height gives it upright ribs and clefts.
          const ribs = n(x / 33 + 71, z / 33) * 6.5 + n(x / 14, z / 14 + 81) * 3.4 + n(x / 6.6 + 9, z / 6.6) * 1.5 * (.4 + rough);
          const crown = clamp(peak * (.42 + .26 * slow + .16 * n(x / 58, z / 58 + 50)), 12, peak * .92);
          const wall = crown * smooth(-9, 3.5, d + ribs) + Math.max(d, 0) * .035;
          h = lerp(h, Math.max(h, wall), rocky);
        }
        // Low bluffs inland, where the ground steps up along a wandering line.
        const line = n(x / (R * .46) + 40, z / (R * .46) - 18), keep = smooth(.05, .35, n(x / 88 - 12, z / 88 + 63)) * smooth(18, 46, d);
        if (keep > 0) h += (6 + peak * .12) * smooth(-.018, .018, line - .10) * smooth(.62, .16, line) * keep * smooth(.1, .8, cliffs + rough * .4);
      } else h = 0;
      if (d < 0) {
        const out = -d, shelf = lerp(108, 46, rocky) * (1 + .5 * slow);
        const depth = 9.4 * (1 - Math.exp(-out * .0106)) + rocky * 4.4 * smooth(0, 14, out);
        const swell = n(x / 41 - 22, z / 41 + 5) * 1.7 + n(x / 17 + 44, z / 17) * .6;
        const bed = -depth + swell * smooth(9, 48, out) - (-FLOOR - 9) * smooth(shelf, shelf + 150, out);
        h = d > -22 && rocky > 0 ? Math.max(bed, lerp(bed, h, rocky)) : bed;
      }
      height[i] = h;

      const groves = n(x / (R * .33) + 90, z / (R * .33)) * .62 + n(x / 61, z / 61 + 77) * .30 + n(x / 27 + 55, z / 27) * .16;
      const trail = smooth(.030, .012, Math.abs(n(x / (R * .62) - 33, z / (R * .62) + 70) + n(x / 40, z / 40) * .05)) * smooth(-.05, .2, slow);
      const tone = .56 + .30 * n(x / 118 + 7, z / 118 + 3) + .16 * n(x / 43 - 5, z / 43 + 6);
      const reef = smooth(.22, .5, n(x / 52 + 64, z / 52 + 28)) * smooth(-8, -30, d);
      cover[c] = clamp(.5 + .09 * n(x / 38, z / 38) + .05 * n(x / 14, z / 14), .02, .98) * 255;
      cover[c + 1] = clamp(.5 + .62 * groves, .012, 1) * 255;
      cover[c + 2] = clamp(.5 + .05 * n(x / 24, z / 24) + reef * .32, .02, .98) * 255;
      cover[c + 3] = clamp(lerp(clamp(tone, .22, 1), 0, trail)) * 255;
    }
  }
  if (step > 1) { fillIn(height, 1, step); fillIn(cover, 4, step); }
  return { height, cover };
}

/** Interpolates the samples between every `step`-th column and row. */
function fillIn(map, channels, step) {
  const row = GRID * channels, last = GRID - step;
  for (let j = 0; j <= last; j += step) for (let k = 0; k <= last; k += step) for (let c = 0; c < channels; c++) {
    const a = j * row + k * channels + c, right = k < last ? step * channels : 0, down = j < last ? step * row : 0;
    const p = map[a], q = map[a + right], r = map[a + down], s = map[a + right + down];
    for (let v = 0; v < step; v++) for (let u = v ? 0 : 1; u < step; u++) {
      const top = p + (q - p) * u / step;
      map[a + v * row + u * channels] = top + (r + (s - r) * u / step - top) * v / step;
    }
  }
}

/** Bilinear lookups and the painter's rules for what covers a spot, shared by scattering, picking and the brushes. */
export class Ground {
  constructor({ height, cover, shore = null, sea = 0 }) { Object.assign(this, { height, cover, shore, sea }); }

  heightAt(x, z) {
    const u = clamp((x + WORLD / 2) / CELL - .5, 0, GRID - 1.001), v = clamp((z + WORLD / 2) / CELL - .5, 0, GRID - 1.001);
    const i = Math.floor(u), j = Math.floor(v), a = j * GRID + i, h = this.height;
    const top = lerp(h[a], h[a + 1], u - i);
    return top + (lerp(h[a + GRID], h[a + GRID + 1], u - i) - top) * (v - j);
  }

  /** Upward part of the normal: 1 on the flat, below .8 on ground too steep for grass. */
  levelAt(x, z, step = CELL) {
    const dx = (this.heightAt(x + step, z) - this.heightAt(x - step, z)) / (2 * step), dz = (this.heightAt(x, z + step) - this.heightAt(x, z - step)) / (2 * step);
    return 1 / Math.sqrt(1 + dx * dx + dz * dz);
  }

  coverAt(x, z, channel) {
    const i = clamp(Math.floor((x + WORLD / 2) / CELL), 0, GRID - 1), j = clamp(Math.floor((z + WORLD / 2) / CELL), 0, GRID - 1);
    return this.cover[(j * GRID + i) * 4 + channel] / 255;
  }

  /** Signed distance to the waterline (> 0 at sea) and the direction to open water. */
  shoreAt(x, z) {
    const i = clamp(Math.floor((x + WORLD / 2) * SHORE / WORLD), 0, SHORE - 1), j = clamp(Math.floor((z + WORLD / 2) * SHORE / WORLD), 0, SHORE - 1), o = (j * SHORE + i) * 4;
    return this.shore.subarray(o, o + 4);
  }

  /** 1 on sand, 0 on grass. The land shader applies the same rule. */
  sandAt(x, z, above = this.heightAt(x, z) - this.sea) { return smooth(1.4, -1.4, above - sandLine(this.coverAt(x, z, 0))); }
}

/** Height above the sea where a beach gives way to grass, from the sandiness of the ground. */
export const sandLine = v => 5.2 + (v - .5) * 14 + Math.sign(v - .5) * smooth(.62, .98, Math.abs(v - .5) * 2) * 400;

/** Mean over a square of 2 × radius + 1 samples; edges repeat. */
export function boxBlur(source, w, h, radius, target, spare) {
  const span = 2 * radius + 1;
  for (const [from, to, step, stride, lines, length] of [[source, spare, 1, w, h, w], [spare, target, w, 1, w, h]]) {
    for (let l = 0; l < lines; l++) {
      const start = l * stride, last = start + (length - 1) * step;
      let sum = from[start] * (radius + 1);
      for (let i = 1; i <= radius; i++) sum += from[Math.min(start + i * step, last)];
      for (let i = 0; i < length; i++) {
        to[start + i * step] = sum / span;
        sum += from[Math.min(start + (i + radius + 1) * step, last)] - from[Math.max(start + (i - radius) * step, start)];
      }
    }
  }
  return target;
}

/** Normals, openness and bulge for a rectangle of the grid, as bytes for the slope texture. */
export function relief(height, slope = new Uint8Array(GRID * GRID * 4), [x0, y0, w, h] = [0, 0, GRID, GRID]) {
  const pad = 14, ax = Math.max(x0 - pad, 0), ay = Math.max(y0 - pad, 0), bw = Math.min(x0 + w + pad, GRID) - ax, bh = Math.min(y0 + h + pad, GRID) - ay;
  const patch = new Float32Array(bw * bh);
  for (let j = 0; j < bh; j++) patch.set(height.subarray((ay + j) * GRID + ax, (ay + j) * GRID + ax + bw), j * bw);
  const spare = new Float32Array(bw * bh);
  const near = boxBlur(patch, bw, bh, 2, new Float32Array(bw * bh), spare), wide = boxBlur(near, bw, bh, 8, new Float32Array(bw * bh), spare);
  for (let j = y0; j < y0 + h; j++) for (let i = x0; i < x0 + w; i++) {
    const a = j * GRID + i, b = (j - ay) * bw + i - ax, c = a * 4;
    const dx = (height[a + (i < GRID - 1 ? 1 : 0)] - height[a - (i > 0 ? 1 : 0)]) / (2 * CELL), dz = (height[a + (j < GRID - 1 ? GRID : 0)] - height[a - (j > 0 ? GRID : 0)]) / (2 * CELL);
    const l = 1 / Math.sqrt(1 + dx * dx + dz * dz);
    slope[c] = 127.5 - dx * l * 127.5;
    slope[c + 1] = 127.5 - dz * l * 127.5;
    slope[c + 2] = clamp(.74 + (height[a] - wide[b]) * .052) * 255;
    slope[c + 3] = clamp(.5 + (height[a] - near[b]) * .22) * 255;
  }
  return slope;
}

const FAR = 1e9;
/** Exact squared distance transform of one line (Felzenszwalb & Huttenlocher). */
function transform(f, start, step, count, v, z, g) {
  let k = 0;
  for (let i = 0; i < count; i++) g[i] = f[start + i * step];
  v[0] = 0; z[0] = -FAR; z[1] = FAR;
  for (let q = 1; q < count; q++) {
    let s;
    do {
      const p = v[k];
      s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p);
    } while (s <= z[k] && --k >= 0);
    v[++k] = q; z[k] = s; z[k + 1] = FAR;
  }
  k = 0;
  for (let q = 0; q < count; q++) {
    while (z[k + 1] < q) k++;
    const p = v[k];
    f[start + q * step] = (q - p) * (q - p) + g[p];
  }
}

/** Where the sea meets the land: distance to the waterline in feet (> 0 at sea), direction to open water, openness to waves. */
export function shoreline(height, sea) {
  const M = SHORE, ratio = GRID / M, unit = WORLD / M, level = new Float32Array(M * M), f = new Float32Array(M * M).fill(FAR);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const a = j * ratio * GRID + i * ratio;
    level[j * M + i] = (height[a] + height[a + 1] + height[a + GRID] + height[a + GRID + 1]) / 4 - sea;
  }
  let any = false;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const a = j * M + i, v = level[a], wet = v < 0;
    let gx = FAR, gy = FAR;
    const cross = (b, along) => { if (level[b] < 0 !== wet) { const t = v / (v - level[b]); if (along) gx = Math.min(gx, t); else gy = Math.min(gy, t); } };
    if (i > 0) cross(a - 1, true);
    if (i < M - 1) cross(a + 1, true);
    if (j > 0) cross(a - M, false);
    if (j < M - 1) cross(a + M, false);
    if (gx < FAR || gy < FAR) { any = true; f[a] = gx < FAR && gy < FAR ? 1 / (1 / Math.max(gx * gx, 1e-6) + 1 / Math.max(gy * gy, 1e-6)) : Math.min(gx, gy) ** 2; }
  }
  const v = new Int32Array(M + 1), z = new Float64Array(M + 2), g = new Float64Array(M);
  if (any) {
    for (let i = 0; i < M; i++) transform(f, i, M, M, v, z, g);
    for (let j = 0; j < M; j++) transform(f, j * M, 1, M, v, z, g);
  }
  const open = new Float32Array(M * M), spare = new Float32Array(M * M);
  for (let a = 0; a < M * M; a++) {
    const wet = level[a] < 0;
    open[a] = wet ? 1 : 0;
    f[a] = clamp((any ? Math.sqrt(f[a]) * unit : 400) * (wet ? 1 : -1), -400, 400);
  }
  boxBlur(open, M, M, 16, open, spare);
  boxBlur(open, M, M, 14, open, spare);
  boxBlur(f, M, M, 1, f, spare);
  const shore = new Float32Array(M * M * 4), dirX = new Float32Array(M * M), dirZ = new Float32Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const a = j * M + i, dx = f[a + (i < M - 1 ? 1 : 0)] - f[a - (i > 0 ? 1 : 0)], dz = f[a + (j < M - 1 ? M : 0)] - f[a - (j > 0 ? M : 0)], l = Math.hypot(dx, dz) || 1;
    dirX[a] = dx / l;
    dirZ[a] = dz / l;
  }
  // Averaged directions grow short where neighbours disagree, which tells the sea where no wave can run straight in.
  for (const dir of [dirX, dirZ]) { boxBlur(dir, M, M, 3, dir, spare); boxBlur(dir, M, M, 2, dir, spare); }
  for (let a = 0; a < M * M; a++) { const o = a * 4; shore[o] = f[a]; shore[o + 1] = dirX[a]; shore[o + 2] = dirZ[a]; shore[o + 3] = smooth(.10, .58, open[a]); }
  return shore;
}

/** Distance to the nearest stone that stands in the water, 255 at its rim and 0 from COLLAR feet on. */
export const COLLAR = 26;
export function collars(stones) {
  const M = SHORE, unit = WORLD / M, map = new Uint8Array(M * M * 4);
  for (const { x, z, r } of stones) {
    const reach = r + COLLAR, x0 = Math.max(Math.floor((x - reach + WORLD / 2) / unit), 0), x1 = Math.min(Math.ceil((x + reach + WORLD / 2) / unit), M - 1);
    const y0 = Math.max(Math.floor((z - reach + WORLD / 2) / unit), 0), y1 = Math.min(Math.ceil((z + reach + WORLD / 2) / unit), M - 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const o = (j * M + i) * 4, v = clamp(1 - (Math.hypot(at(i, M) - x, at(j, M) - z) - r) / COLLAR) * 255;
      if (v > map[o]) { map[o] = v; map[o + 1] = clamp(r / 14) * 255; }
    }
  }
  return map;
}
