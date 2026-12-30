// Brings the controls in index.html to life. The markup says what each of them is for; a few listeners on the whole page serve them all.
import { icon } from './icons.js';
import { DEFAULTS } from './island.js';
import { clock, PALETTES } from './light.js';
import { clamp, feet } from './math.js';
import { SETS, shiftHint, TOOLS } from './tools.js';
import { LOOK } from './world.js';

const READS = {
  feet,
  clock,
  percent: v => `${Math.round(v * 100)}%`,
  tide: v => (Math.abs(v) < .25 ? 'as grown' : `${v > 0 ? '+' : ''}${feet(v)}`),
};
const AIR = 8; // px between the bubble and what it explains

const name = button => button.getAttribute('aria-label') || button.textContent.trim();

/** `deeds` are the things a button can do, by the name in its data-do. */
export function createUi({ world, studio, editor, store, actions }) {
  const $ = selector => document.querySelector(selector), all = selector => [...document.querySelectorAll(selector)];
  const page = $('#ui'), hand = $('#hand'), island = $('#island'), settings = $('#settings'), bubble = $('#bubble'), peek = $('#peek'), { seed } = island.elements;

  // ---------------------------------------------------------------- what the markup leaves out

  $('#tools').innerHTML = `<div><button type="button" data-do="hold" value="look" data-icon="look">Look</button>${Object.entries(SETS).map(([set, tools]) =>
    `<section aria-label="${set}"><h2>${set}</h2>${Object.keys(tools).map(id => `<button type="button" data-do="hold" value="${id}" data-icon="${id}">${TOOLS[id].label}</button>`).join('')}</section>`).join('')}</div>`;
  const tools = Object.fromEntries(all('#tools button').map(button => {
    const { hint, key } = TOOLS[button.value];
    Object.assign(button.dataset, { why: hint, key });
    return [button.value, button];
  }));
  $('#palettes').insertAdjacentHTML('beforeend', Object.entries(PALETTES).map(([id, { label, land, sea }]) =>
    `<label style="--sea:${sea[5][1]};--land:${land.LEAF};--sand:${land.SAND}"><input type="radio" name="palette" value="${id}" /><span></span>${label}</label>`).join(''));
  for (const node of all('[data-icon]')) node.insertAdjacentHTML(node.matches('summary') ? 'beforeend' : 'afterbegin', icon(node.dataset.icon));
  const full = $('[data-do="full"]');
  full.hidden = !document.fullscreenEnabled && !window.frameElement;

  // ---------------------------------------------------------------- sliders

  /** Where the value of a slider lives: `get` reads it, `put` changes it (`moving` until the slider is let go), `start` is where it began. */
  const sources = {
    land: { get: key => studio.params[key], put: (key, v, moving) => studio.set({ [key]: v }, { live: moving }), start: DEFAULTS },
    look: { get: key => world.look[key], put: (key, v) => actions.look({ [key]: v }), start: LOOK },
    tool: { get: key => editor.options[key], put: (key, v) => { editor.options[key] = v; }, start: { ...editor.options }, says: key => editor.measure[key]?.() },
  };
  const sliders = all('#ui input[type="range"]'), fittings = all('#hand input');
  for (const slider of sliders) slider.after(document.createElement('output'));

  /** Shows the value a slider stands for, and touches the page only where that is news. */
  function show(slider) {
    const { name: key, min, max, dataset } = slider, source = sources[dataset.of], value = source.get(key), text = READS[dataset.as](source.says?.(key) ?? value);
    if (slider.valueAsNumber !== value) slider.value = value;
    if (slider.shown !== value) { slider.shown = value; slider.style.setProperty('--at', (value - min) / (max - min)); }
    if (slider.said !== text) { slider.said = text; slider.nextElementSibling.textContent = text; slider.setAttribute('aria-valuetext', text); }
  }
  function put(slider, value, moving) {
    sources[slider.dataset.of].put(slider.name, value, moving);
    show(slider);
  }
  /** Back to where it was at the start. */
  function home(slider) { put(slider, sources[slider.dataset.of].start[slider.name], false); }

  function plantSeed() {
    const wish = clamp(Math.round(seed.valueAsNumber || 0), 0, 999999);
    seed.value = wish;
    if (wish !== studio.params.seed) actions.grow(wish);
  }

  page.addEventListener('input', ({ target }) => { if (target.type === 'range') put(target, target.valueAsNumber, true); });
  page.addEventListener('change', ({ target }) => {
    if (target.type === 'range') put(target, target.valueAsNumber, false);
    else if (target.name === 'palette') actions.look({ palette: target.value });
    else if (target === seed) plantSeed();
  });
  page.addEventListener('dblclick', ({ target }) => { if (target.type === 'range') home(target); });
  page.addEventListener('keydown', event => { if (event.target.type === 'range' && event.key === 'Backspace') home(event.target); });
  page.addEventListener('submit', event => event.preventDefault());

  // ---------------------------------------------------------------- buttons

  const deeds = {
    hold: id => editor.choose(id),
    view: id => actions.view(id),
    undo: () => studio.undo(),
    redo: () => studio.redo(),
    grow: () => actions.grow(),
    reset: () => actions.reset(),
    picture: () => actions.picture(),
    full: () => actions.full(),
    hide: () => hide(true),
    unfold: () => { unfold(!island.classList.contains('open')); store.set('open', island.classList.contains('open')); },
    greeted: () => { $('#hello').hidden = true; store.set('greeted', true); },
    async share(_, button) {
      const text = button.lastChild, was = text.data;
      if (button.disabled) return;
      button.disabled = true;
      text.data = await actions.share() ? 'Link copied' : 'Not allowed';
      setTimeout(() => { text.data = was; button.disabled = false; }, 1500);
    },
  };
  page.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-do]');
    if (button) deeds[button.dataset.do](button.value, button);
  });

  function unfold(on) {
    island.classList.toggle('open', on);
    settings.inert = !on;
    $('[data-do="unfold"]').setAttribute('aria-expanded', on);
  }
  function hide(on) {
    page.classList.toggle('away', on);
    page.inert = on;
    peek.hidden = !on;
    quiet();
    if (on) editor.choose('look');
  }
  peek.addEventListener('click', () => hide(false));

  for (const fold of all('details')) {
    fold.open = store.get(`fold.${fold.id}`, fold.open);
    fold.addEventListener('toggle', () => store.set(`fold.${fold.id}`, fold.open));
  }

  // ---------------------------------------------------------------- the bubble that explains a button

  function quiet() { bubble.hidden = true; }
  function explain(target) {
    const button = target.closest?.('button');
    if (!button || button === peek) { quiet(); return; }
    const [what, key, why] = bubble.children;
    what.textContent = name(button);
    key.textContent = button.dataset.key || '';
    why.textContent = button.dataset.why || '';
    // A button that already says all there is to say needs no bubble.
    if (!key.textContent && !why.textContent && !button.hasAttribute('aria-label')) { quiet(); return; }
    bubble.hidden = false;
    const at = button.getBoundingClientRect(), sheet = button.closest('.sheet').getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = bubble;
    const across = clamp((at.left + at.right - w) / 2, AIR, innerWidth - w - AIR), beside = clamp((at.top + at.bottom - h) / 2, AIR, innerHeight - h - AIR);
    const places = [[sheet.right + AIR, beside], [across, at.bottom + AIR], [across, at.top - AIR - h]];
    const [x, y] = places.find(([left, top]) => left + w < innerWidth && top > 0 && top + h < innerHeight) || places[2];
    bubble.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  }
  page.addEventListener('pointerover', event => { if (event.pointerType === 'mouse') explain(event.target); });
  page.addEventListener('pointerleave', quiet);
  page.addEventListener('pointerdown', quiet);
  page.addEventListener('focusin', ({ target }) => { if (target.matches('button:focus-visible')) explain(target); });
  page.addEventListener('focusout', quiet);

  // ---------------------------------------------------------------- keeping up with the island

  let held = null;
  function refresh() {
    const { tool } = editor, { label, hint, uses = [] } = TOOLS[tool];
    if (held !== tool) {
      for (const id in tools) tools[id].setAttribute('aria-pressed', id === tool);
      if (held) tools[tool].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      held = tool;
      hand.hidden = !uses.length;
      [label, shiftHint(tool), hint].forEach((text, i) => { hand.firstElementChild.children[i].textContent = text; });
      for (const slider of fittings) slider.parentElement.hidden = !uses.includes(slider.name);
    }
    sliders.forEach(show);
    island.elements.palette.value = world.look.palette;
    if (document.activeElement !== seed) seed.value = studio.params.seed;
    full.setAttribute('aria-label', document.fullscreenElement || window.frameElement?.hasAttribute('data-expanded') ? 'Leave full screen' : 'Full screen');
    $('[data-do="undo"]').disabled = !studio.canUndo;
    $('[data-do="redo"]').disabled = !studio.canRedo;
  }

  document.addEventListener('fullscreenchange', refresh);
  unfold(store.get('open', innerWidth > 960 && innerHeight > 520));
  $('#hello').hidden = store.get('greeted', false);
  page.inert = false;
  refresh();

  return {
    refresh,
    toggle: () => hide(peek.hidden),
    /** Left and right end of the picture that no sheet covers, as shares of its width. */
    gap() {
      const rail = $('#tools').getBoundingClientRect(), panel = island.getBoundingClientRect();
      if (page.inert || rail.width > innerWidth / 2) return [0, 1]; // hidden, or a phone
      const left = rail.right / innerWidth, right = island.classList.contains('open') ? panel.left / innerWidth : 1;
      return right - left > .3 ? [left, right] : [0, 1];
    },
    /** The size of a brush follows the zoom, so its slider is read again before every picture. */
    frame() { if (TOOLS[held].uses?.includes('size')) show(hand.elements.size); },
  };
}
