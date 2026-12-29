// Hands on the island: the tools, the brush under the pointer, and how mouse, fingers and keys move the camera.
import { Ground, WORLD } from './island.js';
import { clamp, feet, lerp } from './math.js';
import { SPECIES } from './scatter.js';
import { TOOLS } from './tools.js';

const TAP = .07; //     seconds of work that even the shortest press does
const WAIT = 85; //     ms in which a second finger may still turn a touch into a camera move
const SLIP = 7; //      px a press may wander and still count as a tap
const TWICE = 340; //   ms between the taps of a double-click
const SIDES = 72;

/**
 * `ring` is the drawing over the picture: { halo, pen, faint, dash, mark } paths; `note` the label at the pointer.
 * `changed()` hears when the tool changes; `keys` are the shortcuts that belong to the page.
 */
export function createEditor({ canvas, world, studio, ring, note, changed, keys = {} }) {
  const { camera } = world;
  const options = { size: .58, strength: .5, density: .5, scale: .42, lift: 45 };
  const pointer = { x: 0, y: 0, over: false, touch: false, shift: false };
  const fingers = new Map(), held = new Set();
  let tool = 'look', drag = null, brush = null, pinch = null, home = null, spot = null, lastTap = { at: -1e9, x: 0, y: 0 }, trouble = null, turned = 0;

  // A brush is a share of the picture, so that it feels the same at every zoom.
  const radius = () => clamp(.04 * 15 ** options.size * camera.pose.dist * camera.tanHalf, 5, 150);
  const sizeOf = kind => { const [lo, hi] = SPECIES[kind].sizes; return lerp(lo, hi, options.scale ** 1.6); };
  const isPlace = () => tool in SPECIES;
  /** The sliders of a tool in feet, where they stand for a length. */
  const measure = { size: () => radius() * 2, scale: () => (isPlace() ? sizeOf(tool) * SPECIES[tool].length : 0), lift: () => options.lift };

  const at = (x, y) => [x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2];
  const pick = (x, y, ground = world.ground) => (ground ? camera.pick(ground, ...at(x, y)) : null);

  function choose(next) {
    if (next === tool || !(next in TOOLS)) return;
    stop();
    tool = next;
    canvas.dataset.tool = tool === 'look' ? 'look' : 'brush';
    changed();
  }

  // ---------------------------------------------------------------- the brush

  function start() {
    const place = pick(pointer.x, pointer.y);
    if (!place) return;
    const named = TOOLS[tool], acts = (pointer.shift && named.swap) || tool;
    if (!studio.begin(acts)) return;
    const { height, cover } = studio.stroke, foot = world.ground.heightAt(place[0], place[2]);
    brush = {
      tool: acts, x: place[0], z: place[2], level: acts === 'cliff' ? Math.max(foot, world.ground.sea) : foot, age: 0, walked: 0,
      // The pointer keeps pointing at the land as it was, or the brush would climb towards the eye as the ground rises.
      ground: new Ground({ height, cover, shore: world.ground.shore, sea: world.ground.sea }),
    };
    if (acts in SPECIES) set(brush.x, brush.z);
  }

  function stop() {
    if (!brush) return;
    if (brush.age < TAP && !(brush.tool in SPECIES)) studio.dab(reach(), TAP - brush.age);
    brush = null;
    studio.end();
  }

  const reach = (more = {}) => ({ x: brush.x, z: brush.z, radius: radius(), strength: options.strength, level: brush.level, lift: options.lift, ...more });

  function work(dt) {
    const next = pick(pointer.x, pointer.y, brush.ground), from = [brush.x, brush.z], to = next ? [next[0], next[2]] : from;
    const way = Math.hypot(to[0] - from[0], to[1] - from[1]);
    brush.age += dt;
    if (brush.tool in SPECIES) {
      [brush.x, brush.z] = to;
      strew(way);
      return;
    }
    // Fast moves are cut into short ones, so that a stroke never turns into a row of dots.
    const steps = clamp(Math.ceil(way / (radius() * .3)), 1, 16);
    for (let i = 1; i <= steps; i++) {
      const x = lerp(from[0], to[0], i / steps), z = lerp(from[1], to[1], i / steps), dx = x - brush.x, dz = z - brush.z;
      Object.assign(brush, { x, z });
      studio.dab(reach({ dx, dz }), dt / steps);
    }
  }

  // ---------------------------------------------------------------- placing

  const spread = () => clamp(SPECIES[tool].room * sizeOf(tool) * 3 + 3, 3, 64);

  /** Why an item cannot stand here, or null if it can. */
  function objection(kind, x, z, scale) {
    const { ground } = world, foot = ground.heightAt(x, z), room = SPECIES[kind].room * scale;
    if (Math.max(Math.abs(x), Math.abs(z)) > WORLD / 2 - 20) return 'Too far out';
    if (SPECIES[kind].dry && foot < ground.sea + .8) return `${TOOLS[kind].label}s need dry land`.replace('Bushs', 'Bushes');
    if (SPECIES[kind].dry && ground.levelAt(x, z) < .62) return 'Too steep here';
    for (const o of world.plants.items) {
      const gap = (room + SPECIES[o.kind].room * o.scale) * .82;
      if (Math.abs(o.x - x) < gap && Math.hypot(o.x - x, o.z - z) < gap && placedOrSolid(o, kind)) return 'Something stands here';
    }
    return null;
  }
  // Small wild plants make way; whatever hands have set down, and all that is big, does not.
  const placedOrSolid = (o, kind) => !o.key || ['tree', 'palm', 'stack'].includes(o.kind) || (o.kind === 'stone' && o.scale > 2) || o.kind === kind;

  function set(x, z) {
    const scale = sizeOf(brush.tool) * lerp(.86, 1.16, Math.random());
    trouble = objection(brush.tool, x, z, scale * .9);
    if (!trouble) studio.place(brush.tool, x, z, scale);
    return !trouble;
  }

  function strew(way) {
    brush.walked += way;
    const gap = Math.max(SPECIES[brush.tool].room * sizeOf(brush.tool), .5) * lerp(4.6, 1.1, options.density);
    for (let tries = 0; brush.walked > gap && tries < 6; tries++) {
      brush.walked -= gap;
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * spread() * .9;
      set(brush.x + Math.cos(a) * r, brush.z + Math.sin(a) * r);
    }
    brush.walked = Math.min(brush.walked, gap);
  }

  // ---------------------------------------------------------------- the camera

  const turn = (dx, dy) => { camera.orbit(dx / canvas.clientHeight * 2.5, dy / canvas.clientHeight * 2); turned += Math.hypot(dx, dy); };
  const slide = (dx, dy) => camera.pan(dx / canvas.clientHeight, dy / canvas.clientHeight);

  /** Goes close to a spot, and back again the second time. */
  function visit(place) {
    if (home) { camera.fly(home, studio.calm ? .01 : 1.7); home = null; return; }
    if (!place) return;
    home = { ...camera.goal };
    camera.fly({ x: place[0], y: place[1] + 3, z: place[2], dist: clamp(camera.pose.dist * .22, 34, 84), pitch: clamp(camera.pose.pitch, .16, .40) }, studio.calm ? .01 : 1.9);
  }

  function grip() {
    const [a, b] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, far: Math.max(Math.hypot(b.x - a.x, b.y - a.y), 12), angle: Math.atan2(b.y - a.y, b.x - a.x) };
  }

  // ---------------------------------------------------------------- pointers

  function down(e) {
    if (!world.ground) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture?.(e.pointerId);
    track(e);
    if (e.pointerType === 'touch') {
      fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (fingers.size === 2) {
        // A stroke that began by accident a moment ago is taken back.
        const slipped = brush && brush.age < .25;
        stop();
        if (slipped) studio.undo();
        drag = null;
        pinch = grip();
        return;
      }
      if (fingers.size > 2) return;
    }
    if (drag) return;
    const looks = tool === 'look' || e.button === 2 || e.button === 1;
    const mode = !looks ? 'wait' : e.button === 1 || e.shiftKey ? 'move' : 'turn';
    drag = { id: e.pointerId, mode, x: e.offsetX, y: e.offsetY, from: [e.offsetX, e.offsetY], at: performance.now(), far: 0 };
    if (mode === 'wait' && e.pointerType !== 'touch') { drag.mode = 'brush'; start(); }
    canvas.dataset.drag = drag.mode;
  }

  function track(e) {
    Object.assign(pointer, { x: e.offsetX, y: e.offsetY, over: true, touch: e.pointerType === 'touch', shift: e.shiftKey });
  }

  function move(e) {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pinch && fingers.size >= 2) {
      const now = grip();
      slide(now.x - pinch.x, now.y - pinch.y);
      camera.zoom(pinch.far / now.far, pick(now.x, now.y));
      camera.goal.yaw += now.angle - pinch.angle - Math.round((now.angle - pinch.angle) / Math.PI / 2) * Math.PI * 2;
      pinch = now;
      return;
    }
    if (!drag || drag.id === e.pointerId) track(e);
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
    drag.far = Math.max(drag.far, Math.hypot(e.offsetX - drag.from[0], e.offsetY - drag.from[1]));
    Object.assign(drag, { x: e.offsetX, y: e.offsetY });
    if (drag.mode === 'turn') { if (drag.far > 2) turn(dx, dy); } else if (drag.mode === 'move') slide(dx, dy);
    else if (drag.mode === 'wait' && drag.far > SLIP) { drag.mode = 'brush'; start(); }
  }

  function up(e) {
    fingers.delete(e.pointerId);
    if (pinch) { if (fingers.size < 2) pinch = null; if (fingers.size) return; }
    if (drag?.id !== e.pointerId) return;
    const { mode, far, at: since } = drag, now = performance.now();
    drag = null;
    delete canvas.dataset.drag;
    if (e.type === 'pointercancel') { stop(); return; }
    if (mode === 'wait') start(); // a tap with a brush
    if (mode === 'wait' || mode === 'brush') stop();
    else if (mode === 'turn' && tool === 'look' && far < SLIP && now - since < 320) {
      const near = Math.hypot(e.offsetX - lastTap.x, e.offsetY - lastTap.y) < 26;
      if (near && now - lastTap.at < TWICE) { lastTap.at = -1e9; visit(pick(e.offsetX, e.offsetY)); } else lastTap = { at: now, x: e.offsetX, y: e.offsetY };
    }
    if (e.pointerType === 'touch' && !fingers.size) pointer.over = false;
  }

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (!drag) pointer.over = false; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const lines = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1;
    camera.zoom(Math.exp(clamp(e.deltaY * lines, -240, 240) * (e.ctrlKey ? .009 : .0016)), pick(e.offsetX, e.offsetY));
  }, { passive: false });

  // ---------------------------------------------------------------- keys

  const MOVES = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', q: 'spin', e: 'unspin', '+': 'in', '=': 'in', '-': 'out', _: 'out' };
  addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pointer.shift = e.shiftKey;
    if (e.target.matches?.('input[type=number]')) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (key === 'z' || key === 'y')) {
      e.preventDefault();
      if (key === 'y' || e.shiftKey) studio.redo(); else studio.undo();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches?.('input') && key.startsWith('Arrow')) return; // they move the slider in focus
    if (key in MOVES) { held.add(MOVES[key]); e.preventDefault(); return; }
    if (key === 'Escape') { choose('look'); return; }
    if (key === '[' || key === ']') { nudge(key === ']' ? .06 : -.06); return; }
    // Tools that share a key take turns.
    const row = Object.keys(TOOLS).filter(id => TOOLS[id].key === e.key);
    if (row.length) { choose(row[(row.indexOf(tool) + 1) % row.length]); return; }
    keys[key]?.();
  });
  addEventListener('keyup', e => { pointer.shift = e.shiftKey; held.delete(MOVES[e.key.length === 1 ? e.key.toLowerCase() : e.key]); });
  addEventListener('blur', () => { held.clear(); pointer.shift = false; });

  /** Makes the brush, or the thing to place, larger or smaller. */
  function nudge(by) {
    const name = isPlace() ? 'scale' : 'size';
    options[name] = clamp(options[name] + by);
    changed();
  }

  function steer(dt) {
    if (!held.size) return;
    const h = canvas.clientHeight, on = name => (held.has(name) ? 1 : 0), quick = dt * h * .75;
    const x = on('left') - on('right'), y = on('up') - on('down'), spin = on('unspin') - on('spin'), zoom = on('out') - on('in');
    if (x || y) slide(x * quick, y * quick);
    if (spin) turn(spin * quick, 0);
    if (zoom) camera.zoom(Math.exp(zoom * dt * 1.5));
  }

  // ---------------------------------------------------------------- what the brush looks like

  /** A pen circle on the land: slightly out of round, its end running a little past its start. Returns [visible, hidden behind a hill]. */
  function circle(x, z, r) {
    const { ground } = world, m = camera.matrix, w = canvas.clientWidth, h = canvas.clientHeight, eye = camera.eye, seen = [], hidden = [];
    let last = null;
    for (let i = 0; i <= SIDES * 1.04; i++) {
      const a = i / SIDES * Math.PI * 2 + .6, s = r * (1 + .016 * Math.sin(a * 2 + 1.3) + .009 * Math.sin(a * 5 + 4) + .05 * (i / SIDES - .5) * (r > 2 ? 1 : 0));
      const px = x + Math.cos(a) * s, pz = z + Math.sin(a) * s, py = Math.max(ground.heightAt(px, pz), ground.sea) + .25 + camera.pose.dist * .0012;
      const q = m[3] * px + m[7] * py + m[11] * pz + m[15];
      if (q < camera.near) { last = null; continue; }
      const sx = ((m[0] * px + m[4] * py + m[8] * pz + m[12]) / q * .5 + .5) * w, sy = (.5 - (m[1] * px + m[5] * py + m[9] * pz + m[13]) / q * .5) * h;
      let behind = false;
      for (let k = 1; k < 9 && !behind; k++) { const t = 1 - k * .045, y = eye[1] + (py - eye[1]) * t; behind = ground.heightAt(eye[0] + (px - eye[0]) * t, eye[2] + (pz - eye[2]) * t) > y + 1.2; }
      const line = behind ? hidden : seen, point = `${sx.toFixed(1)} ${sy.toFixed(1)}`;
      if (last && last.line === line) line.push(`L${point}`); else { line.push(last ? `M${last.point}L${point}` : `M${point}`); }
      last = { line, point };
    }
    return [seen.join(''), hidden.join('')];
  }

  function screenAt(x, y, z) {
    const m = camera.matrix, q = m[3] * x + m[7] * y + m[11] * z + m[15];
    return q < camera.near ? null : [((m[0] * x + m[4] * y + m[8] * z + m[12]) / q * .5 + .5) * canvas.clientWidth, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / q * .5) * canvas.clientHeight];
  }

  function draw() {
    const shows = tool !== 'look' && world.ground && pointer.over && !pinch && !studio.motion && (!drag || drag.mode === 'brush' || drag.mode === 'wait') && spot;
    ring.root.style.visibility = shows ? 'visible' : 'hidden';
    note.hidden = !shows;
    if (!shows) return;
    const [x, , z] = spot, { ground } = world, acts = (pointer.shift && TOOLS[tool].swap) || tool, place = isPlace();
    const [seen, hidden] = circle(x, z, place ? spread() : radius());
    ring.halo.setAttribute('d', seen);
    ring.pen.setAttribute('d', seen);
    ring.faint.setAttribute('d', hidden);
    ring.dash.setAttribute('d', place ? circle(x, z, Math.max(SPECIES[tool].room * sizeOf(tool), .3)).join('') : '');
    const y = Math.max(ground.heightAt(x, z), ground.sea), middle = screenAt(x, y, z), mark = TOOLS[brush?.tool || acts].sign;
    ring.mark.style.display = mark && middle ? '' : 'none';
    if (mark && middle) {
      ring.mark.setAttribute('transform', `translate(${middle[0].toFixed(1)} ${(middle[1] - 14).toFixed(1)})`);
      for (const path of ring.mark.children) path.setAttribute('d', mark);
    }
    if (!drag) trouble = place ? objection(tool, x, z, sizeOf(tool) * .9) : null;
    const height = ground.heightAt(x, z) - ground.sea, text = trouble || (height >= 0 ? `${feet(height)} above sea` : `${feet(-height)} deep`);
    if (note.textContent !== text) note.textContent = text;
    note.classList.toggle('no', !!trouble);
    const [w, h] = [note.offsetWidth, note.offsetHeight], left = clamp(pointer.x + (pointer.touch ? -w / 2 : 16), 6, canvas.clientWidth - w - 6), top = clamp(pointer.y + (pointer.touch ? -76 : 14), 6, canvas.clientHeight - h - 6);
    note.style.transform = `translate(${left.toFixed(0)}px, ${top.toFixed(0)}px)`;
  }

  return {
    options, measure, choose, visit, stop, nudge, draw,
    get tool() { return tool; },
    get turned() { return turned; },
    get active() { return !!(drag || pinch || brush || held.size || camera.flight); },
    forgetHome() { home = null; },
    /** Before a frame is drawn: carries on with whatever is held down. */
    update(dt) {
      steer(dt);
      if (drag?.mode === 'wait' && performance.now() - drag.at > WAIT) { drag.mode = 'brush'; start(); }
      if (brush) {
        work(dt);
        spot = [brush.x, 0, brush.z];
      } else spot = tool !== 'look' && pointer.over ? pick(pointer.x, pointer.y) : null;
    },
  };
}
