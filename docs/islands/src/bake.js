// Procedural textures. A shader draws each one once at start-up, so the page downloads no images.
import { bindTexture, buildMips, drawScreen, Program, SCREEN_VS, state, Target } from './gl.js';

const TILE = `
in vec2 vUv;
out vec4 o;
float sat(float v) { return clamp(v, 0., 1.); }
vec3 rnd(ivec2 c, ivec2 n, int layer) { // the same for cells one tile apart
  uvec3 v = uvec3(ivec3((c % n + n) % n, layer)) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3(v) * (1. / 4294967296.);
}
vec2 spoke(ivec2 c, ivec2 n, int layer) { float a = rnd(c, n, layer).x * 6.2831853; return vec2(cos(a), sin(a)); }
float wave(vec2 uv, ivec2 n, int layer) { // gradient noise, about -.7 .. .7
  vec2 p = uv * vec2(n), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  ivec2 i = ivec2(floor(p));
  float a = dot(spoke(i, n, layer), f), b = dot(spoke(i + ivec2(1, 0), n, layer), f - vec2(1, 0));
  float c = dot(spoke(i + ivec2(0, 1), n, layer), f - vec2(0, 1)), d = dot(spoke(i + ivec2(1, 1), n, layer), f - vec2(1, 1));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fractal(vec2 uv, int n, int octaves, int layer) {
  float sum = 0., amp = 1.;
  for (int i = 0; i < octaves; i++, amp *= .5) sum += amp * wave(uv, ivec2(n << i), layer + i);
  return sum;
}
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
`;

const NOISE = `${TILE}
void main() {
  float bump = 9.;
  const ivec2 n = ivec2(16);
  ivec2 c = ivec2(floor(vUv * 16.));
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 k = c + ivec2(x, y);
    bump = min(bump, distance(vUv * 16., vec2(k) + rnd(k, n, 90).xy));
  }
  o = vec4(.5 + fractal(vUv, 4, 6, 10) * .62, .5 + fractal(vUv, 5, 6, 30) * .62, bump * .8, .5 + fractal(vUv, 40, 3, 50) * .7);
}`;

// Opaque strokes laid over one another in random order; each keeps one tone and frays along its bristles.
const BRUSH = `${TILE}
float strokes(vec2 uv, ivec2 n, vec2 size, float swing, int layer) {
  vec2 q = uv * vec2(n), cell = 1. / vec2(n);
  ivec2 c = ivec2(floor(q));
  float top = -1., tone = .5;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    ivec2 k = c + ivec2(x, y);
    vec3 h = rnd(k, n, layer), g = rnd(k, n, layer + 1);
    if (g.z < top) continue;
    vec2 r = (q - vec2(k) - h.xy) * cell * float(n.y) * turn((g.x - .5) * swing);
    r.y += (h.z - .5) * .5 * r.x * r.x / size.x;
    vec2 half_ = size * mix(vec2(.55), vec2(1.15), vec2(g.y, h.z)), a = abs(r) / half_;
    float hair = wave(vec2(r.x * .05 + h.x, r.y * .55 + h.y), ivec2(24), layer + 2) * .5 + wave(uv * 3., ivec2(18), layer + 3) * .3;
    float inside = 1. - max(a.x * a.x, a.y * a.y * .9) - length(a) * .12;
    if (inside + hair * mix(.25, .9, ramp(.5, 1., a.x)) > .03) { top = g.z; tone = h.z * .75 + g.x * .25; }
  }
  return tone;
}
void main() {
  vec2 warp = vec2(wave(vUv, ivec2(6), 70), wave(vUv, ivec2(6), 71)) * .02, e = vec2(.25, .75) / vec2(textureSize_, textureSize_);
  float dabs = 0., level = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 uv = vUv + warp + vec2(i & 1, i >> 1) * e.x * 2. - e.x;
    dabs += strokes(uv, ivec2(13, 13), vec2(.92, .50), 3.1, 200) * .25;
    level += strokes(uv, ivec2(5, 22), vec2(2.3, .46), .16, 220) * .25;
  }
  float bristles = .5 + wave(vUv, ivec2(7, 120), 240) * .5 + wave(vUv, ivec2(18, 210), 241) * .45;
  float paper = .5 + fractal(vUv, 110, 3, 250) * .62 + wave(vUv, ivec2(40, 40), 260) * .16;
  o = vec4(dabs, level, bristles, paper);
}`;

// Distance to the edges of round-cornered cells at three sizes: the threads of a net of foam. a: loose bubbles.
const LACE = `${TILE}
float net(vec2 uv, int count, int layer) {
  ivec2 n = ivec2(count);
  vec2 q = uv * float(count);
  ivec2 c = ivec2(floor(q)), own = c;
  vec2 mid = vec2(0.);
  float best = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 k = c + ivec2(x, y);
    vec2 s = vec2(k) + .12 + .76 * rnd(k, n, layer).xy;
    float d = distance(s, q);
    if (d < best) { best = d; mid = s; own = k; }
  }
  // A soft minimum over the borders pulls the threads together where they meet, which rounds every hole.
  float sum = 0.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    ivec2 k = own + ivec2(x, y);
    if (k == own) continue;
    vec2 s = vec2(k) + .12 + .76 * rnd(k, n, layer).xy;
    sum += exp(-11. * dot(.5 * (s + mid) - q, normalize(s - mid)));
  }
  return -log(sum) / 11.;
}
void main() {
  vec2 uv = vUv + vec2(wave(vUv, ivec2(9), 1), wave(vUv, ivec2(9), 2)) * .022 + vec2(wave(vUv, ivec2(23), 3), wave(vUv, ivec2(23), 4)) * .008;
  float bubble = 0.;
  const ivec2 n = ivec2(54);
  vec2 q = vUv * 54.;
  ivec2 c = ivec2(floor(q));
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 k = c + ivec2(x, y);
    vec3 h = rnd(k, n, 21);
    bubble = max(bubble, h.z * h.z * .46 + .5 - length(q - vec2(k) - .2 - h.xy * .6));
  }
  o = vec4(vec3(net(uv, 25, 11), net(uv, 13, 12), net(uv, 7, 13)) * 1.5 + .2, bubble);
}`;

// Broken rock: tall blocks split into chips. rg lean of each face, b its tone, a 0 in the cracks between blocks.
const FACET = `${TILE}
vec4 blocks(vec2 uv, ivec2 n, vec2 shape, int layer) { // lean, tone, distance to the border
  vec2 q = uv * vec2(n), mid = vec2(0.);
  ivec2 c = ivec2(floor(q)), own = c;
  float best = 99., border = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 k = c + ivec2(x, y);
    vec2 s = vec2(k) + .1 + .8 * rnd(k, n, layer).xy;
    float d = length((s - q) * shape);
    if (d < best) { best = d; mid = s; own = k; }
  }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    ivec2 k = own + ivec2(x, y);
    if (k == own) continue;
    vec2 s = vec2(k) + .1 + .8 * rnd(k, n, layer).xy, d = (s - mid) * shape;
    border = min(border, dot((.5 * (s + mid) - q) * shape, d / length(d)));
  }
  vec3 h = rnd(own, n, layer + 1);
  return vec4(h.xy - .5, h.z, border);
}
void main() {
  vec2 uv = vUv + vec2(wave(vUv, ivec2(7, 5), 1), wave(vUv, ivec2(5, 9), 2)) * vec2(.016, .012) + vec2(wave(vUv, ivec2(31), 3), wave(vUv, ivec2(31), 4)) * .003;
  vec4 big = blocks(uv, ivec2(9, 4), vec2(1., 1.7), 30), chip = blocks(uv, ivec2(21, 17), vec2(1., .9), 40);
  float open = ramp(-.25, .30, wave(vUv, ivec2(11, 7), 60));
  float crack = min(ramp(.0, .055, big.w + open * .05), mix(1., ramp(-.02, .07, chip.w + open * .08), .55));
  o = vec4(.5 + big.xy * .72 + chip.xy * .32, mix(big.z, chip.z, .4), crack);
}`;

// Row 0 leaf clusters for trees, row 1 for bushes and ferns, row 2 one side of a palm frond, row 3 broad and pointed leaves.
// r tone of each leaf, g light and dark halves, b base to tip, a coverage.
const LEAF = `${TILE}
void lay(inout vec4 c, vec2 r, float len, float wide, float tip, float tone) {
  float t = r.x / len;
  if (t < -.05 || t > 1.05) return;
  float half_ = wide * sin(3.14159 * pow(sat(t), tip)), inside = (half_ - abs(r.y)) / PIXEL;
  float cover = sat(inside + .5) * step(0., t) * step(t, 1.);
  if (cover <= 0.) return;
  float side = r.y > 0. ? .66 : .34, rib = sat(1. - abs(r.y) / (PIXEL * 1.6));
  c.rgb = mix(c.rgb, vec3(tone, mix(side, .9, rib * .55), t), cover);
  c.a = max(c.a, cover);
}
vec4 cluster(vec2 q, int count, float len, float wide, float tip, float spread, float seed) {
  vec4 c = vec4(.5, .5, .5, 0.);
  for (int i = 0; i < count; i++) {
    vec3 h = rnd(ivec2(i, int(seed)), ivec2(997), 300), g = rnd(ivec2(i, int(seed)), ivec2(997), 301);
    float out_ = 1. - float(i) / float(count), a = float(i) * 2.39996 + (h.x - .5) * .8;
    float heading = a + (h.y - .5) * mix(2.2, 5., (1. - out_) * (1. - out_)), long_ = len * mix(.75, 1.2, h.z);
    // Anchored behind their middle, so the inner ones cover the heart of the cluster.
    vec2 at = vec2(cos(a), sin(a)) * sqrt(out_) * spread - vec2(cos(heading), sin(heading)) * long_ * .42 * (1. - out_);
    lay(c, (q - at) * turn(heading), long_, wide * mix(.8, 1.2, g.x), tip, g.y);
  }
  return c;
}
void main() {
  vec2 at = vUv * vec2(4., 4.);
  ivec2 cell = ivec2(floor(at));
  vec2 f = fract(at), q = f * 2. - 1.;
  vec4 c = vec4(.5, .5, .5, 0.);
  if (cell.y == 0) c = cluster(q, 34, .40, .115, .80, .60, float(cell.x));
  else if (cell.y == 1) {
    if (cell.x < 2) c = cluster(q, 24, .52, .150, .72, .52, float(cell.x) + 11.);
    else if (cell.x == 2) c = cluster(q, 30, .70, .060, .62, .24, 19.);
    else { // blossoms among leaves
      c = cluster(q, 22, .46, .120, .75, .55, 23.);
      for (int i = 0; i < 13; i++) {
        vec3 h = rnd(ivec2(i, 5), ivec2(997), 320);
        vec2 r = q - vec2(cos(float(i) * 2.4), sin(float(i) * 2.4)) * sqrt((float(i) + .5) / 13.) * .74;
        float a = atan(r.y, r.x), petal = .085 * mix(.8, 1.25, h.x) * (.78 + .22 * cos(a * 5. + h.y * 6.)), d = (petal - length(r)) / PIXEL;
        c = mix(c, vec4(h.z, length(r) < petal * .3 ? .1 : .8, 2., 1.), sat(d + .5));
      }
      c.b = min(c.b * .5, 1.);
    }
  } else if (cell.y == 2) {
    float u = vUv.x, v = f.y, along = u * 40. - v * mix(2.2, 7., u);
    vec3 h = rnd(ivec2(int(floor(along)), 3), ivec2(997), 330);
    float reach = mix(.80, 1., h.x), taper = pow(sat(1. - v / reach), .55), side = fract(along) - .5 + (h.y - .5) * .16;
    float half_ = mix(.47, .40, u) * taper, cover = sat((half_ - abs(side)) * 25. / 1.4 + .5) * step(v, reach);
    float stem = sat((.035 - v) * 60.);
    c = vec4(mix(h.z, .8, stem), mix(side > 0. ? .66 : .34, .85, stem), v, max(cover, stem));
    if (floor(along) < 0. || u > .992) c.a = 0.;
  } else {
    vec2 r = vec2(vUv.x * 2. - (cell.x > 1 ? 1. : 0.), f.y * 2. - 1.); // each two cells wide
    if (cell.x < 2) {
      float t = r.x, half_ = .86 * pow(sin(3.14159 * pow(sat(t * .97 + .01), .62)), .8), rib = abs(r.y);
      float vein = (t - rib * .30) * 17., split = rnd(ivec2(int(floor(vein)), r.y > 0. ? 1 : 2), ivec2(997), 340).x;
      half_ -= step(.62, split) * .30 * ramp(.72, 1., abs(fract(vein) - .5) * 2.);
      float cover = sat((half_ - rib) * 110. + .5) * step(.0, t) * step(t, .99);
      c = vec4(.35 + .3 * split, mix(r.y > 0. ? .62 : .38, .95, sat(1. - rib * 26.)) + .10 * (abs(fract(vein) - .5) - .25), t, cover);
    } else {
      float t = r.x, half_ = .50 * pow(sat(1. - t), .7) * mix(.7, 1., sat(t * 6.)), cover = sat((half_ - abs(r.y)) * 110. + .5) * step(t, .99);
      c = vec4(.5 + .25 * wave(vec2(t * .2, r.y * .5), ivec2(30), 341), mix(.38, .66, sat(.5 + r.y * 3.)), t, cover);
    }
  }
  o = c;
}`;

const BAKES = {
  uNoise: { size: 512, source: NOISE },
  uBrush: { size: 1024, source: BRUSH, defines: { textureSize_: '1024.' } },
  uLace: { size: 1024, source: LACE, anisotropy: 4 },
  uFacet: { size: 512, source: FACET, anisotropy: 4 },
  uLeaf: { size: 1024, source: LEAF, wrap: 'clamp', defines: { PIXEL: '.0078' } },
};

/** Starts compiling the painters. `finish()` runs them and binds the results to their fixed units. */
export function prepareTextures(gl) {
  const jobs = Object.entries(BAKES).map(([name, bake]) => ({ name, ...bake, program: new Program(gl, `bake ${name}`, SCREEN_VS, bake.source, bake.defines) }));
  return {
    programs: jobs.map(job => job.program),
    finish() {
      const textures = {};
      state(gl, { depth: false, write: false, cull: false });
      for (const { name, size, program, wrap = 'repeat', anisotropy = 0 } of jobs) {
        const target = new Target(gl, { w: size, h: size, color: ['rgba8'], wrap, mips: true });
        target.bind();
        program.use();
        drawScreen(gl);
        buildMips(gl, target.color[0], anisotropy);
        gl.deleteFramebuffer(target.fbo);
        bindTexture(gl, name, textures[name] = target.color[0]);
      }
      return textures;
    },
  };
}
