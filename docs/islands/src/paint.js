// Last pass: turns the rendered picture into paint on paper.
import { drawScreen, Program, SCREEN_VS } from './gl.js';

const FS = `
#include <common>
uniform sampler2D uSource;
in vec2 vUv;
out vec4 o;
vec3 at(vec2 uv) { return textureLod(uSource, uv, 0.).rgb; }

void main() {
  vec2 px = uScreen.zw * uLens.w, page = gl_FragCoord.xy / (uLens.w * 512.);
  vec4 grain = textureLod(uBrush, page, 0.);
  float brush = uPaint.y;
  // A hand is never quite steady: edges waver by a fraction of a pixel.
  vec2 uv = vUv + (textureLod(uNoise, page * 2.2, 0.).rg - .5) * px * 2.2 * brush;
  vec3 c = at(uv);
  if (brush > 0.) {
    // Four overlapping corners of the neighbourhood; the smoothest ones win, which flattens areas and keeps edges.
    float lean = (grain.r - .5) * 1.6, cs = cos(lean), sn = sin(lean);
    mat2 m = mat2(cs, sn, -sn, cs);
    vec3 sum = c * .02;
    float total = .02;
    for (int i = 0; i < 4; i++) {
      vec2 side = vec2(i == 0 || i == 3 ? 1. : -1., i < 2 ? 1. : -1.);
      vec3 a = at(uv + m * (side * vec2(.55, .55)) * px), b = at(uv + m * (side * vec2(2.35, .75)) * px * brush);
      vec3 d = at(uv + m * (side * vec2(.75, 2.35)) * px * brush), e = at(uv + m * (side * vec2(2.2, 2.2)) * px * brush);
      vec3 mean = (a + b + d + e) * .25, v = abs(a - mean) + abs(b - mean) + abs(d - mean) + abs(e - mean);
      float w = 1. / (1e-4 + pow(dot(v, vec3(.5)), 3.) * 40.);
      sum += mean * w;
      total += w;
    }
    vec3 flat_ = sum / total;
    // Fine marks survive in part, so leaves stay crisp.
    c = mix(flat_, c, .24) + (c - flat_) * .18;
  }
  // Paper: tooth in the washes, a little dry bristle where the paint is thin.
  float tone = dot(c, vec3(.3, .5, .2)), tooth = (grain.a - .5) * .046 + (textureLod(uNoise, page * 1.7, 0.).a - .5) * .026;
  c *= 1. + tooth * uPaint.z * mix(1.2, .8, tone);
  vec2 v = vUv - .5;
  c *= 1. - dot(v, v) * .20;
  c = mix(vec3(tone), c, 1.06);
  o = vec4(c, 1.);
}`;

export function createPaint(gl) {
  const program = new Program(gl, 'paint', SCREEN_VS, FS);
  return { programs: [program], draw() { program.use(); drawScreen(gl); } };
}
