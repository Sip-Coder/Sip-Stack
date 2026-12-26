// Activate the selected view before requesting any of its scene modules.
const all = selector => document.querySelectorAll(selector);
const seg = document.querySelector('.seg');
const scenes = Array.from(all('.scene-view'));
const links = document.querySelector('#scene-links')?.content;
if (links) {
  // Insert each scene after the same view in both navigation menus.
  for (const [mode, after] of [['cathedral', 'world'], ['astra', 'heros'], ['isg', 'astra'], ['uni', 'isg']]) {
    seg.querySelector(`[data-mode="${after}"]`).after(links.querySelector(`button[data-mode="${mode}"]`));
    document.querySelector(`.modes [data-mode="${after}"]`).after(links.querySelector(`a[data-mode="${mode}"]`));
  }
}
const tabs = seg.querySelectorAll('[role=tab]');
document.body.style.setProperty('--view-count', tabs.length);
const chartStatus = document.querySelector('#chart-status');
let charts, village, villagePromise, dioramaLoad;
let heroGallery, galleryPromise;
let lastOutline = '01';
let navigation = 0;

function setMode(mode) {
  document.body.dataset.mode = seg.dataset.mode = mode;
  // Release animation loops, sound and graphics contexts when leaving a scene.
  for (const scene of scenes) {
    if (scene.id !== mode && scene.firstElementChild) scene.replaceChildren();
  }
  for (const view of all('section.view')) view.classList.toggle('active', view.id === mode);
  for (const [index, button] of tabs.entries()) {
    const selected = button.dataset.mode === mode;
    button.setAttribute('aria-selected', String(selected));
    if (selected) seg.style.setProperty('--selected-tab', index);
  }
  if (mode !== 'village') village?.hide();
  if (mode !== 'heros') heroGallery?.stop();
  if (chartStatus) chartStatus.hidden = true;
}

async function loadFailed(label, error, resources, status) {
  if (status) {
    status.hidden = false;
    status.textContent = `Updating ${label}…`;
  }
  const { recover } = await import('./sip-recover.js').catch(() => ({}));
  if (recover && await recover(label, error, resources)) return;
  if (status) status.textContent = `${label} could not load. Refresh to try again.`;
}

function villageStyle(path) {
  const href = new URL(path, import.meta.url).href;
  const existing = Array.from(document.querySelectorAll('link[rel=stylesheet]')).find(link => link.href === href);
  if (existing?.sheet) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = existing || document.createElement('link');
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', () => {
      link.remove();
      reject(new Error('Could not load ' + href));
    }, { once: true });
    if (!existing) {
      link.rel = 'stylesheet';
      link.href = href;
      document.head.append(link);
    }
  });
}

function prepareDioramas() {
  dioramaLoad ??= Promise.all([
    villageStyle('./sip-craft.css').then(() => import('./sip-craft-loader.js')),
    villageStyle('./sip-creek.css').then(() => import('./sip-creek-loader.js')),
  ]).catch(error => {
    dioramaLoad = undefined;
    if (document.body.dataset.mode === 'village') {
      return loadFailed('Coastal scenes', error, [
        './assets/sip-craft.css', './assets/sip-creek.css',
        './assets/sip-craft-loader.js', './assets/sip-creek-loader.js',
      ], document.querySelector('.craft-status'));
    }
  });
}

async function showVillage(pin, visit) {
  setMode('village');
  document.title = 'Village · Sip-Stack · wine-coast diorama';
  const ready = villagePromise ??= Promise.all([import('./sip-village.js'), villageStyle('../village/controls.css')]);
  prepareDioramas();
  try {
    const [scene] = await ready;
    if (visit !== navigation) return;
    village ??= scene.mountVillage(document.querySelector('#village'), {
      onPin: id => history.replaceState(null, '', id ? `#village/${id}` : '#village'),
    });
    village.show(pin);
  } catch (error) {
    villagePromise = undefined;
    if (visit === navigation) {
      await loadFailed('Village', error, ['./assets/sip-village.js', './village/controls.css'],
        document.querySelector('.vl-loading'));
    }
  }
}

async function showChart(mode, id, pin, visit) {
  setMode(mode);
  try {
    const views = await (charts ??= import('./sip-charts.js'));
    if (visit !== navigation) return;
    if (mode === 'world') views.showWorld(id, pin);
    else views.showOutline(id);
  } catch (error) {
    charts = undefined;
    if (visit === navigation) {
      await loadFailed(mode === 'outline' ? 'Outline' : 'World', error,
        ['./assets/sip-charts.js', './assets/sip-world.js'], chartStatus);
    }
  }
}

async function showHeros(play, visit) {
  setMode('heros');
  const lineup = document.querySelector('#hero-lineup');
  const floor = document.querySelector('#hero-floor');
  if (lineup) lineup.hidden = play;
  if (floor) floor.hidden = !play;
  if (play) {
    heroGallery?.stop();
    return;
  }
  const resources = ['./hero-gallery/gallery.bundle.js', './hero-gallery/gallery.css'];
  const status = document.querySelector('#hero-lineup-status') || chartStatus;
  try {
    const [gallery] = await (galleryPromise ??= Promise.all([
      import('../hero-gallery/gallery.bundle.js'), villageStyle('../hero-gallery/gallery.css'),
    ]));
    if (visit !== navigation) return;
    heroGallery ??= gallery.mountGallery(document.querySelector('#hero-gallery'));
    status.hidden = true;
    await heroGallery.start();
  } catch (error) {
    galleryPromise = undefined;
    if (visit === navigation) {
      if (error.assetURL) resources.push(error.assetURL);
      await loadFailed('Heros', error, resources, document.querySelector('#hero-gallery .hg-status') || status);
    }
  }
}

function route() {
  const visit = ++navigation;
  const hash = location.hash.slice(1);
  const scene = scenes.find(view => view.id === hash);
  if (scene) {
    setMode(hash);
    document.title = scene.dataset.title + ' · Sip-Stack';
    if (!scene.firstElementChild) {
      const frame = document.createElement('iframe');
      frame.title = scene.dataset.title;
      frame.allowFullscreen = true;
      frame.src = scene.dataset.src;
      scene.append(frame);
    }
    scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  // The character router replaces old bookmarks in place and mounts the actor.
  const params = new URLSearchParams(location.search);
  const debug = ['heros', 'characters'].includes(params.get('debug'));
  const review = ['heros', 'characters'].includes(params.get('review'));
  if (hash === 'heros') return showHeros(debug || review, visit);
  if (hash === 'heros/play' || hash === 'characters' || (!hash && debug)) return showHeros(true, visit);
  const place = hash.match(/^village(?:\/([a-z-]+))?$/);
  if (place) return showVillage(place[1], visit);
  const chart = hash.match(/^(?:outline|chart)[-/](0[1-9])(?:\/[a-z0-9-]+)?$/);
  if (chart || hash === 'outline') {
    if (chart) lastOutline = chart[1];
    return showChart('outline', lastOutline, null, visit);
  }
  const world = hash.match(/^world[-/](0[1-9])(?:\/([a-z0-9.-]+))?$/);
  if (world && world[2] && document.body.dataset.mode === 'world' &&
      document.querySelector(`.card[data-id="${world[1]}"]`)?.dataset.pin === world[2]) return;
  const returning = document.body.dataset.mode === 'outline' && hash === 'world';
  return showChart('world', world?.[1] || (returning ? lastOutline : null), world?.[2], visit);
}

for (const button of tabs) {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    location.hash = mode === 'world' || mode === 'outline' ? `${mode}/${lastOutline}` : mode;
    if (mode !== 'world') scrollTo({ top: 0 });
  });
}
for (const button of all('.tab')) {
  button.addEventListener('click', () => { location.hash = `outline/${button.dataset.id}`; });
}
addEventListener('hashchange', route);
route();
