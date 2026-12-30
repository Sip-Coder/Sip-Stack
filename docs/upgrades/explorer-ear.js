import * as T from 'three';
import {makeEar, tintEar} from './human-ear.js';

// Heroes keep the source ovals hidden. The studio pinna is seated from the
// brow line to the base of the nose, just behind the jaw in profile.
const SEAT = {
  sippy: {top: .100, bottom: .040, x: .0565, z: -.008},
  roma: {top: .122, bottom: .042, x: .072, z: -.006}
};

export function earStudy(face, roma) {
  if (roma) {
    // Two ovals per side share a cached indexed batch with the head,
    // freckles and nostrils. Filter the isolated ovals by their bounds.
    // Gold hoops and posts reside in the other, metallic batch.
    const head = face.children.find(m => m.name === 'Roma face and band' && m.material.metalness < .1);
    const g = head.geometry.clone(), p = g.attributes.position;
    const keep = [];
    const original = g.index.array;
    for (let k = 0; k < original.length; k += 3) {
      const a = original[k];
      if (a >= 73 * 47 && Math.abs(p.getX(a)) > .049 && p.getZ(a) < .012) continue;
      keep.push(a, original[k + 1], original[k + 2]);
    }
    g.setIndex(keep);
    head.geometry = g;
  } else {
    for (const n of face.children) {
      if (!n.isMesh) continue;
      const x = Math.abs(n.position.x), y = n.position.y;
      if ((Math.abs(x - .055) < 1e-5 && Math.abs(y - .061) < 1e-5) ||
          (Math.abs(x - .061) < 1e-5 && Math.abs(y - .060) < 1e-5)) n.visible = false;
      const path = n.geometry.parameters?.path?.points;
      if (path?.length === 3 && Math.abs(Math.abs(path[0].x) - .061) < 1e-5 && Math.abs(path[0].y - .067) < 1e-5)
        n.visible = false;
    }
  }
  const seat = roma ? SEAT.roma : SEAT.sippy;
  const tone = new T.Color(roma ? 0xd5956e : 0xdfa477);
  for (const side of [-1, 1]) {
    const ear = makeEar('Auricle ' + side, {...seat, side}, tone);
    tintEar(ear, tone);
    face.add(ear);
  }
  if (roma) seatStud(face, seat);
}

// Keep Roma's hoop on the new lobe. The People mesh is left untouched.
function seatStud(face, seat) {
  const metal = face.children.find(m => m.name === 'Roma face and band' && m.material.metalness >= .1);
  if (!metal) return;
  const p = metal.geometry.attributes.position;
  const lobeY = seat.bottom + (seat.top - seat.bottom) * .22;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(x) < .05 || y < .028 || y > .056 || z < -.002 || z > .02) continue;
    const side = Math.sign(x) || 1;
    p.setXYZ(i, side * (seat.x + .014), lobeY + (y - .041), z);
  }
  p.needsUpdate = true;
  metal.geometry.computeVertexNormals();
}
