// What the brushes do to the ground: plain functions on the arrays of a Ground, so they also run without a page.
import { clamp, lerp, smooth } from './math.js';
import { boxBlur, CELL, FLOOR, GRID, noise, WORLD } from './island.js';

const HALF = WORLD / 2, grain = noise(4021);
const CEILING = 240; // ft above the datum where raising runs out of breath

/** The grid cells under a circle as [x, y, width, height], or null when it misses the world. */
export function cellsUnder(x, z, radius) {
  const first = v => clamp(Math.floor((v - radius + HALF) / CELL), 1, GRID - 1), last = v => clamp(Math.ceil((v + radius + HALF) / CELL), 1, GRID - 1);
  const cells = [first(x), first(z), last(x) - first(x), last(z) - first(z)];
  return cells[2] > 0 && cells[3] > 0 ? cells : null;
}

/** Smallest rectangle around two others; either may be null. */
export function around(a, b) {
  if (!a || !b) return a || b;
  const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
  return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
}

/** A rectangle of cells with a margin, kept inside the grid. */
export function widen([x, y, w, h], by) {
  const x0 = Math.max(x - by, 0), y0 = Math.max(y - by, 0);
  return [x0, y0, Math.min(x + w + by, GRID) - x0, Math.min(y + h + by, GRID) - y0];
}

/**
 * Calls `fn(cell, near, x, z)` for each cell of a round brush, `near` running from 0 at its rim to 1 in the middle.
 * The rim wanders by `waver` of the radius, so that nothing a brush makes looks stamped.
 */
function sweep([x0, y0, w, h], { x, z, radius }, waver, fn) {
  for (let j = y0; j < y0 + h; j++) for (let i = x0; i < x0 + w; i++) {
    const px = (i + .5) * CELL - HALF, pz = (j + .5) * CELL - HALF, far = Math.hypot(px - x, pz - z) / radius;
    if (far >= 1) continue;
    const near = 1 - far * (1 + waver * (.45 + grain(px / 24, pz / 24) * .8 + grain(px / 9, pz / 9) * .3));
    // Land keeps clear of the edge of the world, where only deep water may meet the open sea.
    if (near > 0) fn(j * GRID + i, near * smooth(HALF - 14, HALF - 90, Math.max(Math.abs(px), Math.abs(pz))), px, pz);
  }
}

const toward = (v, want, share) => {
  const gap = want - v;
  return Math.abs(gap) <= 1 ? want : v + (gap > 0 ? Math.max(gap * share, 1) : Math.min(gap * share, -1));
};

/** What each paint wants the cover to be: sandiness, growth, rockiness, meadow tone. */
const PAINTS = {
  sand: () => [255, 40, 0, null],
  grass: (cover, c) => [0, Math.max(cover[c + 1], 78), 0, Math.max(cover[c + 3], 142)],
  bare: () => [128, 30, 255, null],
  natural: (cover, c, wild) => [wild[c], wild[c + 1], wild[c + 2], wild[c + 3]],
};

const TOOLS = {
  raise(ground, brush, cells, dt) { heave(ground, brush, cells, dt, 1); },
  lower(ground, brush, cells, dt) { heave(ground, brush, cells, dt, -1); },

  /** Carries the land along with the pointer (dx and dz in feet). */
  push({ height }, brush, cells) {
    const { dx = 0, dz = 0 } = brush;
    if (!dx && !dz) return;
    const pad = Math.ceil(Math.hypot(dx, dz) / CELL) + 2, [x0, y0, w, h] = widen(cells, pad), old = new Float32Array(w * h);
    for (let j = 0; j < h; j++) old.set(height.subarray((y0 + j) * GRID + x0, (y0 + j) * GRID + x0 + w), j * w);
    sweep(cells, brush, 0, (i, near) => {
      const share = smooth(0, .7, near), u = clamp(i % GRID - x0 - dx * share / CELL, 0, w - 1.001), v = clamp(Math.floor(i / GRID) - y0 - dz * share / CELL, 0, h - 1.001);
      const a = Math.floor(v) * w + Math.floor(u), fu = u % 1, top = lerp(old[a], old[a + 1], fu);
      height[i] = top + (lerp(old[a + w], old[a + w + 1], fu) - top) * (v % 1);
    });
  },

  smooth({ height }, brush, cells, dt) {
    const reach = clamp(Math.round(brush.radius / CELL * .11), 1, 6), [x0, y0, w, h] = widen(cells, reach * 2 + 1), patch = new Float32Array(w * h), spare = new Float32Array(w * h);
    for (let j = 0; j < h; j++) patch.set(height.subarray((y0 + j) * GRID + x0, (y0 + j) * GRID + x0 + w), j * w);
    boxBlur(patch, w, h, reach, patch, spare);
    boxBlur(patch, w, h, reach, patch, spare);
    const share = 1 - Math.exp(-dt * (1 + 11 * brush.strength));
    sweep(cells, brush, 0, (i, near) => { height[i] += (patch[(Math.floor(i / GRID) - y0) * w + i % GRID - x0] - height[i]) * share * smooth(0, .5, near); });
  },

  /** Levels to the height at which the stroke began. */
  flatten({ height }, brush, cells, dt) {
    const share = 1 - Math.exp(-dt * (.8 + 8 * brush.strength));
    sweep(cells, brush, .1, (i, near) => { height[i] += (brush.level - height[i]) * share * smooth(0, .42, near); });
  },

  /** Lifts a plateau of a given height whose walls are as steep as the grid allows, with ribs and clefts in them. */
  cliff({ height }, brush, cells, dt) {
    const share = 1 - Math.exp(-dt * (.9 + 5 * brush.strength)), wall = clamp(7 / brush.radius, .05, .34);
    sweep(cells, brush, .24, (i, near, x, z) => {
      const ribs = (grain(x / 15 + 7, z / 15) * .10 + grain(x / 6.6, z / 6.6 + 5) * .05) * smooth(0, .3, near) + .03, top = brush.level + brush.lift * (1 + .07 * grain(x / 42, z / 42 + 3));
      const want = lerp(height[i], top, smooth(ribs, ribs + wall, near));
      if (want > height[i]) height[i] += (want - height[i]) * share;
    });
  },

  rough({ height }, brush, cells, dt) {
    const rate = brush.strength * (7 + brush.radius * .10) * dt;
    sweep(cells, brush, .1, (i, near, x, z) => {
      height[i] += (grain(x / 23, z / 23 + 11) * .60 + grain(x / 10 + 4, z / 10) * .34 + grain(x / 5.2, z / 5.2 + 8) * .17) * rate * smooth(0, .5, near);
    });
  },

  /** Clears what grows; see scatter.js for how an empty growth channel is read. */
  erase({ cover }, brush, cells) { sweep(cells, brush, .08, i => { cover[i * 4 + 1] = 0; }); },
};

for (const [name, wants] of Object.entries(PAINTS)) {
  TOOLS[name] = ({ cover }, brush, cells, dt) => {
    const share = 1 - Math.exp(-dt * (1.5 + 12 * brush.strength));
    sweep(cells, brush, .22, (i, near) => {
      const c = i * 4, want = wants(cover, c, brush.wild), k = share * smooth(0, .3, near);
      for (let n = 0; n < 4; n++) if (want[n] !== null) cover[c + n] = toward(cover[c + n], want[n], k);
    });
  };
}

function heave({ height, sea }, brush, cells, dt, sign) {
  const rate = brush.strength * (5 + brush.radius * .17) * dt;
  sweep(cells, brush, .30, (i, near, x, z) => {
    const h = height[i], dome = smooth(0, 1, near) * (1 + .24 * grain(x / 31, z / 31) + .10 * grain(x / 11, z / 11));
    // The sea bed moves faster, so new land does not keep anyone waiting; around the waterline it lingers and leaves a beach.
    const haste = lerp(1, 4.5, smooth(sea - 2, sea - 26, h)) * (1 - .62 * smooth(4.5, 0, Math.abs(h - sea - 1.6)));
    height[i] = h + sign * rate * dome * haste * (sign > 0 ? smooth(CEILING, CEILING * .7, h) : smooth(FLOOR, FLOOR * .75, h));
  });
}

const PAINTED = new Set([...Object.keys(PAINTS), 'erase']);

/**
 * One touch of a brush for `dt` seconds. The brush: x, z and radius in feet, strength 0..1, and by tool dx and dz, level, lift
 * or wild (the cover as it was generated). Returns the cells that changed and which maps they belong to, or null.
 */
export function dab(tool, ground, brush, dt) {
  const cells = cellsUnder(brush.x, brush.z, brush.radius);
  if (!cells) return null;
  TOOLS[tool](ground, brush, cells, dt);
  return { cells, height: !PAINTED.has(tool), cover: PAINTED.has(tool) };
}
