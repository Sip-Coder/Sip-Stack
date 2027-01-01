// Three.js r170. For swatches or new bindings only. Never mutate a shared material.
import * as T from '../../docs/people/vendor/three.module.min.js';

export async function surface(name, spec, tier, tileURL, sizeMm, mapped = true) {
  const mobile = tier === 'mobile';
  const glass = name === 'glass';
  const physical = !mobile && !!(spec.coat || spec.sheen || spec.transmission ||
    spec.ior || spec.anisotropy);
  const Material = physical ? T.MeshPhysicalMaterial : T.MeshStandardMaterial;
  const material = new Material({
    color: mapped ? 0xffffff : parseInt(spec.color, 16),
    roughness: mapped ? 1 : (spec.roughness[0] + spec.roughness[1]) / 2,
    metalness: mapped ? 1 : spec.metal
  });
  material.name = name;
  if (physical) {
    material.ior = spec.ior ?? 1.5;
    material.clearcoat = spec.coat ?? 0;
    material.clearcoatRoughness = name === 'leather' ? 0.38 : 0.19;
    material.sheen = spec.sheen ?? 0;
    material.sheenColor.setHex(parseInt(spec.color, 16));
    material.sheenRoughness = name === 'silk' ? 0.32 : 0.78;
    material.anisotropy = spec.anisotropy ?? 0;
    material.transmission = spec.transmission ?? 0;
    material.thickness = glass ? 0.003 : 0;
  } else if (glass) {
    material.transparent = true;
    material.depthWrite = false;
    material.opacity = 0.33;
  }
  if (!mapped) return material;
  const loader = new T.TextureLoader();
  const loaded = [];
  try {
    for (const kind of ['base', 'normal', 'orm']) {
      const texture = await loader.loadAsync(new URL(kind + '.png', tileURL).href);
      loaded.push(texture);
      texture.colorSpace = kind === 'base' ? T.SRGBColorSpace : T.NoColorSpace;
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.repeat.set(sizeMm[0] / spec.tileMm, sizeMm[1] / spec.tileMm);
      texture.channel = 0;
      texture.anisotropy = mobile ? 1 : 4;
    }
    const [base, normal, orm] = loaded;
    material.map = base;
    material.normalMap = normal;
    material.aoMap = material.roughnessMap = material.metalnessMap = orm;
    material.addEventListener('dispose', () => loaded.forEach(t => t.dispose()));
    return material;
  } catch (error) {
    loaded.forEach(t => t.dispose());
    material.dispose();
    throw error;
  }
}
