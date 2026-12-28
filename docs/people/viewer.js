import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { model, dispose } from './models.js';

const views = new Map();
export function clear() {
  for (const view of views.values()) view.destroy();
  views.clear();
}

export async function inspect(panel, row) {
  const status = panel.querySelector('output');
  const host = panel.querySelector('.stage');
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(canvas);
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', row.name + ' in 3D. Arrow keys rotate, Shift and arrows pan, plus and minus zoom, Home resets.');
  const camera = new T.OrthographicCamera(-1,1,1,-1,.01,50);
  const controls = new OrbitControls(camera,canvas);
  controls.minZoom = .2;
  controls.maxZoom = 45;
  controls.zoomToCursor = true;
  controls.zoomSpeed = 1.15;
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xfffbf4, 0xe3e0d5, 1.68));
  function light(x,y,z,intensity,color) {
    const lamp = new T.DirectionalLight(color,intensity);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  light(-4,6,4,2.1,0xfff5e6);
  light(3,3,-3,2.1,0xfff0db);
  light(4,0,4,.6,0xd7eeff);
  const request = new AbortController();
  let root, frame, span = new T.Vector3(1,1,1);
  // Only paint in response to camera changes, loading or a resize.
  function draw() {
    if (!root || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene,camera);
      panel.querySelector('.factor').textContent = +(camera.zoom.toFixed(1)) + '×';
    });
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const radius = .57 * Math.max(span.y, span.x / aspect, span.z / aspect);
    camera.top = radius;
    camera.bottom = -radius;
    camera.left = -radius * aspect;
    camera.right = radius * aspect;
    camera.updateProjectionMatrix();
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  controls.addEventListener('change', draw);
  function zoom(factor) {
    camera.zoom = T.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
    camera.updateProjectionMatrix();
    draw();
  }
  function move(dx,dy,pan) {
    const offset = camera.position.clone().sub(controls.target);
    if (pan) {
      const delta = new T.Vector3(-dx,dy,0).applyQuaternion(camera.quaternion)
        .multiplyScalar(camera.top * .15 / camera.zoom);
      camera.position.add(delta);
      controls.target.add(delta);
    } else {
      const sphere = new T.Spherical().setFromVector3(offset);
      sphere.theta -= dx * Math.PI / 12;
      sphere.phi -= dy * Math.PI / 12;
      camera.position.copy(controls.target).add(offset.setFromSpherical(sphere.makeSafe()));
    }
    controls.update();
  }
  canvas.onkeydown = e => {
    const dir = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (dir) move(...dir,e.shiftKey);
    else if (['+','='].includes(e.key)) zoom(1.25);
    else if (e.key === '-') zoom(.8);
    else if (e.key === 'Home') controls.reset();
    else return;
    e.preventDefault();
  };
  panel.querySelector('.tools').onclick = e => {
    const action = e.target.closest('button')?.dataset.action;
    if (action === 'in') zoom(1.35);
    if (action === 'out') zoom(1/1.35);
    if (action === 'fit') controls.reset();
    if (action === 'pan' || action === 'rotate') {
      controls.mouseButtons.LEFT = action === 'pan' ? T.MOUSE.PAN : T.MOUSE.ROTATE;
      controls.touches.ONE = action === 'pan' ? T.TOUCH.PAN : T.TOUCH.ROTATE;
      canvas.style.cursor = action === 'pan' ? 'move' : 'grab';
      for (const button of panel.querySelectorAll('[aria-pressed]')) {
        button.setAttribute('aria-pressed',String(button.dataset.action === action));
      }
    }
  };
  views.set(panel,{destroy() {
    request.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    controls.dispose();
    if (root) dispose(root);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }});
  const object = await model(row,request.signal);
  if (request.signal.aborted) return dispose(object);

  // Measure only visible shapes. The builders can also attach hidden LODs.
  root = object;
  const pivot = new T.Group();
  pivot.add(root);
  pivot.updateMatrixWorld(true);
  const bounds = new T.Box3();
  root.traverseVisible(node => {
    if (!node.isMesh || node.material?.visible === false || node.material?.isShaderMaterial) return;
    if (node.isSkinnedMesh || node.isInstancedMesh) {
      node.computeBoundingBox();
      bounds.union(node.boundingBox.clone().applyMatrix4(node.matrixWorld));
    } else {
      const geo = node.geometry;
      if (!geo.boundingBox) geo.computeBoundingBox();
      bounds.union(geo.boundingBox.clone().applyMatrix4(node.matrixWorld));
    }
  });
  if (bounds.isEmpty()) bounds.setFromObject(root);
  bounds.getSize(span);
  const scale = 2 / Math.max(span.x,span.y,span.z);
  pivot.scale.setScalar(scale);
  pivot.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale);
  span.multiplyScalar(scale);
  scene.add(pivot);
  camera.position.set(.85,.55,8);
  if (row.kind === 'Wildlife') camera.position.set(4,3,7);
  controls.update();
  controls.saveState();
  resize();
  renderer.render(scene,camera);
  status.hidden = true;
  panel.dataset.ready = 'true';
}
