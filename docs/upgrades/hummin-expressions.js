// Blend, ease and lookup helpers for the studio Hummin expression table.
import {HUMMIN_EXPRESSION_IDS, HUMMIN_EXPRESSIONS} from './hummin-expressions-data.js';

export {HUMMIN_EXPRESSION_IDS, HUMMIN_EXPRESSIONS};

export function expressionById(id) {
  return HUMMIN_EXPRESSIONS.find(item => item.id === id) || HUMMIN_EXPRESSIONS[0];
}

export function easeNamed(name, u) {
  const t = Math.max(0, Math.min(1, u));
  if (name === 'smoothstep') return t * t * (3 - 2 * t);
  if (name === 'easeOutCubic') return 1 - (1 - t) ** 3;
  if (name === 'easeInOutSine') return -(Math.cos(Math.PI * t) - 1) / 2;
  if (name === 'easeOutBack') return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

const EYE_KEYS = ['gazeX','gazeY','shapeMix','openness','curve','tilt','width','eyeY','upperLid','upperLidAngle','lowerLid','lowerLidAngle','brow','browTilt','browLift'];

function lerp(a, b, u) { return a + (b - a) * u; }

function blendEye(from, to, u) {
  const out = {eyeShape: u < 0.5 ? from.eyeShape : to.eyeShape};
  for (const key of EYE_KEYS) out[key] = lerp(from[key], to[key], u);
  // Crossfade through arc when the two sides are different non-arc shapes.
  if (from.eyeShape !== to.eyeShape) {
    if (from.eyeShape === 'arc') {
      out.eyeShape = to.eyeShape;
      out.shapeMix = lerp(0, to.shapeMix, u);
    } else if (to.eyeShape === 'arc') {
      out.eyeShape = from.eyeShape;
      out.shapeMix = lerp(from.shapeMix, 0, u);
    } else if (u < 0.5) {
      out.eyeShape = from.eyeShape;
      out.shapeMix = lerp(from.shapeMix, 0, u * 2);
    } else {
      out.eyeShape = to.eyeShape;
      out.shapeMix = lerp(0, to.shapeMix, (u - 0.5) * 2);
    }
  }
  return out;
}

export function cloneExpression(src) {
  return JSON.parse(JSON.stringify(src));
}

export function blendExpressions(from, to, u) {
  const k = Math.max(0, Math.min(1, u));
  return {
    id: k < 1 ? from.id : to.id,
    label: k < 1 ? from.label : to.label,
    eyes: {
      posX: blendEye(from.eyes.posX, to.eyes.posX, k),
      negX: blendEye(from.eyes.negX, to.eyes.negX, k),
      eyeSpacing: lerp(from.eyes.eyeSpacing, to.eyes.eyeSpacing, k),
      gaze: {
        gazeX: lerp(from.eyes.gaze.gazeX, to.eyes.gaze.gazeX, k),
        gazeY: lerp(from.eyes.gaze.gazeY, to.eyes.gaze.gazeY, k),
        highlight: lerp(from.eyes.gaze.highlight, to.eyes.gaze.highlight, k),
      },
    },
    mouth: from.mouth.map((v,i)=>lerp(v,to.mouth[i],k)),
    emissive: {
      phosphor: k < 0.5 ? from.emissive.phosphor : to.emissive.phosphor,
      glow: lerp(from.emissive.glow, to.emissive.glow, k),
    },
    earRing: {
      color: k < 0.5 ? from.earRing.color : to.earRing.color,
      baseIntensity: lerp(from.earRing.baseIntensity, to.earRing.baseIntensity, k),
      pulseHz: lerp(from.earRing.pulseHz, to.earRing.pulseHz, k),
      amplitude: lerp(from.earRing.amplitude, to.earRing.amplitude, k),
      waveform: k < 0.5 ? from.earRing.waveform : to.earRing.waveform,
    },
    headDeg: {
      pitch: lerp(from.headDeg.pitch, to.headDeg.pitch, k),
      yaw: lerp(from.headDeg.yaw, to.headDeg.yaw, k),
      roll: lerp(from.headDeg.roll, to.headDeg.roll, k),
    },
    body: k < 1 ? from.body : to.body,
    blink: k < 1 ? from.blink : to.blink,
    transition: to.transition,
  };
}

export function shapeCode(name) {
  return name === 'dot' ? 1 : name === 'heart' ? 2 : name === 'spiral' ? 3 : 0;
}

export function earWave(waveform, phase, ageMs) {
  const ph = phase - Math.floor(phase);
  const tau = Math.PI * 2;
  if (waveform === 'breath') return 2 * (0.5 - 0.5 * Math.cos(tau * ph)) ** 1.4 - 1;
  if (waveform === 'pulse') return Math.max(0, Math.sin(tau * ph)) ** 3 * 2 - 1;
  if (waveform === 'heartbeat') {
    const bump = (p, a, b) => {
      if (p < a || p > b) return 0;
      const u = (p - a) / (b - a);
      return Math.sin(Math.PI * u);
    };
    return bump(ph, 0, 0.12) + 0.6 * bump(ph, 0.18, 0.30) - 0.3;
  }
  if (waveform === 'flicker') {
    const w = 0.6 * Math.sin(tau * ph * 3.1) + 0.4 * Math.sin(tau * ph * 7.7 + 1.3);
    return Math.max(-1, Math.min(1, w));
  }
  if (waveform === 'flash') {
    if (ageMs < 80) return ageMs / 80;
    if (ageMs < 580) return 1 - (ageMs - 80) / 500;
    return 0;
  }
  return Math.sin(tau * ph);
}
