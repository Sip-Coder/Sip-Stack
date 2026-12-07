import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const heroNames = Object.freeze(['sippy', 'roma', 'hummin']);
export const heroAsset = name => new URL(`./models/${name}.glb`, import.meta.url).href;
const expressions = ['happy', 'wink', 'heart', 'thinking'];
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const pending = new Map();

export function loadHero(name) {
  if (!heroNames.includes(name)) return Promise.reject(new Error(`Unknown hero ${name}`));
  if (!pending.has(name)) {
    const url = heroAsset(name);
    const model = loader.loadAsync(url).then(gltf => {
      if (!gltf.animations.some(clip => clip.name === 'Idle')) throw new Error('Missing Idle clip');
      return gltf;
    }).catch(cause => {
      pending.delete(name);
      const error = new Error(`Could not load ${name}`, { cause });
      error.assetURL = url;
      throw error;
    });
    pending.set(name, model);
  }
  return pending.get(name).then(({ scene, animations }) => ({ scene: scene.clone(true), animations }));
}

export function setHumminExpression(root, name = 'happy') {
  for (const expression of expressions) {
    const node = root.getObjectByName(`Visor${expression[0].toUpperCase()}${expression.slice(1)}`);
    if (node) {
      node.visible = expression === name;
      node.scale.setScalar(1);
    }
  }
}
