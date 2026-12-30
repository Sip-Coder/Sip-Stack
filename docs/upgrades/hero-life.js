// Deterministic idle life for the studio Heroes. Absolute time keeps
// pause, single-step and replay identical. No Math.random().

const PHI = 1.6180339887, SQRT2 = 1.4142135624;

export function drift(t, seed = 0) {
  return 0.55 * Math.sin(t * 0.73 + seed) +
    0.30 * Math.sin(t * 0.73 * PHI + seed * 2.3) +
    0.15 * Math.sin(t * 0.73 * SQRT2 * 1.7 + seed * 4.1);
}

export function hash01(n, salt = 0) {
  const x = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Fast close, brief hold, slower reopen. Times in seconds.
export function blinkShape(u) {
  if (u < 0 || u > 0.24) return 0;
  if (u < 0.07) {
    const x = u / 0.07;
    return x * x * (3 - 2 * x);
  }
  if (u < 0.09) return 1;
  const x = (u - 0.09) / 0.15;
  return 1 - x * x * (3 - 2 * x);
}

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
  const ease = x => x * x * (3 - 2 * x);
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
