import * as THREE from 'three';
import { warmShaders } from '../assets/sip-warm.js';
import { heroNames, loadHero, setHumminExpression } from './models.js';

const layout = {
  sippy: { x: -.79, z: .04, yaw: .12, label: 'Sippy' },
  roma: { x: 0, z: -.05, yaw: -.035, label: 'Roma' },
  hummin: { x: .81, z: .07, yaw: -.15, label: 'Hummin' },
};
const expressions = ['happy', 'wink', 'heart', 'thinking'];
const orbitStep = Math.PI / 8;

function galleryMarkup() {
  const focusButtons = heroNames.map(name => `<button type="button" data-gallery-focus="${name}" aria-pressed="false" disabled>${layout[name].label}</button>`).join('');
  const expressionButtons = expressions.map(name => `<button type="button" data-gallery-expression="${name}" aria-pressed="${name === 'happy'}" disabled>${name[0].toUpperCase() + name.slice(1)}</button>`).join('');
  return `<div class="hg-shell">
    <header class="hg-head">
      <h1>Meet the heroes</h1>
      <div class="hg-actions" role="group" aria-label="View controls">
        <button type="button" data-gallery-action="turnaround" aria-pressed="false" disabled>Turnaround</button>
        <button type="button" data-gallery-action="reset" disabled>Reset view</button>
      </div>
    </header>
    <div class="hg-stage" tabindex="0" role="group" aria-label="3D heroes. Drag or use the arrow keys to turn." aria-busy="true" data-gallery-ready="false">
      <p class="hg-status" role="status">Loading the heroes…</p>
      <p class="hg-instruction" aria-hidden="true">Drag to turn</p>
    </div>
    <div class="hg-controls">
      <div class="hg-choices" role="group" aria-label="Choose a hero to inspect">
        <button type="button" data-gallery-focus="all" aria-pressed="true" disabled>Lineup</button>${focusButtons}
      </div>
      <div class="hg-expressions" role="group" aria-label="Hummin’s visor expressions">
        <span class="hg-controls-label">Hummin’s visor</span>${expressionButtons}
      </div>
    </div>
  </div>`;
}

function stageLighting(scene) {
  const key = new THREE.DirectionalLight(0xffdfbc, 2.6);
  const fill = new THREE.DirectionalLight(0xcad6ff, 1.35);
  const rim = new THREE.DirectionalLight(0xffbd7b, 2.05);
  key.position.set(-3, 5, 4);
  fill.position.set(3, 2, 3);
  rim.position.set(2, 4, -4);
  scene.add(new THREE.HemisphereLight(0xffefde, 0x716179, 1.8), key, fill, rim);
}

function contactMaterial() {
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 32;
  const context = stamp.getContext('2d');
  const fade = context.createRadialGradient(16, 16, 1, 16, 16, 16);
  fade.addColorStop(0, '#130b15bb');
  fade.addColorStop(.34, '#130b1590');
  fade.addColorStop(1, '#130b1500');
  context.fillStyle = fade;
  context.fillRect(0, 0, 32, 32);
  const texture = new THREE.CanvasTexture(stamp);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
}

export function mountGallery(host) {
  host.classList.add('hg-gallery');
  host.innerHTML = galleryMarkup();
  const stage = host.querySelector('.hg-stage');
  const status = stage.querySelector('.hg-status');
  const buttons = host.querySelectorAll('button');
  const turnButton = host.querySelector('[data-gallery-action="turnaround"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 680px), (pointer: coarse)');
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .04, 30);
  const actors = new Map();
  const center = new THREE.Vector3();
  const renderBounds = new THREE.Box3();
  const shadowGeometry = new THREE.PlaneGeometry(1, 1);
  let renderer, loading, warmup, pointer;
  let active = false, inView = true, warmed = false, lost = false, turning = false;
  let frameId = 0, frameNumber = 0, frameTime = 0, revision = 0;
  let focus = 'all', angle = 0, width = 0, height = 0, dpr = 0, cameraChanged = true;

  function ready(value, message) {
    stage.dataset.galleryReady = String(value);
    stage.setAttribute('aria-busy', String(!value));
    status.hidden = value;
    if (message) status.textContent = message;
    if (renderer) renderer.domElement.style.visibility = value ? 'visible' : 'hidden';
    for (const button of buttons) button.disabled = !value;
  }

  function schedule() {
    if (!frameId && renderer && active && inView && !document.hidden && !lost) {
      frameId = requestAnimationFrame(paint);
    }
  }

  function pause() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    frameTime = 0;
  }

  function fitCamera() {
    let minX = Infinity;
    let maxX = -Infinity;
    renderBounds.makeEmpty();
    for (const [name, actor] of actors) {
      if (focus !== 'all' && name !== focus) continue;
      const { bounds, radius, holder } = actor;
      minX = Math.min(minX, holder.position.x - radius);
      maxX = Math.max(maxX, holder.position.x + radius);
      renderBounds.union(bounds);
    }
    renderBounds.getCenter(center);
    center.x = (minX + maxX) * .5;
    center.y += .025;
    const aspect = width / height;
    const viewHeight = Math.max((renderBounds.max.y - renderBounds.min.y) * 1.16,
      (maxX - minX) * 1.10 / aspect);
    camera.top = viewHeight * .5;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.position.set(center.x, center.y + .72, center.z + 7);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    cameraChanged = false;
  }

  function fit() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return false;
    const ratio = Math.min(window.devicePixelRatio || 1, mobile.matches ? 1.4 : 1.8);
    if (w !== width || h !== height || ratio !== dpr) {
      width = w;
      height = h;
      dpr = ratio;
      cameraChanged = true;
      renderer.setDrawingBufferSize(width, height, dpr);
    }
    if (cameraChanged) fitCamera();
    return true;
  }

  function warm() {
    if (warmup) return;
    const ticket = revision;
    warmup = warmShaders(renderer, [[scene, camera, null]]).then(() => {
      if (ticket !== revision) return;
      warmup = undefined;
      warmed = true;
      schedule();
    });
  }

  function paint(now) {
    frameId = 0;
    if (!warmed) {
      if (fit()) warm();
      return;
    }
    if (frameTime && mobile.matches && now - frameTime < 31) {
      schedule();
      return;
    }
    const started = performance.now();
    if (!fit()) return;
    const elapsed = frameTime ? Math.min(.08, (now - frameTime) / 1000) : 0;
    frameTime = now;
    if (turning) angle = (angle + elapsed * .78) % (Math.PI * 2);
    for (const [name, actor] of actors) {
      actor.holder.rotation.y = layout[name].yaw + angle;
      if (actor.mixer && !reduced.matches) actor.mixer.update(elapsed);
    }
    renderer.render(scene, camera);
    if (stage.dataset.galleryReady !== 'true') ready(true);
    stage.dataset.galleryRender = String(++frameNumber);
    stage.dataset.galleryFrameMs = (performance.now() - started).toFixed(2);
    stage.dataset.galleryDraws = String(renderer.info.render.calls);
    if (!reduced.matches || turning) schedule();
    else frameTime = 0;
  }

  function initialize(models) {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true,
      powerPreference: 'low-power' });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.07;
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = 'hg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    stage.append(canvas);
    stageLighting(scene);
    const material = contactMaterial();

    for (const [index, name] of heroNames.entries()) {
      const model = models[index];
      const { x, z } = layout[name];
      const holder = new THREE.Group();
      holder.position.set(x, 0, z);
      holder.add(model.scene);
      scene.add(holder);
      const bounds = new THREE.Box3().setFromObject(holder);
      const reachX = Math.max(x - bounds.min.x, bounds.max.x - x);
      const reachZ = Math.max(z - bounds.min.z, bounds.max.z - z);
      const radius = Math.hypot(reachX, reachZ);
      const shadow = new THREE.Mesh(shadowGeometry, material);
      shadow.rotation.x = -Math.PI * .5;
      shadow.position.set(x, .004, z - .035);
      shadow.scale.set(reachX * 2.3, Math.max(.58, reachZ * 2.1), 1);
      scene.add(shadow);
      const idle = THREE.AnimationClip.findByName(model.animations, 'Idle');
      const mixer = idle ? new THREE.AnimationMixer(model.scene) : null;
      mixer?.clipAction(idle).play();
      if (name === 'hummin') setHumminExpression(model.scene, 'happy');
      actors.set(name, { model, holder, bounds, radius, shadow, mixer });
    }

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      lost = true;
      warmed = false;
      warmup = undefined;
      revision += 1;
      pause();
      ready(false, 'Restoring the hero gallery…');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      schedule();
    });
  }

  function setTurning(value) {
    turning = value;
    turnButton.setAttribute('aria-pressed', String(value));
    schedule();
  }

  function setFocus(name) {
    focus = name;
    for (const [key, actor] of actors) {
      actor.holder.visible = actor.shadow.visible = name === 'all' || key === name;
    }
    for (const button of host.querySelectorAll('[data-gallery-focus]')) {
      button.setAttribute('aria-pressed', String(button.dataset.galleryFocus === name));
    }
    cameraChanged = true;
    schedule();
  }

  host.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || stage.dataset.galleryReady !== 'true') return;
    const { galleryAction, galleryFocus, galleryExpression } = button.dataset;
    if (galleryAction === 'turnaround') {
      if (reduced.matches) {
        angle += orbitStep;
        schedule();
      } else setTurning(!turning);
    } else if (galleryAction === 'reset') {
      angle = 0;
      setTurning(false);
      setFocus('all');
    } else if (galleryFocus) {
      setFocus(galleryFocus);
    } else if (galleryExpression) {
      setHumminExpression(actors.get('hummin').model.scene, galleryExpression);
      for (const choice of host.querySelectorAll('[data-gallery-expression]')) {
        choice.setAttribute('aria-pressed', String(choice === button));
      }
      if (focus !== 'all') setFocus('hummin');
      schedule();
    }
  });

  stage.addEventListener('keydown', event => {
    if (stage.dataset.galleryReady !== 'true' || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    angle += event.key === 'ArrowLeft' ? -orbitStep : orbitStep;
    setTurning(false);
  });

  stage.addEventListener('pointerdown', event => {
    if (stage.dataset.galleryReady !== 'true' || event.button !== 0 || pointer) return;
    stage.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX };
    setTurning(false);
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    angle += (event.clientX - pointer.x) * .015;
    pointer.x = event.clientX;
    schedule();
  });
  for (const type of ['pointercancel', 'lostpointercapture', 'pointerup']) {
    stage.addEventListener(type, event => {
      if (event.pointerId === pointer?.id) pointer = undefined;
    });
  }

  new ResizeObserver(schedule).observe(stage);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) schedule();
    else pause();
  }).observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else schedule();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      for (const { mixer } of actors.values()) mixer?.setTime(0);
      setTurning(false);
    }
    schedule();
  });

  return {
    async start() {
      active = true;
      loading ??= Promise.all(heroNames.map(name => loadHero(name))).then(initialize).catch(error => {
        loading = undefined;
        throw error;
      });
      await loading;
      schedule();
    },
    stop() {
      active = false;
      if (pointer && stage.hasPointerCapture(pointer.id)) stage.releasePointerCapture(pointer.id);
      pointer = undefined;
      setTurning(false);
      pause();
    },
  };
}
