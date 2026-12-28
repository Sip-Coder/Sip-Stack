// Snapshot data is local. Only the visible portraits need to load.
const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const labels = ['Quality', 'Detail', 'Anatomy'];
const selected = new Set();
const records = cast.map((row, id) => ({
  ...row, id,
  search: [row.name, row.tab, row.role, row.location, row.look, row.notes, row.tab.startsWith('Sip ') ? 'Sipopedia' : 'Sip-Stack'].join(' ').toLowerCase()
}));
for (const key of ['tab', 'kind']) {
  const values = [...new Set(records.map(row => row[key]))].sort();
  for (const value of values) $(key).add(new Option(value, value));
}

function score(row, index) {
  const value = row.score[index];
  const bars = [1,2,3,4,5].map(i => `<i class="${i <= value ? 'on' : ''}"></i>`).join('');
  return `<div class="rate" aria-label="${labels[index]} ${value} out of 5">
    <span>${labels[index]}</span><div class="meter" aria-hidden="true">${bars}</div>${value}/5</div>`;
}
function info(row) {
  const caption = [...new Set([row.role, row.location])].join(' · ');
  return `<div><div class="origin">${row.tab}</div>
    <h3>${row.name}</h3><p class="meta">${caption}${row.count > 1 && !row.location.includes('×') ? ' · ×' + row.count : ''}</p></div>`;
}
function article(row) {
  const title = row.name + ' in ' + row.tab + ', ' + row.location;
  return `<article>
    <button class="portrait" data-open="${row.id}" aria-label="Study ${title} in 3D">
      <img src="${row.image}" loading="lazy" alt="${row.name}">
      <span class="badge">3D</span>
    </button>
    <div class="identity">${info(row)}
      <button class="pick" data-id="${row.id}" aria-label="Pick ${title} for comparison"></button>
    </div>
  </article>`;
}

let visible = [];
let current = [];
let studio;
let revision = 0;

function refreshSelection() {
  const picks = [...selected].map(id => records[id]);
  $('pick').disabled = picks.length !== 2;
  $('pick').textContent = 'Compare (' + picks.length + '/2)';
  $('selection').textContent = picks.map(row => row.tab + ' · ' + row.name).join('  /  ');
  $('clear').hidden = !picks.length;
  for (const button of document.querySelectorAll('.pick')) {
    const on = selected.has(Number(button.dataset.id));
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? '−' : '+';
    button.disabled = !on && picks.length === 2;
  }
}

function render() {
  const sort = $('sort').value;
  const terms = $('search').value.trim().toLowerCase().split(/\s+/);
  const rows = records.filter(row =>
    (!$('tab').value || row.tab === $('tab').value) &&
    (!$('kind').value || row.kind === $('kind').value) &&
    terms.every(term => row.search.includes(term))
  );
  if (sort === 'name') rows.sort((a,b) => a.name.localeCompare(b.name));
  else if (sort === 'low') rows.sort((a,b) => a.score[2] - b.score[2]);
  else if (sort) rows.sort((a,b) => b.score[sort] - a.score[sort]);
  $('count').textContent = rows.length + ' of ' + records.length + ' entries';
  $('empty').hidden = Boolean(rows.length);
  visible = rows;
  $('rows').innerHTML = rows.map(article).join('');
  refreshSelection();
}

function study(row, single) {
  const match = records[row.match];
  return `<section class="study" aria-label="${row.name} · ${row.tab}">
    <h3 class="tag">${row.tab} · ${row.name}</h3>
    <div class="stage">
      <span class="factor"></span>
      <output>Preparing model…</output>
    </div>
    <div class="motion" hidden>
      <button class="playback"></button>
      <span class="action"></span>
    </div>
    <div class="tools" role="group" aria-label="Camera controls for ${row.name}">
      <button data-action="rotate" aria-pressed="true">Rotate</button>
      <button data-action="pan" aria-pressed="false">Pan</button>
      <button data-action="out" aria-label="Zoom out">−</button>
      <button data-action="in" aria-label="Zoom in">+</button>
      <button data-action="fit">Reset</button>
    </div>
    <p class="caption">${[...new Set([row.role,row.location])].join(' · ')}</p>
    ${match && single ? `<button data-pair="${row.id}">Compare with ${match.tab}</button>` : ''}
    <details><summary>Review notes &amp; scores</summary>
      ${score(row,0)}
      <div>${score(row,1)}${row.look}</div>
      <div>${score(row,2)}${row.anatomy}</div>
      <p class="meta">${row.notes}</p>
      ${row.metrics ? `<p class="metrics">${row.metrics}</p>` : ''}
    </details>
  </section>`;
}

async function show(ids) {
  const run = ++revision;
  current = ids;
  studio?.clear();
  const single = ids.length === 1;
  $('title').textContent = single ? '3D study' : 'Side by side';
  $('previous').hidden = $('next').hidden = !single || visible.length < 2;
  $('studies').innerHTML = ids.map(id => study(records[id],single)).join('');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('close').focus();
  const panels = document.querySelectorAll('.study');
  await Promise.all(ids.map(async (id,i) => {
    try {
      studio = await import('./viewer.js');
      if (run === revision) await studio.inspect(panels[i],records[id]);
    } catch (error) {
      if (run !== revision) return;
      console.error(error);
      panels[i].querySelector('output').innerHTML =
        'Could not display this model. Check WebGL and your connection. <button data-retry>Retry</button>';
    }
  }));
}

dialog.onclose = () => {
  revision++;
  studio?.clear();
  $('studies').replaceChildren();
};
function advance(direction) {
  const index = visible.findIndex(row => row.id === current[0]);
  show([visible[(index + direction + visible.length) % visible.length].id]);
}
$('previous').onclick = () => advance(-1);
$('next').onclick = () => advance(1);
$('filters').oninput = render;
$('filters').onreset = () => {
  selected.clear();
  requestAnimationFrame(render);
};
$('rows').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.open) return show([Number(button.dataset.open)]);
  const id = Number(button.dataset.id);
  if (selected.has(id)) selected.delete(id);
  else if (selected.size < 2) selected.add(id);
  refreshSelection();
};
$('pick').onclick = () => show([...selected]);
$('clear').onclick = () => { selected.clear(); refreshSelection(); $('search').focus(); };
$('close').onclick = () => dialog.close();
$('studies').onclick = event => {
  if (event.target.hasAttribute('data-retry')) return show(current);
  if (!event.target.dataset.pair) return;
  const id = Number(event.target.dataset.pair);
  show([id, records[id].match]);
};
$('example').onclick = () => show(records.filter(r => r.name === 'Roma' && ['Heroes','Astra'].includes(r.tab)).map(r => r.id));
render();
