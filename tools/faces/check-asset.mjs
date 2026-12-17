// Fast contract check for the shipping asset, control names and 24 fps replay.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { poses, bones, keys, distance, sample, duration } from '../../docs/faces/poses.js';

const read = name => readFileSync(new URL('../../docs/faces/' + name, import.meta.url));
const transfer = read('bust.glb.gz');
const glb = gunzipSync(transfer);
assert.equal(glb.toString('ascii', 0, 4), 'glTF');
assert.equal(glb.readUInt32LE(8), glb.length);
assert(glb.length <= 1500000);
const model = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
assert(model.extensionsRequired.includes('EXT_meshopt_compression'));
const node = name => model.nodes.find(n => n.name === name);
const bust = model.meshes[node('Bust').mesh];
assert.deepEqual(bust.extras.targetNames.toSorted(), keys.toSorted());
assert.equal(keys.length, 26);
assert.equal(Object.keys(node('Bust').extras.anchors).length, 22);
for (const joint of ['Head', 'EyeL', 'EyeR']) {
  assert(model.skins.some(s => s.joints.some(i => model.nodes[i] === node(joint))));
}
for (const part of ['GlobeL', 'GlobeR', 'UpperTeeth', 'LowerTeeth', 'Tongue', 'MouthWell']) {
  assert(Number.isInteger(node(part).mesh), part);
}
let triangles = 0;
for (const mesh of model.meshes) {
  for (const primitive of mesh.primitives) {
    assert.equal(primitive.mode ?? 4, 4);
    triangles += model.accessors[primitive.indices].count / 3;
    assert.equal(primitive.targets?.length, mesh.extras?.targetNames?.length);
  }
}

const names = Object.keys(poses);
function nearest(pose) {
  return names.reduce((a,b) => distance(pose, a) <= distance(pose, b) ? a : b);
}
let portraits = 0;
assert.equal(names.length, 12);
for (const name of names) {
  const image = read('poses/' + name + '.webp');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  assert(image.length < 120000);
  portraits += image.length;
  assert.equal(nearest(poses[name]), name);
}

assert.equal(duration, 21.8);
for (let i = 0; i < duration*24; i++) {
  const {pose, control} = sample(i/24);
  assert(keys.includes(control) || bones.includes(control));
  for (const key of keys) assert(pose[key] >= 0 && pose[key] <= 1, key);
  for (const key of bones) assert(Math.abs(pose[key]) <= 1, key);
  const still = sample(i/24, true).pose;
  assert.equal(still.zoom, 1);
  for (const key of ['roll', 'pitch', 'yaw']) assert.equal(still[key], 0);
}
for (const [time, name] of [[0,'smirk'], [3,'neutral'], [6,'grin'], [8,'grimace'],
  [10,'shock'], [12,'tongue'], [13.4,'laugh'], [15,'angry'], [16.1,'pout'],
  [19.3,'content'], [duration,'smile']]) {
  assert.equal(nearest(sample(time).expressionPose), name);
}
console.log({triangles, shapes: keys.length, glb: glb.length, transfer: transfer.length, portraits});
