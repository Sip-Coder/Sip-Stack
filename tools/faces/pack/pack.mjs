// From the repository root, after Blender's export:
// npm ci --prefix tools/faces/pack && node tools/faces/pack/pack.mjs
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { validateBytes } from 'gltf-validator';
import { gzipSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';

const [input = '/tmp/faces.glb', output = 'docs/faces/bust.glb.gz'] = process.argv.slice(2);
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(input);
const bust = doc.getRoot().listNodes().find(node => node.getName() === 'Bust').getMesh();
// Blender parents every part to the identity armature. glTF skin nodes
// belong directly under the scene, with the armature kept for its joints.
for (const node of doc.getRoot().listNodes()) {
  if (node.getSkin()) doc.getRoot().getDefaultScene().addChild(node);
}
let triangles = 0;
let vertices = 0;

// Use one grid for the rig, positions and morph offsets. Rounding to a
// normalized signed short costs at most 0.00061 in per axis.
function quantize(part) {
  const position = part.getAttribute('POSITION');
  const coords = position.getArray();
  if (coords.some(x => Math.abs(x) > 1)) throw Error('Unexpected bust dimensions');
  position.setArray(Int16Array.from(coords, x => Math.round(x * 32767))).setNormalized(true);

  const normal = part.getAttribute('NORMAL');
  if (!normal) return;
  const values = normal.getArray();
  // Keep large deltas on the folding lips in floats to avoid clipping at ±1.
  if (values.some(x => Math.abs(x) > 1)) {
    normal.setArray(values.map(x => Math.round(x * 128) / 128 || 0)); // merge signs of zero
  } else {
    normal.setArray(Int8Array.from(values, x => Math.round(x * 127))).setNormalized(true);
  }
}

for (const mesh of doc.getRoot().listMeshes()) {
  for (const primitive of mesh.listPrimitives()) {
    triangles += primitive.getIndices().getCount() / 3;
    vertices += primitive.getAttribute('POSITION').getCount();
    const uv = primitive.getAttribute('TEXCOORD_0');
    if (mesh === bust) {
      if (!uv || uv.getArray().some(v => v !== 0 && v !== 1)) throw Error('Missing wire UVs');
      uv.setArray(Uint16Array.from(uv.getArray(), v => v * 65535)).setNormalized(true);
    } else {
      uv?.dispose();
    }
    const color = primitive.getAttribute('COLOR_0');
    if (color?.getArray() instanceof Uint16Array)
      color.setArray(Uint8Array.from(color.getArray(), x => Math.round(x / 257)));

    // At most two weights per vertex. Clear references rounded to zero.
    const weights = primitive.getAttribute('WEIGHTS_0');
    const joints = primitive.getAttribute('JOINTS_0');
    const bytes = Uint8Array.from(weights.getArray(), x => Math.round(x * 255));
    weights.setArray(bytes).setNormalized(true);
    joints.setArray(joints.getArray().map((joint, i) => bytes[i] ? joint : 0));
    for (const part of [primitive, ...primitive.listTargets()]) quantize(part);
  }
}
doc.createExtension(KHRMeshQuantization).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true);
const packed = await io.writeBinary(doc);
if (packed.length > 1500000) throw Error('Faces GLB exceeds 1.5 MB');

// The Khronos validator cannot inspect EXT_meshopt_compression itself.
// Decode the actual output first to check indices, skin and morph data.
const decoded = await io.readBinary(packed);
decoded.createExtension(EXTMeshoptCompression).dispose();
const { issues } = await validateBytes(await io.writeBinary(decoded));
if (issues.numErrors || issues.numWarnings) {
  console.error(issues.messages.filter(issue => issue.severity <= 1));
  throw Error('Faces glTF validation failed');
}
const archive = gzipSync(packed, { level: 9 });
await writeFile(output, archive);
console.log({ triangles, vertices, bytes: packed.length, gzip: archive.length });
