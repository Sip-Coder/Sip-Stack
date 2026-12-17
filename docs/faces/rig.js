import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { warmShaders } from '../assets/sip-warm.js';
import { createWidgets } from './widgets.js';

const inch = .0254;

// The export gives each Blender quad a UV square. Filter only its perimeter,
// so triangulation never shows through and no second surface can z-fight.
function clay(mesh) {
  const material = new T.MeshPhongMaterial({
    color: 0xd0d0cd, specular: 0x181716, shininess: 16,
    vertexColors: !!mesh.geometry.attributes.color,
  });
  const wire = { value: 1 };
  material.onBeforeCompile = shader => {
    shader.uniforms.wire = wire;
    shader.vertexShader = 'varying vec2 quad;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', 'quad = uv;');
    shader.fragmentShader = 'uniform float wire; varying vec2 quad;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec2 rate = max(fwidth(quad), vec2(0.0001));
        vec2 distancePx = min(quad, 1.0 - quad) / rate;
        vec2 edge = (1.0 - smoothstep(0.0, 0.82, distancePx))
                  * (1.0 - smoothstep(0.15, 0.45, rate));
        outgoingLight *= 1.0 - wire * .55 * max(edge.x, edge.y);
        #include <opaque_fragment>
      `);
  };
  mesh.material = material;
  return wire;
}

// One small studio catchlight shared by iris, pupil and sclera. Reflect
// off the animated eye normals so glints stay under the lids during a blink.
function catchlight(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 softbox = normalize(normalize(vViewPosition) + normalize(vec3(-.35, .36, 1.)));
    float radius = length(normal - softbox);
    outgoingLight += vec3(.95, .97, 1.) * (1. - smoothstep(.032, .09, radius));
    #include <opaque_fragment>
  `);
}

// Composite the resolved clay over a studio sweep and a fading perspective
// floor grid. One opaque fullscreen draw is the only write to the canvas.
function presentation(map) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  const screen = new T.Mesh(geometry, new T.ShaderMaterial({
    uniforms: { clay: { value: map }, aspect: { value: 1 } },
    depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy * .5 + .5;
        gl_Position = vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D clay;
      uniform float aspect;
      varying vec2 p;
      void main() {
        vec4 object = texture2D(clay, p);
        vec2 xy = (p - .5) * vec2(aspect, 1.);
        float glow = exp(-4. * dot(xy, xy));
        vec3 studio = vec3(.021,.029,.032) + glow * vec3(.071,.085,.091);
        float depth = max(.08, .49 - p.y);
        vec2 floorUV = vec2(3. * xy.x, 1.1) / depth;
        vec2 lines = abs(fract(floorUV + .5) - .5) / max(fwidth(floorUV), vec2(.001));
        float grid = 1. - smoothstep(.05,.93,min(lines.x,lines.y));
        studio += .038 * grid * smoothstep(.12,.39,depth);
        gl_FragColor = vec4(object.rgb + studio * (1. - object.a), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  screen.frustumCulled = false;
  return screen;
}

function joint(scene, name) {
  const bone = scene.getObjectByName(name);
  const rest = bone.quaternion.clone();
  const delta = new T.Quaternion(), angles = new T.Euler(0, 0, 0, 'YXZ');
  return (yaw, pitch, roll = 0) => {
    delta.setFromEuler(angles.set(-pitch, yaw, -roll));
    bone.quaternion.copy(rest).multiply(delta);
  };
}

async function loadPortrait() {
  const url = new URL('./bust.glb.gz', import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Portrait returned HTTP ${response.status}`);
  const data = await response.arrayBuffer();
  // Some static hosts send Content-Encoding: gzip and the browser already
  // unwrapped the transport envelope. Decode once before GLB meshopt unpacking.
  const signature = new DataView(data).getUint16(0);
  const glb = signature === 0x1f8b
    ? await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : data;
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, url.href);
}

export async function createRig(container, { onStart, onInput, onError }) {
  const { scene } = await loadPortrait();
  scene.updateMatrixWorld(true);
  const bust = scene.getObjectByName('Bust');
  const head = joint(scene, 'Head');
  const eyes = [joint(scene, 'EyeL'), joint(scene, 'EyeR')];
  const surfaces = [];
  const skeletons = new Set();
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    if (['Pupil', 'Iris', 'Sclera'].includes(mesh.material.name)) mesh.material.onBeforeCompile = catchlight;
    if (mesh.skeleton) skeletons.add(mesh.skeleton);
    if (mesh.morphTargetDictionary) {
      surfaces.push([mesh.morphTargetInfluences, Object.entries(mesh.morphTargetDictionary)]);
    }
  });
  const wire = clay(bust);
  scene.add(new T.HemisphereLight(0xfff9f5, 0x8a96a3, .88));
  function light(x, y, z, color, intensity) {
    const source = new T.DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(-3, 4, 4, 0xfff9ed, 2.35);
  light(4, 1, 2, 0xd8eaff, .68);
  light(2, 2, -2, 0xf6f9ff, 3.8);
  const camera = new T.PerspectiveCamera(23, 1, .25, 2);
  const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true });
  renderer.autoClear = false;
  renderer.setClearColor(0, 0);
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(2, renderer.capabilities.maxSamples), resolveDepthBuffer: false,
  });
  const screen = presentation(target.texture);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;visibility:hidden';
  canvas.setAttribute('aria-label', 'Clay expression rig');
  container.prepend(canvas);
  const events = new AbortController();
  const widgets = createWidgets(container, bust, scene.getObjectByName('Head'), camera,
    { onStart, onInput, signal: events.signal });
  let pose = {}, ghost, generation = 0, ready = false, disposed = false;

  function draw() {
    if (!ready || disposed || document.hidden) return;
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    for (const [weights, keys] of surfaces) {
      for (const [name, index] of keys) {
        // Closed lids have priority over a simultaneous squint or wide gaze.
        const blink = /^eye(Squint|Wide)/.test(name) ? pose['eyeBlink' + name.at(-1)] : 0;
        weights[index] = (pose[name] || 0) * (1 - (blink || 0));
      }
    }
    head((pose.yaw || 0) * .78, (pose.pitch || 0) * .38, (pose.roll || 0) * .38);
    for (const turn of eyes) turn((pose.lookX || 0) * .4, (pose.lookY || 0) * .28);

    camera.aspect = screen.material.uniforms.aspect.value = w / h;
    camera.zoom = (pose.zoom || 1) * Math.min(1, camera.aspect / .84);
    camera.position.set(0, 0, 31 * inch);
    camera.lookAt(0, (-1.04 + (camera.zoom - 1) * .45) * inch, 0);
    camera.updateProjectionMatrix();
    const scale = Math.min(1.65, devicePixelRatio || 1, Math.sqrt(640000 / (w * h)));
    target.setSize(Math.floor(w * scale), Math.floor(h * scale));
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    // Resize only when we have the entire replacement frame ready.
    if (canvas.width !== target.width || canvas.height !== target.height) {
      renderer.setDrawingBufferSize(w, h, scale);
    }
    renderer.render(screen, camera);
    if (wire.value) widgets.update(w, h, pose, ghost);
    canvas.style.visibility = 'visible';
  }

  async function warm() {
    const ticket = ++generation;
    await warmShaders(renderer, [[scene, camera, target], [screen, camera]]);
    if (ticket !== generation) return;
    ready = true;
    draw();
  }

  const { signal } = events;
  const observer = new ResizeObserver(draw);
  observer.observe(container);
  document.addEventListener('visibilitychange', draw, { signal });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    generation++;
    ready = false;
    canvas.style.visibility = 'hidden';
    widgets.hide();
    target.dispose();
    for (const skeleton of skeletons) skeleton.dispose();
  }, { signal });
  canvas.addEventListener('webglcontextrestored', () => warm().catch(onError), { signal });

  function dispose() {
    if (disposed) return;
    disposed = true;
    generation++;
    events.abort();
    observer.disconnect();
    widgets.dispose();
    for (const skeleton of skeletons) skeleton.dispose();
    scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    screen.geometry.dispose();
    screen.material.dispose();
    target.dispose();
    renderer.dispose();
    canvas.remove();
  }
  try { await warm(); } catch (error) { dispose(); throw error; }
  return {
    dispose,
    setOverlays(visible) {
      wire.value = visible ? 1 : 0;
      if (!visible) widgets.hide();
      draw();
    },
    setPose(next, cursor) {
      pose = next;
      ghost = cursor;
      draw();
    },
  };
}
