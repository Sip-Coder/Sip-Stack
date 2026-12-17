// L/R are the sitter's left and right. Bone channels use -1..1, shapes 0..1.
export const groups = {
  Brows: ['browInnerUp', 'browDownL', 'browDownR', 'browOuterUpL', 'browOuterUpR'],
  Eyes: ['eyeBlinkL', 'eyeBlinkR', 'eyeWideL', 'eyeWideR', 'eyeSquintL', 'eyeSquintR'],
  'Cheeks and nose': ['cheekSquintL', 'cheekSquintR', 'noseSneer'],
  'Mouth and jaw': ['jawOpen', 'mouthSmileL', 'mouthSmileR', 'mouthFrownL', 'mouthFrownR',
    'mouthPucker', 'mouthFunnel', 'mouthStretchL', 'mouthStretchR', 'mouthUpperUp',
    'mouthLowerDown', 'tongueOut'],
};
export const keys = Object.values(groups).flat();
export const bones = ['yaw', 'pitch', 'roll', 'lookX', 'lookY'];
const channels = [...keys, ...bones, 'zoom'];
const rest = Object.fromEntries(channels.map(key => [key, key === 'zoom' ? 1 : 0]));

function expression(values) {
  const result = { ...rest };
  for (const [name, weight] of Object.entries(values)) {
    if (name in rest) result[name] = weight;
    else result[name+'L'] = result[name+'R'] = weight;
  }
  return result;
}

export const poses = {
  neutral: expression({}),
  smirk: expression({ mouthSmileL: .89, cheekSquintL: .28, browOuterUpL: .68, browDownR: .32, eyeSquintR: .25 }),
  grin: expression({ mouthSmile: .94, mouthUpperUp: .52, mouthLowerDown: .32, jawOpen: .07,
    eyeSquint: .58, cheekSquint: .73 }),
  grimace: expression({ mouthStretch: .76, mouthFrown: .66, mouthUpperUp: .92, mouthLowerDown: .82,
    browInnerUp: .8, eyeWide: .94, noseSneer: .5 }),
  shock: expression({ jawOpen: .78, mouthFunnel: .65, browOuterUp: 1, browInnerUp: .97, eyeWide: 1 }),
  tongue: expression({ tongueOut: 1, jawOpen: .68, mouthSmile: .67, mouthUpperUp: .46,
    eyeBlink: 1, cheekSquint: .65, noseSneer: .45 }),
  laugh: expression({ mouthSmile: 1, jawOpen: .85, mouthUpperUp: .66, cheekSquint: .96,
    eyeSquint: .87, noseSneer: .36 }),
  angry: expression({ jawOpen: .95, browDown: 1, eyeSquint: .24, mouthUpperUp: 1, mouthFrown: .42,
    noseSneer: 1, mouthLowerDown: .42 }),
  pout: expression({ mouthFrown: .96, mouthPucker: .31, browInnerUp: 1, browDown: .18 }),
  content: expression({ mouthSmile: .52, cheekSquint: .18, eyeBlink: 1 }),
  smile: expression({ mouthSmile: .59, cheekSquint: .2, eyeSquint: .16 }),
  pucker: expression({ mouthPucker: 1, mouthFunnel: .2, browOuterUp: .27 }),
};

// Squared distance in expression space. Camera, head and gaze never change
// the portrait selection. Give active channels more weight so a single
// deliberate gesture can choose a pose without recreating all its details.
export function distance(pose, name) {
  let d = 0;
  for (const key of keys) {
    const diff = poses[name][key] - pose[key];
    const weight = .105 + .895 * pose[key];
    d += diff * diff * weight * (key === 'tongueOut' ? 3 : 1);
  }
  return d;
}

export function mix(from, to, t) {
  const u = t*t*(3-2*t);
  const result = {};
  for (const key of channels) result[key] = from[key] + (to[key] - from[key]) * u;
  return result;
}

// Timing, gaze and acting beats transcribed from the reference performance.
// The final column points the replay cursor at a control driving that beat.
const beats = [
  [0, 'smirk', { zoom: 1.54, pitch: -.28, lookY: .52 }, 'mouthSmileL'],
  [1.33, 'smirk', { zoom: 1.42, pitch: -.1, yaw: -.17 }, 'yaw'],
  [2.55, 'neutral', { yaw: -.43, lookX: .42 }, 'yaw'],
  [3.45, 'neutral', { yaw: -.39, lookX: -.33 }, 'eyeWideR'],
  [4.83, 'smile', { yaw: -.32, lookX: .6, roll: .12 }, 'mouthSmileR'],
  [5.68, 'grin', { yaw: -.27, lookX: .43, pitch: .2 }, 'mouthSmileL'],
  [6.78, 'grin', { yaw: .27, lookX: .25, roll: -.11 }, 'yaw'],
  [7.3, 'grin', { yaw: .32, lookX: -.81, eyeSquintL: .18, eyeSquintR: .18 }, 'eyeSquintL'],
  [7.94, 'grimace', { yaw: .28, lookX: -.67 }, 'mouthStretchL'],
  [8.59, 'grimace', { yaw: .16, lookX: -.16, pitch: -.06 }, 'noseSneer'],
  [9.37, 'shock', { yaw: .07, pitch: .11 }, 'jawOpen'],
  [10.56, 'shock', { roll: .18, lookX: .33, jawOpen: .9 }, 'browInnerUp'],
  [11.45, 'tongue', { roll: .21, pitch: .18, tongueOut: .12 }, 'eyeBlinkR'],
  [12.06, 'tongue', { roll: .31, pitch: .17 }, 'tongueOut'],
  [12.62, 'tongue', { roll: .19, pitch: .1, tongueOut: .87 }, 'tongueOut'],
  [13.23, 'laugh', { pitch: .3, roll: -.11 }, 'mouthSmileL'],
  [14.04, 'laugh', { jawOpen: 1, eyeSquintL: .3, eyeSquintR: .3 }, 'jawOpen'],
  [14.81, 'angry', { pitch: -.18, roll: -.13 }, 'browDownR'],
  [15.37, 'angry', { pitch: -.11, yaw: -.17 }, 'noseSneer'],
  [16.06, 'pout', { pitch: .14 }, 'mouthFrownL'],
  [16.53, 'pout', {}, 'browInnerUp'],
  [17.33, 'smile', { roll: -.1 }, 'mouthSmileL'],
  [18.46, 'smile', { yaw: -.12 }, 'yaw'],
  [19.05, 'content', { yaw: -.1, pitch: .07 }, 'eyeBlinkL'],
  [19.86, 'content', { pitch: .06 }, 'eyeBlinkR'],
  [20.55, 'smile', { yaw: .16, lookX: -.21 }, 'yaw'],
  [21.8, 'smile', {}, 'mouthSmileL'],
].map(([time, name, extra, control]) => ({time, pose: {...poses[name], ...extra}, control}));

export const duration = beats.at(-1).time;

export function sample(time, reduced = false) {
  const i = beats.findIndex(beat => beat.time > time);
  const a = beats[i < 0 ? beats.length - 2 : i - 1];
  const b = beats[i < 0 ? beats.length - 1 : i];
  const fraction = (time - a.time) / (b.time - a.time);
  const pose = mix(a.pose, b.pose, fraction);
  // A momentary blink belongs to the rig. Do not let it substitute a
  // different expression portrait for a fraction of a second.
  const expressionPose = {...pose};
  for (const blink of [.86, 3.91, 5.05, 7.55, 10.9, 15.78, 17.85, 20.24]) {
    const x = (time - blink) / .115;
    if (Math.abs(x) >= 1) continue;
    const close = (1 + Math.cos(x * Math.PI)) / 2;
    for (const side of ['L', 'R']) {
      pose['eyeBlink'+side] += (1 - pose['eyeBlink'+side]) * close;
      pose['eyeWide'+side] *= 1 - close;
      pose['eyeSquint'+side] *= 1 - close;
    }
  }
  if (reduced) Object.assign(pose, { zoom: 1, yaw: 0, pitch: 0, roll: 0 });
  return { pose, expressionPose, control: b.control };
}
