// Orbit camera. Input moves a goal; the picture follows it smoothly and never dips into the ground.
import { clamp, lerp, mat, radians, smooth, vec } from './math.js';
import { CELL, GRID, SHORE, WORLD } from './island.js';

const FIELD = Math.tan(radians(17.5)); // half the vertical field of view on a wide picture
const wrap = a => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;

export class Camera {
  constructor() {
    this.goal = { yaw: .12, pitch: .74, dist: 980, x: 0, y: 6, z: 0 };
    this.pose = { ...this.goal };
    this.flight = null;
    this.aspect = 1;
    this.update(0, null);
  }

  /** Portrait screens see a wider field so that the island still fits. */
  get tanHalf() { return FIELD * clamp(1.35 / this.aspect, 1, 1.75); }

  jump(pose) { Object.assign(this.goal, pose); this.pose = { ...this.goal }; this.flight = null; }

  /** Glides to a pose in `seconds`, rising a little on long trips. */
  fly(pose, seconds = 1.6) {
    const from = { ...this.pose }, to = { ...this.goal, ...pose };
    to.yaw = from.yaw + wrap(to.yaw - from.yaw);
    this.goal = to;
    this.flight = { from, to, t: 0, seconds, hop: Math.min(Math.hypot(to.x - from.x, to.z - from.z) * .35, 160) };
  }

  land() { this.flight = null; }

  orbit(dx, dy) {
    this.settle();
    this.goal.yaw = this.goal.yaw - dx;
    this.goal.pitch = clamp(this.goal.pitch + dy, radians(2.5), radians(88));
  }

  /** Slides the island under the pointer; dx and dy are in picture heights. */
  pan(dx, dy) {
    this.settle();
    const { goal } = this, size = 2 * goal.dist * this.tanHalf, s = Math.sin(goal.yaw), c = Math.cos(goal.yaw), deep = size / Math.max(Math.sin(goal.pitch), .35);
    goal.x = clamp(goal.x - (dx * size * c + dy * deep * s), -WORLD * .55, WORLD * .55);
    goal.z = clamp(goal.z - (-dx * size * s + dy * deep * c), -WORLD * .55, WORLD * .55);
  }

  /** Scales the distance; `at` is the point of the world that should stay under the pointer. */
  zoom(factor, at) {
    this.settle();
    const { goal } = this, dist = clamp(goal.dist * factor, 14, 2100), k = 1 - dist / goal.dist;
    if (at && k > 0) { goal.x = lerp(goal.x, at[0], k); goal.y = lerp(goal.y, at[1], k); goal.z = lerp(goal.z, at[2], k); }
    goal.dist = dist;
  }

  settle() { if (this.flight) { this.goal = { ...this.pose }; this.flight = null; } }

  update(dt, ground) {
    const { goal } = this;
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(f.t + dt / f.seconds, 1);
      const k = f.t * f.t * f.t * (f.t * (f.t * 6 - 15) + 10);
      for (const key in f.to) this.pose[key] = lerp(f.from[key], f.to[key], k);
      this.pose.dist = Math.exp(lerp(Math.log(f.from.dist), Math.log(f.to.dist), k)) + f.hop * Math.sin(Math.PI * k);
      if (f.t >= 1) this.flight = null;
    } else {
      if (ground) {
        // What the camera looks at rides on the land, or on the water where there is none.
        const floor = Math.max(ground.heightAt(goal.x, goal.z), ground.sea) + Math.min(goal.dist * .012, 6);
        goal.y += (floor - goal.y) * (1 - Math.exp(-dt * 3));
      }
      const k = 1 - Math.exp(-dt * 11);
      for (const key in goal) this.pose[key] += (goal[key] - this.pose[key]) * k;
    }
    const p = this.pose, cp = Math.cos(p.pitch), sp = Math.sin(p.pitch), s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    let eye = [p.x + s * cp * p.dist, p.y + sp * p.dist, p.z + c * cp * p.dist];
    if (ground) {
      const clear = Math.max(ground.heightAt(eye[0], eye[2]) - ground.sea, 0) + ground.sea + Math.min(5, 1.6 + p.dist * .05);
      if (eye[1] < clear) eye[1] = clear;
    }
    this.eye = eye;
    this.forward = vec.unit(vec.sub([p.x, p.y, p.z], eye));
    this.right = vec.unit(vec.cross(this.forward, [-s * 1e-4, 1, -c * 1e-4]));
    this.up = vec.cross(this.right, this.forward);
    this.near = clamp(p.dist * .03, .4, 12);
    this.far = 5200;
    this.view = mat.view(eye, this.right, this.up, this.forward);
    this.matrix = mat.multiply(mat.perspective(this.tanHalf, this.aspect, this.near, this.far), this.view);
    this.planes = mat.planes(this.matrix);
  }

  /** Unit direction through a point of the picture, x and y from -1 to 1. */
  ray(x, y) {
    const t = this.tanHalf;
    return vec.unit([0, 1, 2].map(i => this.forward[i] + this.right[i] * x * t * this.aspect + this.up[i] * y * t));
  }

  /** The spot of land or sea under a point of the picture, or null for the sky. */
  pick(ground, x, y) {
    const d = this.ray(x, y), e = this.eye, floor = p => Math.max(ground.heightAt(p[0], p[2]), ground.sea);
    if (d[1] > -.002 && e[1] > 400) return null;
    let near = 0, step = Math.max(this.near, 1);
    for (let t = step; t < 6000; t += step) {
      const p = vec.add(e, d, t);
      if (p[1] <= floor(p)) {
        let lo = near, hi = t;
        for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2, q = vec.add(e, d, mid); if (q[1] <= floor(q)) hi = mid; else lo = mid; }
        const hit = vec.add(e, d, hi);
        return [hit[0], floor(hit), hit[2]];
      }
      if (d[1] > 0 && p[1] > 400) return null;
      near = t;
      // Long strides while high above everything, short ones close to the ground.
      step = Math.max(CELL * .7, Math.min((p[1] - Math.max(floor(p), ground.sea)) * .30, 60));
    }
    return null;
  }
}

/** Good places to stand on any island: along its widest beach, below its tallest wall, down on the sand. */
export function viewpoints(ground, size) {
  const { height, sea, shore } = ground, step = WORLD / SHORE;
  let beach = null, cliff = null, best = -1, tall = 0;
  for (let j = 6; j < SHORE - 6; j += 2) for (let i = 6; i < SHORE - 6; i += 2) {
    const o = (j * SHORE + i) * 4;
    if (Math.abs(shore[o]) > 4) continue;
    const x = (i + .5) * step - WORLD / 2, z = (j + .5) * step - WORLD / 2, l = Math.hypot(shore[o + 1], shore[o + 2]) || 1, dx = shore[o + 1] / l, dz = shore[o + 2] / l;
    if (l < .8 || Math.abs(ground.heightAt(x, z) - sea) > 2.5) continue; // the rim of a stone, or a very tight bend
    let sandy = 0;
    for (let k = 1; k <= 5; k++) sandy += ground.sandAt(x - dx * k * 9, z - dz * k * 9) * (ground.levelAt(x - dx * k * 9, z - dz * k * 9) > .95 ? 1 : 0);
    // A beach that faces the opening view shows best.
    const score = sandy + shore[o + 3] * .9 + dz * .7 + dx * .25;
    if (sandy > 1.5 && score > best) { best = score; beach = { x, z, dx, dz }; }
    const wall = height[clamp(Math.round((z - dz * 13 + WORLD / 2) / CELL), 0, GRID - 1) * GRID + clamp(Math.round((x - dx * 13 + WORLD / 2) / CELL), 0, GRID - 1)] - sea;
    if (wall * (.8 + .35 * dz) > tall) { tall = wall * (.8 + .35 * dz); cliff = { x, z, dx, dz, wall }; }
  }
  const views = {
    island: { yaw: .10, pitch: radians(38), dist: size * 1.22, x: 0, y: 4, z: size * .035 },
    top: { yaw: 0, pitch: radians(87.5), dist: size * 1.72, x: 0, y: 4, z: 0 },
  };
  if (beach) {
    const { x, z, dx, dz } = beach, toSea = Math.atan2(dx, dz);
    views.beach = { yaw: toSea + 1.05, pitch: radians(43), dist: 62, x: x - dx * 1, y: sea + .5, z: z - dz * 1 };
    views.shore = { yaw: toSea + 1.42, pitch: radians(6.5), dist: 60, x: x - dx * 15, y: sea + 5, z: z - dz * 15 };
  } else {
    views.beach = { ...views.island, pitch: radians(28), dist: size * .5 };
    views.shore = { ...views.island, pitch: radians(7), dist: size * .8 };
  }
  if (cliff) {
    const { x, z, dx, dz, wall } = cliff;
    views.cliffs = { yaw: Math.atan2(dx, dz) + .42, pitch: radians(21), dist: clamp(wall * 3.6, 90, 260), x: x - dx * 6, y: sea + wall * .36, z: z - dz * 6 };
  } else views.cliffs = { ...views.shore };
  return views;
}
