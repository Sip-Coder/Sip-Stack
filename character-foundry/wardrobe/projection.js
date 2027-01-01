// Isolated studio diagnostic. Camera-ray separation is not shell penetration.
import * as T from 'three';

export function screenLayers(rig, surfaces, pairs, viewName, capture) {
  const scene = new T.Scene();
  if (rig.root.parent) throw Error('Use a detached diagnostic rig');
  scene.add(rig.root);
  const renderer = new T.WebGLRenderer({ antialias: false });
  const size = 720;
  const target = new T.WebGLRenderTarget(size, size, {
    minFilter: T.NearestFilter, magFilter: T.NearestFilter,
  });
  renderer.setRenderTarget(target);
  const span = { sippy: .84, roma: .68, hummin: 1.22 }[rig.name];
  const camera = new T.OrthographicCamera(-span/2, span/2, span/2, -span/2, .01, 5);
  const focus = new T.Vector3();
  const carrier = rig.name === 'roma' ? rig.root.getObjectByName('Roma crossbody pouch') : rig.chest;
  carrier.getWorldPosition(focus);
  if (rig.name === 'roma') focus.add(new T.Vector3(.1, .13, 0));
  if (rig.name === 'hummin') focus.y -= .08;
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide });
  // Pack orthographic depth into 24 bits. Reserve white for background.
  material.onBeforeCompile = shader => {
    const marker = '#include <dithering_fragment>';
    if (!shader.fragmentShader.includes(marker)) throw Error('Unknown Three shader');
    shader.fragmentShader = shader.fragmentShader.replace(marker, `
      float q = floor(gl_FragCoord.z * 16777214.0 + .5);
      gl_FragColor = vec4(floor(q / 65536.0), floor(mod(q, 65536.0) / 256.0),
                          mod(q, 256.0), 255.0) / 255.0;
    `);
  };
  scene.overrideMaterial = material;
  renderer.setClearColor(0xffffff);
  const meshes = new Map();
  rig.root.traverseVisible(m => { if (m.isMesh) meshes.set(m, m.layers.mask); });
  function depthPass(group) {
    for (const m of meshes.keys()) m.layers.mask = !group || group.includes(m) ? 1 : 0;
    renderer.render(scene, camera);
    const rgba = new Uint8Array(4*size*size);
    renderer.readRenderTargetPixels(target, 0, 0, size, size, rgba);
    const scale = (camera.far-camera.near)*1000/16777214;
    return Float32Array.from({ length: size*size }, (_, i) => {
      const q = rgba[4*i]*65536 + rgba[4*i+1]*256 + rgba[4*i+2];
      return q === 16777215 ? Infinity : q*scale;
    });
  }
  const directions = {
    front: [0,.08,1], left: [-.78,.1,1], right: [.68,.12,1],
    back: [0,.08,-1], 'back-left': [-1,.1,-.4], 'back-right': [1,.1,-.4],
  };
  const views = [];
  try {
    for (const name of viewName ? [viewName] : ['front', 'left', 'right']) {
      const direction = directions[name];
      const flagged = capture ? new Set() : null;
      camera.position.set(...direction).normalize().multiplyScalar(2).add(focus);
      camera.lookAt(focus);
      const full = depthPass();
      const layers = new Map();
      const view = { direction, pairs: {} };
      for (const {outer, inner} of pairs) {
        for (const key of [outer, inner]) {
          if (!layers.has(key)) layers.set(key, depthPass([surfaces[key]].flat()));
        }
        const a = layers.get(outer), b = layers.get(inner);
        const row = { commonPixels: 0, nearPixels: 0 };
        for (let i = 0; i < full.length; i++) {
          if (!Number.isFinite(a[i]+b[i])) continue;
          row.commonPixels++;
          const d = a[i]-b[i];
          if (d > .05 && d < 10 && Math.abs(full[i]-b[i]) < .003) {
            row.nearPixels++;
            flagged?.add(i);
            row.firstPixel ??= [i%size, size-1-Math.floor(i/size)];
          }
        }
        view.pairs[outer+'/'+inner] = row;
      }
      if (!Object.values(view.pairs).some(row => row.commonPixels)) throw Error('Empty depth pass');
      if (capture) {
        // Restore real materials and occluders before drawing the union mask.
        for (const [m, mask] of meshes) m.layers.mask = mask;
        scene.overrideMaterial = null;
        const key = new T.DirectionalLight(0xfff5e3, 2.1);
        key.position.set(...direction).add(new T.Vector3(.2,.6,.1));
        scene.add(key, new T.HemisphereLight(0xfafaff, 0xd1baab, 1.64));
        scene.background = new T.Color(0xf4eee4);
        renderer.setRenderTarget(null);
        renderer.setSize(size, size);
        renderer.render(scene, camera);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(renderer.domElement, 0, 0);
        const pose = canvas.toDataURL().split(',')[1];
        ctx.fillStyle = '#00ffff';
        for (const i of flagged) ctx.fillRect(i%size, size-1-Math.floor(i/size), 1, 1);
        view.images = { pose, mask: canvas.toDataURL().split(',')[1] };
      }
      views.push(view);
    }
  } finally {
    for (const [m, mask] of meshes) m.layers.mask = mask;
    material.dispose();
    target.dispose();
    renderer.dispose();
    scene.remove(rig.root);
  }
  return { size, span, views };
}
