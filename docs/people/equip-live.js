import * as T from 'three';

// Equip files contain a desktop skin, a sampled action and the props used
// during the action. No player state is shared between comparison panels.
export async function equipModel(row, signal) {
  const key = row.image.split('/').pop().split('.')[0];
  if (!/^(shots|fauna)-\d+$/.test(key)) throw new Error('Unknown Equip model');
  const clip = new URL('./equip/' + key + '.bin', import.meta.url);
  // Keep cached staff clips in step with the matching Upgrades finish masks.
  if (key.startsWith('shots-')) clip.search = '?v=2';
  const result = await fetch(clip, {signal});
  if (!result.ok) throw new Error('Equip model unavailable (' + result.status + ')');
  const stream = result.body.pipeThrough(new DecompressionStream('gzip'));
  const bytes = await new Response(stream).arrayBuffer();
  signal?.throwIfAborted();
  return readMotion(bytes, key.startsWith('fauna-'));
}

function readMotion(bytes, wildlife) {
  // Each block starts on a four-byte boundary. The header describes the
  // groups, material settings and sizes of the typed arrays that follow.
  let offset = 0;
  function read(Type, length) {
    const block = new Type(bytes, offset, length);
    offset += (block.byteLength + 3) & ~3;
    return block;
  }
  const length = read(Uint32Array, 1)[0];
  const header = JSON.parse(new TextDecoder().decode(read(Uint8Array, length)));
  const {action, seconds, count, nb, nv, nf, tracks, draw, mats, coat} = header;
  const geometry = new T.BufferGeometry();
  const positions = read(Float32Array, 3 * nv);
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new T.BufferAttribute(read(Int8Array, 3 * nv), 3, true));
  const colors = Float32Array.from(read(Uint8Array, 3 * nv), c => (c / 255) ** 2.2);
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));

  // The supplied joints have at most two influences per vertex.
  const joints = read(Uint8Array, 2 * nv);
  const weights = read(Uint8Array, nv);
  const ids = new Uint8Array(nv * 4), influence = new Uint8Array(nv * 4);
  for (let i = 0; i < nv; i++) {
    ids[4*i] = joints[2*i];
    ids[4*i+1] = joints[2*i+1];
    influence[4*i] = weights[i];
    influence[4*i+1] = 255 - weights[i];
  }
  geometry.setAttribute('skinIndex', new T.BufferAttribute(ids, 4));
  geometry.setAttribute('skinWeight', new T.BufferAttribute(influence, 4, true));
  geometry.setIndex(new T.BufferAttribute(read(Uint16Array, nf), 1));
  for (const [start, size, material] of draw) geometry.addGroup(start, size, material);

  // Translation, quaternion and scale use ten channels per bone. Channels
  // past those ten animate changing surfaces such as the level in a glass.
  // Constant channels have zero range and occupy no space in the clip.
  const keys = read(Uint16Array, tracks);
  const origin = read(Float32Array, tracks);
  const scale = read(Float32Array, tracks);
  const animated = scale.reduce((n, step) => n + (step > 0), 0);
  const deltas = read(Uint16Array, animated * count);
  const samples = new Float32Array(count * tracks);
  let ptr = 0;
  for (let k = 0; k < tracks; k++) {
    let value = 0;
    for (let f = 0; f < count; f++) {
      if (scale[k]) value = (value + deltas[ptr++]) & 65535;
      samples[f*tracks+k] = origin[k] + value * scale[k];
    }
  }

  let map = null;
  if (coat !== undefined) {
    geometry.setAttribute('uv', new T.BufferAttribute(read(Float32Array, nv * 2), 2));
    map = new T.DataTexture(read(Uint8Array, 192 * 80 * 4), 192, 80);
    map.wrapS = T.RepeatWrapping;
    map.offset.x = coat;
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
  }
  const materials = mats.map(([roughness, metalness, opacity, patterned]) =>
    new T.MeshStandardMaterial({
      roughness, metalness, opacity, transparent: opacity < 1, depthWrite: opacity === 1,
      vertexColors: true, side: T.DoubleSide, map: patterned ? map : null
    }));
  const model = new T.SkinnedMesh(geometry, materials);
  const bones = Array.from({length:nb}, () => new T.Bone());
  model.add(...bones);
  model.bind(new T.Skeleton(bones), new T.Matrix4());
  model.frustumCulled = false;
  const end = new T.Quaternion();

  // Time is absolute so scrubbing, pausing or opening another view cannot
  // alter cadence. Each action loops at its own recorded duration.
  function animate(secondsElapsed) {
    const frame = ((secondsElapsed / seconds) % 1 + 1) % 1 * count;
    const i = Math.floor(frame);
    const alpha = frame - i;
    const a = i * tracks, b = ((i + 1) % count) * tracks;
    const sample = k => samples[a+k] + alpha * (samples[b+k] - samples[a+k]);
    for (let j = 0; j < nb; j++) {
      const bone = bones[j], k = 10*j;
      bone.position.set(sample(k), sample(k+1), sample(k+2));
      bone.quaternion.fromArray(samples, a+k+3).normalize()
        .slerp(end.fromArray(samples, b+k+3).normalize(), alpha);
      bone.scale.set(sample(k+7), sample(k+8), sample(k+9));
    }
    if (tracks > 10*nb) {
      for (let k = 10*nb; k < tracks; k++) positions[keys[k] - 10*nb] = sample(k);
      geometry.attributes.position.needsUpdate = true;
    }
  }
  model.userData.animate = animate;
  model.userData.action = action;
  model.userData.duration = seconds;
  if (wildlife) {
    // Fit a whole wingbeat or hop even when the first pose is folded.
    const bounds = new T.Box3();
    for (let frame = 0; frame < 24; frame++) {
      animate(seconds * frame / 24);
      model.updateMatrixWorld(true);
      model.computeBoundingBox();
      bounds.union(model.boundingBox);
    }
    model.computeBoundingBox = () => model.boundingBox.copy(bounds);
    model.computeBoundingBox();
  }
  animate(0);
  model.updateMatrixWorld(true);
  return model;
}
