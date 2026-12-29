// Colour: five paint boxes for land and sea, and how the light changes through the day.
import { clamp, hex, lerp, radians, smooth } from './math.js';

const lagoon = {
  SAND_HI: '#fce9c5', SAND: '#f5d9ad', SAND_WET: '#d9b190', BED: '#e8d7ab',
  MEADOW_HI: '#d3d582', MEADOW: '#a9bf61', MEADOW_LO: '#7c9d54', SOIL: '#cfa781',
  ROCK_HI: '#f3e2bd', ROCK: '#dabb90', ROCK_LO: '#a08876', ROCK_RUST: '#dfa468',
  LEAF_HI: '#afc25c', LEAF: '#6c9b4d', LEAF_LO: '#376a50', FROND_HI: '#cad264', FROND: '#7fa44b',
  BARK: '#947a69', BLOOM: '#fbf3e4', INK: '#3a2a30',
};

export const PALETTES = {
  lagoon: {
    label: 'Lagoon', land: lagoon,
    sea: [[0, '#d2b791'], [.35, '#c4bf9c'], [1, '#aecdb3'], [2.2, '#8fd0bb'], [3.8, '#60c1b9'], [5.8, '#36abb7'], [8.5, '#2095b2'], [12, '#1b7dac'], [17, '#196ba1'], [26, '#175f97'], [45, '#16568e'], [64, '#154f87']],
  },
  amber: {
    label: 'Amber',
    land: {
      ...lagoon, SAND_HI: '#f6e3c4', SAND: '#ead0a9', MEADOW_HI: '#e7cd7c', MEADOW: '#cda954', MEADOW_LO: '#a07f45', SOIL: '#b98864',
      ROCK_HI: '#e6d3bd', ROCK: '#c2a08b', ROCK_LO: '#7f6769', ROCK_RUST: '#c97f55',
      LEAF_HI: '#efb04a', LEAF: '#d07a38', LEAF_LO: '#8c4638', FROND_HI: '#d8c35c', FROND: '#a08a45', BLOOM: '#fdeccb',
    },
    sea: [[0, '#cfb08c'], [.35, '#c1b899'], [1, '#a9c6b4'], [2.2, '#88c2ba'], [3.8, '#58aeb4'], [5.8, '#3595a8'], [8.5, '#277f9c'], [12, '#226b8f'], [17, '#205c82'], [26, '#1e5278'], [45, '#1c496e'], [64, '#1a4266']],
  },
  blossom: {
    label: 'Blossom',
    land: {
      ...lagoon, SAND_HI: '#fdeed6', SAND: '#f6dcc0', SAND_WET: '#d3aa96', MEADOW_HI: '#d5e09c', MEADOW: '#a6cb84', MEADOW_LO: '#74a676', SOIL: '#d9ab93',
      ROCK_HI: '#ebdcd6', ROCK: '#c9b2b1', ROCK_LO: '#85748a', ROCK_RUST: '#d8a596',
      LEAF_HI: '#fbd3da', LEAF: '#ee9fb4', LEAF_LO: '#a7648c', FROND_HI: '#c3d977', FROND: '#7bb064', BARK: '#7e625f', BLOOM: '#fff3f5',
    },
    sea: [[0, '#d8bb9e'], [.35, '#cfc7ad'], [1, '#b9d9c6'], [2.2, '#99dbcd'], [3.8, '#71cdcd'], [5.8, '#4cb8cb'], [8.5, '#38a1c6'], [12, '#318bbd'], [17, '#2e78b1'], [26, '#2b6aa5'], [45, '#285f9a'], [64, '#25568f']],
  },
  fjord: {
    label: 'Fjord',
    land: {
      ...lagoon, SAND_HI: '#ebe5d6', SAND: '#d5ccba', SAND_WET: '#a19a90', BED: '#c4c8b2', MEADOW_HI: '#bcc98d', MEADOW: '#8aa86d', MEADOW_LO: '#5d825f', SOIL: '#a18f7c',
      ROCK_HI: '#d5d6d2', ROCK: '#a7a9aa', ROCK_LO: '#626a78', ROCK_RUST: '#b39a86',
      LEAF_HI: '#8caf6e', LEAF: '#4c7f5b', LEAF_LO: '#264f4d', FROND_HI: '#a9bf72', FROND: '#5f8a56', BARK: '#75675f', INK: '#28293a',
    },
    sea: [[0, '#b3a794'], [.35, '#a3a996'], [1, '#8db3a4'], [2.2, '#6fa9a3'], [3.8, '#4a959b'], [5.8, '#327f8f'], [8.5, '#286c82'], [12, '#235c76'], [17, '#204f6a'], [26, '#1d465f'], [45, '#1a3d55'], [64, '#18364d']],
  },
  ember: {
    label: 'Ember',
    land: {
      ...lagoon, SAND_HI: '#8c8283', SAND: '#6b6266', SAND_WET: '#463f49', BED: '#6f7372', MEADOW_HI: '#c0d45f', MEADOW: '#7fb04c', MEADOW_LO: '#4a8549', SOIL: '#8a5c4c',
      ROCK_HI: '#9a8b88', ROCK: '#6d6067', ROCK_LO: '#3d3644', ROCK_RUST: '#b4603f',
      LEAF_HI: '#a8c94e', LEAF: '#549148', LEAF_LO: '#25594c', FROND_HI: '#c4d557', FROND: '#6ba048', BARK: '#6c5a55', BLOOM: '#ffd9a0', INK: '#221a26',
    },
    sea: [[0, '#5d565b'], [.35, '#586467'], [1, '#517c79'], [2.2, '#479288'], [3.8, '#36978f'], [5.8, '#268a90'], [8.5, '#1d788a'], [12, '#196681'], [17, '#175776'], [26, '#154b6b'], [45, '#134161'], [64, '#113958']],
  },
};

// The sun crosses the northern sky: it rises on the right of the opening view and sets on the left.
const DAY = [
  { t: 4.6, sun: '#7284ad', shade: '#3f5085', top: '#22386f', low: '#7f86ae', haze: '#5b6c9b', glow: '#c98e92', sea: '#6f86b4', warm: .35 },
  { t: 5.8, sun: '#ffcb9c', shade: '#847fae', top: '#6d97c6', low: '#ffd3ae', haze: '#e9c4b4', glow: '#ffb27a', sea: '#e6cfd0', warm: 1 },
  { t: 7, sun: '#fff0d2', shade: '#9fa6d2', top: '#62a4d6', low: '#f6e8cf', haze: '#d6dfe2', glow: '#ffe0ae', sea: '#faf3ec', warm: .45 },
  { t: 8.4, sun: '#fffaee', shade: '#a8b2da', top: '#4d9cd4', low: '#d9ecee', haze: '#bfe0ea', glow: '#fff3d6', sea: '#ffffff', warm: .12 },
  { t: 14.4, sun: '#fffbf0', shade: '#a8b2da', top: '#4a99d3', low: '#d7ecf0', haze: '#bcdfeb', glow: '#fff4da', sea: '#ffffff', warm: .10 },
  { t: 16.8, sun: '#ffeabf', shade: '#9b9fcf', top: '#5b9bcd', low: '#f7e3bd', haze: '#dfdac9', glow: '#ffd793', sea: '#f7ece0', warm: .5 },
  { t: 18.3, sun: '#ffc489', shade: '#8480b6', top: '#5f83bb', low: '#ffc995', haze: '#efbfa0', glow: '#ff9c5a', sea: '#e9c5bd', warm: 1 },
  { t: 19.4, sun: '#e08f8d', shade: '#5b5c98', top: '#3f4f8d', low: '#e58f88', haze: '#a4829f', glow: '#ff7d62', sea: '#a990b6', warm: .9 },
  { t: 20.6, sun: '#8597cb', shade: '#3e4c82', top: '#1b2b5c', low: '#4d5c91', haze: '#435489', glow: '#7d79a8', sea: '#6a7fb2', warm: .3 },
  { t: 24, sun: '#7f97d0', shade: '#35457c', top: '#101d46', low: '#304577', haze: '#2f4275', glow: '#8ea6dc', sea: '#5a72a8', warm: .1 },
];

/** Everything the frame needs to know about the light at an hour of the day (4.6 to 24). */
export function daylight(hour) {
  const h = clamp(hour, DAY[0].t, DAY[DAY.length - 1].t);
  let i = 0;
  while (i < DAY.length - 2 && DAY[i + 1].t < h) i++;
  const a = DAY[i], b = DAY[i + 1], k = smooth(a.t, b.t, h), mix = key => { const p = hex(a[key]), q = hex(b[key]); return p.map((v, c) => lerp(v, q[c], k)); };
  const day = smooth(4.9, 5.7, h) * smooth(19.7, 18.9, h);
  // By night the moon stands high on the left; the two trade places while neither casts a clear shadow.
  const moon = h > 19.3 || h < 5.3, azimuth = radians(moon ? -48 : lerp(98, -98, clamp((h - 5.3) / 13.9))), height = moon ? .82 : lerp(.15, .92, Math.sin(clamp((h - 5.3) / 13.9) * Math.PI));
  const flat = Math.sqrt(1 - height * height);
  return {
    sun: [Math.sin(azimuth) * flat, height, -Math.cos(azimuth) * flat], day, warm: lerp(a.warm, b.warm, k),
    light: mix('sun'), shade: mix('shade'), top: mix('top'), low: mix('low'), haze: mix('haze'), glow: mix('glow'), sea: mix('sea'),
  };
}

/** The colour of water by depth, as a strip of 256 texels spaced by the square root of the depth. */
export function seaStrip(palette, tint, out = new Uint8Array(1024)) {
  const stops = PALETTES[palette].sea.map(([depth, code]) => [depth, hex(code)]);
  for (let i = 0; i < 256; i++) {
    const depth = 64 * (i / 255) ** 2;
    let k = 0;
    while (k < stops.length - 2 && stops[k + 1][0] < depth) k++;
    const [d0, c0] = stops[k], [d1, c1] = stops[k + 1], t = clamp((Math.sqrt(depth) - Math.sqrt(d0)) / (Math.sqrt(d1) - Math.sqrt(d0)));
    for (let c = 0; c < 3; c++) out[i * 4 + c] = clamp(lerp(c0[c], c1[c], t) * tint[c]) * 255;
    out[i * 4 + 3] = 255;
  }
  return out;
}

/** 8:30 AM style clock time. */
export function clock(hour) {
  const minutes = Math.round(hour * 12) * 5, h = Math.floor(minutes / 60) % 24, m = minutes % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
