// Speed and distance must agree. The shoulder, scarf and planted shoes all
// follow this clock, even when jumping to an arbitrary point in the clip.
// A half-cosine takes us from rest to cruising speed with zero acceleration
// at both ends. Its integral is half a ramp at each end of the walk.
export function museumPace(id, pause, focus) {
  const {PI, sin, cos} = Math;
  const ramp = .48 + .025 * (id % 3);
  const period = 1.24 + ((id * 7) % 13 - 6) * .009;
  const travel = 4 * period;
  const walk = travel + ramp;
  function step(t) {
    if (t >= walk) return {swing:0, phase:4};
    const edge = Math.min(t, walk - t);
    if (edge >= ramp) return {swing:1, phase:(t - ramp/2) / period};
    const angle = PI * edge / ramp;
    const portion = (edge - ramp/PI * sin(angle)) / (2 * period);
    return {swing:.5 - .5 * cos(angle), phase:t < ramp ? portion : 4 - portion};
  }
  return {ramp, walk, pause, focus, step};
}
