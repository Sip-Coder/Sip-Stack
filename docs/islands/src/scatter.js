// Decides what grows and lies where. Every species walks its own grid of cells; a cell's dice depend only on the seed
// and the cell, so plants stay put while the land around them changes.
import { cellRandom, clamp, lerp, smooth } from './math.js';
import { noise, WORLD } from './island.js';

/**
 * Grid spacing (ft) and number of shapes; for the brushes the range of sizes, the length at scale 1 that a size is quoted by,
 * the radius of ground an item keeps for itself at scale 1, and whether it needs dry land.
 */
export const SPECIES = {
  tree: { cell: 20, shapes: 4, sizes: [.45, 1.55], length: 29, room: 6, dry: true },
  palm: { cell: 14, shapes: 3, sizes: [.5, 1.5], length: 27, room: 3.6, dry: true },
  bush: { cell: 11, shapes: 3, sizes: [.5, 1.7], length: 6.2, room: 3.4, dry: true },
  plant: { cell: 9, shapes: 3, sizes: [.55, 1.6], length: 3.8, room: 1.7, dry: true },
  stone: { cell: 12, shapes: 5, sizes: [.7, 11], length: 2, room: .85 },
  stack: { cell: 74, shapes: 3, sizes: [10, 44], length: 1, room: .32 },
  shell: { cell: 5.5, shapes: 3, sizes: [.22, .85], length: 1.4, room: 1 },
  drift: { cell: 30, shapes: 2, sizes: [.7, 1.6], length: 7, room: 3 },
};

/** Species that fill gaps with these odds. Each rule returns the chance of growth and may set scale, lean and heading. */
const RULES = {
  tree(s, g, n) {
    if (s.above < 7 || s.level < .86) return 0;
    const grove = smooth(g.edge, g.edge + .08, s.growth) * .94;
    s.scale = lerp(.74, 1.18, smooth(g.edge, g.edge + .3, s.growth)) * lerp(.86, 1.14, s.dice);
    return Math.max(grove, g.plenty * .022) * (1 - s.sand);
  },
  palm(s, g, n) {
    if (s.above < 3.2 || s.above > 19 || s.level < .88 || s.shore > -11 || s.shore < -96) return 0;
    const stand = smooth(-.14, .06, n(s.x / 74 + 13, s.z / 74 - 27)) * smooth(-96, -46, s.shore);
    s.scale = lerp(.80, 1.22, s.dice);
    s.lean = lerp(.08, .42, s.dice * s.dice) * smooth(-70, -20, s.shore) + .05;
    s.yaw = Math.atan2(s.dirZ, s.dirX) + (s.dice - .5) * 1.5;
    return stand * .66 * g.plenty;
  },
  bush(s, g) {
    if (s.above < 4.6 || s.level < .80) return 0;
    const hem = smooth(g.edge - .15, g.edge, s.growth) * (1 - smooth(g.edge + .06, g.edge + .20, s.growth));
    const brink = s.level < .93 ? .09 : 0, strand = smooth(4.6, 6, s.above) * smooth(13, 8, s.above) * .15;
    s.scale = lerp(.72, 1.35, s.dice);
    return (hem * .24 + brink + strand + .010) * g.plenty * (1 - s.sand);
  },
  plant(s, g, n) {
    if (s.above < 3.8 || s.level < .80) return 0;
    const patch = smooth(.10, .34, n(s.x / 33 - 41, s.z / 33 + 8)), strand = smooth(3.8, 5.4, s.above) * smooth(14, 7, s.above);
    s.scale = lerp(.7, 1.3, s.dice);
    return (patch * .22 + strand * .26 + .02) * g.plenty * (1 - s.sand * .9);
  },
  stone(s, g, n, ground) {
    const steep = Math.max(1 - ground.levelAt(s.x - s.dirX * 9, s.z - s.dirZ * 9, 4), 1 - s.level);
    if (s.shore > -5 && s.shore < 15 && steep > .28) { // rubble at the foot of a wall
      s.scale = lerp(3.2, 9.5, s.dice * s.dice);
      return s.above < 4 && s.level > .72 ? .60 : 0;
    }
    if (s.above < -.6 && s.above > -9) {
      const reef = smooth(.10, .36, n(s.x / 48 + 61, s.z / 48 - 9));
      s.scale = lerp(1.8, 6.6, s.dice * s.dice) * smooth(-10, -3, s.above + 1);
      return reef * .30 + .008;
    }
    if (s.above < .6 || s.level < .84) return 0;
    s.scale = lerp(1.5, 5.4, s.dice ** 3);
    return s.sand > .5 ? .013 : .010;
  },
  stack(s, g, n, ground) {
    if (s.shore < 15 || s.shore > 78 || s.above < -17) return 0;
    const wall = 1 - ground.levelAt(s.x - s.dirX * (s.shore + 5), s.z - s.dirZ * (s.shore + 5), 6);
    s.scale = lerp(14, 29, s.dice);
    return wall > .22 ? .62 : .03;
  },
  shell(s) {
    if (s.above < .8 || s.above > 5 || s.level < .96 || s.sand < .7) return 0;
    s.scale = lerp(.30, .60, s.dice * s.dice);
    return .10;
  },
  drift(s) {
    if (s.above < 1.6 || s.above > 5 || s.level < .96 || s.sand < .7) return 0;
    s.scale = lerp(.8, 1.4, s.dice);
    return .30;
  },
};

/** Everything that grows inside a rectangle of the world (x0, z0, x1, z1 in feet), as plain items. */
export function scatter(ground, params, [x0, z0, x1, z1] = [-WORLD / 2, -WORLD / 2, WORLD / 2, WORLD / 2]) {
  const { seed, growth } = params, n = noise(seed * 57 + 23), items = [];
  const world = { edge: lerp(.92, .30, growth ** .8), plenty: smooth(0, .22, growth) * lerp(.55, 1.4, growth) };
  Object.keys(SPECIES).forEach((kind, salt) => {
    const { cell, shapes } = SPECIES[kind], rule = RULES[kind];
    for (let j = Math.floor(z0 / cell); j * cell < z1; j++) for (let i = Math.floor(x0 / cell); i * cell < x1; i++) {
      const roll = cellRandom(i, j, seed * 16 + salt), dice = cellRandom(i, j, seed * 16 + salt + 811);
      const x = (i + .5 + (cellRandom(i, j, salt + 101) - .5) * .84) * cell, z = (j + .5 + (cellRandom(i, j, salt + 207) - .5) * .84) * cell;
      if (x < x0 || x >= x1 || z < z0 || z >= z1) continue;
      const above = ground.heightAt(x, z) - ground.sea;
      if (above < -17) continue;
      const bare = ground.coverAt(x, z, 1);
      if (bare < .006) continue; // cleared by the eraser
      const [shore, dirX, dirZ] = ground.shoreAt(x, z);
      const site = { x, z, above, shore, dirX, dirZ, dice, growth: bare, sand: ground.sandAt(x, z, above), level: ground.levelAt(x, z), scale: 1, lean: 0, yaw: roll * 97 };
      if (kind !== 'stone' && kind !== 'stack' && ground.coverAt(x, z, 2) > .8) continue;
      if (roll >= rule(site, world, n, ground)) continue;
      items.push(item(kind, x, above + ground.sea, z, site.scale, site.yaw, site.lean, dice, Math.floor(cellRandom(i, j, salt + 409) * shapes), `${salt}:${i}:${j}`));
    }
  });
  return items;
}

export const item = (kind, x, y, z, scale, yaw, lean, tone, shape, key = null) => ({ kind, x, y, z, scale, yaw: yaw % (Math.PI * 2), lean, tone, shape, key, born: -9 });

/** Stones and stacks that break the surface: the shoreline treats them as land so that waves part around them. */
export function standing(items, sea) {
  return items.filter(o => o.kind === 'stack' || (o.kind === 'stone' && o.scale > 3.4)).map(o => {
    const tall = o.kind === 'stack' ? o.scale : o.scale * .62, wide = o.kind === 'stack' ? o.scale * .34 : o.scale * .8;
    return { x: o.x, z: o.z, r: wide * clamp((o.y + tall - sea) / (tall * .5)), base: o.y };
  }).filter(s => s.r > 1.2 && s.base < sea + 1);
}
