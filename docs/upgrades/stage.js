import {filamentCoverage} from './filament-coverage.js';
import * as T from 'three';
import {visitorFrame} from './museum-frame.js';
import { model, dispose } from '../people/models.js';
import { createSurface } from './surface.js';
import { revision } from './revision.js';
import { lights, lighting, previewTier, tiers } from './studio-light.js';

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

// Face looks below the working brim and past a raised prop. Hands
// centres the whole arc, including both the lift and the return. Use
// one fixed direction per task so an orbit never fights the animation.
// Values are camera X/Y at Z=8, then a vertical shift in body heights.
const campusFocus={
   0:{face:[ 1.1, -.4, 0],    hands:[ 1.7, .6,.123]},
   1:{face:[ 1.7,-1.8,.024],  hands:[ 1.5, .6,.146]},
   2:{face:[ 1.6,-2.8,.034],  hands:[-3.2,3.3,.122]},
   5:{face:[-3.9, -.7,.031],  hands:[ 3.2, .3,.163]},
   6:{face:[ 2.1,-1.7,.04],   hands:[-3.2, .7,.142]},
   8:{face:[-2.4,-2.3,.035],  hands:[ 2.4,1.2,.117]},
  31:{face:[ 1.4,-1.3,.031],  hands:[-1.1, .4,.142]},
  32:{face:[ -.7, -.8,.029],  hands:[ 1.8,1.2,.052]},
  33:{face:[-2.6,-2.2,.025],  hands:[ 2.8,2.4,.073]},
  38:{face:[-1.9,-4.1,.048],  hands:[-3.1,3,.108],body:[4.3,2.1,7]},
  39:{face:[ 2.3,-1.8,.059],  hands:[ 2.4,2.5,.111],body:[3.9,2.1,7]},
  41:{face:[-3.9,-1.5,.042],  hands:[-2,.4,.191]},
  49:{face:[-3.2,-2.4,.043],  hands:[-2,.4,.146]}
};
for (const i of [87,104]) campusFocus[i]={
  face:[1.8,-1.6,.035],hands:[3.8,3.1,.024],body:[4,1.57,8]
};
campusFocus[88]={face:[2.3,-1.5,.03],hands:[-2.1,.9,.123]};
campusFocus[89]={face:[-2.6,-2.15,.043],hands:[-3.7,4.2,.05],body:[4.3,2.1,8]};
campusFocus[90]={face:[2,-3.1,.037],hands:[-2,2.4,.112],body:[-3.7,1.8,8]};
for (const i of [91,103]) campusFocus[i]={
  face:[1.7,-1.4,.012],hands:[3.2,1.2,.135],body:[3,1,8]
};
for (let i=92;i<=97;i++) campusFocus[i]={
  face:[i===94?5:1.7,-1.42,.029],hands:[1.4,2.7,.115]
};
campusFocus[98]={face:[1,-1.1,.025],hands:[-4.3,5.1,.052],body:[-3.74,2.39,8]};
for (const i of [70,71,72,73,80,81]) campusFocus[i]={
  face:[4.4,-1,.031],hands:i===73?[0,3.5,.068]:i===72?[-2.7,3.5,.068]:[-.5,4.2,.054],
  body:[0,1.72,8],counter:true,payment:i===72||i===73
};
campusFocus[78]={face:[0,-1.74,.035],hands:[-3,2.25,.107]};
for (const i of [74,76]) campusFocus[i]={
  face:[.34,-2.65,.04],hands:[-3,2.8,.065],body:[4.1,1.5,8]
};
for (const i of [75,77,82]) campusFocus[i]={
  face:[4.8,-1,.043],hands:[6.6,3.7,.002],body:i===82?[7,2,3]:[6.4,2.1,5],cart:i===82?.8:.48
};
for (const i of [36,42,46,66]) campusFocus[i]={
  face:[1.5,-1.98,.047],hands:[3.3,3.7,.043],body:[4,1.1,8]
};
for (const i of [40,43,45,48,55,59,63,65]) campusFocus[i]={
  face:[i===63?-4.4:3.1,-1.2,.048],hands:[-2.9,1.3,.165]
};
for (const i of [50,60,69,86]) campusFocus[i]={
  face:[-2.4,-1.7,.05],hands:[2.3,3.2,.087],body:[-3,1.4,8]
};
for (const i of [37,47,54,64]) campusFocus[i]={
  face:[i===47?5.8:3.5,i===47?-2.14:-1.82,.038],hands:[-3.8,4.4,.103],body:[-5.7,3.2,7]
};
for (const i of [61,67,68,83]) campusFocus[i]={
  face:[2.22,i===61?-2.1:-1.38,.048],hands:[-3,2.44,.067]
};
for (const i of [34,35,44,51,52,53,56,57,58,62]) campusFocus[i]={
  face:[i===51?-3.44:2.47,[44,53,56].includes(i)?-5.8:-4.12,.062],hands:[-2.9,3.72,.042],body:[-3.4,2.3,7]
};

export function createStage(host, onState) {
  const tier = previewTier(), quality = tiers[tier];
  const renderer = new T.WebGLRenderer({alpha:true, antialias:quality.msaa});
  renderer.autoClear = false;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, {display:'block', width:'100%', height:'100%', touchAction:'none'});
  canvas.tabIndex = 0;
  canvas.dataset.tier = tier;
  host.append(canvas);

  const scene = new T.Scene();
  const illuminate = lighting(scene,renderer,tier);
  const shadow = contactPatch();
  const pivot = new T.Group();
  const framing = new T.Matrix4();
  pivot.matrixAutoUpdate = false;
  scene.add(shadow,pivot);

  const camera = new T.OrthographicCamera(-1,1,1,-1,.01,50);
  const target = new T.Vector3();
  const anchorPosition = new T.Vector3(), anchorDelta = new T.Vector3();
  const presetTarget = new T.Vector3();
  let following, preset, presetZoom, angle, wristMesh;
  // Yaw and elevation in the shared stage frame. Stay off the poles so
  // that lookAt always has an unambiguous up vector.
  const views={front:[0,0],quarter:[45,8],back:[180,0],left:[-90,0],
    right:[90,0],above:[0,78],below:[0,-78]};
  const offset = new T.Spherical();
  const span = new T.Vector3();
  const center = new T.Vector3();
  const lifetime = new AbortController();
  const options = {signal:lifetime.signal};
  let settings = {mode:'split',light:'studio',palette:'original',speed:1,sheen:1,detail:1};
  let visitor, pending, root, second, surface, row, playing = false, elapsed = 0, action, tool;
  let lastTime, frame, reportedZoom, dirty = false;
  let width, height, inView = true;
  // The depth passes are a separate download that phones never request.
  // Lights and tone mapping still work if it fails.
  let contact, develop, slow = 0, timed = 0;
  const passes = quality.contact && import('./studio-depth.js').then(kit => {
    if (lifetime.signal.aborted) return;
    contact = kit.createContact(renderer,scene);
    if (quality.occlusion) develop = kit.createDevelop(renderer);
  }).catch(error => console.warn('Studio depth passes unavailable',error));

  function findHumminExpression(node) {
    let api = node?.userData?.humminExpression || null;
    node?.traverse(child => {
      if (!api && child.userData?.humminExpression) api = child.userData.humminExpression;
    });
    return api;
  }

  function report() {
    if (!root) return;
    reportedZoom = camera.zoom;
    onState({
      playing, elapsed, angle, wrists:!!wristMesh, preset, moving:Boolean(root.userData.animate),
      action:settings.mode === 'original' ? action : second.userData.upgradeAction || action,
      actions:root.userData.actions || null, zoom:camera.zoom, tool,
      humminExpression: findHumminExpression(second)
    });
  }

  // A paused canvas keeps its last frame. Searching the library can
  // scroll that canvas in and out of view several times without changing
  // the image. Preserve a pending edit made while the scene is offscreen.
  function schedule() {
    if (root && width && height && !frame && (dirty || playing) && !document.hidden && inView)
      frame = requestAnimationFrame(draw);
  }
  function requestDraw() {
    dirty = true;
    schedule();
  }

  // Feet and hands solve contacts in the source world. Frame the result
  // afterward, so neither viewport's scale can affect the motion.
  function anchor(out) {
    following.updateWorldMatrix(true,false);
    if (wristMesh && following===wristMesh)
      return out.copy(wristMesh.geometry.userData.studioWrists[preset.at(-1)]).applyMatrix4(wristMesh.matrixWorld);
    if (following.name==='Orchard apple' && settings.mode==='split') {
      // Share one centre with the reference, whose arms start at rest.
      return out.setFromMatrixPosition(following.matrixWorld).lerp(center,.54);
    }
    if (following.userData.eyeLine) return following.userData.eyeLine(out);
    return out.setFromMatrixPosition(following.matrixWorld);
  }

  function sampleVisitor(track=following) {
    const pixel = Math.min((camera.top-camera.bottom)/height, (camera.right-camera.left)/width) / camera.zoom;
    visitor.sample(elapsed, settings.mode, track, pixel);
  }

  // The key and floor cameras are fixed in stage space. A paused
  // orbit changes only the colour camera. Never reuse a map across poses,
  // material edits, actor loads or context restoration.
  let mapsValid = false;
  function pose(dt, select) {
    mapsValid = false;
    pivot.matrix.identity();
    pivot.updateMatrixWorld(true);
    try {
      elapsed = select ? 0 : elapsed + dt;
      // A shared action clock, with independent controllers and contact solves.
      if (visitor) sampleVisitor();
      else for (const actor of [root, second]) {
        if (select) actor.userData.selectAction(select);
        else actor.userData.animate(elapsed,dt);
      }
    } finally {
      pivot.matrix.copy(framing);
      pivot.matrixWorldNeedsUpdate = true;
    }
    if (following) {
      // Follow the displacement only. Keep manual pan offsets as the
      // picker stoops or the operator straightens between strokes.
      anchor(anchorDelta).sub(anchorPosition);
      target.add(anchorDelta);
      presetTarget.add(anchorDelta);
      anchorPosition.add(anchorDelta);
    }
  }

  // Three runs the shadow pass per material group. Keep the skinned
  // body's original hooks and omit just the transparent groups, so a
  // wine glass cannot project an opaque disc onto a palm.
  const shadowReady = new WeakSet();
  const skipShadow = m => m.isShaderMaterial || (m.transparent && m.opacity < .5);
  function cast(node) {
    if (!node.isMesh || shadowReady.has(node)) return;
    shadowReady.add(node);
    if (!quality.msaa && filamentCoverage(node)) return;
    if (node.name === 'Fitted beard' || node.name === 'Combed strands') return;
    if (Array.isArray(node.material)) {
      const before = node.onBeforeShadow, after = node.onAfterShadow;
      let count;
      node.onBeforeShadow = function(...args) {
        before.apply(this,args);
        const group = args[6];
        if (group && skipShadow(this.material[group.materialIndex])) {
          count = group.count;
          group.count = 0;
        }
      };
      node.onAfterShadow = function(...args) {
        if (count !== undefined) {
          args[6].count = count;
          count = undefined;
        }
        after.apply(this,args);
      };
    } else if (skipShadow(node.material)) return;
    node.castShadow = node.receiveShadow = true;
  }

  let checkReference,checkStudy;
  function renderPass(x, upgraded) {
    (upgraded?checkStudy:checkReference)?.();
    root.visible = !upgraded;
    second.visible = upgraded;
    const light = upgraded && Object.hasOwn(lights,settings.light) ? settings.light : 'gallery';
    renderer.shadowMap.enabled = light !== 'gallery';
    illuminate(light);
    const studio = light !== 'gallery', grounded = studio && row.kind !== 'Wildlife';
    shadow.visible = grounded;
    shadow.material.opacity = contact ? .42 : 1;
    if (contact) contact.patch.visible = grounded;
    renderer.setViewport(x,0,width,height);
    renderer.setScissor(x,0,width,height);
    try {
      if (upgraded) {
        surface.apply(settings);
        // Astra and the Heroes can add facial meshes between poses. Avoid
        // shadows from translucent glass, highlights and helper sprites.
        if (!quality.msaa || renderer.shadowMap.enabled) second.traverseVisible(cast);
      }
      const reuse = studio && mapsValid && ['Heroes','Uni','Sip Academy','Sip Equip','Village'].includes(row.tab);
      renderer.shadowMap.autoUpdate = !reuse;
      if (grounded && contact && !reuse) contact.render();
      // Offscreen targets reset the pane viewport. Put it back before
      // the colour pass, or Split would paint one half across the other.
      renderer.setViewport(x,0,width,height);
      renderer.setScissor(x,0,width,height);
      if (studio && develop) {
        renderer.setRenderTarget(develop.target(width,height));
        renderer.clear();
        renderer.render(scene,camera);
        renderer.setRenderTarget(null);
        renderer.setViewport(x,0,width,height);
        renderer.setScissor(x,0,width,height);
        develop.present(camera,offset.radius);
      } else renderer.render(scene,camera);
      if (studio) mapsValid = true;
    } finally {
      renderer.setRenderTarget(null);
      renderer.shadowMap.autoUpdate = true;
      // Return the second actor to its own working materials between draws.
      if (upgraded) surface.restore();
    }
  }

  // In a duet the selected person sits to one side and faces the
  // partner. Use the same orbit and scale in the guest's frame for
  // Face, leaving the shared table in view for Full and Hands.
  const eyes=new T.Vector3(), eyeTurn=new T.Quaternion();
  const savedPosition=new T.Vector3(), savedRotation=new T.Quaternion();
  const upAxis=new T.Vector3(0,1,0);
  function paint() {
    if (!width || !height) return;
    dirty = false;
    if (visitor) sampleVisitor(); // Zoom, resize or a paused pane switch.
    camera.position.setFromSpherical(offset).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    const paired=preset==='portrait' && settings.mode!=='original' && second.userData.portraitEyes;
    if (preset?.startsWith('wrist:') || paired || (preset==='portrait' && settings.mode!=='original' && following?.userData.eyeLine)) {
      // The toolbar margin is measured in screen pixels. Three keeps
      // an asymmetric frustum's centre in world space through zoom, so
      // at 6x the eyes would climb by six margins instead of one.
      camera.projectionMatrix.elements[13]/=camera.zoom;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    // One clock and camera. Splitting the drawing buffer keeps both
    // performances in sync even when a shader takes time to load.
    const split = settings.mode === 'split';
    if (split || settings.mode === 'original') renderPass(0,false);
    if (paired) {
      savedPosition.copy(camera.position);
      savedRotation.copy(camera.quaternion);
      try {
        paired(eyes);
        eyes.y-=.034*span.y;
        eyeTurn.setFromAxisAngle(upAxis,second.userData.portraitYaw ?? -.86*second.userData.duetSide);
        camera.position.sub(presetTarget).applyQuaternion(eyeTurn).add(eyes);
        camera.quaternion.premultiply(eyeTurn);
        renderPass(split ? width : 0,true);
      } finally {
        camera.position.copy(savedPosition);
        camera.quaternion.copy(savedRotation);
        camera.updateMatrixWorld();
      }
    } else if (split || settings.mode === 'upgrade') renderPass(split ? width : 0,true);
  }

  // Capability hints can flatter a hot or busy device. Judge half-second
  // windows of real playback, and give up the occlusion pass and then the
  // moving contact shadow. Neither step recompiles a material.
  function pace(gap) {
    if (settings.mode === 'original' || settings.light === 'gallery' || gap > 400) return;
    if (gap > 34) slow++;
    if (++timed < 30) return;
    if (slow > 20) {
      if (develop?.occlusion) develop.occlusion = false;
      else if (contact) {
        contact.dispose();
        contact = null;
      }
      canvas.dataset.eased = develop && contact ? 'occlusion' : 'contact';
    }
    slow = timed = 0;
  }

  function draw(now) {
    frame = 0;
    if (!root || document.hidden || !inView) return;
    if (playing && lastTime != null) {
      pose(Math.min(.1,(now-lastTime)/1000) * settings.speed);
      dirty = true;
      pace(now-lastTime);
    }
    lastTime = now;
    if (dirty) paint();
    if (camera.zoom !== reportedZoom) report();
    schedule();
  }

  function resize() {
    const parts = settings.mode === 'split' ? 2 : 1;
    const css = Math.max(1,host.clientWidth*host.clientHeight);
    const budget=Math.min(quality.pixels,matchMedia('(max-width:600px)').matches?520000:1450000);
    const density = Math.min(devicePixelRatio,quality.dpr,Math.sqrt(budget/css));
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
    // A narrow split can be smaller than the projected vat diameter.
    // Reserve horizontal space for both the vessel and the far shoulder.
    const vat=row?.tab==='Village' && row.name==='Cellar worker' && settings.mode!=='original';
    const cart=settings.mode!=='original' && (row?.tab==='Uni' || row?.tab==='Sip Academy')
      && campusFocus[row.image.match(/uni-(\d+)\.webp$/)?.[1]]?.cart;
    // Half-width also includes loaded cases at the ends of the route.
    const load=cart ? (cart>.5?1.31:.98)*pivot.scale.x/aspect : 0;
    const radius = Math.max(load,span.y*Math.max(fit,.5/(1-margin)),vat ? .43*pivot.scale.x/aspect : 0,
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
    if (second.userData.duetSide) {
      span.x=Math.max(span.x,(row.tab==='Sip Equip' ? 2.02 : row.tab==='Village' ? 1.21 : 1.8)*scale);
    }
    center.set(0,0,0);
    if (row.tab === 'Heroes') center.y = -.045 * span.y;
    pivot.position.add(center);
    pivot.updateMatrix();
    framing.copy(pivot.matrix);
    shadow.scale.set(Math.max(.58*span.y,span.x*1.48),Math.max(.43*span.y,span.z*1.23),1);
    shadow.position.set(0,center.y-span.y/2-.004,0);
    contact?.place(shadow.scale.x,shadow.scale.y,shadow.position.y);
    if (row.tab === 'Heroes') span.y *= 1.075;
    if (row.tab === 'Village' && row.kind === 'Wildlife') {
      span.y = Math.max(span.y,span.x*.85,span.z*.85);
    }
  }

  function focus(key) {
    following = null;
    if (visitor && key==='portrait') sampleVisitor(true);
    preset = key;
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
    // See both blades enter and leave the river over the near gunwale.
    if (settings.mode!=='original' && row.tab==='Village' && row.name==='Oarsman' &&
        (key==='body' || key==='reset')) direction.set(3.5,3,8);
    // The open fermenter sits in front of the cellar worker. Keep the feet
    // and the working end of the rake visible over the near wall.
    const cellar=row.tab==='Village' && row.name==='Cellar worker';
    if (cellar && (key==='body' || key==='reset')) {
      direction.set(-5,4.5,6);
      if (settings.mode!=='original') {
        target.z+=.45*pivot.scale.x;
        camera.zoom=.77;
      }
    }
    const campus = settings.mode!=='original' && (row.tab==='Uni' || row.tab==='Sip Academy')
      && campusFocus[row.image.match(/uni-(\d+)\.webp$/)?.[1]];
    if (campus?.body && (key==='body' || key==='reset')) {
      direction.set(...campus.body);
      target.z+=(campus.counter?0:campus.cart??.17)*pivot.scale.x;
      camera.zoom=.925;
    }
    if (key === 'portrait' || key === 'hands') {
      const portrait = key === 'portrait';
      const paired=portrait && settings.mode!=='original' && second.userData.portraitEyes;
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
        // The press, vat and trellis shift the actor off the centre of
        // the equipment bounds. Frame the eyes on request, in both panes.
        const hero=portrait && settings.mode!=='original' && row.tab==='Heroes'
          && second.children.find(node=>node.userData.eyeLine);
        const marker=hero || (portrait && second.userData.eyeLine ? second :
          row.tab==='Astra' && second.getObjectByName(portrait ? 'Estate portrait' : 'Estate grip'));
        if (marker) {
          following = marker;
          target.copy(anchor(anchorPosition));
          if (portrait) target.y -= span.y*.006;
          if (row.tab==='Sip Equip' && settings.mode==='original') target.y -= (camera.top + camera.bottom) / 2;
        }
        if (!paired && !marker && second.userData.duetSide && settings.mode === 'upgrade' && (portrait || !campus?.counter))
          target.x += second.userData.duetSide * (row.tab==='Sip Equip' ? .49 : row.tab==='Village' ? .37 : .39) * pivot.scale.x;
        if (row.tab === 'Heroes' && portrait && !hero) target.y += .026;
        direction.set(portrait ? .65 : -2,portrait ? .2 : 1.4,8);
        // A level camera hides the eyes under a working brim. Keep one
        // stable oblique angle through the lift, clear of the instrument.
        if (portrait && row.tab === 'Sip Equip') {
          if (raised && second.getObjectByName('Operator light')) direction.set(-2.7,-2.55,8);
          else if (/brass tap|silver tap/i.test(row.look)) direction.set(-5.25,-1.6,8);
          else if (/straw hat|(?:dark|peaked|work) cap/i.test(row.look))
            direction.set(-1.45,raised ? -3.35 : -1.35,8);
        }
        // See under the reader's cap even as the guide comes up. Apply
        // this fixed angle on Face only, leaving subsequent orbits alone.
        if (portrait && (row.tab==='Uni' || row.tab==='Sip Academy')
            && action==='Walk with a guidebook' && /\bcap\b/i.test(row.look)) {
          direction.set(2.12,-3.19,8);
          target.y += .038*span.y;
        }
        if (campus && !paired) {
          const [x,y,lift]=portrait ? campus.face : campus.hands;
          direction.set(x,y,8);
          target.y += lift*span.y;
          if (campus.counter && settings.mode==='upgrade') {
            // Hands meet at the register. Face follows the selected
            // participant on the left, even when the roles are reversed.
            const lead=second.children[0].position;
            target.x=portrait?lead.x*pivot.scale.x:0;
            target.z=portrait?lead.z*pivot.scale.x:0;
          }
        }
        if (portrait && marker?.userData?.estateRole) {
          // Keep the eyes clear of the brim, bottle and barrel through
          // each work cycle. A stable angle leaves the pan to the viewer.
          const role=marker.userData.estateRole;
          if (role==='picker') direction.set(4,-6.04,8);
          else if (role==='press') direction.set(-4.7,-4.7,8);
          else if (role==='cellar') direction.set(4.7,-6.4,8);
          else if (role==='pour') direction.set(-1.34,-1.55,8);
          else if (role==='stir') direction.set(-1.32,-.96,8);
          else direction.set(-1.14,role==='carrier'?-3.39:-.88,8);
        }
        if (!portrait && cellar) {
          direction.set(-4,5,6);
          target.y+=span.y*.09;
        }
        if (!portrait && row.tab === 'Astra') {
          if (row.name === 'Barrel sampler') direction.set(7.2,2.8,4);
          if (row.name === 'Press operator') direction.set(4.6,3.7,6);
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
        if (portrait && row.tab==='Astra' && second.getObjectByName('Estate portrait'))
          camera.zoom=Math.min(5,camera.zoom*1.26);
        if (campus?.payment && settings.mode==='upgrade' && !portrait)
          camera.zoom=Math.min(5,camera.zoom*1.3);
        if (campus && portrait) camera.zoom=Math.min(5,camera.zoom*1.24);
        // The portrait camera can close in only where it can track an
        // actual socket or the head frame. Preserve the shared scale for
        // comparisons, and leave room for hands and tools in the paired view.
        if (portrait && following?.userData.eyeLine && settings.mode!=='original') {
          const head=subject*(row.tab==='Heroes'?.122:.124);
          const close=Math.min(camera.top/head,camera.right/(head*.95));
          camera.zoom=T.MathUtils.clamp(close,1.3,6.8);
        }
        if (campus && !portrait) {
          const fruit=second.getObjectByName('Orchard apple');
          if (fruit) {
            following=fruit;
            target.copy(anchor(anchorPosition));
            const radius=settings.mode==='split' ? .43 : .172;
            camera.zoom=T.MathUtils.clamp(Math.min(camera.right,camera.top)/(radius*pivot.scale.x),1,12);
          }
        }
        if (cellar && !portrait) camera.zoom*=.94;
        if (!portrait && row.tab==='Sip Equip' && action==='Follow a line of text') {
          // Look down at both pages and leave room for the sweep across
          // a line. Match the same point and scale in both panes.
          direction.set(0,3,1);
          const scale=pivot.scale.x;
          camera.zoom=T.MathUtils.clamp(Math.min(camera.right/(.205*scale),camera.top/(.163*scale)),1,8);
          target.set(0,.818,.535).applyMatrix4(framing);
          const up=new T.Vector3(0,1,-3).normalize();
          target.addScaledVector(up,-.5*(camera.top+camera.bottom)*(1-1/camera.zoom));
        }
        if (paired) {
          camera.zoom=T.MathUtils.clamp(Math.min(camera.top/(.16*subject),camera.right/(.15*subject)),1.3,6.8);
        } else if (second.userData.duetSide && settings.mode === 'split')
          camera.zoom = Math.min(camera.zoom,portrait ? (row.tab==='Village'?1.35:1.5) : 1.3);
      } else {
        // The studio labels these as Center and Detail for art and fauna.
        camera.zoom = portrait ? 1.6 : 3.2;
        if (!portrait && settings.mode!=='original' && second.userData.carvingFocus) {
          // Both panes share one camera. Centre a real feature of the work
          // instead of a gap between two figures or a blank pedestal.
          const [x,y,radius=.399]=second.userData.carvingFocus;
          target.x+=x;
          target.y+=y-(camera.top+camera.bottom)*.5;
          camera.zoom=T.MathUtils.clamp(Math.min(camera.top,camera.right)/radius,1.2,5);
        }
      }
    }
    presetTarget.copy(target);
    presetZoom = camera.zoom;
    offset.setFromVector3(direction);
  }

  function cursor() {
    canvas.style.cursor = tool === 'pan' ? 'move' : 'grab';
  }

  function command(key) {
    if (!root) return;
    if (wristMesh && (key==='wrist:L' || key==='wrist:R')) {
      playing=false;
      lastTime=null;
      preset=key;
      following=wristMesh;
      target.copy(anchor(anchorPosition));
      presetTarget.copy(target);
      presetZoom=camera.zoom=T.MathUtils.clamp(Math.min(camera.top,camera.right)/(.146*pivot.scale.x),1,16);
    } else if (key.startsWith('angle:') && Object.hasOwn(views,key.slice(6))) {
      angle=key.slice(6);
      const [yaw,elevation]=views[angle];
      offset.theta=T.MathUtils.degToRad(yaw);
      offset.phi=T.MathUtils.degToRad(90-elevation);
      playing=false;
      lastTime=null;
    } else if (key === 'toggle' && root.userData.animate) {
      playing = !playing;
      lastTime = null;
    } else if ((key === 'step' || key === 'advance') && root.userData.animate) {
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
      angle=null;
      focus(key);
    } else return;
    report();
    if (key === 'toggle' || key === 'pan' || key === 'rotate') schedule();
    else requestDraw();
  }

  // A split canvas has two independent pointer origins but a single camera.
  // Work in CSS pixels, then scale to orthographic units at the current zoom.
  const pointers = new Map();
  function pan(dx,dy) {
    const shift = new T.Vector3(-dx,dy,0).applyQuaternion(camera.quaternion);
    target.addScaledVector(shift,(camera.top-camera.bottom)/(host.clientHeight*camera.zoom));
  }
  function orbit(dx,dy) {
    if(angle){angle=null;report();}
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
    if (inView) schedule();
  });
  visibility.observe(host);
  document.addEventListener('visibilitychange',() => {
    lastTime = null;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else requestDraw();
  }, options);
  canvas.addEventListener('webglcontextrestored',() => {
    // The filtered rooms lived only on the lost context.
    mapsValid = false;
    illuminate.restore();
    develop?.release();
    requestDraw();
  },options);

  function release() {
    wristMesh=following=null;
    pending?.abort();
    cancelAnimationFrame(frame);
    frame = 0;
    dirty = false;
    pointers.clear();
    if (root) {
      pivot.remove(root,second);
      checkReference=checkStudy=null;
      surface.dispose();
      dispose(root);
      dispose(second);
      root = second = surface = visitor = null;
    }
    renderer.setScissorTest(false);
    renderer.clear();
  }

  async function load(entry, initialFocus = 'body') {
    if (lifetime.signal.aborted) return;
    release();
    pending = new AbortController();
    const {signal} = pending;
    let object, version, finish;
    try {
      // Await both loads even on failure. A late result still owns resources.
      const [first, next] = await Promise.allSettled([
        model(entry,signal), revision(entry,signal), passes
      ]);
      object = first.value;
      version = next.value;
      if (first.status === 'rejected') throw first.reason;
      if (next.status === 'rejected') throw next.reason;
      signal.throwIfAborted();
      // Restrict fitting to revision(). The reference must retain the
      // same mesh and animation as a fresh People load.
      let optimize;
      if(entry.tab==='Heroes')optimize=(await import('./hero-batches.js')).batchHero;
      else if(['Uni','Sip Academy','Sip Equip','Village'].includes(entry.tab))
        optimize=(await import('./scene-optimize.js')).batchProps;
      signal.throwIfAborted();
      finish = await createSurface(version,entry,signal);
      signal.throwIfAborted();
      root = object;
      second = version;
      surface = finish;
      row = entry;
      // Derive the shared camera from the untouched reference bounds.
      // Axis-aligned boxes of combined meshes can overestimate a tilted limb.
      mapsValid = false;
      fit();
      checkReference=optimize?.(object,{tier});
      checkStudy=optimize?.(version,{tier,finish});
      finish.prepareBatches?.();
      if (row.tab === 'ISG') visitor = visitorFrame(root, second, tier === 'low');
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
      angle=null;
      focus(initialFocus);
      paint();
      // Partners are added after the selected performer. Track only the
      // selected rig and only when it exposes both posed centres.
      second.traverse(node=>{
        if(!wristMesh && node.geometry?.userData.studioWrists)wristMesh=node;
      });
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
    humminExpression() { return findHumminExpression(second); },
    configure(next) {
      if (Object.keys(next).every(key => settings[key] === next[key])) return;
      const mode = settings.mode;
      mapsValid = false;
      settings = {...settings,...next};
      if (settings.mode !== mode) {
        resize();
        if(preset?.startsWith('wrist:')){
          angle=null;
          focus('hands');
        }
        const cellar=row?.tab==='Village' && row.name==='Cellar worker';
        if ((row?.kind==='Human' && preset==='portrait' && (following || row.tab==='Heroes')) ||
            (preset==='hands' && (second?.userData.carvingFocus || second?.getObjectByName('Orchard apple'))) ||
            (second?.userData.duetSide && (preset === 'portrait' || preset === 'hands')) ||
            (cellar && (preset==='body' || preset==='reset'))) {
          // Frame the additional table guest or fermenter while keeping
          // the user's orbit, pan and zoom relative to the preset.
          const manualOffset = offset.clone(), manualZoom = camera.zoom / presetZoom;
          const displacement = target.clone().sub(presetTarget);
          focus(preset);
          target.add(displacement);
          offset.copy(manualOffset);
          camera.zoom = T.MathUtils.clamp(camera.zoom*manualZoom,.2,45);
        }
        report();
      }
      requestDraw();
    },
    destroy() {
      if (lifetime.signal.aborted) return;
      lifetime.abort();
      observer.disconnect();
      visibility.disconnect();
      release();
      dispose(shadow);
      contact?.dispose();
      develop?.dispose();
      illuminate.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
