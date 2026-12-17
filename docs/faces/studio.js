import { createRig } from './rig.js';
import { createPortrait } from './portrait.js';
import { poses, groups, bones, duration, mix, sample } from './poses.js';
import { recover } from '../assets/sip-recover.js';

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const replay = $('replay'), time = $('time'), ghost = $('ghost');
const panel = document.querySelector('dialog');
const sliders = new Map();
let rig, portrait, pose = poses.neutral, animation, playing = false, paused = false;
let recovering = false;

async function failed(error) {
  if (recovering) return;
  recovering = true;
  $('notice').hidden = false;
  $('notice').textContent = 'Updating Faces…';
  if (!await recover('Faces', error, ['./studio.js', './rig.js', './studio.css'])) {
    $('notice').textContent = 'Faces could not load. Refresh to try again.';
  }
}

// Each glyph has the same silhouette, with its brows, eyes and mouth redrawn.
const eyes = 'M11 13v2m10-2v2';
const closed = 'M9 14q2 3 4 0m6 0q2 3 4 0';
const happy = 'M8 14q3-4 6 0m4 0q3-4 6 0';
const icons = {
  neutral: eyes + 'M12 21h8',
  smirk: eyes + 'M18 10l5-1M11 21q7 2 11-3',
  grin: happy + 'M9 19q7 2 14 0c-1 8-13 8-14 0Z',
  grimace: eyes + 'M8 10l5-2m6 0 5 2M10 20q6-3 12 0v3H10ZM14 20v3m4-3v3',
  shock: eyes + 'M8 10q2-3 5-2m6 0q3-1 5 2M12.8 22a3.2 4 0 1 0 6.4 0 3.2 4 0 1 0-6.4 0',
  tongue: closed + 'M9 18q2 5 5 4m5 0q3 0 4-4M14 20h5v4a2.5 2.5 0 0 1-5 0Z',
  laugh: happy + 'M9 18q7 2 14 0c-1 10-13 10-14 0ZM12 23q4-3 8 0',
  angry: eyes + 'M7 9l6 3m6 0 6-3M11 23q5-10 10 0Z',
  pout: eyes + 'M8 11l5-3m6 0 5 3M11 23q5-5 10 0',
  content: closed + 'M11 20q5 6 10 0',
};

function setupControls() {
  for (const [name, path] of Object.entries(icons)) {
    const button = document.createElement('button');
    button.dataset.preset = name;
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14"/><path d="${path}"/></svg>${name[0].toUpperCase() + name.slice(1)}`;
    button.onclick = () => choose(name);
    $('presets').append(button);
  }
  for (const [region, keys] of Object.entries({ ...groups, 'Head and gaze': bones })) {
    const block = document.createElement('fieldset');
    block.innerHTML = `<legend>${region}</legend>`;
    for (const key of keys) {
      const row = document.createElement('label');
      const caption = key.replace(/^(mouth|eye|brow)/, '').replace(/([A-Z])/g, ' $1').trim();
      row.textContent = caption[0].toUpperCase() + caption.slice(1);
      const input = document.createElement('input'), value = document.createElement('output');
      Object.assign(input, {type: 'range', min: bones.includes(key) ? -1 : 0, max: 1, step: .01,
        name: key, value: 0, title: key });
      input.setAttribute('aria-label', key);
      input.oninput = () => {
        const change = { [key]: input.valueAsNumber };
        if (key === 'tongueOut') change.jawOpen = Math.max(pose.jawOpen, change.tongueOut * .65);
        edit(change);
      };
      sliders.set(key, {input, value});
      row.append(input, value);
      block.append(row);
    }
    $('channels').append(block);
  }
  $('sliders').onclick = () => { stop(); updateSliders(); panel.showModal(); };
  $('close').onclick = () => panel.close();
  panel.onclick = e => {
    if (e.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientY < rect.top) panel.close();
  };
  $('overlay').onclick = () => {
    const show = $('overlay').getAttribute('aria-pressed') !== 'true';
    $('overlay').setAttribute('aria-pressed', String(show));
    $('tips').hidden = !show;
    rig.setOverlays(show);
  };
  $('reset').onclick = () => choose('neutral', true);
  replay.onclick = () => playing ? stop(true) : play();
  time.oninput = () => { stop(true); seek(time.valueAsNumber); };
  function motionSettings() {
    ghost.checked = !reduced.matches;
    ghost.disabled = reduced.matches;
    if (reduced.matches && playing) stop(true);
  }
  motionSettings();
  reduced.addEventListener('change', motionSettings);
  ghost.onchange = () => { if (paused) seek(time.valueAsNumber); };
}

function updateSliders() {
  for (const [key, {input, value}] of sliders) {
    input.valueAsNumber = pose[key];
    value.value = Math.round(100 * pose[key]);
  }
}

let highlighted;
function highlight(name) {
  if (highlighted === name) return;
  highlighted = name;
  for (const button of $('presets').children) {
    const active = button.dataset.preset === name;
    button.setAttribute('aria-pressed', String(active));
  }
}

function draw(next, cursor = null, expressionPose = next) {
  pose = next;
  rig.setPose(pose, cursor);
  portrait.follow(expressionPose);
  if (panel.open) updateSliders();
}

function edit(delta) {
  highlight(null);
  draw({...pose, ...delta});
}

function clock(seconds) {
  time.valueAsNumber = seconds;
  time.style.setProperty('--progress', 100 * seconds / duration + '%');
  $('elapsed').textContent = '0:' + String(Math.floor(seconds)).padStart(2, '0');
}

function stop(resume = false) {
  cancelAnimationFrame(animation);
  const wasPlaying = playing;
  paused = resume;
  playing = false;
  replay.setAttribute('aria-pressed', 'false');
  replay.querySelector('span').textContent = paused ? 'Resume replay' : 'Replay reference';
  $('symbol').setAttribute('d', 'M6 4 20 12 6 20Z');
  if (wasPlaying) rig.setPose(pose, null);
}

function choose(name, instant = false) {
  stop();
  clock(0);
  highlight(name);
  const from = pose, start = performance.now();
  const target = poses[name];
  if (instant || reduced.matches) return draw(target);
  portrait.follow(target);
  function transition(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / 285));
    pose = mix(from, target, progress);
    rig.setPose(pose, null);
    portrait.frame(pose);
    if (progress < 1) animation = requestAnimationFrame(transition);
  }
  animation = requestAnimationFrame(transition);
}

function seek(seconds) {
  const frame = sample(seconds, reduced.matches);
  clock(seconds);
  draw(frame.pose, ghost.checked && !reduced.matches ? frame.control : null, frame.expressionPose);
  highlight($('portrait').dataset.pose);
}

function play() {
  const start = performance.now() - (paused && time.valueAsNumber < duration ? time.valueAsNumber * 1000 : 0);
  cancelAnimationFrame(animation);
  portrait.preload();
  playing = true;
  paused = false;
  replay.setAttribute('aria-pressed', 'true');
  replay.querySelector('span').textContent = 'Pause replay';
  $('symbol').setAttribute('d', 'M6 4h4v16H6ZM14 4h4v16h-4Z');
  function step(now) {
    const t = Math.max(0, Math.min(duration, (now - start) / 1000));
    seek(t);
    if (t < duration) animation = requestAnimationFrame(step);
    else { stop(); highlight(null); }
  }
  animation = requestAnimationFrame(step);
}

async function init() {
  setupControls();
  portrait = createPortrait($('portrait'), $('match'), reduced, failed);
  [rig] = await Promise.all([
    createRig($('rig'), { onStart: () => stop(), onInput: edit, onError: failed }),
    portrait.ready,
  ]);
  choose('neutral', true);
  document.querySelector('main').inert = false;
  $('notice').hidden = true;
  document.body.dataset.ready = '';
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(true); });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) { cancelAnimationFrame(animation); rig.dispose(); }
  });
}
init().catch(failed);
