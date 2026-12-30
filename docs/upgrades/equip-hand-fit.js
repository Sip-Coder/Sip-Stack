import * as T from 'three';

// Finger chains relative to the middle finger. The coded Equip root sits
// inside the palm, proximal to both the distal knuckle rim and the web, so
// these are chain ratios rather than free-length ratios.
export const fingerRatio = [0.773, 0.964, 1, 0.880];
// Along-finger knuckle shift, metres, middle highest. Slot 0 is the little finger.
export const knuckleShift = [-0.0110, -0.0032, 0.0008, -0.0016];
// Across-palm spacing, metres. Middle–ring stays close; ring–little opens.
export const fingerAcross = [-0.0254, -0.0086, 0.0082, 0.0256];
export const fingerGirth = [0.00745, 0.0080, 0.0080, 0.0080];

const scratch = new T.Vector3();
const placed = new T.Vector3();

function center(position, ids, from, count, skip) {
  const point = new T.Vector3();
  const pick = count === 5 ? [0, 1, 4, 6, 8] : [0, 1, 4, 6, 8, 10];
  for (const i of pick) {
    const k = ids[from + i + (skip ? (i < 2 ? 2 : 1) : 0)];
    point.add(scratch.fromBufferAttribute(position, k));
  }
  return point.multiplyScalar(1 / count);
}

// Scale a curled finger from its root so the recorded bend stays intact.
// Segment transport shears the pentagonal tubes once the joints overlap.
function scaleFromRoot(point, oldRoot, newRoot, ratio) {
  return placed.copy(point).sub(oldRoot).multiplyScalar(ratio).add(newRoot).clone();
}

function handBones(actor) {
  const {skinIndex} = actor.geometry.attributes;
  const bones = actor.skeleton.bones;
  const counts = [];
  for (let i = 0; i < skinIndex.count; i++) {
    const bone = skinIndex.getX(i);
    counts[bone] = (counts[bone] || 0) + 1;
  }
  const hands = [];
  for (let bone = 0; bone < bones.length; bone++) {
    if (counts[bone] !== 88) continue;
    const tips = counts[bone + 1] || 0;
    const next = counts[bone + 2] || 0;
    if (tips === 80 && next === 20) hands.push({palm: bone, n: 5, split: false});
    else if (tips === 72 && next === 24 && counts[bone + 3] === 20) hands.push({palm: bone, n: 6, split: true});
  }
  return hands;
}

function vertices(skinIndex, bone) {
  const ids = [];
  for (let i = 0; i < skinIndex.count; i++) if (skinIndex.getX(i) === bone) ids.push(i);
  return ids;
}

function refreshNormals(geometry, moved) {
  const {position, normal, skinIndex} = geometry.attributes;
  const index = geometry.index;
  const accum = new Map();
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const ab = new T.Vector3(), ac = new T.Vector3();
  for (let i = 0; i < index.count; i += 3) {
    const ia = index.getX(i), ib = index.getX(i + 1), ic = index.getX(i + 2);
    if (!moved.has(ia) && !moved.has(ib) && !moved.has(ic)) continue;
    a.fromBufferAttribute(position, ia);
    b.fromBufferAttribute(position, ib);
    c.fromBufferAttribute(position, ic);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    ab.cross(ac);
    for (const v of [ia, ib, ic]) {
      if (!moved.has(v)) continue;
      if (!accum.has(v)) accum.set(v, new T.Vector3());
      accum.get(v).add(ab);
    }
  }
  for (const [v, n] of accum) {
    if (n.lengthSq() < 1e-12) continue;
    n.normalize();
    normal.setXYZ(v, n.x, n.y, n.z);
  }
  normal.needsUpdate = true;
  position.needsUpdate = true;
  skinIndex.needsUpdate = false;
}

// Reshape the exported Equip hand once, in bind space, so both studio panes
// read the same finger lengths and knuckle arc. Vertex order stays intact.
export function fitEquipHands(actor) {
  if (!actor?.geometry || actor.userData.equipHandsFitted) return actor;
  const {position, skinIndex} = actor.geometry.attributes;
  const moved = new Set();
  const point = new T.Vector3();
  for (const hand of handBones(actor)) {
    const palm = vertices(skinIndex, hand.palm);
    const tips = vertices(skinIndex, hand.palm + 1);
    if (hand.split) tips.push(...vertices(skinIndex, hand.palm + 2));
    const thumbBone = hand.palm + (hand.split ? 3 : 2);
    const thumb = vertices(skinIndex, thumbBone);
    if (palm.length !== 88 || tips.length !== 16 * hand.n || thumb.length !== 20) continue;
    const chains = [];
    for (let f = 0; f < 4; f++) {
      const base = 4 * hand.n * f;
      const rootIds = palm.slice(48 + 10 * f, 58 + 10 * f);
      const fingerIds = tips.slice(base, base + 4 * hand.n);
      const root = center(position, palm, 48 + 10 * f, 5, false);
      const bend = center(position, tips, base, hand.n, false);
      const middle = center(position, tips, base, hand.n, true);
      const end = center(position, tips, base + 2 * hand.n, hand.n, true);
      chains.push({f, root, bend, middle, end, rootIds, fingerIds});
    }
    const middleLen = chains[2].root.distanceTo(chains[2].bend)
      + chains[2].bend.distanceTo(chains[2].middle)
      + chains[2].middle.distanceTo(chains[2].end);
    for (const chain of chains) {
      const lengths = [
        chain.root.distanceTo(chain.bend),
        chain.bend.distanceTo(chain.middle),
        chain.middle.distanceTo(chain.end)
      ];
      const sum = lengths[0] + lengths[1] + lengths[2] || 1;
      const target = middleLen * fingerRatio[chain.f];
      const scale = target / sum;
      const dir = chain.bend.clone().sub(chain.root).normalize();
      const root = chain.root.clone();
      root.addScaledVector(dir, knuckleShift[chain.f]);
      root.z = fingerAcross[chain.f];
      const shift = root.clone().sub(chain.root);
      for (const id of chain.rootIds) {
        point.fromBufferAttribute(position, id);
        // Keep the wrist ring planted and carry the knuckle ring with the root.
        const along = T.MathUtils.smoothstep(point.y, -0.047, -0.026);
        point.addScaledVector(shift, along);
        position.setXYZ(id, point.x, point.y, point.z);
        moved.add(id);
      }
      for (const id of chain.fingerIds) {
        point.fromBufferAttribute(position, id);
        const next = scaleFromRoot(point, chain.root, root, scale);
        position.setXYZ(id, next.x, next.y, next.z);
        moved.add(id);
      }
    }
    // Seat the thumb lower on the palm and angle it away from the index.
    const wrist = new T.Vector3(0, -0.039, 0);
    for (const id of thumb) {
      point.fromBufferAttribute(position, id);
      const reach = T.MathUtils.smoothstep(point.y, -0.046, 0.004);
      point.y -= 0.0065 * (0.35 + 0.65 * reach);
      point.x += Math.sign(point.x || 1) * 0.0032 * reach;
      point.z += 0.0024 * reach;
      point.lerp(wrist, 0.04);
      position.setXYZ(id, point.x, point.y, point.z);
      moved.add(id);
    }
  }
  if (moved.size) refreshNormals(actor.geometry, moved);
  actor.userData.equipHandsFitted = true;
  return actor;
}

export function fitEquipRoot(root) {
  if (!root) return root;
  if (root.isSkinnedMesh) fitEquipHands(root);
  root.traverse?.(node => {
    if (node.isSkinnedMesh) fitEquipHands(node);
  });
  return root;
}
