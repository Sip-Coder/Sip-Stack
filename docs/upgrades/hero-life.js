// Deterministic idle life for the studio Heroes. Absolute time keeps
// pause, single-step and replay identical. No Math.random().

const PHI = 1.6180339887, SQRT2 = 1.4142135624;
const DT = 1 / 60;

export function drift(t, seed = 0) {
  return 0.55 * Math.sin(t * 0.73 + seed) +
    0.30 * Math.sin(t * 0.73 * PHI + seed * 2.3) +
    0.15 * Math.sin(t * 0.73 * SQRT2 * 1.7 + seed * 4.1);
}

export function hash01(n, salt = 0) {
  const x = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function reducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function lifeGain() {
  return reducedMotion() ? 0.16 : 1;
}

function ease(x) {
  const a = Math.min(1, Math.max(0, x));
  return a * a * (3 - 2 * a);
}

// Fast close, brief hold, slower reopen. Times in seconds.
export function blinkShape(u) {
  if (u < 0 || u > 0.24) return 0;
  if (u < 0.07) return ease(u / 0.07);
  if (u < 0.09) return 1;
  return 1 - ease((u - 0.09) / 0.15);
}

const CACHE_CAP = 8;
const saccadeTracks = new Map();
const CHUNK = 256;

function chunkPush(chunks, item) {
  const index = chunks.count || 0;
  const slot = index >> 8;
  if (!chunks[slot]) chunks[slot] = [];
  chunks[slot].push(item);
  chunks.count = index + 1;
}

function chunkAt(chunks, index) {
  return chunks[index >> 8][index & 255];
}

function remember(map, key, make) {
  let value = map.get(key);
  if (value) return value;
  value = make();
  map.set(key, value);
  while (map.size > CACHE_CAP) map.delete(map.keys().next().value);
  return value;
}

export function idleCacheStats() {
  return {saccades: saccadeTracks.size, springs: springTracks.size, blinks: blinkTracks.size, cap: CACHE_CAP};
}

// The saccade schedule is a pure function of salt and range. Cache each
// event so a later sample does not rebuild the history from time zero.
function saccadeTrack(time, salt, range) {
  const key = salt + ':' + range;
  const track = remember(saccadeTracks, key, () => {
    const events = [];
    events.count = 0;
    return {t: 0, n: 0, toX: 0, toY: 0, jumpAt: -1, events};
  });
  while (track.t <= time) {
    track.n++;
    const fromX = track.toX, fromY = track.toY;
    track.toX = (hash01(track.n, salt) * 2 - 1) * range;
    track.toY = (hash01(track.n, salt + 3) * 2 - 1) * range * 0.42;
    const amp = Math.hypot(track.toX - fromX, track.toY - fromY);
    const dur = 0.028 + 0.055 * Math.min(1, amp / Math.max(range, 1e-4));
    const jumped = amp > range * 0.58;
    if (jumped) track.jumpAt = track.t;
    chunkPush(track.events, {
      start: track.t, fromX, fromY, toX: track.toX, toY: track.toY,
      dur, jumped, jumpAt: track.jumpAt,
    });
    track.t += 0.38 + 2.35 * hash01(track.n, salt + 11);
  }
  return track.events;
}

function saccadeEvent(time, salt, range) {
  const events = saccadeTrack(time, salt, range);
  let lo = 0, hi = events.count - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (chunkAt(events, mid).start <= time) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found < 0 ? null : chunkAt(events, found);
}

const gazeScratch = {x: 0, y: 0, jumped: false, jumpAt: -1};

function gazeAt(time, salt, range, gain, out = null) {
  const event = saccadeEvent(time, salt, range);
  const start = event ? event.start : -1;
  const dur = event ? event.dur : 0.05;
  const fromX = event ? event.fromX : 0, fromY = event ? event.fromY : 0;
  const toX = event ? event.toX : 0, toY = event ? event.toY : 0;
  const jumped = event ? event.jumped : false;
  const jumpAt = event ? event.jumpAt : -1;
  const u = start < 0 ? 1 : Math.min(1, (time - start) / dur);
  const k = ease(u);
  const gaze = out || {x: 0, y: 0, jumped: false, jumpAt: -1};
  gaze.x = (fromX + (toX - fromX) * k + 0.007 * drift(time * 3.1, 2 + salt)) * gain;
  gaze.y = (fromY + (toY - fromY) * k + 0.004 * drift(time * 2.7, 4 + salt)) * gain;
  gaze.jumped = jumped && time - start < 0.04;
  gaze.jumpAt = jumpAt;
  return gaze;
}

export function saccadeAt(time, salt = 0, range = 0.34) {
  const gaze = gazeAt(time, salt, range, lifeGain());
  return {x: gaze.x, y: gaze.y, jumped: gaze.jumped, jumpAt: gaze.jumpAt};
}

const blinkTracks = new Map();

function freshBlink(salt, gazeSalt, gain) {
  return {
    salt, gazeSalt, gain,
    base: [0.82 + 0.18 * hash01(1, salt)],
    saccT: 0, saccN: 0, saccToX: 0,
    step: 0, yaw: 0, vy: 0,
    extras: [],
    sorted: [],
    unique: [],
    builtUntil: -1,
  };
}

function insertStart(sorted, start) {
  if (!sorted.length || start >= sorted[sorted.length - 1]) {
    sorted.push(start);
    return;
  }
  let lo = 0, hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] <= start) lo = mid + 1;
    else hi = mid;
  }
  sorted.splice(lo, 0, start);
}

// Blink starts stay a pure function of time and gain. Each track extends
// forward from its last sample, so a later frame does not rescan from zero.
// The other motion preference is kept warm so a toggle does not rebuild.
function extendBlink(track, until) {
  if (track.builtUntil >= until) return track.unique;
  let added = false;
  if (!track.sorted.length) {
    insertStart(track.sorted, track.base[0]);
    added = true;
  }
  while (track.base[track.base.length - 1] < until) {
    const i = track.base.length, last = track.base[i - 1];
    const gap = 2.45 + 3.9 * hash01(i, track.salt);
    const start = last + gap;
    track.base.push(start);
    insertStart(track.sorted, start);
    added = true;
    if (hash01(i, track.salt + 7) < 0.16) {
      const twice = last + gap + 0.27;
      track.base.push(twice);
      insertStart(track.sorted, twice);
    }
  }
  while (track.saccT <= until) {
    track.saccN++;
    const fromX = track.saccToX;
    track.saccToX = (hash01(track.saccN, track.gazeSalt) * 2 - 1) * 0.32;
    const amp = Math.abs(track.saccToX - fromX);
    if (amp > 0.22) {
      const start = track.saccT + 0.03;
      track.extras.push(start);
      insertStart(track.sorted, start);
      added = true;
    }
    track.saccT += 0.38 + 2.35 * hash01(track.saccN, track.gazeSalt + 11);
  }
  const lastStep = Math.max(0, Math.round(until * 60));
  const w = 5.6;
  while (track.step < lastStep) {
    track.step++;
    const gaze = gazeAt(track.step * DT, track.gazeSalt, 0.32, track.gain, gazeScratch);
    const want = Math.abs(gaze.x) > 0.04 ? 0.38 * gaze.x : 0;
    const prev = track.yaw;
    track.vy += (w * w * (want - track.yaw) - 2 * w * track.vy) * DT;
    track.yaw += track.vy * DT;
    if (Math.abs(track.yaw - prev) > 0.018) {
      const start = track.step * DT + 0.02;
      track.extras.push(start);
      insertStart(track.sorted, start);
      added = true;
    }
  }
  if (!added && track.unique.length) {
    track.builtUntil = until;
    return track.unique;
  }
  const unique = track.unique;
  unique.length = 0;
  for (const s of track.sorted) {
    if (!unique.length) unique.push(s);
    else {
      const gap = s - unique[unique.length - 1];
      if ((gap >= 0.22 && gap <= 0.34) || gap >= 1.85) unique.push(s);
    }
  }
  track.builtUntil = until;
  return unique;
}

function blinkStarts(time, salt, gazeSalt) {
  const gain = lifeGain();
  const other = gain === 1 ? 0.16 : 1;
  extendBlink(remember(blinkTracks, salt + ':' + gazeSalt + ':' + other, () => freshBlink(salt, gazeSalt, other)), time);
  return extendBlink(remember(blinkTracks, salt + ':' + gazeSalt + ':' + gain, () => freshBlink(salt, gazeSalt, gain)), time);
}

// Kept for Hummin's existing visor blink path. Sippy and Roma use blinkAmount.
export function makeBlinker(salt = 0) {
  const starts = [0.82];
  function ensure(t) {
    while (starts[starts.length - 1] < t + 1) {
      const i = starts.length, last = starts[i - 1];
      const gap = 2.05 + 4.35 * hash01(i, salt);
      starts.push(last + gap);
      if (hash01(i, salt + 7) < 0.16) starts.push(last + gap + 0.27);
    }
  }
  return {
    value(t) {
      ensure(t);
      let v = 0;
      for (let k = starts.length - 1; k >= 0 && starts[k] > t - 0.3; k--)
        v = Math.max(v, blinkShape(t - starts[k]));
      return v;
    },
    trigger(t) {
      ensure(t);
      if (!starts.some(s => Math.abs(s - t) < 0.55)) {
        starts.push(t + 0.03);
        starts.sort((a, b) => a - b);
      }
    },
  };
}

export function makeSaccades(salt = 0) {
  let nextAt = 0.42, from = {x: 0, y: 0}, to = {x: 0, y: 0};
  let start = -1, dur = 0.05, n = 0;
  return {
    jumped: false,
    current: {x: 0, y: 0},
    step(t, range = 0.34) {
      this.jumped = false;
      if (t >= nextAt) {
        from = this.current;
        n++;
        to = {
          x: (hash01(n, salt) * 2 - 1) * range,
          y: (hash01(n, salt + 3) * 2 - 1) * range * 0.42,
        };
        const amp = Math.hypot(to.x - from.x, to.y - from.y);
        dur = 0.028 + 0.055 * Math.min(1, amp / range);
        start = t;
        nextAt = t + 0.38 + 2.35 * hash01(n, salt + 11);
        this.jumped = amp > range * 0.58;
      }
      const u = start < 0 ? 1 : Math.min(1, (t - start) / dur);
      const k = ease(u);
      this.current = {
        x: from.x + (to.x - from.x) * k + 0.007 * drift(t * 3.1, 2 + salt),
        y: from.y + (to.y - from.y) * k + 0.004 * drift(t * 2.7, 4 + salt),
      };
      return this.current;
    },
  };
}

export function blinkAmount(time, salt = 0, gazeSalt = 3) {
  const starts = blinkStarts(time, salt, gazeSalt);
  let v = 0;
  for (let k = starts.length - 1; k >= 0 && starts[k] > time - 0.3; k--)
    v = Math.max(v, blinkShape(time - starts[k]));
  return v;
}

export function breath(time, id = 0) {
  // Integrate the three sine components of drift. Multiplying a changing
  // rate by total elapsed time could make the chest reverse mid-breath.
  const seed = 1.7 + id * 0.31, w = 0.07 * 0.73;
  const area = (omega, offset) => (Math.cos(offset) - Math.cos(omega * time + offset)) / omega;
  const modulation = 0.55 * area(w, seed) + 0.30 * area(w * PHI, seed * 2.3)
    + 0.15 * area(w * SQRT2 * 1.7, seed * 4.1);
  const phase = (13.2 * time + 1.9 * modulation) / 60 * Math.PI * 2 + id * 0.73;
  const s = Math.sin(phase);
  const shaped = Math.sign(s) * Math.pow(Math.abs(s), 0.86);
  return 0.5 + 0.5 * shaped;
}

export function weightShift(time, id = 0, robot = false) {
  const g = lifeGain();
  const pace = robot ? 0.07 : 0.11;
  const shift = Math.tanh((robot ? 1.8 : 2.4) * drift(time * pace, 5 + id * 0.19));
  const micro = (robot ? 0.0011 : 0.0014) * drift(time * (robot ? 0.55 : 0.9), 9 + id);
  return {
    x: g * ((robot ? 0.0046 : 0.0054) * shift + micro),
    tilt: g * (robot ? -0.012 : -0.018) * shift,
    shift,
  };
}

const SPRING_MARK = 30;
const springTracks = new Map();

function springStep(state, step, salt, robot, w, gain) {
  const gaze = gazeAt(step * DT, salt, robot ? 0.28 : 0.32, gain, gazeScratch);
  const wantYaw = Math.abs(gaze.x) > 0.04 ? (robot ? 0.22 : 0.38) * gaze.x : 0;
  const wantPitch = (robot ? 0.12 : 0.24) * gaze.y;
  state.vy += (w * w * (wantYaw - state.yaw) - 2 * w * state.vy) * DT;
  state.yaw += state.vy * DT;
  state.vp += (w * w * (wantPitch - state.pitch) - 2 * w * state.vp) * DT;
  state.pitch += state.vp * DT;
}

function freshMarks() {
  const chunks = [];
  chunks.count = 0;
  const track = {chunks, count: 0};
  chunkPush(track.chunks, {step: 0, yaw: 0, pitch: 0, vy: 0, vp: 0});
  track.count = track.chunks.count;
  return track;
}

// Eyes lead. The head follows on a spring sampled from the nearest
// checkpoint on the same 60 Hz clock, so a reverse seek lands on the
// same pose without rebuilding the whole history. Each motion preference
// keeps its own marks, and both stay current so a toggle does not replay
// from step 0.
function advanceSpring(track, steps, salt, robot, gain) {
  const index = Math.min(track.count - 1, Math.floor(steps / SPRING_MARK));
  const mark = chunkAt(track.chunks, index);
  const state = {yaw: mark.yaw, pitch: mark.pitch, vy: mark.vy, vp: mark.vp};
  const w = robot ? 4.2 : 5.6;
  const known = chunkAt(track.chunks, track.count - 1).step;
  for (let step = mark.step + 1; step <= steps; step++) {
    springStep(state, step, salt, robot, w, gain);
    if (step > known && step % SPRING_MARK === 0) {
      chunkPush(track.chunks, {step, yaw: state.yaw, pitch: state.pitch, vy: state.vy, vp: state.vp});
      track.count = track.chunks.count;
    }
  }
  return state;
}

function springAt(steps, salt, robot) {
  const gain = lifeGain();
  const other = gain === 1 ? 0.16 : 1;
  const key = salt + ':' + (robot ? 1 : 0);
  const track = remember(springTracks, key, () => ({gains: {1: freshMarks(), 0.16: freshMarks()}}));
  advanceSpring(track.gains[other], steps, salt, robot, other);
  return advanceSpring(track.gains[gain], steps, salt, robot, gain);
}

export function followGaze(time, salt = 3, robot = false) {
  const steps = Math.max(0, Math.round(time * 60));
  const {yaw, pitch} = springAt(steps, salt, robot);
  const g = lifeGain();
  const seed = salt;
  if (robot) {
    // Servo settle: slow drift with a slightly stepped correction.
    const servo = Math.tanh(3.2 * drift(time * 0.42, 21 + seed));
    return {
      yaw: g * (yaw + 0.007 * servo),
      pitch: g * (pitch + 0.004 * drift(time * 0.33, 24 + seed)),
      tilt: g * 0.003 * drift(time * 0.28, 27 + seed),
    };
  }
  return {
    yaw: g * (yaw + 0.009 * drift(time * 0.6, 12 + seed)),
    pitch: g * (pitch + 0.005 * drift(time * 0.5, 15 + seed)),
    tilt: g * 0.004 * drift(time * 0.4, 18 + seed),
  };
}

export function idleWeight(frame, sway, restHips, rig, id, robot) {
  const idle = (1 - sway) * (frame.emote < 0 ? 1 : 0);
  const held = idle * (frame.state === 'idle' || frame.speed < 0.08 ? 1 : 0);
  const old = 0.002 * (1 - sway) * Math.sin(frame.time * 1.07);
  if (held <= 0) {
    rig.hips.rotation.z = 0;
    // Transfer weight before the leg solver. Blend back into the moving
    // idle pose at release so the pelvis never switches supports in a tick.
    if(frame.emote>=0 && frame.speed<.08){
      const u=frame.emote,w=weightShift(frame.time,id,robot);
      const load=Math.sin(Math.PI*u)**2;
      const shift=robot?.003:id===2?.009:-.006;
      rig.hips.position.x+=(w.x-old)*(1-load)+shift*load;
      rig.hips.rotation.z=w.tilt*(1-load)-shift*load;
    }
    return;
  }
  const w = weightShift(frame.time, id, robot);
  rig.hips.position.x += held * w.x - old;
  rig.hips.rotation.z = held * w.tilt;
}
