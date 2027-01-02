import { icon } from './icons.js';

const $ = id => document.getElementById(id);
const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
for (const node of all('[data-icon]')) icon(node,node.dataset.icon);

// Uni and Academy share 22 animal portraits. Scope the notes and palette
// to the appearance in a specific tab, even for identical geometry.
const collection = cast.map(row => ({
  ...row, key:row.tab + '/' + row.image.split('/').pop().replace('.webp',''),
  terms:[row.name,row.role,row.tab,row.location,row.look].join(' ').toLowerCase()
}));
const defaults = {light:'studio',palette:'original',detail:1,sheen:1};
const prefix = 'sip.upgrades.v1.';
const saved = new Map();
let local = true;
for (const entry of collection) {
  let data;
  try { data = localStorage.getItem(prefix + entry.key); }
  catch { local = false; break; }
  if (data) {
    try {
      const value = JSON.parse(data);
      if (value && typeof value === 'object') saved.set(entry.key,value);
    } catch { /* Skip only the malformed record. */ }
  }
}
const modeKey=prefix+'view';
const view={speed:1,mode:matchMedia('(max-width:600px)').matches?'upgrade':'split'};
try {
  const mode=localStorage.getItem(modeKey);
  if(['original','upgrade','split'].includes(mode))view.mode=mode;
} catch { /* Storage is optional. */ }
let current, study, stage, revision = 0;
let matches = collection, limit = 48;
const viewport = one('.viewport');
const loader = one('.load');
function edited(item) {
  return item && Object.keys(defaults).some(k => item[k] !== defaults[k]);
}
function status() {
  const hasNotes = study.memo || study.review;
  $('note-mark').hidden = !hasNotes;
  $('saved').textContent = !local ? 'Session only' : saved.has(current.key) ? 'Saved on this device' : 'Original stays intact';
  $('storage').textContent = local ? 'Auto-saved on this device' : 'Session only · export before leaving';
  $('export').disabled = !saved.size;
}
function save() {
  const changed = study.memo || study.review || edited(study);
  if (changed) saved.set(current.key,{...study});
  else saved.delete(current.key);
  if (local) {
    try {
      const id = prefix + current.key;
      if (changed) localStorage.setItem(id, JSON.stringify(study));
      else localStorage.removeItem(id);
    } catch { local = false; }
  }
  status();
}
function configure() {
  const {light,palette,detail,sheen} = study;
  const settings = {light,palette,detail,sheen,...view};
  viewport.dataset.light = settings.light;
  viewport.dataset.mode = settings.mode;
  for (const group of all('[data-setting]')) {
    for (const button of group.children) {
      button.setAttribute('aria-pressed',String((group.dataset.setting === 'review' ? study.review : settings[group.dataset.setting]) === button.value));
    }
  }
  for (const input of all('input[type=range]')) {
    const value = study[input.id];
    input.value = value;
    input.style.setProperty('--pct', (value * 50) + '%');
    input.previousElementSibling.value = Math.round(value*100) + '%';
  }
  stage?.configure(settings);
}
function adjust(key, value) {
  // Make an edit visible even while previewing the baseline alone.
  if (view.mode === 'original') view.mode = 'split';
  study[key] = value;
  save();
  configure();
}
for (const group of all('[data-setting]')) {
  group.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const key = group.dataset.setting;
    if (key === 'mode') {
      view.mode=button.value;
      try { localStorage.setItem(modeKey,view.mode); } catch { /* Session only. */ }
    }
    else if (key === 'review') { study.review = button.value; save(); }
    else { adjust(key,button.value); render(); return; }
    configure();
  };
}
for (const input of all('input[type=range]')) {
  input.oninput = () => adjust(input.id,input.valueAsNumber);
  input.onchange = () => render();
}
$('speed').onchange = () => { view.speed = Number($('speed').value); configure(); };
$('action').onchange = () => stage?.command('action:' + $('action').value);
$('reset').onclick = () => {
  Object.assign(study, defaults);
  if (view.mode === 'original') view.mode = 'split';
  save();
  configure();
  render();
};
$('notes').onclick = () => {
  $('entry').textContent = current.tab + ' · ' + current.name;
  const paired = {
    'Sip Equip/shots-34':'The two conversation guests take turns over 11.4 seconds. Try a shared table view to check the timing of each nod.',
    'Sip Equip/shots-35':'Compare the response with Conversation guest A. A shared table view could show both sides of the exchange.',
    'Sip Academy/pedia_uni-12':'Fern and Jo sit opposite one another in Academy. Check when the raised hand gives way to a listening nod.',
    'Sip Academy/pedia_uni-13':'Jo responds to Fern on a shared café cycle. A paired view could test whether the two eye lines meet.'
  };
  $('context').replaceChildren(...[current.look,current.anatomy,paired[current.key]].filter(Boolean).map(text => {
    const p = document.createElement('p');
    p.textContent = text;
    return p;
  }));
  $('memo').value = study.memo;
  $('notebook').showModal();
  $('memo').focus();
};
$('memo').oninput = () => { study.memo = $('memo').value; save(); };
$('notebook').onclose = () => render();
$('help').onclick = () => $('guide').showModal();
$('export').onclick = () => {
  const studies = collection.filter(row => saved.has(row.key)).map(({key,name,tab}) =>
    ({key,name,tab,...saved.get(key)}));
  const file = new Blob([JSON.stringify({version:1,studies},null,2)],{type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'sip-upgrades.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
};

function fillExpressions(api) {
  const box = $('hummin-expr');
  const pick = $('expr-pick');
  box.hidden = !api;
  if (!api) return;
  if (pick.options.length !== api.ids.length + 1) {
    pick.replaceChildren(new Option('Live idle', 'live'), ...api.ids.map(id => new Option(api.labels[id] || id, id)));
  }
  pick.value = api.mode;
  $('expr-cycle').setAttribute('aria-pressed', String(api.cycle));
}
function humminApi() { return stage?.humminExpression?.(); }
function settleExpression() {
  if (one('[data-do=toggle]')?.getAttribute('aria-label') === 'Play') stage?.command('step');
}
function paused() {
  return one('[data-do=toggle]')?.getAttribute('aria-label') === 'Play';
}
function chooseExpression(id) {
  const api = humminApi();
  if (!api) return;
  api.set(id, undefined, paused());
  settleExpression();
  fillExpressions(api);
}
$('expr-pick').onchange = () => chooseExpression($('expr-pick').value);
$('expr-prev').onclick = () => { const api = humminApi(); api?.prev(); if (api && paused()) api.set(api.mode, undefined, true); settleExpression(); fillExpressions(humminApi()); };
$('expr-next').onclick = () => { const api = humminApi(); api?.next(); if (api && paused()) api.set(api.mode, undefined, true); settleExpression(); fillExpressions(humminApi()); };
$('expr-live').onclick = () => chooseExpression('live');
$('expr-cycle').onclick = () => {
  const api = humminApi();
  if (!api) return;
  api.setCycle(!api.cycle);
  if(api.cycle && paused()) stage.command("toggle");
  if (api.cycle && api.mode === 'live') api.next();
  fillExpressions(api);
};

function report({playing,moving,action,actions,zoom,tool,angle,elapsed,wrists,preset,humminExpression}) {
  $('wrists').hidden=!wrists;
  for(const button of all('#wrists button'))
    button.setAttribute('aria-pressed',String(button.dataset.do===preset));
  for(const button of all('.angles [data-do^="angle:"]'))
    button.setAttribute('aria-pressed',String(button.dataset.do==='angle:'+angle));
  $('pose-time').value=playing?'Playing':('Paused at '+elapsed.toFixed(3)+' s');
  one('[data-do=advance]').disabled=!moving;
  $('motion').hidden = !moving;
  $('static').hidden = moving;
  const button = one('[data-do=toggle]');
  button.setAttribute('aria-label',playing ? 'Pause' : 'Play');
  icon(button, playing ? 'pause' : 'play');
  $('activity').textContent = actions ? '' : action;
  $('activity').hidden = Boolean(actions);
  $('action').hidden = !actions;
  fillExpressions(humminExpression);
  if (actions) {
    if (!$('action').options.length) $('action').replaceChildren(...actions.map(a => new Option(a,a)));
    $('action').value = action;
  }
  $('zoom').textContent = Number(zoom.toFixed(1)) + '×';
  for (const name of ['pan','rotate']) one('[data-do='+name+']').setAttribute('aria-pressed', String(tool === name));
}
for (const button of all('[data-do]')) button.onclick = () => {
  if(button.dataset.do.startsWith('wrist:') && view.mode!=='upgrade'){
    view.mode='upgrade';
    configure();
  }
  stage?.command(button.dataset.do);
};
function expand() {
  const wide = $('viewer').classList.toggle('expanded');
  icon($('expand'),wide ? 'collapse' : 'expand');
  const title = wide ? 'Exit expanded view' : 'Expand view';
  $('expand').title = title;
  $('expand').setAttribute('aria-label', title);
}
$('expand').onclick = expand;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('viewer').classList.contains('expanded')) expand();
});
function title(row) {
  const person = ['Human','Robot'].includes(row.kind);
  $('anatomy').hidden=!person;
  $('source').textContent = row.tab + '  /  ' + (row.location || row.role).split(' · ')[0];
  $('name').textContent = row.name;
  $('palette-title').textContent = row.kind === 'Human' ? 'Wardrobe' : 'Color treatment';
  for (const [selector,label] of [['portrait','Center'],['hands','Detail']]) {
    const button = one('[data-do='+selector+']');
    if (person) {
      button.textContent = selector === 'portrait' ? 'Face' : 'Hands';
      icon(button,selector === 'portrait' ? 'face' : 'hand');
    } else {
      button.textContent = label;
    }
  }
}

async function openStudy(row, intro = false) {
  const load = ++revision;
  current = row;
  study = {...defaults, memo:'',review:'',...saved.get(row.key)};
  title(row);
  fillExpressions(null);
  configure();
  status();
  markCurrent();
  loader.classList.remove('fail');
  delete $('viewer').dataset.ready;
  loader.hidden = false;
  $('retry').hidden = true;
  loader.firstElementChild.textContent = 'Preparing model…';
  $('viewer').setAttribute('aria-busy','true');
  try {
    if (!stage) {
      const {createStage} = await import('./stage.js');
      if (load !== revision) return;
      stage = createStage($('stage'),report);
      configure();
    }
    // Frame the initial close-up before submitting either split view.
    await stage.load(row, intro ? 'portrait' : 'body');
    if (load !== revision) return;
    loader.hidden = true;
    if (local) {
      try { localStorage.setItem(prefix + 'last',row.key); }
      catch { local = false; status(); }
    }
    $('viewer').dataset.ready = row.key;
  } catch (error) {
    if (load !== revision) return;
    console.error(error);
    loader.classList.add('fail');
    loader.firstElementChild.textContent = 'Could not load this model. Check WebGL and your connection.';
    $('retry').hidden = false;
  } finally {
    if (load === revision) $('viewer').setAttribute('aria-busy','false');
  }
}
$('retry').onclick = () => openStudy(current);
window.addEventListener('pagehide', e => { if (!e.persisted) stage?.destroy(); });

function markCurrent() {
  for (const item of all('.tile')) item.setAttribute('aria-current', String(item.dataset.key === current?.key));
}
function render() {
  const words = $('search').value.trim().toLowerCase().split(/\s+/);
  const filter = $('filter').value;
  matches = collection.filter(row => {
    if ($('tab').value && row.tab !== $('tab').value) return false;
    if ($('kind').value && row.kind !== $('kind').value) return false;
    const record = saved.get(row.key);
    if (filter === 'edited' && !edited(record)) return false;
    if (filter === 'notes' && !record?.memo) return false;
    if (['keep','revise'].includes(filter) && record?.review !== filter) return false;
    return words.every(word => row.terms.includes(word));
  });
  $('count').textContent = matches.length + ' of ' + collection.length;
  $('empty').hidden = matches.length !== 0;
  $('more').hidden = matches.length <= limit;
  $('more').textContent = 'Show ' + Math.min(48, Math.max(0,matches.length-limit)) + ' more';
  $('cards').replaceChildren(...matches.slice(0,limit).map(row => {
    const button = document.createElement('button');
    button.className = 'tile';
    button.dataset.key = row.key;
    const sr = saved.get(row.key);
    const mark = sr?.review === 'keep' ? 'Keep' : sr?.review === 'revise' ? 'Revisit' : sr?.memo ? 'Notes' : sr ? 'Adjusted' : '';
    button.innerHTML = `<span class="photo"><img alt="" loading="lazy" src="${row.image}">${mark ? '<b>'+mark+'</b>' : ''}</span>
      <span class="label"><small>${row.tab}</small><h3>${row.name}</h3><p>${row.location}</p></span>`;
    button.onclick = () => { openStudy(row); toTop(); };
    return button;
  }));
  markCurrent();
}
function advance(direction) {
  const list = matches.length ? matches : collection;
  const index = list.indexOf(current);
  openStudy(list[index === -1 ? (direction === 1 ? 0 : list.length-1) : (index + direction + list.length) % list.length]);
}
$('next').onclick = () => advance(1);
$('prev').onclick = () => advance(-1);
function toTop() {
  window.scrollTo(0,0);
  $('stage').querySelector('canvas')?.focus({preventScroll:true});
}
$('top').onclick = toTop;
$('browse').onclick = () => {
  $('library').focus({preventScroll:true});
  $('cast').scrollIntoView({block:'start'});
};
for (const prop of ['tab','kind']) {
  for (const val of [...new Set(collection.map(row => row[prop]))].sort()) $(prop).add(new Option(val,val));
}
one('form[role=search]').oninput = () => { limit = 48; render(); };
one('form[role=search]').onreset = () => requestAnimationFrame(() => {limit = 48; render();});
$('more').onclick = () => {
  const start = limit;
  limit += 48;
  render();
  $('cards').children[start]?.focus({preventScroll:true});
};
$('total').textContent = collection.length;
render();
let previous;
try { previous = localStorage.getItem(prefix + 'last'); }
catch { local = false; }
const barista = collection.find(row => row.image.endsWith('/shots-25.webp'));
// A review link selects an existing cast entry only. Do not derive a
// model URL or a storage key from untrusted query parameters.
const requested = new URLSearchParams(location.search).get('study');
const linked = collection.find(row => row.key.toLowerCase().replace(/[^a-z0-9/_-]+/g,'-') === requested);
const initial = linked || collection.find(row => row.key === previous) || barista || collection[0];
// Start with a close-up so the fabric, hair and hand contacts are visible.
openStudy(initial, initial === barista);
