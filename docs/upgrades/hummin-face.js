import * as T from 'three';
import {
  HUMMIN_EXPRESSION_IDS, HUMMIN_EXPRESSIONS, expressionById, cloneExpression,
  blendExpressions, easeNamed, earWave,
} from './hummin-expressions.js';

const DEG = Math.PI / 180;
export const HUMMIN_LIVE = 'live';

function reducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function poseSpan(rig) {
  // Actor joints are authored in standing-height units. Read the live
  // chest-to-head span so a shorter rebuild still gets a proportional lift.
  const head = Math.abs(rig.head?.position?.y || 0);
  const chest = Math.abs(rig.chest?.position?.y || 0);
  return Math.max(0.08, head + chest);
}

function bodyCue(rig, id, amount, moving) {
  if (amount <= 0.001 || moving) return;
  const chest = rig.chest;
  const lift = poseSpan(rig);
  if (id === 'happy' || id === 'content' || id === 'relieved') {
    chest.rotation.x -= 0.04 * amount;
    rig.upperArmL.rotation.z += 0.03 * amount;
    rig.upperArmR.rotation.z -= 0.03 * amount;
  } else if (id === 'excited' || id === 'laugh' || id === 'amused') {
    chest.position.y += lift * 0.037 * amount;
    rig.upperArmL.rotation.z += 0.05 * amount;
    rig.upperArmR.rotation.z -= 0.05 * amount;
  } else if (id === 'curious' || id === 'mischievous' || id === 'concerned') {
    chest.rotation.x += 0.05 * amount;
  } else if (id === 'proud' || id === 'determined') {
    chest.rotation.x -= 0.06 * amount;
    rig.upperArmL.rotation.z += 0.04 * amount;
    rig.upperArmR.rotation.z -= 0.04 * amount;
  } else if (id === 'sad' || id === 'bored' || id === 'sleep') {
    chest.rotation.x += 0.07 * amount;
    chest.position.y -= lift * 0.031 * amount;
  } else if (id === 'embarrassed' || id === 'shy') {
    rig.upperArmL.rotation.z -= 0.04 * amount;
    rig.upperArmR.rotation.z += 0.04 * amount;
    chest.rotation.x += 0.03 * amount;
  } else if (id === 'thinking' || id === 'grateful') {
    rig.forearmR.rotation.x -= 0.18 * amount;
  } else if (id === 'skeptical' || id === 'annoyed') {
    chest.rotation.z += 0.04 * amount;
  } else if (id === 'hopeful' || id === 'awed') {
    chest.position.y += lift * 0.025 * amount;
  }
}

export function humminExpressions(rig) {
  const face = rig.humminFace;
  if (!face) return null;
  const neutral = expressionById('neutral');
  let mode = HUMMIN_LIVE;
  let from = cloneExpression(neutral);
  let to = cloneExpression(neutral);
  let current = cloneExpression(neutral);
  let started = 0;
  let duration = 0.3;
  let easing = 'easeInOutCubic';
  let headFrom = {pitch: 0, yaw: 0, roll: 0};
  let headTo = {pitch: 0, yaw: 0, roll: 0};
  let headNow = {pitch: 0, yaw: 0, roll: 0};
  let headStarted = 0;
  let earPhase = 0;
  let lastTime = -1;
  let cycle = false;
  let holdUntil = 0;
  let entryAge = 0;
  let overlay = null;
  const color = new T.Color();
  const nextColor = new T.Color();

  function begin(target, time, ms) {
    from = cloneExpression(current);
    to = cloneExpression(target);
    started = time;
    duration = Math.max(0.04, (ms ?? to.transition.inMs) / 1000);
    easing = to.transition.easing || 'easeInOutCubic';
    headFrom = {...headNow};
    headTo = {...to.headDeg};
    headStarted = time + 0.08;
    entryAge = 0;
    const hold = to.transition.holdMs;
    holdUntil = cycle && hold > 0 ? time + duration + hold / 1000 : 0;
  }

  const api = {
    ids: HUMMIN_EXPRESSION_IDS,
    labels: Object.fromEntries(HUMMIN_EXPRESSIONS.map(item => [item.id, item.label])),
    get mode() { return mode; },
    get cycle() { return cycle; },
    set(id, time = lastTime < 0 ? 0 : lastTime, snap = false) {
      if (id === HUMMIN_LIVE) {
        mode = HUMMIN_LIVE;
        overlay = null;
        begin(neutral, time, snap ? 1 : neutral.transition.outMs);
        headTo = {pitch: 0, yaw: 0, roll: 0};
      } else if (!HUMMIN_EXPRESSION_IDS.includes(id)) {
        return mode;
      } else {
        mode = id;
        overlay = null;
        begin(expressionById(id), time, snap ? 1 : undefined);
      }
      if (snap) {
        current = cloneExpression(to);
        from = cloneExpression(to);
        started = time - 1;
        headNow = {...headTo};
        headFrom = {...headTo};
        face.apply(mode === HUMMIN_LIVE ? null : current);
      }
      return mode;
    },
    live(time) { return api.set(HUMMIN_LIVE, time); },
    next(time) {
      const i = HUMMIN_EXPRESSION_IDS.indexOf(mode);
      const next = HUMMIN_EXPRESSION_IDS[(Math.max(i, -1) + 1) % HUMMIN_EXPRESSION_IDS.length];
      return api.set(next, time);
    },
    prev(time) {
      const i = HUMMIN_EXPRESSION_IDS.indexOf(mode);
      const prev = HUMMIN_EXPRESSION_IDS[(i <= 0 ? HUMMIN_EXPRESSION_IDS.length : i) - 1];
      return api.set(prev, time);
    },
    setCycle(on) { cycle = Boolean(on); },
    update(frame, t, blinker, saccade) {
      if (t <= lastTime) {
        blinker.value(0);
        current = cloneExpression(mode === HUMMIN_LIVE ? neutral : expressionById(mode));
        from = cloneExpression(current);
        to = cloneExpression(current);
        started = t;
      }
      const dt = lastTime < 0 ? 1 / 60 : Math.max(0.0001, t - lastTime);
      lastTime = t;
      entryAge += dt * 1000;

      if (frame.state === 'roll') {
        if (overlay !== 'rollSpiral') {
          overlay = 'rollSpiral';
          begin(expressionById('rollSpiral'), t);
        }
      } else if (overlay === 'rollSpiral') {
        overlay = null;
        begin(mode === HUMMIN_LIVE ? neutral : expressionById(mode), t);
      }

      if (cycle && mode !== HUMMIN_LIVE && holdUntil && t >= holdUntil) api.next(t);

      const u = easeNamed(easing, (t - started) / duration);
      current = blendExpressions(from, to, u);
      const liveIdle = mode === HUMMIN_LIVE && overlay !== 'rollSpiral' && to.id === 'neutral' && u >= 1;
      if (liveIdle) face.apply(null);
      else face.apply(current);

      const named = !liveIdle;
      const behavior = current.blink?.behavior || 'normal';
      const suppress = named && /suppress|none during|none$|closed/i.test(behavior);
      const range = 0.28 * (current.id === 'focused' || current.id === 'determined' ? 0.6
        : current.id === 'nervous' || current.id === 'confused' ? 1.3 : 1);
      const look = saccade.step(t, range);
      if (saccade.jumped && !suppress) blinker.trigger(t);
      face.blink.value = suppress ? 0 : blinker.value(t);
      const hold = frame.emote < 0 ? 0 : Math.sin(Math.PI * frame.emote);
      const gazeLive = named ? 1 : 1 - hold;
      face.gaze.value.set(
        look.x * gazeLive + (named ? current.eyes.gaze.gazeX : 0),
        look.y * gazeLive + (named ? current.eyes.gaze.gazeY : 0),
      );

      const hu = easeNamed(easing, Math.max(0, (t - headStarted) / Math.max(0.08, duration + 0.1)));
      const rest = mode === HUMMIN_LIVE && overlay !== 'rollSpiral';
      const dest = rest ? {pitch: 0, yaw: 0, roll: 0} : headTo;
      headNow = {
        pitch: headFrom.pitch + (dest.pitch - headFrom.pitch) * hu,
        yaw: headFrom.yaw + (dest.yaw - headFrom.yaw) * hu,
        roll: headFrom.roll + (dest.roll - headFrom.roll) * hu,
      };

      const ears = face.ears?.material;
      if (ears) {
        const ring = liveIdle ? neutral.earRing : current.earRing;
        const reduce = reducedMotion();
        const hz = reduce ? Math.min(0.5, ring.pulseHz) : ring.pulseHz;
        const amp = reduce ? Math.min(0.08, ring.amplitude) : ring.amplitude;
        earPhase += dt * hz;
        const wave = earWave(ring.waveform, earPhase, entryAge);
        color.copy(ears.emissive);
        nextColor.set(ring.color);
        ears.emissive.copy(color.lerp(nextColor, Math.min(1, dt * 8)));
        ears.emissiveIntensity = ring.baseIntensity * (1 + amp * wave);
      }
    },
    pose(frame) {
      const rest = mode === HUMMIN_LIVE && overlay !== 'rollSpiral';
      if (rest) return;
      const moving = frame.speed > 0.2 || frame.state === 'jump' || frame.state === 'roll';
      rig.head.rotation.x += headNow.pitch * DEG;
      rig.head.rotation.y += headNow.yaw * DEG;
      rig.head.rotation.z += headNow.roll * DEG;
      bodyCue(rig, current.id, 1, moving);
    },
  };

  const prior = rig.gloveContact;
  rig.gloveContact = frame => {
    prior?.(frame);
    api.pose(frame);
  };
  rig.root.userData.humminExpression = api;
  rig.root.userData.humminFace = face;
  face.expressions = api;
  return api;
}
