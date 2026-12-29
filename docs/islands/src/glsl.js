// Shader code shared by every pass. One world unit is one foot; colours are display colours,
// because paint is mixed by eye rather than in linear light.
import { chunk } from './gl.js';

export const TINTS = [
  'SAND_HI', 'SAND', 'SAND_WET', 'BED', 'MEADOW_HI', 'MEADOW', 'MEADOW_LO', 'SOIL', 'ROCK_HI', 'ROCK', 'ROCK_LO', 'ROCK_RUST',
  'LEAF_HI', 'LEAF', 'LEAF_LO', 'FROND_HI', 'FROND', 'BARK', 'BLOOM', 'INK',
];

export const FRAME = [
  ['uViewProj', 'mat4'],
  ['uShadowView', 'mat4'], ['uShadowMat', 'mat4'], // world to the shadow map: as clip space, as 0..1
  ['uEye', 'vec4'], //    position, time (s)
  ['uFwd', 'vec4'], //    view direction, tangent of half the field of view
  ['uRight', 'vec4'], //  picture axis, aspect
  ['uUp', 'vec4'], //     picture axis, distance from the eye to what it looks at
  ['uScreen', 'vec4'], // width, height and their inverses
  ['uLens', 'vec4'], //   near, far, feet one pixel covers at one foot, pixels per pixel of a 720-line picture
  ['uSun', 'vec4'], //    direction to the light, 1 by day and 0 by night
  ['uSunCol', 'vec4'], // light tint, shadow map texel (ft)
  ['uShade', 'vec4'], //  shade tint, strength of cloud shadows
  ['uHaze', 'vec4'], //   colour and density of the air
  ['uSkyTop', 'vec4'], ['uSkyLow', 'vec4'], // w: cloud cover, cloud drift
  ['uGlow', 'vec4'], //   colour around the sun, warmth on the horizon
  ['uWind', 'vec4'], //   direction, strength, phase
  ['uSea', 'vec4'], //    level (ft), clarity, light-net strength, foam
  ['uWave', 'vec4'], //   wave periods elapsed, size, period (s), 0 near .. 1 seen from afar
  ['uPaint', 'vec4'], //  ink, brush, grain, how far the island has sunk (ft)
  ['uWorld', 'vec4'], //  width of the world (ft), 1 / width, height-map size, cell (ft)
  ['uTint', 'vec4', TINTS.length],
];

chunk('common', `
#include <frame>
${TINTS.map((name, i) => `#define ${name} uTint[${i}].rgb`).join('\n')}
#define TIME uEye.w
#define TAU 6.2831853
uniform sampler2D uNoise;  // tileable: r, g broad fractal noise, b round bumps, a fine noise
uniform sampler2D uBrush;  // tileable: r tone of loose dabs, g tone of long level strokes, b dry bristles, a paper
float sat(float v) { return clamp(v, 0., 1.); }
vec2 landUV(vec2 p) { return p * uWorld.y + .5; }
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
// pcg3d by Jarzynski and Olano (2020): three even random values for a cell.
vec3 hash3(vec2 p) {
  uvec3 v = uvec3(ivec3(ivec2(floor(p)), 7));
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3(v) * (1. / 4294967296.);
}
// Brush marks whose tile covers about \`feet\` of ground, in doubling sizes that melt into each other. With feet tied to
// the size of a pixel, marks keep their size on the picture however close the eye comes.
vec4 brushAt(vec2 p, float feet) {
  float level = log2(feet), size = exp2(floor(level));
  return mix(textureLod(uBrush, p / size, 0.), textureLod(uBrush, p / (size * 2.), 0.), ramp(.3, .7, fract(level)));
}
vec4 noiseAt(vec2 p, float feet, float px) { return textureLod(uNoise, p / feet, log2(max(px * 512. / feet, 1.))); }
`);

chunk('land', `
uniform sampler2D uHeight; // ground above the datum (ft)
uniform sampler2D uSlope;  // xz of the normal, openness, how much the ground bulges
uniform sampler2D uCover;  // sandiness, growth, rockiness, meadow tone
uniform sampler2D uShore;  // distance to the waterline (ft, > 0 at sea), direction to sea, openness to waves
float groundAt(vec2 p) { return textureLod(uHeight, landUV(p), 0.).r - uPaint.w; }
vec3 groundNormal(vec2 xz) { xz = xz * 2. - 1.; return vec3(xz.x, sqrt(max(1. - dot(xz, xz), .004)), xz.y); }
vec4 shoreAt(vec2 p) {
  vec2 uv = landUV(p), over = max(abs(uv - .5) - .496, 0.);
  vec4 s = textureLod(uShore, uv, 0.);
  s.x += (over.x + over.y) * uWorld.x;
  return s;
}
`);

chunk('light', `
uniform sampler2DShadow uShadow;
// 1 in the open, less under a drifting cloud. Its edge is firm, like a wash that dried.
float cloudShade(vec2 p) {
  vec2 q = p / 1150. + TIME * uWind.xy * .0022;
  float n = textureLod(uNoise, q, 2.).r + (textureLod(uNoise, q * 5.3, 2.).g - .5) * .14;
  return 1. - uShade.w * ramp(.565, .60, n);
}
float shadowTap(vec3 q) { return texture(uShadow, q); }
float sunlight(vec3 p, vec3 n) {
  vec3 q = (uShadowMat * vec4(p + n * uSunCol.w * 1.6, 1.)).xyz;
  vec2 edge = abs(q.xy - .5);
  if (max(edge.x, edge.y) > .495 || q.z > 1.) return 1.;
  float r = .9 / float(textureSize(uShadow, 0).x);
  float s = shadowTap(q) * 2. + shadowTap(q + vec3(r, r * .4, 0.)) + shadowTap(q + vec3(-r * .4, r, 0.)) + shadowTap(q + vec3(-r, -r * .4, 0.)) + shadowTap(q + vec3(r * .4, -r, 0.));
  return mix(s / 6., 1., ramp(.42, .495, max(edge.x, edge.y)));
}
// Two washes, one lit and one in shade; the shade leans blue instead of turning black.
vec3 painted(vec3 albedo, float lit, float open) {
  return mix(albedo * uShade.rgb * mix(.76, 1., open), albedo * uSunCol.rgb, lit);
}
`);

chunk('info', `
vec2 packNormal(vec3 n) {
  n /= abs(n.x) + abs(n.y) + abs(n.z);
  vec2 q = n.y >= 0. ? n.xz : (1. - abs(n.zx)) * vec2(n.x >= 0. ? 1. : -1., n.z >= 0. ? 1. : -1.);
  return q * .5 + .5;
}
vec3 unpackNormal(vec2 q) {
  q = q * 2. - 1.;
  vec3 n = vec3(q.x, 1. - abs(q.x) - abs(q.y), q.y);
  float t = max(-n.y, 0.);
  n.xz += vec2(n.x >= 0. ? -t : t, n.z >= 0. ? -t : t);
  return normalize(n);
}
`);

chunk('view', `
float viewDepth(float raw) { return uLens.x * uLens.y / (uLens.y - raw * (uLens.y - uLens.x)); }
// Ray through a screen point, scaled so that its length along the view is one.
vec3 rayAt(vec2 uv) {
  vec2 s = (uv * 2. - 1.) * uFwd.w;
  return uFwd.xyz + uRight.xyz * s.x * uRight.w + uUp.xyz * s.y;
}
`);

// What covers the ground: the land paints with it, stones share the rock, blades of grass take the colour of their meadow.
chunk('ground', `
uniform sampler2D uFacet;
// Slopes above about .2 show bare rock, but ground that a brush has made sand or meadow keeps its cover far longer.
float steepness(vec3 n, vec4 cover) { return 1. - n.y - max(.40 - cover.b, 0.) * .85; }
float sandLine(float v) { return 5.2 + (v - .5) * 14. + sign(v - .5) * ramp(.62, .98, abs(v - .5) * 2.) * 400.; }

// Short marks of a small brush, one to a cell, leaning with the wind: tufts seen from afar.
float ticks(vec2 p, float size, float share) {
  vec2 q = p / size, id = floor(q);
  vec3 h = hash3(id);
  if (h.z > share) return 0.;
  vec2 r = (q - id - .25 - h.xy * .5) * turn((h.x - .5) * 1.1);
  return ramp(1., .55, length(r * vec2(9., 3.4)));
}

vec3 meadow(vec2 p, vec4 cover, vec4 dab, vec4 broad, vec4 mid, float tone, float px) {
  float t = cover.a * .95 + (broad.r - .5) * .55 + (dab.r - .5) * .40 + (mid.g - .5) * .42 + tone;
  vec3 c = mix(MEADOW_LO, MEADOW, ramp(.24, .46, t));
  c = mix(c, MEADOW_HI, ramp(.58, .82, t));
  c = mix(c, mix(MEADOW_LO, LEAF_LO, .28), ramp(.16, .02, t) * .6);
  // Marks keep their size on the paper: two sizes melt into each other as the eye moves.
  float level = max(log2(px * 13.), 0.), size = exp2(floor(level)), next = ramp(.3, .7, fract(level));
  float near = ticks(p, size * 1.1, .34) * (1. - next) + ticks(p, size * 2.2, .34) * next, pale = ticks(p + 91., size * 1.3, .15) * (1. - next) + ticks(p + 91., size * 2.6, .15) * next;
  c = mix(c, MEADOW_LO * .86, near * .55);
  c = mix(c, MEADOW_HI * 1.05, pale * .5);
  // Small flowers in loose drifts.
  if (px < .55) {
    vec2 q = p / .95, id = floor(q);
    vec3 h = hash3(id + 700.);
    float drift = ramp(.56, .70, texture(uNoise, p / 88. + .4).g);
    float dot_ = ramp(.13 + px * .4, .09, length(q - id - .2 - h.xy * .6)) * step(h.z, .20 * drift);
    c = mix(c, h.x > .72 ? vec3(.97, .77, .42) : h.x > .5 ? mix(BLOOM, vec3(.86, .62, .80), .5) : BLOOM, dot_ * ramp(.55, .25, px));
  }
  float trail = ramp(.17, .05, cover.a + (dab.r - .5) * .10);
  return mix(c, SOIL * (1. + (dab.g - .5) * .25), trail * .75);
}

vec3 sand(vec2 p, vec4 dab, vec4 broad, vec4 mid, float px) {
  float t = .5 + (broad.g - .5) * 1.5 + (dab.g - .5) * .34 + (mid.r - .5) * .5;
  vec3 c = mix(SAND, SAND_HI, ramp(.30, .72, t));
  c = mix(c, mix(SAND, SAND_WET, .28), ramp(.30, .10, t) * .8);
  // Low ripples and grains come out only from close by.
  float close = ramp(.10, .03, px);
  if (close > 0.) {
    float bend = (mid.g - .5) * 9. + (broad.r - .5) * 14., ripple = sin(dot(p, vec2(.83, .55)) * 5.2 + bend);
    c *= 1. + close * (.022 * ripple * ramp(.45, .62, broad.r) + (texture(uNoise, p / 7.).a - .5) * .07);
    vec2 q = p / .62, id = floor(q);
    vec3 h = hash3(id + 40.);
    float grain = ramp(.10, .05, length((q - id - .2 - h.xy * .6) * vec2(1., 1.4))) * step(h.z, .10);
    c = mix(c, mix(ROCK_LO, BLOOM, step(.6, h.x)), grain * .7 * ramp(.04, .015, px));
  }
  return c;
}

// Cliffs: tall blocks with beds of paler and rustier stone running through them.
vec3 rock(vec3 at, vec3 n, vec4 dab, vec4 broad, vec4 mid, float px, out vec3 face, out float ink) {
  float around = atan(n.z + (mid.r - .5) * .35, n.x + (mid.g - .5) * .35) * 8. / TAU, sector = floor(around + .5);
  float a = sector * TAU / 8.;
  vec2 along = vec2(-sin(a), cos(a));
  const float TILE_FT = 46.;
  vec2 uv = vec2(dot(at.xz, along) + sector * 13.7, at.y * .92) / TILE_FT;
  float lod = log2(max(px * 512. / TILE_FT, 1.));
  vec4 f = textureLod(uFacet, uv, lod), fine = textureLod(uFacet, uv * 2.7 + .37, lod + 1.4);
  vec2 lean = (f.rg - .5) * 1.5 + (fine.rg - .5) * .55;
  face = normalize(n + vec3(along.x, 0., along.y) * lean.x + vec3(0., 1., 0.) * lean.y * .8);
  float bed = at.y + (broad.r - .5) * 15. + (f.b - .5) * 2.6 + (mid.g - .5) * 3.;
  float thick = textureLod(uNoise, vec2(bed / 62., .31), 1.).r, thin = textureLod(uNoise, vec2(bed / 19., .77), 1.).g;
  float t = .5 + (thick - .5) * 1.4 + (f.b - .5) * .55 + (dab.g - .5) * .34;
  vec3 c = mix(ROCK, ROCK_HI, ramp(.38, .62, t));
  float rust = textureLod(uNoise, vec2(dot(at.xz, along) / 150. + sector * .3, bed / 90.), 1.).g;
  c = mix(c, ROCK_RUST, ramp(.56, .68, thin * .45 + rust * .55 + (dab.r - .5) * .16 + (fine.b - .5) * .14) * .74);
  c = mix(c, ROCK_LO, ramp(.41, .31, thin * .5 + t * .5 + (fine.b - .5) * .12) * .55);
  float seam = abs(fract(bed / 3.7 + f.b * .35) - .5), drawn = ramp(.05 + px * .12, .015, seam) * ramp(.44, .56, mid.r + (dab.b - .5) * .3) * ramp(1.1, .4, px);
  ink = max((1. - f.a) * .85, drawn * .55);
  float corner = ramp(.47, .5, abs(around - sector)) * .35;
  return c * (1. - .42 * max(ink, corner));
}
`);
