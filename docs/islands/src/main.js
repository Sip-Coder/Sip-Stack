// Starts the page: compiles the shaders, opens the island of the last visit or grows one, and keeps the pictures coming.
import { viewpoints } from './camera.js';
import { createEditor } from './editor.js';
import { DEFAULTS } from './island.js';
import { PALETTES } from './light.js';
import { clamp } from './math.js';
import { keep, recall, store } from './store.js';
import { Studio } from './studio.js';
import { createUi } from './ui.js';
import { LOOK, World } from './world.js';

const PERIOD = 8.5; // seconds between two waves
const query = new URLSearchParams(location.search), $ = selector => document.querySelector(selector);
const canvas = $('#view'), veil = $('#veil p');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
const still = query.has('still'); // draws only when asked to; for tests and stills

function fail(text, error) {
  document.body.dataset.state = 'failed';
  veil.textContent = text;
  if (error) console.error(error);
}

/** Numbers and palette out of an address, as far as they make sense. */
function fromAddress(defaults) {
  const found = {};
  for (const key in defaults) {
    const text = query.get(key);
    if (text === null) continue;
    if (typeof defaults[key] !== 'number') { if (text in PALETTES) found[key] = text; } else if (text !== '' && Number.isFinite(+text)) found[key] = +text;
  }
  return found;
}

/** Waits for the driver to finish its shaders without blocking the page, where it can tell. */
async function compiled(programs) { while (programs.some(p => !p.done)) await new Promise(done => setTimeout(done, 25)); }

/**
 * Keeps the frame rate up by giving away resolution, and takes it back when there is time to spare. A size that
 * proved too much is not tried again.
 */
function createPace(world) {
  const LEAST = .5;
  let sum = 0, count = 0, calmly = 0, ceiling = 1;
  return ms => {
    if (ms > 400) return; // the page was away
    sum += ms;
    if (++count < 30 && sum < 1500) return;
    const mean = sum / count;
    sum = count = 0;
    let next = world.scale;
    if (mean > 23) {
      calmly = 0;
      ceiling = Math.max(next - .06, LEAST);
      next = clamp(next * clamp(Math.sqrt(17 / mean), .72, .94), LEAST, 1);
    } else if (mean < 17.6 && next < ceiling && ++calmly > 5) { calmly = 0; next = Math.min(next * 1.08, ceiling); }
    if (Math.abs(next - world.scale) > .01) { world.scale = next; world.resize(); }
  };
}

async function start() {
  let world;
  const forced = Object.fromEntries(['pixels', 'density', 'samples', 'shadow', 'coarse'].filter(k => query.has(k)).map(k => [k, +query.get(k)]));
  try {
    world = new World(canvas, { tier: query.get('tier') || (phone ? 'phone' : 'desktop'), ...forced });
  } catch (error) { fail('This view needs WebGL 2, which this browser or device does not offer.', error); return; }

  const recipe = fromAddress(DEFAULTS), kept = Object.keys(recipe).length || still ? null : await recall();
  Object.assign(world.look, LOOK, kept?.look, fromAddress(LOOK));
  if (!(world.look.palette in PALETTES)) world.look.palette = LOOK.palette;

  let ui = null, saving = 0;
  const save = () => {
    clearTimeout(saving);
    saving = setTimeout(() => { if (studio.busy || studio.stroke) save(); else keep({ ...studio.pack(), look: { ...world.look } }); }, 700);
  };
  const studio = new Studio(world, { calm, room: phone ? 2.6e7 : 9e7, changed: () => { ui?.refresh(); if (ui && !still) save(); } });

  // The worker grows land while the graphics driver compiles.
  try {
    await Promise.all([studio.open(kept || { params: recipe }), compiled(world.programs)]);
    world.finish();
    for (const program of world.programs) if (!program.locations) program.finish();
  } catch (error) { if (!world.gl.isContextLost()) fail('The island could not be painted on this device.', error); return; }

  const { camera } = world;
  /** A good place to stand. Views of the whole island step back until it fits, and centre it between the sheets on either side. */
  function viewpoint(id) {
    const { size } = studio.params, pose = viewpoints(world.ground, size)[id];
    if (id !== 'island' && id !== 'top') return pose;
    const wide = canvas.clientWidth, [left, right] = ui ? ui.gap() : [0, wide], half = camera.tanHalf * camera.aspect; // half the width of the picture, a foot away
    pose.dist = Math.max(pose.dist, size * .60 / half, size * .52 / (half * (right - left) / wide));
    const aside = (1 - (left + right) / wide) * half * pose.dist;
    pose.x += aside * Math.cos(pose.yaw);
    pose.z -= aside * Math.sin(pose.yaw);
    return pose;
  }
  const view = (id, seconds = 1.8) => { editor.forgetHome(); if (calm) camera.jump(viewpoint(id)); else camera.fly(viewpoint(id), seconds); };
  const actions = {
    view,
    look(change) { Object.assign(world.look, change); ui.refresh(); save(); },
    grow(seed = 1 + Math.floor(Math.random() * 9998)) {
      editor.stop();
      studio.set({ seed }, { rise: true, anew: true });
      view('island', 2.2);
    },
    reset() {
      editor.stop();
      Object.assign(world.look, LOOK);
      studio.set({ ...DEFAULTS }, { rise: true, anew: true });
      view('island', 2.2);
    },
    /** The whole screen, or where a phone keeps that to itself the whole page: Sip-Stack hides its tabs for a frame with data-expanded. */
    async full() {
      const frame = window.frameElement;
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (frame?.hasAttribute('data-expanded')) frame.removeAttribute('data-expanded');
      else try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { frame?.toggleAttribute('data-expanded', true); }
      ui.refresh();
    },
    picture() {
      world.render(0);
      canvas.toBlob(blob => {
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `island-${studio.params.seed}.png` });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 8000);
      });
    },
    /** Copies an address that grows this island again. What hands have changed stays behind. */
    async share() {
      const link = new URL(location.pathname, location.href), all = { ...DEFAULTS, ...LOOK }, now = { ...studio.params, ...world.look };
      link.searchParams.set('seed', now.seed);
      for (const key in all) if (now[key] !== all[key]) link.searchParams.set(key, typeof now[key] === 'number' ? +now[key].toFixed(3) : now[key]);
      try { await navigator.clipboard.writeText(link.href); return true; } catch { return false; }
    },
  };

  const part = selector => $(`#ring ${selector}`);
  const editor = createEditor({
    canvas, world, studio, note: $('#note'), changed: () => ui?.refresh(),
    ring: { root: $('#ring'), halo: part('> .halo'), pen: part('> .pen'), faint: part('.faint'), dash: part('.dash'), mark: part('.mark') },
    keys: { h: () => ui.toggle(), n: () => actions.grow(), p: actions.picture, f: actions.full },
  });
  ui = createUi({ world, studio, editor, store, actions });

  function tick(dt) {
    studio.update(dt);
    editor.update(dt);
    const speed = calm ? .4 : 1;
    world.time += dt * speed;
    world.beat += dt * speed / PERIOD;
    world.render(dt);
    editor.draw();
    ui.frame();
  }

  new ResizeObserver(() => { world.resize(); if (still) world.render(0); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fail('The graphics driver took the picture away. Painting it again…');
    setTimeout(() => location.reload(), 1500);
  });

  const island = viewpoint('island');
  if (still || calm) camera.jump(island);
  else { camera.jump({ ...island, dist: island.dist * 1.22, yaw: island.yaw - .32, pitch: island.pitch + .10 }); camera.fly(island, 3); }

  /** For tests: `shot` draws one picture of a given moment, `tick` moves time by hand. */
  window.islands = {
    world, studio, editor, ui, actions, viewpoint, tick,
    shot({ view: id, pose = {}, t = 12, look = {} } = {}) {
      Object.assign(world.look, look);
      Object.assign(world, { time: t, beat: t / PERIOD });
      if (id || pose) camera.jump({ ...(id ? viewpoint(id) : camera.goal), ...pose });
      world.render(0);
      world.render(0);
      return { w: world.scene.w, h: world.scene.h, error: world.gl.getError() };
    },
  };
  tick(0);
  document.body.dataset.state = 'ready';
  if (still) return;

  const pace = createPace(world);
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    if (world.gl.isContextLost()) return;
    tick(Math.min(ms / 1000, .1));
    if (!query.has('pixels')) pace(ms);
  });
}

start().catch(error => fail('The island could not be painted.', error));
