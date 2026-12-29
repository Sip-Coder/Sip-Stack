// The island being worked on: its recipe, what hands have changed, undo and redo, and the worker that grows new land.
import { around, dab, widen } from './brush.js';
import { CELL, collars, DEFAULTS, GRID, relief, WORLD } from './island.js';
import { clamp } from './math.js';
import { item, scatter, SPECIES, standing } from './scatter.js';

const SHADED = 11; // cells around a change whose light and shade it alters
const GAP = 1.2; // seconds after which moving the same slider again counts as a new step to undo

/** Asks the worker for land. Where workers are not to be had the page does the job itself. */
class Grower {
  constructor() {
    this.waiting = new Map();
    this.count = 0;
    try {
      this.worker = new Worker(new URL('./grower.js', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data: { id, result } }) => { this.waiting.get(id)?.resolve(result); this.waiting.delete(id); };
      this.worker.onerror = event => {
        event.preventDefault();
        this.worker = null;
        for (const id of this.waiting.keys()) this.here(id);
      };
    } catch { this.worker = null; }
  }

  ask(job, data) {
    return new Promise((resolve, reject) => {
      const id = ++this.count;
      this.waiting.set(id, { job, data, resolve, reject });
      if (this.worker) this.worker.postMessage({ id, job, data }); else this.here(id);
    });
  }

  async here(id) {
    const { job, data, resolve, reject } = this.waiting.get(id);
    this.waiting.delete(id);
    try {
      const { work } = await import('./grower.js');
      resolve(work(job, structuredClone(data)));
    } catch (error) { reject(error); }
  }
}

/** Steps to undo, oldest first, forgotten once they hold more than `room` bytes. */
class History {
  constructor(room) { Object.assign(this, { room, done: [], undone: [] }); }

  push(step) {
    this.done.push(step);
    this.undone = [];
    let held = 0, drop = this.done.length;
    while (drop > 0 && (held += this.done[drop - 1].bytes) < this.room) drop--;
    this.done.splice(0, Math.min(drop, this.done.length - 1));
  }
}

function cut(map, channels, [x, y, w, h]) {
  const out = new map.constructor(w * h * channels);
  for (let j = 0; j < h; j++) { const a = ((y + j) * GRID + x) * channels; out.set(map.subarray(a, a + w * channels), j * w * channels); }
  return out;
}
function paste(map, channels, [x, y, w, h], patch) {
  for (let j = 0; j < h; j++) map.set(patch.subarray(j * w * channels, (j + 1) * w * channels), ((y + j) * GRID + x) * channels);
}
const inFeet = ([x, y, w, h]) => [x * CELL - WORLD / 2, y * CELL - WORLD / 2, (x + w) * CELL - WORLD / 2, (y + h) * CELL - WORLD / 2];

export class Studio {
  /** `changed(what)` hears about new land ('land'), edits ('edit') and everything that alters undo or the recipe. */
  constructor(world, { room = 9e7, calm = false, changed = () => {} } = {}) {
    Object.assign(this, { world, calm, changed, grower: new Grower(), history: new History(room) });
    this.params = { ...DEFAULTS }; // what the sliders show
    this.land = null; //              { height, cover, wild, placed, edited }: the arrays on screen
    this.natural = new Map(); //      what grew by itself, by the cell it grew in
    this.goal = null; //              what to do next
    this.doing = null; //             what the worker is at
    this.stroke = null;
    this.stale = null; //             cells whose plants wait for the new shoreline
  }

  get ground() { return this.world.ground; }
  get busy() { return !!(this.goal || this.working); }

  // ---------------------------------------------------------------- whole islands

  /**
   * Changes the recipe. Sea level and growth keep the land as it is; anything else, or `anew`, grows it again.
   * `live`: a slider is still on the move, so a draft will do.
   */
  set(change, { live = false, rise = false, anew = false } = {}) {
    if (this.stroke) this.end();
    this.before ??= this.keep(); // one step to undo from the first move of a slider to the last
    this.params = { ...this.params, ...change };
    const ahead = this.goal || this.doing, reshapes = anew || !!ahead?.reshapes || Object.keys(change).some(k => k !== 'sea' && k !== 'growth');
    if ('sea' in change && this.ground) this.ground.sea = change.sea;
    this.goal = {
      params: this.params, reshapes, step: live ? 2 : 1, rise: (rise && !this.calm) || !!this.goal?.rise, state: reshapes ? null : ahead?.state || this.land,
      before: live ? null : this.before, key: Object.keys(change).join(),
    };
    if (!live) this.before = null;
    this.changed('recipe');
    return this.work();
  }

  /** Puts the land of an earlier moment back. */
  restore({ params, land }) {
    this.params = params;
    this.goal = { params, reshapes: false, step: 1, rise: false, state: land, before: null };
    this.changed('recipe');
    return this.work();
  }

  keep() { return this.land && { params: this.params, land: this.land }; }

  async work() {
    if (this.working) return this.working;
    this.working = (async () => {
      while (this.goal) {
        const goal = this.doing = this.goal, { params, state, step } = goal;
        this.goal = null;
        const job = state ? this.grower.ask('dress', { params, height: state.height, cover: state.cover }) : this.grower.ask('grow', { params, step });
        const [island] = await Promise.all([job, goal.rise ? this.sink() : null]);
        // A newer wish overtakes this one, unless a slider is on the move: then every draft is worth showing.
        if (this.goal && step === 1) { this.goal.before ??= goal.before; this.goal.rise ||= goal.rise; continue; }
        this.take(island, goal);
      }
    })().finally(() => { this.working = this.doing = null; });
    return this.working;
  }

  take(island, { params, state, step, rise, before, key }) {
    const { world } = this, now = world.time, old = this.natural, fresh = !this.land;
    if (this.stroke) this.end();
    this.land = state || { height: island.height, cover: island.cover, wild: island.cover.slice(), placed: [], edited: false };
    this.natural = new Map(island.items.map(o => {
      // On an island that rises everything sprouts in turn as it leaves the water; on one that changes only what is new.
      o.born = rise ? now + .75 + .9 * Math.random() + Math.max(24 - o.y, 0) * .02 : old.get(o.key)?.born ?? (fresh ? -9 : now + Math.random() * .3);
      return [o.key, o];
    }));
    world.setIsland({ ...island, height: this.land.height, cover: this.land.cover, params });
    this.draft = step > 1;
    this.settleItems();
    if (this.land.placed.length) this.reshore(); // waves part around stones that hands have set
    if (rise) this.climb(); else if (!this.motion) world.sunk = 0;
    if (before) this.remember({ land: this.land, params }, before, key);
    this.changed('land');
  }

  remember(after, before, key) {
    const last = this.history.done.at(-1), at = performance.now() / 1000, redo = () => this.restore(after);
    if (last && last.key === key && at - last.at < GAP) { Object.assign(last, { redo, at }); return; } // arrow keys on a slider
    const bytes = before.land === after.land ? 200 : before.land.height.byteLength + before.land.cover.byteLength * 2;
    this.history.push({ key, at, bytes, undo: () => this.restore(before), redo });
  }

  // ---------------------------------------------------------------- rising and sinking

  /** The old island goes under. Resolves when it has gone. */
  sink() {
    const deep = this.land ? this.tallest() + 16 : 0;
    if (this.world.sunk >= deep) return null;
    return new Promise(done => { this.motion = { from: this.world.sunk, to: deep, t: 0, seconds: .75, ease: t => t * t, done }; });
  }

  climb() {
    const deep = this.tallest() + 16;
    this.world.sunk = deep;
    this.motion = { from: deep, to: 0, t: 0, seconds: 2.1, ease: t => 1 - (1 - t) ** 3 };
  }

  tallest() { let top = 0; for (const v of this.land.height) if (v > top) top = v; return top - this.params.sea; }

  update(dt) {
    const m = this.motion;
    if (!m) return;
    m.t = Math.min(m.t + dt / m.seconds, 1);
    this.world.sunk = m.from + (m.to - m.from) * m.ease(m.t);
    if (m.t >= 1) { this.motion = null; m.done?.(); }
  }

  // ---------------------------------------------------------------- strokes

  /** Starts a stroke. The land as it was stays at hand: the pointer keeps pointing at it, and undo returns to it. */
  begin(tool) {
    if (!this.land || this.busy || this.motion) return false;
    const { height, cover, placed } = this.land;
    this.stroke = { tool, height: height.slice(), cover: cover.slice(), placed, cells: null, maps: { height: false, cover: false }, wait: 0 };
    return true;
  }

  dab(brush, dt) {
    const { stroke, land, world } = this;
    if (!stroke) return;
    const done = dab(stroke.tool, this.ground, { ...brush, wild: land.wild }, dt);
    if (!done) return;
    stroke.cells = around(stroke.cells, done.cells);
    stroke.maps.height ||= done.height;
    stroke.maps.cover ||= done.cover;
    world.touch(done.cells, done);
    if (done.height) {
      this.shade(done.cells);
      for (const o of world.plants.items) if (Math.abs(o.x - brush.x) < brush.radius + 4 && Math.abs(o.z - brush.z) < brush.radius + 4) o.y = this.ground.heightAt(o.x, o.z);
      this.reshore();
    }
    if (stroke.tool === 'erase') this.clear(brush);
    // Plants come and go a few times a second while the brush is down.
    if ((stroke.wait += dt) > .14) { stroke.wait = 0; this.replant(done.cells); }
  }

  shade(cells) {
    const wide = widen(cells, SHADED);
    relief(this.land.height, this.world.slope, wide);
    this.world.touchSlope(wide);
  }

  /** Takes away what hands have placed under the eraser; what grew by itself goes with the cover. */
  clear({ x, z, radius }) {
    const left = this.land.placed.filter(o => Math.hypot(o.x - x, o.z - z) > radius * .9);
    if (left.length !== this.land.placed.length) this.land.placed = left;
  }

  /** Sets one item down. */
  place(kind, x, z, scale) {
    const { land, world } = this, y = this.ground.heightAt(x, z);
    const o = item(kind, x, y, z, scale, Math.random() * 6.28, kind === 'palm' ? .06 + Math.random() * .3 : 0, Math.random(), Math.floor(Math.random() * SPECIES[kind].shapes));
    if (kind === 'palm') { const [, dx, dz] = this.ground.shoreAt(x, z); o.yaw = Math.atan2(dz, dx) + Math.random() - .5; } // palms lean to the sea
    o.born = world.time;
    land.placed = [...land.placed, o];
    if (this.stroke) this.stroke.cells = around(this.stroke.cells, widen([clamp(Math.floor((x + WORLD / 2) / CELL), 0, GRID - 1), clamp(Math.floor((z + WORLD / 2) / CELL), 0, GRID - 1), 1, 1], 6));
    this.settleItems();
    if (kind === 'stone' || kind === 'stack') this.reshore();
    return o;
  }

  end() {
    const { stroke, land } = this;
    this.stroke = null;
    if (!stroke?.cells) return;
    const { cells, maps, placed } = stroke, now = land.placed, patches = [];
    for (const [map, channels] of [['height', 1], ['cover', 4]]) if (maps[map]) patches.push({ map, channels, old: cut(stroke[map], channels, cells), own: cut(land[map], channels, cells) });
    land.edited = true;
    this.replant(cells);
    if (maps.height) { this.stale = around(this.stale, cells); this.reshore(); }
    const back = (side, items) => () => {
      if (this.stroke) this.end();
      for (const p of patches) paste(this.land[p.map], p.channels, cells, p[side]);
      this.land.placed = items;
      this.world.touch(cells, maps);
      if (maps.height) { this.shade(cells); this.stale = around(this.stale, cells); }
      this.replant(cells);
      this.reshore();
      this.changed('edit');
    };
    this.history.push({ bytes: patches.reduce((sum, p) => sum + p.old.byteLength + p.own.byteLength, 400), undo: back('old', placed), redo: back('own', now) });
    this.changed('edit');
  }

  /** Lets nature look again at a patch of ground: plants that fit it stay where they are, others go, new ones sprout. */
  replant(cells) {
    const box = inFeet(cells), now = this.world.time, found = new Map(scatter(this.ground, this.params, box).map(o => [o.key, o]));
    for (const [key, o] of this.natural) {
      if (o.x < box[0] || o.x >= box[2] || o.z < box[1] || o.z >= box[3]) continue;
      if (found.has(key)) { found.get(key).born = o.born; } else this.natural.delete(key);
    }
    for (const [key, o] of found) { if (o.born < -8) o.born = this.natural.has(key) ? o.born : now; this.natural.set(key, o); }
    this.settleItems();
  }

  /** The list to draw: nature gives way to what hands have placed, and nothing that needs dry land stands under water. */
  settleItems() {
    const { ground, land: { placed } } = this, room = o => SPECIES[o.kind].room * o.scale;
    for (const o of placed) o.y = ground.heightAt(o.x, o.z);
    const mine = placed.filter(o => !SPECIES[o.kind].dry || o.y > ground.sea + .2);
    this.world.plants.items = placed.length
      ? [...this.natural.values()].filter(o => mine.every(p => Math.abs(p.x - o.x) > 20 || Math.hypot(p.x - o.x, p.z - o.z) > (room(p) + room(o)) * .8)).concat(mine)
      : [...this.natural.values()];
  }

  /** Has the shoreline drawn anew off the page, as often as the worker keeps up. */
  async reshore() {
    if (this.shoring) { this.again = true; return; }
    this.shoring = true;
    try {
      do {
        this.again = false;
        const land = this.land, sea = this.params.sea, { shore } = await this.grower.ask('shore', { height: land.height, sea });
        if (land !== this.land || sea !== this.params.sea) continue;
        this.world.setShore(shore, collars(standing(this.world.plants.items, sea)));
        if (this.stale && !this.again) { const cells = this.stale; this.stale = null; this.replant(cells); }
      } while (this.again);
    } finally { this.shoring = false; }
  }

  // ---------------------------------------------------------------- undo and redo

  get canUndo() { return this.history.done.length > 0; }
  get canRedo() { return this.history.undone.length > 0; }

  undo() { this.step('done', 'undone', 'undo'); }
  redo() { this.step('undone', 'done', 'redo'); }

  step(from, to, action) {
    if (this.stroke) this.end();
    if (this.busy || this.motion || !this.history[from].length) return;
    const entry = this.history[from].pop();
    this.history[to].push(entry);
    entry[action]();
    this.changed('edit');
  }

  // ---------------------------------------------------------------- keeping

  /** Everything needed to bring this island back, for the browser's own storage. */
  pack() {
    const { height, cover, wild, placed, edited } = this.land;
    return { params: this.params, land: edited ? { height, cover, wild, placed: placed.map(o => ({ ...o, born: -9 })), edited } : null };
  }

  /** The first island: a kept one or one grown from a recipe. */
  open({ params, land }) {
    this.params = { ...DEFAULTS, ...params };
    this.goal = { params: this.params, reshapes: !land, step: 1, rise: false, state: land || null, before: null };
    return this.work();
  }
}
