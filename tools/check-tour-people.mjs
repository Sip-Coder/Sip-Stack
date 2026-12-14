// Run with node tools/check-tour-people.mjs. Use the same bind pose and
// animation as both tours, without a browser or a graphics driver.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';

const source = readFileSync(new URL('../docs/tour-people.js', import.meta.url), 'utf8');
const people = runInThisContext(source + '\nTourPeople', { filename: 'tour-people.js' });
const dot = (v, w) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2];
const diff = (v, w) => v.map((x, i) => x - w[i]);
const unit = v => v.map(x => x / Math.hypot(...v));

function checkGrip({ positions, groups }) {
  // The first 3 x 3 grid runs across the 114.3 x 167.9 mm cover.
  // Measure in that moving frame, including the raised ink and paper stack.
  const start = groups.find(g => g.name === 'Folded guide').from;
  const hand = groups.find(g => g.name === 'Hand L');
  const point = i => positions.subarray(i, i + 3);
  const origin = point(start + 6);
  const right = unit(diff(origin, point(start)));
  const up = unit(diff(point(start + 24), origin));
  const normal = right.map((_, i) =>
    right[(i + 1) % 3] * up[(i + 2) % 3] - right[(i + 2) % 3] * up[(i + 1) % 3]);
  const pads = [Infinity, Infinity, Infinity, Infinity];
  let thumb = -Infinity;
  for (let i = hand.from; i < hand.to; i += 3) {
    const p = diff(point(i), origin);
    const x = dot(right, p), y = dot(up, p), z = dot(normal, p);
    if (x > -.003 || x < -.09 || Math.abs(y - .057) > .055) continue;
    if (z < 0) thumb = Math.max(thumb, z);
    else {
      const finger = Math.max(0, Math.min(3, Math.round((.0952 - y) / .02)));
      pads[finger] = Math.min(pads[finger], z);
    }
  }
  assert(Math.abs(thumb + .0024) < .0005, 'Thumb lost contact with the back of the leaflet');
  for (const pad of pads) assert(Math.abs(pad - .00054) < .0005, 'Finger off the front of the leaflet');
}

for (const compact of [true, false]) {
  for (const kind of ['visitor', 'worker', 'staff']) {
    const actor = people.create(kind, compact);
    const { positions, normals, colors, indices, groups } = actor;
    assert.equal(positions.length, normals.length);
    assert.equal(positions.length, colors.length);
    assert(positions.length / 3 <= 65536 && indices.every(i => i < positions.length / 3));
    assert.equal(groups.filter(g => g.shoe).length, 2);
    assert.equal(groups.filter(g => g.name.startsWith('Hand ')).length, 2);
    if (kind === 'worker') assert(groups.some(g => g.name === 'Sangiovese bunch' && g.held));
    if (kind === 'visitor') checkGrip(actor);
    let lift = 0;
    for (let i = 0; i < 40; i++) {
      actor.pose(i * 1.24 / 40, 1, i / 40);
      assert(positions.every(Number.isFinite) && normals.every(Number.isFinite));
      let planted = Infinity;
      for (const { from, to, shoe } of groups) {
        if (!shoe) continue;
        let y = Infinity;
        for (let v = from + 1; v < to; v += 3) y = Math.min(y, positions[v]);
        planted = Math.min(planted, y);
        lift = Math.max(lift, y);
      }
      assert(Math.abs(planted) < .0001, 'A stride needs one grounded sole');
      if (kind === 'visitor') checkGrip(actor);
    }
    assert(lift > .02, 'Swing foot did not leave the ground');
    console.log(kind, compact ? 'compact' : 'full', indices.length / 3, 'triangles');
  }
}

// Sweep a paddle through both working hands in actor-local metres. Checking
// the final vertices catches slips in either the solver or the skinning.
for (const compact of [true, false]) {
  const actor = people.createCrew({
    role: 'stir', man: false, style: 2, apron: 0x582338, grips: ['paddle', 'paddle'],
  }, compact);
  const { positions, normals, groups, indices } = actor;
  assert(positions.length / 3 <= 65536 && indices.every(i => i < positions.length / 3));
  assert(!groups.some(g => g.name === 'Sangiovese bunch' || g.name === 'Folded guide'));
  for (let i = 0; i < 24; i++) {
    const t = i * Math.PI / 12;
    const axis = unit([-.2 + .34 * Math.sin(t), .36, -.77 - .11 * Math.cos(t)]);
    const right = [-.04 - .103 * Math.sin(t), 1.397 - .025 * Math.cos(t), .298 + .049 * Math.cos(t)];
    const left = right.map((v, j) => v - .202 * axis[j]);
    actor.pose(t, 0, 0, {
      bend: .15 + .05 * Math.cos(t), left, right, grip: { left: { axis }, right: { axis } },
    });
    assert(positions.every(Number.isFinite) && normals.every(Number.isFinite));
    for (const [name, target] of [['Hand R', right], ['Hand L', left]]) {
      const { from, to } = groups.find(g => g.name === name);
      let radius = Infinity;
      for (let j = from; j < to; j += 3) {
        const p = diff(positions.subarray(j, j + 3), target);
        const along = dot(p, axis);
        if (Math.abs(along) < .05) radius = Math.min(radius, Math.sqrt(Math.max(0, dot(p, p) - along ** 2)));
      }
      assert(Math.abs(radius - .018) < .001, name + ' lost contact with the paddle');
    }
  }
  console.log('Two-handed paddle grip passed', compact ? 'compact' : 'full');
}

// Check the production wardrobe and every museum placement without a GPU.
const visitors = readFileSync(new URL('../docs/isg/visitors.js', import.meta.url), 'utf8');
const cast = runInThisContext(visitors + `
  const dress = museumWardrobe();
  visitorRoutes.map(([, , , reader], i) => dress(i, reader))
`, { filename: 'visitors.js' });
assert.equal(cast.length, 36);
assert.equal(cast.filter(spec => spec.reader).length, 12);
for (const level of ['distant', 'compact', 'full']) {
  for (const spec of cast) {
    const actor = people.createVisitor({ ...spec, distant: level === 'distant' }, level !== 'full');
    const { positions, normals, colors, indices, groups } = actor;
    const soles = groups.filter(g => g.shoe);
    assert.equal(soles.length, 2);
    assert.equal(groups.filter(g => g.name.startsWith('Hand ')).length, 2);
    assert.equal(groups.some(g => g.name === 'Folded guide' && g.held), spec.reader);
    assert(!groups.some(g => /Sangiovese|Harvest pouch|Work shirt apron/.test(g.name)));
    assert.equal(positions.length, colors.length);
    assert.equal(positions.length, normals.length);
    assert(positions.length / 3 <= 65536 && indices.every(i => i < positions.length / 3));
    for (const [time, swing, cycle] of [[0, 0, 0], [1.4, 1, .28], [3, 1, .81]]) {
      actor.pose(time, swing, cycle, { studyArt: 1 - swing });
      assert(positions.every(Number.isFinite) && normals.every(Number.isFinite));
      let low = Infinity;
      for (const { from, to } of soles) {
        for (let j = from + 1; j < to; j += 3) low = Math.min(low, positions[j]);
      }
      assert(Math.abs(low) < .0001, 'Museum visitor lost floor contact');
      if (spec.reader) checkGrip(actor);
    }
  }
  console.log('Museum visitors passed', level, cast.length);
}
