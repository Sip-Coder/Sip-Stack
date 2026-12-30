// Sky: a wash from horizon to zenith, heaped clouds with flat undersides, stars and a moon after dark.
import { chunk, drawScreen, Program, SCREEN_VS } from './gl.js';

// The plain wash is a chunk of its own because the sea mirrors it.
chunk('sky', `
vec3 skyWash(vec3 d) {
  float up = sqrt(max(d.y, 0.)), near = max(dot(d, uSun.xyz), 0.), level = max(1. - abs(d.y) * 2.6, 0.);
  vec3 c = mix(uSkyLow.rgb, uSkyTop.rgb, ramp(.06, .86, up));
  float side = max(dot(normalize(d.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0.);
  return mix(c, uGlow.rgb, sat(uGlow.w * (.62 * level * level * side * side + .5 * pow(near, 14.))));
}
`);

const FS = `
#include <common>
#include <view>
#include <sky>
in vec2 vUv;
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oInfo;

// A cloud bank at q (turns around the horizon, height): > 0 inside, growing inward. Every scale of puffs is allowed to
// push the outline by less than its own size, so nothing comes loose.
float heap(vec2 q, float seed, float cover) {
  float mass = textureLod(uNoise, vec2(q.x * 2.6 + seed, .37 + seed), 3.).r, tall = textureLod(uNoise, vec2(q.x * 8. + seed, .81), 3.).g;
  float top = max((mass - .585 + cover * .20) * 1.25 + (tall - .5) * .46, 0.);
  vec2 b = vec2(q.x * 26., q.y * 5.2) + seed * 3.;
  float big = textureLod(uNoise, b * .13, 1.).b, puff = textureLod(uNoise, b * .34 + .2, 1.).b, small = textureLod(uNoise, b * .95 + .3, 1.).b;
  return top - q.y * 1.7 - ((big * big - .20) * .20 + (puff * puff - .20) * .085 + (small * small - .20) * .032) * ramp(.0, .12, top);
}

void main() {
  vec3 d = normalize(rayAt(vUv));
  vec3 c = skyWash(d);
  if (d.y > -.02) {
    float night = 1. - uSun.w, turnBy = TIME * .00022;
    if (night > 0.) {
      vec2 q = vec2(atan(d.x, -d.z) * 34., d.y * 60.), id = floor(q);
      vec3 h = hash3(id + 90.);
      float star = ramp(.09 * h.x + .02, .0, length(q - id - .2 - h.xy * .6)) * step(h.z, .35) * ramp(.05, .3, d.y);
      c += star * night * (.5 + .5 * sin(TIME * (1. + h.x * 2.) + h.y * 40.) * .4) * vec3(.85, .92, 1.);
    }
    float disc = dot(d, uSun.xyz), size = mix(.99925, .99955, uSun.w);
    c = mix(c, mix(vec3(.93, .95, 1.), mix(vec3(1., .98, .9), uGlow.rgb * 1.15, .3), uSun.w), ramp(size - .00012, size + .00012, disc));

    float around = atan(d.x, -d.z) / TAU;
    // High thin streaks first, then two banks, the nearer one larger.
    vec2 high = d.xz / (d.y + .16) * .22 + turnBy * 9.;
    float veil = ramp(.54, .78, textureLod(uNoise, high * vec2(.55, 1.5) + .2, 2.).g + (textureLod(uBrush, high * 1.4, 2.).g - .5) * .16) * ramp(.06, .32, d.y);
    vec3 pale = mix(uSunCol.rgb, uSkyLow.rgb, .35);
    c = mix(c, pale, veil * .42 * ramp(0., .4, uSkyTop.w));
    float side = dot(normalize(cross(d, vec3(0., 1., 0.))), uSun.xyz);
    for (int i = 0; i < 2; i++) {
      float far = float(1 - i), base = mix(.052, .018, far), scale = mix(1., 2.1, far), seed = .13 + .41 * far;
      vec2 q = vec2(around * scale + turnBy * mix(1., .5, far), (d.y - base) * scale);
      float rag = (textureLod(uNoise, vec2(q.x * 21., seed), 2.).g - .5) * .035;
      if (q.y < rag - .03) continue;
      float body = heap(q, seed, uSkyTop.w);
      // Firm on the sunny side, bled into the sky here and there.
      float aa = mix(.010, .055, ramp(.50, .66, textureLod(uNoise, q * vec2(9., 3.) + .6, 2.).g)) * scale;
      float cover = ramp(-aa * .2, aa, body) * ramp(rag - .012, rag + .012, q.y);
      if (cover <= 0.) continue;
      // Light catches the shoulders that rise toward it; the rest of the heap keeps a cool shade.
      vec2 e = vec2(side * .0035, .014) * scale;
      float slope = (body - heap(q + e, seed, uSkyTop.w)) * 22. / scale, rise = body - heap(q + e * 3.4, seed, uSkyTop.w);
      float lit = ramp(.12, .74, slope * .55 + rise * 3.4 - ramp(.05, .34, body) * .30 + (textureLod(uBrush, q * vec2(7., 2.2), 2.).r - .5) * .22);
      vec3 shade = mix(uShade.rgb * 1.18, uSkyLow.rgb, .46 + .24 * far), sunny = mix(uSunCol.rgb * 1.02, uGlow.rgb, uGlow.w * .32);
      vec3 cloud = mix(shade, sunny, lit);
      cloud = mix(cloud, uSkyLow.rgb, .30 * far + .25 * ramp(.12, .0, d.y));
      c = mix(c, cloud, cover * mix(.96, .80, far));
    }
  }
  oColor = vec4(c, 1.);
  oInfo = vec4(.5, .5, 0., 0.);
}`;

export function createSky(gl) {
  const program = new Program(gl, 'sky', SCREEN_VS, FS);
  return { programs: [program], draw() { program.use(); drawScreen(gl); } };
}
