// Run with Node 22.15+ from a checkout. Use the same clip reader, Three.js and
// skinned vertices as People and Upgrades, including interpolated loop frames.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { gunzipSync } from 'node:zlib';
import * as T from '../docs/people/vendor/three.module.min.js';

const people = new URL('../docs/people/', import.meta.url);
registerHooks({
  resolve(name, context, next) {
    return name === 'three'
      ? { url: new URL('vendor/three.module.min.js', people).href, shortCircuit: true }
      : next(name, context);
  }
});
const { equipModel } = await import('../docs/people/equip-live.js');
const { createEquipFinish } = await import('../docs/upgrades/equip-finish.js');
globalThis.fetch = async url => new Response(readFileSync(url));

const cast = readFileSync(new URL('cast.js', people), 'utf8');
const staff = JSON.parse(cast.slice(cast.indexOf('['), cast.lastIndexOf(']') + 1))
  .filter(entry => entry.tab === 'Sip Equip' && entry.kind === 'Human');
assert.equal(staff.length, 125);

// Props change vertex and joint offsets. Find the first two rings of each
// garment panel by their bind-space heights, then verify the exporter layout.
function panels(geometry) {
  const {position, skinIndex} = geometry.attributes;
  function starts(a, b) {
    const result = [];
    for (let i = 0; i < position.count - 2; i++) {
      if (position.getX(i) === 0 && position.getX(i+2) === 0 &&
          position.getY(i) === Math.fround(a) && position.getY(i+2) === Math.fround(b)) {
        result.push(i);
      }
    }
    return result;
  }
  const shirts = starts(.041, .080);
  const arms = starts(-.262, -.240).map(i => skinIndex.getX(i));
  assert.equal(shirts.length, 1, 'Expected one torso');
  assert.equal(arms.length, 2, 'Expected two arms');
  const stride = arms[1] - arms[0];
  assert.ok(stride === 10 || stride === 11, 'Unknown hand layout');

  const points = Array.from({length: 14 * 16}, () => new T.Vector3());
  const faces = [];
  const index = geometry.index.array;
  for (let i = 0; i < index.length; i += 3) {
    const a = points[index[i] - shirts[0]];
    if (!a) continue;
    const b = points[index[i+1] - shirts[0]], c = points[index[i+2] - shirts[0]];
    assert.ok(b && c, 'Unexpected shirt boundary');
    faces.push(new T.Triangle(a,b,c));
  }
  assert.equal(faces.length, 444, 'Expected a closed shirt including its end caps');

  const vertices = [];
  for (const arm of arms) {
    const start = vertices.length;
    for (let i = 0; i < position.count; i++) {
      // Upper arm, forearm, elbow, then the hand and fingers before the next leg.
      const slot = skinIndex.getX(i) - arm;
      if (slot < 0 || slot >= stride - 4) continue;
      // The shoulder cap and armpit rings deliberately join the torso.
      if (slot === 0 && position.getY(i) >= -.15) continue;
      vertices.push(i);
    }
    assert.ok(vertices.length - start > 200, 'Missing sleeve or hand');
  }
  return {points, faces, vertices, start: shirts[0]};
}

function checkClip(model, count) {
  const {points, faces, vertices, start} = panels(model.geometry);
  const box = new T.Box3(), point = new T.Vector3(), hit = new T.Vector3();
  const ray = new T.Ray(new T.Vector3(), new T.Vector3(1,0,0));
  // Bucket triangles by height so each ray only sees a thin slice of the shirt.
  const buckets = Array.from({length:32}, () => []);
  const band = y => Math.floor((y - box.min.y) * 32);
  for (let frame = 0; frame < count * 3; frame++) {
    const time = frame * model.userData.duration / (count * 3);
    model.userData.animate(time);
    model.updateMatrixWorld(true);
    points.forEach((p, i) => model.getVertexPosition(start + i, p));
    box.setFromPoints(points);
    for (const bucket of buckets) bucket.length = 0;
    for (const face of faces) {
      const {a,b,c} = face;
      const last = band(Math.max(a.y,b.y,c.y));
      for (let j = band(Math.min(a.y,b.y,c.y)); j <= last; j++) buckets[j].push(face);
    }
    for (const i of vertices) {
      model.getVertexPosition(i, point);
      if (!box.containsPoint(point)) continue;
      // An odd number of forward intersections places this vertex inside.
      // Offset by a nanometre to avoid rays exactly along shared edges.
      ray.origin.copy(point);
      ray.origin.y += 1e-9;
      ray.origin.z -= 7e-10;
      let crossings = 0;
      for (const {a,b,c} of buckets[band(point.y)]) {
        if (ray.intersectTriangle(a,b,c,false,hit)) crossings++;
      }
      if (crossings % 2 === 0) continue;
      const distance = Math.min(...faces.map(face => face.closestPointToPoint(point, hit).distanceTo(point)));
      if (distance > .0002) {
        throw Error(`vertex ${i} inside torso by ${(distance*1000).toFixed(2)} mm at ${time.toFixed(3)}s`);
      }
    }
  }
}

let frames = 0;
for (const row of staff) {
  const key = row.image.split('/').pop().split('.')[0];
  try {
    const bytes = gunzipSync(readFileSync(new URL('equip/' + key + '.bin', people)));
    const {count} = JSON.parse(bytes.subarray(4, 4 + bytes.readUInt32LE(0)));
    assert.ok(count > 1);
    const model = await equipModel(row);
    const finish = await createEquipFinish(model, row);
    checkClip(model, count);
    frames += count;
    finish.dispose();
    model.geometry.dispose();
    model.skeleton.dispose();
    model.material.forEach(m => m.dispose());
  } catch (error) {
    throw new Error(key + ' (' + row.name + '): ' + error.message, {cause: error});
  }
}
console.log(`Checked ${staff.length} staff, ${frames} recorded poses and ${frames*2} interpolated poses.`);
