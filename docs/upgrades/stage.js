import * as T from 'three';
import { model, dispose } from '../people/models.js';
import { createSurface } from './surface.js';
import { revision } from './revision.js';

// Sky, ground, ambient intensity, then the key, back and fill lights.
// Keep the People light positions and colours for the reference render.
const lights = {
  gallery: [0xfffbf4, 0xe3e0d5, 1.68,
    [-4,6,4,2.1,0xfff5e6], [3,3,-3,2.1,0xfff0db], [4,0,4,.6,0xd7eeff]],
  studio: [0xfff9ed, 0xc8c6bf, 1.14,
    [-3,4,5,2.55,0xffe4c9], [3,3,-4,3.4,0xffe7ba], [4,1,3,1.15,0xc3e3ff]],
  daylight: [0xe2f2ff, 0xfff3de, 1.93,
    [3,6,4,2.2,0xfff9ed], [-3,4,-2,1.75,0xf7fcff], [-4,0,3,.72,0xd2e6ff]],
  dusk: [0xdfddff, 0x9686b3, .89,
    [4,2,4,2.5,0xffbd88], [-4,1,-2,3.8,0xff9151], [-3,1,3,1.56,0x99bfff]],
};

function lighting(scene) {
  const sky = new T.HemisphereLight();
  const lamps = Array.from({length:3}, () => new T.DirectionalLight());
  scene.add(sky,...lamps);
  return name => {
    const [top,bottom,intensity,...specs] = lights[name];
    sky.color.set(top);
    sky.groundColor.set(bottom);
    sky.intensity = intensity;
    specs.forEach(([x,y,z,power,color],i) => {
      lamps[i].position.set(x,y,z);
      lamps[i].intensity = power;
      lamps[i].color.set(color);
    });
  };
}

// A feathered contact patch grounds figures without adding a hard horizon
// or requiring a second pass through every mesh to draw a shadow map.
function contactPatch() {
  const texture = document.createElement('canvas');
  texture.width = texture.height = 128;
  const ctx = texture.getContext('2d');
  const falloff = ctx.createRadialGradient(64,64,0,64,64,64);
  falloff.addColorStop(0, 'rgba(9,7,21,.66)');
  falloff.addColorStop(.33, 'rgba(9,7,21,.38)');
  falloff.addColorStop(1, 'rgba(9,7,21,0)');
  ctx.fillStyle = falloff;
  ctx.fillRect(0,0,128,128);
  const shadow = new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(texture), transparent:true, depthWrite:false
  }));
  shadow.rotation.x = -Math.PI/2;
  return shadow;
}

function boundsOf(root) {
  root.updateMatrixWorld(true);
  const box = new T.Box3();
  root.traverseVisible(node => {
    if (!node.isMesh || node.material?.visible === false || node.material?.isShaderMaterial) return;
    // A skinned bind pose or an uninstanced source can lie well outside the
    // animated body. Include only visible geometry in the current pose.
    const shape = node.isSkinnedMesh || node.isInstancedMesh ? node : node.geometry;
    if (shape === node || !shape.boundingBox) shape.computeBoundingBox();
    box.union(shape.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  if (box.isEmpty()) box.setFromObject(root);
  return box;
}

export function createStage(host, onState) {
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  renderer.autoClear = false;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, {display:'block', width:'100%', height:'100%', touchAction:'none'});
  canvas.tabIndex = 0;
  host.append(canvas);

  const scene = new T.Scene();
  const illuminate = lighting(scene);
  const shadow = contactPatch();
  const pivot = new T.Group();
  const framing = new T.Matrix4();
  pivot.matrixAutoUpdate = false;
  scene.add(shadow,pivot);

  const camera = new T.OrthographicCamera(-1,1,1,-1,.01,50);
  const target = new T.Vector3();
  const offset = new T.Spherical();
  const span = new T.Vector3();
  const center = new T.Vector3();
  const lifetime = new AbortController();
  const options = {signal:lifetime.signal};
  let settings = {mode:'split',light:'studio',palette:'original',speed:1,sheen:1,detail:1};
  let pending, root, second, surface, row, playing = false, elapsed = 0, action, tool;
  let lastTime, frame, reportedZoom;
  let width, height, inView = true;

  function report() {
    if (!root) return;
    reportedZoom = camera.zoom;
    onState({
      playing, moving:Boolean(root.userData.animate),
      action:settings.mode === 'original' ? action : second.userData.upgradeAction || action,
      actions:root.userData.actions || null, zoom:camera.zoom, tool
    });
  }

  function requestDraw() {
    if (root && !frame && !document.hidden && inView) frame = requestAnimationFrame(draw);
  }

  // Feet and hands solve contacts in the source world. Frame the result
  // afterward, so neither viewport's scale can affect the motion.
  function pose(dt, select) {
    pivot.matrix.identity();
    pivot.updateMatrixWorld(true);
    try {
      elapsed = select ? 0 : elapsed + dt;
      // A shared action clock, with independent controllers and contact solves.
      for (const actor of [root, second]) {
        if (select) actor.userData.selectAction(select);
        else actor.userData.animate(elapsed,dt);
      }
    } finally {
      pivot.matrix.copy(framing);
      pivot.matrixWorldNeedsUpdate = true;
    }
  }

  function renderPass(x, upgraded) {
    root.visible = !upgraded;
    second.visible = upgraded;
    const light = upgraded && Object.hasOwn(lights,settings.light) ? settings.light : 'gallery';
    illuminate(light);
    shadow.visible = light !== 'gallery' && row.kind !== 'Wildlife';
    renderer.setViewport(x,0,width,height);
    renderer.setScissor(x,0,width,height);
    try {
      if (upgraded) surface.apply(settings);
      renderer.render(scene,camera);
    } finally {
      // Return the second actor to its own working materials between draws.
      if (upgraded) surface.restore();
    }
  }

  function paint() {
    if (!width || !height) return;
    camera.position.setFromSpherical(offset).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    // One clock and camera. Splitting the drawing buffer keeps both
    // performances in sync even when a shader takes time to load.
    const split = settings.mode === 'split';
    if (split || settings.mode === 'original') renderPass(0,false);
    if (split || settings.mode === 'upgrade') renderPass(split ? width : 0,true);
  }

  function draw(now) {
    frame = 0;
    if (!root || document.hidden || !inView) return;
    if (playing && lastTime != null) {
      pose(Math.min(.1,(now-lastTime)/1000) * settings.speed);
    }
    lastTime = now;
    paint();
    if (camera.zoom !== reportedZoom) report();
    if (playing) requestDraw();
  }

  function resize() {
    const parts = settings.mode === 'split' ? 2 : 1;
    const density = Math.min(devicePixelRatio,2);
    width = Math.round(host.clientWidth*density/parts);
    height = Math.round(host.clientHeight*density);
    if (!width || !height) return;
    if (canvas.width !== width*parts || canvas.height !== height) renderer.setSize(width*parts,height,false);
    const aspect = width / height;
    // Leave room below the feet for the camera toolbar and above the head
    // for the labels. The portrait and hands presets use the same framing.
    const margin = Math.min(.4,96/host.clientHeight);
    const lift = Math.min(.08,24/host.clientHeight);
    const fit = root?.userData.animate ? .64 : .57;
    const radius = Math.max(span.y*Math.max(fit,.5/(1-margin)),
      fit*span.x/aspect,fit*span.z/aspect);
    camera.top = radius*(1-lift);
    camera.bottom = -radius*(1+lift);
    camera.right = radius*aspect;
    camera.left = -camera.right;
    requestDraw();
  }

  function fit() {
    // Use the original framing as the common coordinate system. The new
    // silhouette can breathe without recentering the two bodies separately.
    const bounds = boundsOf(root);
    bounds.getSize(span);
    const scale = 2 / Math.max(span.x,span.y,span.z);
    if (!Number.isFinite(scale)) throw Error('Invalid model dimensions');
    pivot.scale.setScalar(scale);
    pivot.position.copy(bounds.getCenter(center)).multiplyScalar(-scale);
    span.multiplyScalar(scale);
    center.set(0,0,0);
    if (row.tab === 'Heroes') center.y = -.045 * span.y;
    pivot.position.add(center);
    pivot.updateMatrix();
    framing.copy(pivot.matrix);
    shadow.scale.set(Math.max(.58*span.y,span.x*1.48),Math.max(.43*span.y,span.z*1.23),1);
    shadow.position.set(0,center.y-span.y/2-.004,0);
    if (row.tab === 'Heroes') span.y *= 1.075;
    if (row.tab === 'Village' && row.kind === 'Wildlife') {
      span.y = Math.max(span.y,span.x*.85,span.z*.85);
    }
  }

  function focus(key) {
    const direction = new T.Vector3(.85,.55,8);
    if (row.tab === 'Heroes') direction.set(3,.55,7);
    // Look along the grip line past the trellis and the barrel. Both
    // actors still share one camera when a workstation is in front.
    if (row.tab === 'Astra' && (key === 'body' || key === 'reset')) {
      if (row.name === 'Grape picker') direction.set(3.4,1.5,7);
      if (row.name === 'Press operator') direction.set(3.1,2.3,7);
      if (row.name === 'Barrel sampler') direction.set(7.2,2.3,4);
      if (row.name === 'Paddle operator') direction.set(-4.5,4.5,6);
    }
    if (row.kind === 'Wildlife') direction.set(4,3,7);
    target.set(0,0,0);
    camera.zoom = 1;
    if (row.tab === 'Astra' && (key === 'body' || key === 'reset')) {
      if (row.name === 'Press operator') target.x -= .19;
      if (row.name === 'Paddle operator') target.x += .19;
    }
    if (key === 'portrait' || key === 'hands') {
      const portrait = key === 'portrait';
      const person = row.kind === 'Human' || row.kind === 'Robot';
      target.copy(center);
      // Frame Hummin's actual raised glove, even partway through a wave.
      // Keep the camera shared so both thumbs stay at the same scale.
      const glove = !portrait && row.tab === 'Astra' && second.getObjectByName('Raised glove');
      if (glove) {
        // Include the newly articulated fingertips, even when looking
        // at the palm edge-on. Use one framing across the two poses.
        const box = new T.Box3();
        for (const actor of [root,second]) {
          actor.updateWorldMatrix(true,true);
          for (const node of actor.children) {
            if (node.visible && node.name === 'Raised glove')
              box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
          }
        }
        box.getCenter(target);
        const size = box.getSize(new T.Vector3());
        const radius = Math.max(size.x,size.y,size.z);
        camera.zoom = T.MathUtils.clamp(Math.min(camera.top,camera.right)/(radius*.91),1,12);
        offset.setFromVector3(direction.set(-.88,.14,8));
        return;
      }
      if (person) {
        // Frame the whole reach, from the supporting palm up to the valve.
        // In these clips both hands work well above the default waist target.
        const raised = row.tab === 'Sip Equip' &&
          (action === 'Inspect a sample' || action === 'Steam milk and pour latte art');
        target.y += span.y * (portrait ? .343 : raised ? .235 : .085);
        if (row.tab === 'Heroes' && portrait) target.y += .026;
        direction.set(portrait ? .65 : -2,portrait ? .2 : 1.4,8);
        if (!portrait && row.tab === 'Astra') {
          if (row.name === 'Barrel sampler') direction.set(7.2,2.8,4);
          if (row.name === 'Paddle operator') direction.set(-4,5,6);
        }
      }
      // Leave enough space at the sides for shoulders, props or both hands
      // in tall, narrow split panes. Portraits are cropped closer than hands.
      const subject = Math.max(span.y,.7*Math.max(span.x,span.z));
      if (person) {
        const fitY = camera.top / (subject * (portrait ? .216 : .272));
        const fitX = camera.right / (subject * (portrait ? .153 : .208));
        camera.zoom = T.MathUtils.clamp(Math.min(fitX,fitY),1.3,5);
      } else {
        // The studio labels these as Center and Detail for art and fauna.
        camera.zoom = portrait ? 1.6 : 3.2;
      }
    }
    offset.setFromVector3(direction);
  }

  function cursor() {
    canvas.style.cursor = tool === 'pan' ? 'move' : 'grab';
  }

  function command(key) {
    if (!root) return;
    if (key === 'toggle' && root.userData.animate) {
      playing = !playing;
      lastTime = null;
    } else if (key === 'step' && root.userData.animate) {
      playing = false;
      pose(1/60);
    } else if (key.startsWith('action:') && root.userData.actions?.includes(key.slice(7))) {
      action = key.slice(7);
      pose(0,action);
      playing = true;
      lastTime = null;
    } else if (key === 'rotate' || key === 'pan') {
      tool = key;
      cursor();
    } else if (key === 'in' || key === 'out') {
      zoom(key === 'in' ? 1.3 : 1/1.3);
    } else if (['body','portrait','hands','reset'].includes(key)) {
      focus(key);
    } else return;
    report();
    requestDraw();
  }

  // A split canvas has two independent pointer origins but a single camera.
  // Work in CSS pixels, then scale to orthographic units at the current zoom.
  const pointers = new Map();
  function pan(dx,dy) {
    const shift = new T.Vector3(-dx,dy,0).applyQuaternion(camera.quaternion);
    target.addScaledVector(shift,(camera.top-camera.bottom)/(host.clientHeight*camera.zoom));
  }
  function orbit(dx,dy) {
    offset.theta -= dx;
    offset.phi -= dy;
    offset.makeSafe();
  }
  function zoom(factor,x,y) {
    const before = camera.zoom;
    camera.zoom = T.MathUtils.clamp(before * factor,.2,45);
    if (x != null) {
      const rect = canvas.getBoundingClientRect();
      const tile = rect.width/(settings.mode === 'split' ? 2 : 1);
      const cursorX = (x-rect.left)%tile - tile/2;
      const cursorY = y-rect.top-rect.height*camera.top/(camera.top-camera.bottom);
      const scale = 1-camera.zoom/before;
      pan(cursorX*scale,cursorY*scale);
    }
  }
  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onpointerdown = e => {
    if (!root || pointers.size >= 2) return;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
    if (tool === 'rotate') canvas.style.cursor = 'grabbing';
  };
  canvas.onlostpointercapture = canvas.onpointercancel = canvas.onpointerup = e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) cursor();
  };
  canvas.onpointermove = e => {
    const before = pointers.get(e.pointerId);
    if (!before || !root) return;
    const dx = e.clientX-before.clientX, dy = e.clientY-before.clientY;
    if (pointers.size === 2) {
      const other = Array.from(pointers.values()).find(p => p !== before);
      const distance = p => Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);
      const old = distance(before);
      if (old > 1) zoom(distance(e)/old,(other.clientX+before.clientX)/2,(other.clientY+before.clientY)/2);
      pan(dx/2,dy/2);
    } else if (tool === 'pan' || e.shiftKey || e.buttons & 2) {
      pan(dx,dy);
    } else {
      const turn = Math.PI*1.6 / host.clientHeight;
      orbit(dx*turn,dy*turn);
    }
    pointers.set(e.pointerId,e);
    requestDraw();
  };
  canvas.addEventListener('wheel',e => {
    if (!root) return;
    e.preventDefault();
    const amount = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? host.clientHeight : 1);
    zoom(Math.exp(-T.MathUtils.clamp(amount * (e.ctrlKey ? .008 : .0016),-.6,.6)),e.clientX,e.clientY);
    requestDraw();
  },{...options,passive:false});
  canvas.onkeydown = e => {
    if (!root || e.altKey || e.ctrlKey || e.metaKey) return;
    const arrows = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    const keys = {' ':'toggle','.':'step','+':'in','=':'in','-':'out',Home:'reset'};
    if (Object.hasOwn(arrows,e.key)) {
      const [x,y] = arrows[e.key];
      if (e.shiftKey) pan(x*24,y*24);
      else orbit(x*Math.PI/12,y*Math.PI/12);
      requestDraw();
    } else if (Object.hasOwn(keys,e.key)) {
      if (e.key !== ' ' || !e.repeat) command(keys[e.key]);
    } else return;
    e.preventDefault();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  // A catalog search can take the studio off screen for several minutes.
  // Stop requesting frames then, without changing the chosen playback mode.
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    lastTime = null;
    if (inView) requestDraw();
  });
  visibility.observe(host);
  document.addEventListener('visibilitychange',() => {
    lastTime = null;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else requestDraw();
  }, options);
  canvas.addEventListener('webglcontextrestored',requestDraw,options);

  function release() {
    pending?.abort();
    cancelAnimationFrame(frame);
    frame = 0;
    pointers.clear();
    if (root) {
      pivot.remove(root,second);
      surface.dispose();
      dispose(root);
      dispose(second);
      root = second = surface = null;
    }
    renderer.setScissorTest(false);
    renderer.clear();
  }

  async function load(entry) {
    if (lifetime.signal.aborted) return;
    release();
    pending = new AbortController();
    const {signal} = pending;
    let object, version, finish;
    try {
      // Await both loads even on failure. A late result still owns resources.
      const [first, next] = await Promise.allSettled([
        model(entry,signal), revision(entry,signal)
      ]);
      object = first.value;
      version = next.value;
      if (first.status === 'rejected') throw first.reason;
      if (next.status === 'rejected') throw next.reason;
      signal.throwIfAborted();
      finish = await createSurface(version,entry,signal);
      signal.throwIfAborted();
      root = object;
      second = version;
      surface = finish;
      row = entry;
      fit();
      pivot.add(root,second);
      elapsed = 0;
      lastTime = null;
      playing = Boolean(root.userData.animate) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      action = root.userData.actions?.[0] || root.userData.action || '';
      tool = 'rotate';
      cursor();
      canvas.setAttribute('aria-label',row.name+' in 3D. Arrows rotate, Shift and arrows pan, plus and minus zoom, Home resets.' +
        (root.userData.animate ? ' Space toggles playback and period advances one frame.' : ''));
      resize();
      focus('body');
      paint();
      report();
    } catch (error) {
      if (!root || signal.aborted) {
        finish?.dispose();
        if (object) dispose(object);
        if (version) dispose(version);
        if (signal.aborted) return;
      }
      if (root) release();

      throw error;
    }
  }

  return {
    load,command,
    configure(next) {
      const mode = settings.mode;
      settings = {...settings,...next};
      if (settings.mode !== mode) { resize(); report(); }
      requestDraw();
    },
    destroy() {
      if (lifetime.signal.aborted) return;
      lifetime.abort();
      observer.disconnect();
      visibility.disconnect();
      release();
      dispose(shadow);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
