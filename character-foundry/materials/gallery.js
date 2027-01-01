import * as T from '../../docs/people/vendor/three.module.min.js';
import {surface} from './surface.js';

const $ = s => document.querySelector(s);
const status = $('#status');
const params = new URLSearchParams(location.search);
const catalog = await (await fetch('catalog.json')).json();
for (const name of Object.keys(catalog.benchmarks)) $('#actor').add(new Option(name, name));
for (const select of document.querySelectorAll('select')) {
  const value = params.get(select.id);
  if ([...select.options].some(o => o.value === value)) select.value = value;
  select.onchange = () => {
    params.set(select.id, select.value);
    location.search = params;
  };
}
const actor = $('#actor').value, tier = $('#tier').value, light = $('#light').value;
const mode = $('#mode').value;
const names = actor ? [...new Set(Object.values(catalog.benchmarks[actor]))]
  : Object.keys(catalog.surfaces);
const renderer = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(560, 390);
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
const scene = new T.Scene();
scene.background = new T.Color(0x23353b);
const camera = new T.OrthographicCamera(-0.0672,0.0672,0.0468,-0.0468,0.001,2);
camera.position.z = 0.25;

// Procedural studio cards give the conductor and glass something to reflect.
const room = new T.Scene();
room.background = new T.Color(0x52616b);
for (const [x,y,z,w,h,intensity] of [
  [-2,1,1,1.3,3,5], [2,0.5,0,0.3,3,4], [0,2,-1,3,0.7,2], [0,-2,0,5,5,0.07]
]) {
  const card = new T.Mesh(new T.PlaneGeometry(w,h),
    new T.MeshBasicMaterial({color:new T.Color().setScalar(intensity)}));
  card.position.set(x,y,z);
  card.lookAt(0,0,0);
  room.add(card);
}
const pmrem = new T.PMREMGenerator(renderer);
const env = pmrem.fromScene(room, 0.02, 0.01, 10);
scene.environment = env.texture;
scene.environmentIntensity = 0.68;
const key = new T.DirectionalLight(0xffefdc, 2.05);
key.position.set(...({studio:[-2,3,3],grazing:[3,1,0.35],rim:[-2,2,-2]})[light]);
scene.add(key, new T.HemisphereLight(0xdcefff, 0xb69f92, 0.52));

function shape(name) {
  if (['cotton', 'linen', 'silk', 'wool', 'denim', 'leather'].includes(name)) {
    const g = new T.PlaneGeometry(0.106, 0.068, 180, 96);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; ++i) {
      const x = p.getX(i), y = p.getY(i), a = 135*x + 35*y + 0.28*Math.cos(74*y);
      p.setZ(i, 0.0054*Math.sin(a) + 0.0016*Math.sin(2*a + 0.6) - 2*y*y);
    }
    g.computeVertexNormals();
    return [g,[106,68]];
  }
  const r = 0.038;
  return [new T.SphereGeometry(r, 112, 72), [2000*Math.PI*r,1000*Math.PI*r]];
}

async function sample(name, mapped) {
  const spec = catalog.surfaces[name];
  const [geometry, mm] = shape(name);
  const url = new URL('./.lab/tiles/' + name + '-' + tier + '-6/', location.href);
  const material = await surface(name, spec, tier, url, mm, mapped);
  if (mapped && (material.map.colorSpace !== T.SRGBColorSpace ||
      material.normalMap.colorSpace !== T.NoColorSpace || material.roughnessMap.colorSpace !== T.NoColorSpace ||
      material.roughnessMap !== material.metalnessMap || material.aoMap !== material.roughnessMap ||
      material.map.image.width !== catalog.tiers[tier].size)) throw Error('Texture contract ' + name);
  if (tier === 'mobile' && material.isMeshPhysicalMaterial) throw Error('Mobile physical ' + name);
  const mesh = new T.Mesh(geometry, material);
  scene.add(mesh);
  renderer.render(scene, camera);
  const image = renderer.domElement.toDataURL();
  scene.remove(mesh);
  material.dispose();
  geometry.dispose();
  return image;
}

try {
  for (const name of names) {
    const figure = document.createElement('figure');
    figure.dataset.name = name;
    for (const mapped of mode === 'pair' ? [false,true] : [mode === 'mapped']) {
      const image = new Image();
      image.alt = name + (mapped ? ' PBR' : ' scalar');
      image.src = await sample(name,mapped);
      await image.decode();
      figure.append(image);
    }
    const caption = document.createElement('figcaption');
    const spec = catalog.surfaces[name];
    const title = document.createElement('b'), data = document.createElement('span');
    title.textContent = name === 'robot' ? 'Robot enamel' : name;
    data.textContent = spec.tileMm + ' mm  ·  ' + spec.roughness.join('–');
    caption.append(title,data);
    figure.append(caption);
    $('section').append(figure);
  }
  status.textContent = names.length + ' studies  ·  ' + catalog.tiers[tier].size +
    ' px  ·  Roughness ranges below' + (mode === 'pair' ? '  ·  Top scalar, bottom textured' : '');
  document.body.dataset.ready = 'yes';
} catch (error) {
  status.textContent = 'Could not render. Generate the selected tier with tiles.py first. ' + error;
  throw error;
} finally {
  env.dispose();
  pmrem.dispose();
  renderer.dispose();
}
