import {applyHatHair} from './hat-hair.js';
import {hairTier} from './hair-fibre.js';

// Hair and the hat share the Equip body mesh. The crown groom is the
// hair-mask run that starts 771 vertices after the head shell. The hat,
// when present, is the following run on the same joint. A second hair
// run below the brim is the nape lock and stays outside the hat range.
export function equipHatRanges(root) {
  const {position:p, skinIndex:j, finishMask:m} = root.geometry.attributes;
  const head = root.userData.equipPanels?.y;
  if (head == null || !m) return null;
  let first = 0;
  while (first < p.count && j.getX(first) !== head) first++;
  let i = first + 771;
  const hair0 = i;
  while (i < p.count && (j.getX(i) === head || j.getY(i) === head) && m.getY(i) > .5) i++;
  const hairEnd = i, hat0 = i;
  let maxR = 0, maxY = -Infinity;
  while (i < p.count && (j.getX(i) === head || j.getY(i) === head) && !(m.getY(i) > .5)) {
    maxR = Math.max(maxR, Math.hypot(p.getX(i), p.getZ(i)));
    maxY = Math.max(maxY, p.getY(i));
    i++;
  }
  const hatEnd = i;
  if (hairEnd === hair0 || hatEnd - hat0 < 40 || (maxR < .135 && maxY < .25)) return null;
  return {
    hair: {from: hair0 * 3, to: hairEnd * 3},
    hat: {from: hat0 * 3, to: hatEnd * 3},
    hair0, hairEnd, hat0, hatEnd
  };
}

export function applyEquipHatHair(root, tier = hairTier()) {
  const ranges = equipHatRanges(root);
  if (!ranges) return {applied: false, reason: 'no hat'};
  const before = root.geometry.attributes.position.array.slice();
  const result = applyHatHair(root, {hair: ranges.hair, hat: ranges.hat, tier});
  const p = root.geometry.attributes.position;
  const rest = root.geometry.attributes.restPosition;
  const n = root.geometry.attributes.normal;
  if (result.applied && rest) {
    for (const [from, to] of [[ranges.hair0, ranges.hairEnd], [ranges.hat0, ranges.hatEnd]]) {
      for (let i = from; i < to; i++) rest.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i));
    }
    rest.needsUpdate = true;
  }
  if (result.applied && n) n.needsUpdate = true;
  root.userData.hatHairRanges = ranges;
  root.userData.hatHairMoved = result.applied && before.some((v, k) => v !== p.array[k]);
  return result;
}
