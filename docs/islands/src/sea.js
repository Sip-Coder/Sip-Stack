// The sea is not a mesh. A full-screen pass cuts every line of sight with the plane of the water and paints what lies
// below it: depth washes, the moving net of light, waves that run up the beach and the foam they leave behind.
// Ink outlines and the haze of distance are laid down in the same pass.
import { bindTexture, chunk, drawScreen, Program, SCREEN_VS, state, Target } from './gl.js';
import { COLLAR } from './island.js';

const NET_CELLS = 8;

// Light bent by ripples gathers along the borders of slowly shifting cells. Redrawn every frame into a small tile.
const NET_FS = `
#include <common>
in vec2 vUv;
out vec4 o;
vec2 site(ivec2 k) {
  ivec2 w = (k % ${NET_CELLS} + ${NET_CELLS}) % ${NET_CELLS};
  vec3 h = hash3(vec2(w) + 31.);
  float t = TIME * mix(.35, .75, h.z);
  return vec2(k) + .5 + .31 * vec2(sin(t + h.x * TAU), cos(t * 1.13 + h.y * TAU));
}
void main() {
  vec2 warp = textureLod(uNoise, vUv + TIME * .003, 4.).rg + textureLod(uNoise, vUv * 2. - TIME * .005, 4.).gr * .5 - .75;
  vec2 q = vUv * ${NET_CELLS}. + warp * 1.7, mid = vec2(0.);
  ivec2 c = ivec2(floor(q)), own = c;
  float best = 9., sum = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 s = site(c + ivec2(x, y));
    float d = distance(s, q);
    if (d < best) { best = d; mid = s; own = c + ivec2(x, y); }
  }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    if (x == 0 && y == 0) continue;
    vec2 s = site(own + ivec2(x, y));
    sum += exp(-22. * dot(.5 * (s + mid) - q, normalize(s - mid)));
  }
  float d = -log(sum) / 22.;
  o = vec4(d * 1.4 + .25, best, textureLod(uNoise, vUv * 2. + TIME * .006, 3.).r, 1.);
}`;

chunk('water', `
uniform sampler2D uRamp;
uniform sampler2D uLace;
uniform sampler2D uNet;
uniform sampler2D uStones; // r: 1 at the rim of a stone that stands in the water, falling to 0 around it; g its size

vec3 seaColor(float depth) { return textureLod(uRamp, vec2(sqrt(clamp(depth, 0., 64.) / 64.) * .996 + .002, .5), 0.).rgb; }

float netLines(vec2 p, float feet, float px) {
  vec4 t = textureLod(uNet, p / feet, 0.);
  float cell = feet / ${NET_CELLS}., d = (t.r - .25) / 1.4 * cell, wide = cell * mix(.002, .030, ramp(.40, .62, t.b));
  return ramp(wide + max(px, cell * .020), wide * .4, d) * mix(.40, 1., ramp(.36, .56, t.b)) + .22 * ramp(cell * .16, 0., d);
}
// The same net at every zoom: larger cells take over as the eye climbs.
float lightNet(vec2 p, float px) {
  float level = max(log2(px * 7.5), 0.), feet = 40. * exp2(floor(level)), next = ramp(.3, .7, fract(level));
  return mix(netLines(p, feet, px), next > 0. ? netLines(p, feet * 2., px) : 0., next);
}

struct Surf {
  float cover; // how much foam hides what is below
  float tone;  // 0 its blue underside .. 1 sunlit crest
  float shade; // shadow it drops on the ground below
  float film;  // thin water on the sand
  float swell; // light and dark sides of a wave on its way in, -1..1
};

// Where the front of a wave stands, in feet from the still waterline (> 0 at sea), at an age in wave periods.
float frontAt(float age, float far, float run) {
  if (age < .42) return far * pow(1. - age / .42, 1.15);
  float up = sat((age - .42) / .24), back_ = sat((age - .68) / .80);
  return -run * (sin(up * 1.5708) - .86 * back_ * back_ * (3. - 2. * back_));
}
float softMax(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h * h * k * .25; }

// shore: see shoreAt; steep: 0 on a beach, 1 along cliffs.
Surf surfAt(vec2 p, vec4 shore, float steep, float px) {
  Surf s = Surf(0., 0., 0., 0., 0.);
  // Seen from high above, waves are drawn larger, as a painter would.
  float S = mix(1., 2.1, uWave.w), d = shore.x, amount = uSea.w, within = ramp(46. * S, 34. * S, d);
  if (within <= 0. || d < -34. * S) return s;
  // The direction to sea is a local average: short where shores face each other or curl around a point.
  float steady = length(shore.yz);
  vec2 out_ = shore.yz / max(steady, .02), sunward = normalize(uSun.xz + 1e-4);
  steady = ramp(.40, .85, steady);
  steep = max(steep, (1. - steady) * .6);
  float beat = uWave.x + textureLod(uNoise, p / 760., 2.).r * 2., phase = fract(beat), index = floor(beat), aa = max(px * .75, .012), free = 1.;
  for (int j = 0; j < 3; j++) {
    // Two waves follow each other; the last turn is the collar of foam that never leaves rocks and cliffs.
    bool collar = j == 2;
    if (collar && steep <= .02) break;
    float age = collar ? .55 : phase + float(j), id = collar ? 77. : index - float(j);
    if (!collar && age > 1.6) continue;
    vec2 seed = hash3(vec2(mod(id, 512.), 3.)).xy;
    vec4 broad = textureLod(uNoise, p / (205. * S) + seed, 1.), fine = textureLod(uNoise, p / (61. * S) + seed.yx, 0.);
    float power = shore.w * mix(.55, 1.12, ramp(.36, .62, broad.g)) * uWave.y, surge = 0.;
    if (collar) {
      surge = sin(sat((phase - .30) / .62) * 3.14159);
      power = shore.w * (.30 + .9 * surge) * steep * uWave.y;
    } else power *= mix(.35, 1., steady);
    if (power < .02) continue;
    float breaking = ramp(.10, .40, age), drained = ramp(.72, 1.50, age);
    float run = mix(14., 2., steep) * power * S;
    // Rounded tongues side by side whose cusps point back to sea, with smaller ones along their edge.
    float lobes = ((broad.r - .5) * 13. + (broad.b * broad.b - .22) * 8.5 + (fine.b * fine.b - .22) * 2.2) * S * mix(.30, 1., breaking) * mix(1., .22, steep);
    float at = collar ? -1.2 : frontAt(age, 30. * S, run) + lobes, behind = d - at;
    if (behind < -1.5 * S || behind > 34. * S) {
      if (!collar && behind < 0.) s.swell = min(s.swell, -.55 * power * ramp(-9. * S, -1. * S, behind) * ramp(.0, .16, age) * (1. - breaking * .6) * free);
      continue;
    }
    // Out at sea a crest shows white only in dashes that close up as it breaks.
    float dash = mix(ramp(.50, .66, broad.b * .5 + fine.g * .5 + breaking * .5), 1., ramp(.55, .95, breaking));
    float wide = S * mix(.30, 1.9, breaking) * mix(.35, 1.75, ramp(.32, .68, fine.g)) * mix(.6, 1.15, power) * mix(1., .26, drained) * mix(1., .7, steep) * amount;
    float reach = S * (collar ? 3.5 + 7. * surge : mix(3., 19., ramp(.22, .72, age))) * mix(.45, 1.2, power) * mix(.6, 1.35, fine.r);
    float t = behind / reach;
    // The net travels with its wave, except around stones, where that would pull it into rays.
    vec2 q = p - out_ * (collar ? 0. : frontAt(age, 30. * S, run)) * .94 * steady;
    q += (textureLod(uNoise, p / (74. * S) + TIME * .002, 1.).rg - .5) * 5. * S;
    float tile = 17. * S;
    vec2 uv = q / tile + seed * 7.;
    float lod = max(log2(px * 1024. / tile), 0.);
    vec4 web = textureLod(uLace, uv, lod);
    float patch_ = textureLod(uNoise, q / (46. * S) + seed, 1.).r;
    vec3 thread = vec3(.24, .23, .19) * vec3(1. - ramp(.02, .42, t), 1. - ramp(.25, .82, t), 1. - ramp(.72, 1.12, t));
    thread = (thread * mix(1.12, .40, drained) * mix(.40, 1.45, ramp(.34, .64, patch_)) - .032 - .05 * drained) * mix(1., .35, 1. - breaking) * sqrt(amount);
    vec3 cells = vec3(.60, 1.15, 2.14) * S * tile / (15. * S), gap = (web.rgb - .2) / 1.5;
    vec3 inside = (thread - gap) * cells;
    float body = max(inside.x, max(inside.y, inside.z)), lip = min(behind, wide - behind);
    body = min(softMax(body, lip, .55 * S), behind + .02);
    // Holes and stray bubbles roughen the solid parts.
    body = min(body, mix(9., (.84 - web.a) * .5 * S, ramp(.50, .66, patch_) * ramp(.4 * S, 1.1 * S, behind)));
    body = max(body, mix(-1., (web.a - .80) * .5 * S, ramp(1.2, .6, t) * ramp(-.4, .4, behind) * breaking));
    float cover = ramp(-aa, aa, body) * dash * (1. - ramp(1.25, 1.58, age)) * ramp(.0, .10, age) * within;
    cover *= mix(.98, .78, ramp(.2, 1., t)) * mix(1., .8, drained);
    // A cushion: pale on top, blue along its foot, brighter where it faces the sun.
    float toward = 0.;
    if (px < .35) {
      vec3 g2 = (textureLod(uLace, uv + sunward * .24 * S / tile, lod).rgb - .2) / 1.5;
      vec3 in2 = (thread - g2) * cells;
      toward = clamp((body - max(in2.x, max(in2.y, in2.z))) * 1.6, -.5, .5) * (1. - ramp(.0, .3 * S, lip));
    }
    float tone = .56 + .40 * ramp(0., .34 * S, body) + toward * .7 + (patch_ - .5) * .35;
    tone -= .40 * ramp(.62 * S * mix(.5, 1., breaking) * ramp(.25, .75, broad.r + fine.r * .5 - .2), 0., behind);
    if (px < .16 && !collar && behind < 0.) { // drops thrown ahead of the front
      vec2 cell_ = floor(p / .42);
      vec3 h = hash3(cell_ + id * 7.);
      cover = max(cover, ramp(.10 * h.z + .02 + px * .5, .10 * h.z, length(p / .42 - cell_ - .25 - h.xy * .5)) * step(fract(h.z * 17.), .30 * ramp(-1.5, 0., behind)) * ramp(.16, .08, px) * fine.g);
    }
    float over = cover * free;
    s.tone = (s.tone * s.cover + tone * over) / max(s.cover + over, 1e-3);
    s.cover = max(s.cover, over);
    // What the net shades on the ground, and the crease of shadow under the lip.
    vec3 g3 = (textureLod(uLace, uv + sunward * .30 * S / tile, lod + .7).rgb - .2) / 1.5, in3 = (thread - g3) * cells;
    float shade = ramp(-.06 * S, .10 * S, max(max(in3.x, max(in3.y, in3.z)), min(behind, wide - behind + .3 * S))) * ramp(-.1, .3, behind), fade = 1. - ramp(1.2, 1.55, age);
    s.shade = max(s.shade, shade * free * dash * (1. - drained * .6) * fade);
    if (!collar) {
      s.film = max(s.film, ramp(-.05, .3, behind) * fade * free);
      s.swell += free * power * (1. - breaking) * ramp(.02, .16, age) * ramp(7. * S, .5 * S, behind) * .8;
      free *= 1. - ramp(0., 2.5 * S, behind) * ramp(.12, .4, age) * .92;
    }
  }
  return s;
}
`);

const FS = `
#include <common>
#include <land>
#include <light>
#include <info>
#include <view>
#include <sky>
#include <water>
uniform sampler2D uColor;
uniform sampler2D uInfo;
uniform sampler2D uDepth;
in vec2 vUv;
out vec4 o;

// Outlines where the picture jumps in depth or turns a corner, drawn on the nearer side and broken like a pen line.
float inkAt(vec2 uv, float z, vec4 info, vec2 grain) {
  if (uPaint.x <= 0. || info.a < .5) return 0.;
  vec2 e = uScreen.zw * clamp(uLens.w, 1., 2.2);
  vec3 n = unpackNormal(info.rg);
  float bend = 0., jump = 0., weight = info.b;
  for (int i = 0; i < 2; i++) {
    vec2 s = i == 0 ? vec2(e.x, 0.) : vec2(0., e.y);
    vec4 a = textureLod(uInfo, uv + s, 0.), b = textureLod(uInfo, uv - s, 0.);
    float za = viewDepth(textureLod(uDepth, uv + s, 0.).r), zb = viewDepth(textureLod(uDepth, uv - s, 0.).r);
    jump = max(jump, max(za, zb) - z - abs(min(za, zb) - z) * 1.5);
    bend = max(bend, max(1. - dot(n, unpackNormal(a.rg)), 1. - dot(n, unpackNormal(b.rg))) * min(a.b, b.b));
  }
  float outline = ramp(.012, .05, jump / z) * mix(.35, 1., weight), crease = ramp(.10, .42, bend) * weight;
  float pen = ramp(.30, .55, grain.x + .16);
  return max(outline, crease * .8) * mix(.35, 1., pen) * uPaint.x * ramp(2600., 500., z);
}

// Foam that washes around stones and sea stacks, breathing with the waves.
vec2 ringFoam(vec2 p, vec2 stone, float open, float px) {
  float S = mix(1., 1.6, uWave.w), away = (1. - stone.x) * ${COLLAR}., size = mix(.45, 1., ramp(.1, .8, stone.y));
  float surge = .5 + .5 * sin((uWave.x + textureLod(uNoise, p / 430., 3.).r * 2.4) * TAU - away * .35), strong = open * uWave.y * uSea.w * size;
  vec4 slow = textureLod(uNoise, p / 31. + .2, 1.), web = textureLod(uLace, p / (13. * S) + (slow.rg - .5) * .25, max(log2(px * 1024. / (13. * S)), 0.));
  float reach = (2.2 + 5.5 * surge) * S * strong * mix(.4, 1.5, slow.r), t = away / max(reach, .3);
  if (t > 1.3 || strong < .03) return vec2(0.);
  vec3 thread = vec3(.24, .22, .16) * vec3(1. - ramp(.0, .5, t), 1. - ramp(.3, .9, t), 1. - ramp(.7, 1.2, t)) - .03, inside = (thread - (web.rgb - .2) / 1.5) * vec3(.52, 1., 1.86) * S;
  float body = softMax(max(inside.x, max(inside.y, inside.z)), (.8 + .9 * surge) * S * size * mix(.3, 1.6, slow.g) - away, .4 * S), aa = max(px * .75, .012);
  return vec2(ramp(-aa, aa, body), .5 + .4 * ramp(0., .35 * S, body) + (slow.a - .5) * .4);
}

vec3 foamColor(float tone) {
  vec3 c = mix(vec3(.700, .775, .880), vec3(.905, .930, .945), ramp(.05, .50, tone));
  c = mix(c, vec3(1., .992, .965), ramp(.50, .92, tone));
  return c;
}

void main() {
  vec3 ray = rayAt(vUv), dir = normalize(ray);
  float raw = textureLod(uDepth, vUv, 0.).r, z = viewDepth(raw), level = uSea.x;
  bool open = raw >= 1.;
  vec4 info = textureLod(uInfo, vUv, 0.);
  vec3 c = textureLod(uColor, vUv, 0.).rgb, hit = uEye.xyz + ray * z;
  float cut = ray.y < -1e-5 ? (level - uEye.y) / ray.y : 1e9; // view depth of the water plane
  bool wet = cut < 40000. && (open || cut < z);
  vec2 p = wet ? uEye.xz + ray.xz * cut : hit.xz;
  float dist = wet ? cut * length(ray) : z * length(ray), px = dist * uLens.z;

  if (!wet) {
    if (open) { o = vec4(c, 1.); return; }
    c = mix(c, c * mix(INK, vec3(1.), .16), inkAt(vUv, z, info, textureLod(uNoise, vUv * uRight.w * 2.3, 0.).rg) * .82);
    // The last yards of a wave are land pixels with water over them.
    float h = hit.y - level;
    if (h < 3.2 && uPaint.w < .5 && info.b < .5) {
      vec4 shore = shoreAt(p);
      float steep = ramp(.06, .20, 1. - groundNormal(textureLod(uSlope, landUV(p), 0.).rg).y);
      if (shore.x > -40. && steep < 1.) {
        Surf s = surfAt(p, shore, 0., px);
        float flat_ = (1. - steep) * ramp(3.2, 2.2, h);
        float lit = sunlight(hit, vec3(0., 1., 0.)) * cloudShade(p);
        c *= mix(vec3(1.), vec3(.93, .93, .95), s.film * flat_);
        c = mix(c, skyWash(reflect(dir, vec3(0., 1., 0.))), s.film * flat_ * .10);
        c *= mix(vec3(1.), vec3(.80, .75, .77), s.shade * flat_ * (1. - s.cover) * .8);
        c = mix(c, painted(foamColor(s.tone), lit, 1.), s.cover * flat_);
      }
    }
    c = mix(c, uHaze.rgb, 1. - exp(-dist * uHaze.w));
    o = vec4(c, 1.);
    return;
  }

  // Water. Broad washes first: the depth is nudged by brush marks, so colours meet in soft-edged shapes, not in gradients.
  vec3 V = -dir;
  vec4 shore = shoreAt(p);
  bool inside = max(abs(p.x), abs(p.y)) < uWorld.x * .5;
  float depth = inside ? max(level - groundAt(p), 0.) : 80.;
  float sway = TIME * .06;
  vec4 dab = brushAt(p * mat2(.94, .34, -.34, .94) + vec2(sway, 0.), px * 760.);
  vec4 broad = textureLod(uNoise, p / 330. + TIME * .0006, 1.), mid = textureLod(uNoise, p / 84. - TIME * .0014, 1.);
  float wash = (broad.r - .5) * 1.1 + (mid.g - .5) * .55 + (dab.g - .5) * .42;

  // Look through the surface. Ripples bend the view a little; never onto something that stands above the water.
  vec2 bend = (textureLod(uNoise, p / 9.5 + TIME * .017, 2.).rg + textureLod(uNoise, p / 4.1 - TIME * .023, 2.).gr - 1.) * min(depth, 4.) * .55 / max(dist * uFwd.w, 8.);
  vec2 through = vUv + bend * vec2(1. / uRight.w, 1.) * ramp(0., .02, min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y)));
  float rawBed = textureLod(uDepth, through, 0.).r;
  vec3 bedAt = uEye.xyz + rayAt(through) * viewDepth(rawBed);
  if (rawBed < 1. && bedAt.y > level) { through = vUv; rawBed = raw; bedAt = hit; }
  bool seen = rawBed < 1.;
  vec3 bed = textureLod(uColor, through, 0.).rgb;
  vec4 bedInfo = textureLod(uInfo, through, 0.);
  float sunk = seen ? max(level - bedAt.y, 0.) : 80., column = mix(sunk, depth, .5);
  float clarity = uSea.y, veil = exp(-column * mix(.30, .10, clarity)) * float(seen);

  float deep = max(column * (1. + wash * .85 * ramp(.3, 4., column)) / mix(.62, 1.35, clarity), 0.);
  vec3 body = seaColor(deep);
  float lightHere = cloudShade(p);
  body *= mix(vec3(1.), vec3(.80, .86, .93), (1. - lightHere) * .8);
  // Darker washes and level strokes out where the bed no longer shows.
  float offshore = ramp(7., 20., deep);
  body *= 1. + offshore * ((dab.g - .5) * .26 + (broad.g - .5) * .34) * vec3(1.25, .9, .62);

  vec3 plain = BED * mix(uShade.rgb, uSunCol.rgb, .92);
  vec3 detail = clamp(bed / plain, 0., 1.45);
  if (bedInfo.b > .3) detail = mix(detail, vec3(dot(detail, vec3(.4, .45, .15))), .35 * ramp(1., 9., sunk)); // stones lose their hue first
  c = body * mix(vec3(1.), detail, veil);
  float drawn = seen ? inkAt(through, viewDepth(rawBed), bedInfo, mid.rg) * veil * .55 : 0.;
  c = mix(c, c * mix(INK, vec3(1.), .35), drawn);
  // In the first inch the sand itself shows, only darker.
  c = mix(bed * vec3(.90, .92, .93), c, ramp(.0, .55, depth));

  // Net of light on the bed, kept out of shadows and drowned by depth.
  float net = uSea.z * ramp(.12, 1.1, column) * exp(-column * .15) * ramp(.08, .4, V.y) * uSun.w;
  if (net > .01) {
    float lit = ramp(.30, .62, dot(bed, vec3(.35, .45, .2)) / max(dot(plain, vec3(.35, .45, .2)), .05)) * lightHere;
    vec3 gleam = mix(vec3(1., .985, .82), vec3(.62, .98, .93), ramp(1., 7., column));
    c = mix(c, gleam, lightNet(mix(p, bedAt.xz, float(seen) * .6), px) * net * lit * mix(.50, .34, uWave.w));
  }

  if (uPaint.w < 60.) {
    // Long faint swells keep pace with the breakers further out.
    float along = shore.x + (broad.r - .5) * 46. + (mid.r - .5) * 16., ring = fract(along / 41. + uWave.x);
    float line = ramp(0., .10, ring) * ramp(.30, .10, ring), gate = ramp(.50, .62, mid.g * .5 + broad.g * .5) * ramp(14., 34., shore.x) * ramp(190., 90., shore.x) * shore.w * uWave.y;
    c *= 1. - .20 * line * gate * vec3(1.1, .75, .55);
    c = mix(c, vec3(.60, .90, .88), ramp(.36, .30, ring) * ramp(.24, .30, ring) * gate * .16);

    vec2 inland = p - shore.yz * (max(shore.x, 0.) + 5.);
    float steep = max(ramp(.10, .26, 1. - groundNormal(textureLod(uSlope, landUV(inland), 1.).rg).y), ramp(5., 9., depth) * ramp(9., 2., shore.x));
    Surf s = surfAt(p, shore, steep, px);
    float rise = ramp(.05, .9, depth);
    c = mix(c, c * vec3(.58, .80, .84), max(-s.swell, 0.) * rise * .75);
    c = mix(c, mix(c, vec3(.55, .88, .82), .62), max(s.swell, 0.) * rise * .75);
    c *= mix(vec3(1.), mix(vec3(.76, .74, .80), vec3(.66, .80, .86), ramp(.1, 1.4, depth)), s.shade * (1. - s.cover) * .75 * exp(-depth * .25));
    vec2 stone = textureLod(uStones, landUV(p), 0.).rg;
    if (stone.x > 0. && inside) {
      vec2 ring_ = ringFoam(p, stone, shore.w, px);
      s.tone = mix(s.tone, ring_.y, ring_.x);
      s.cover = max(s.cover, ring_.x * .95);
    }
    float sunny = sunlight(vec3(p.x, level, p.y), vec3(0., 1., 0.)) * lightHere;
    c = mix(c, painted(foamColor(s.tone), sunny, 1.), s.cover * ramp(20., 0., uPaint.w));
  }

  // Loose flecks of white on open water, level strokes that come and go.
  vec4 chips = brushAt(p * mat2(.80, .60, -.60, .80) + 50., px * 330.);
  float flecks = ramp(.84, .90, chips.g + (chips.b - .5) * .12) * ramp(.56, .66, mid.r * .5 + broad.g * .5 + .04 * sin(TIME * .5 + broad.r * 40.));
  c = mix(c, mix(body, vec3(.86, .95, .97) * uSunCol.rgb, .8), flecks * offshore * mix(.20, .50, uWave.w) * ramp(.02, .2, V.y));

  // Low across the water the sky takes over, in patches.
  float graze = pow(1. - max(V.y, 0.), 5.);
  if (graze > .01) {
    vec2 tilt = (textureLod(uNoise, p / 23. + TIME * .01, 1.).rg - .5) * .22 + (dab.rg - .5) * .10;
    vec3 r = reflect(dir, normalize(vec3(tilt.x, 1., tilt.y)));
    r.y = abs(r.y) + .02;
    c = mix(c, skyWash(normalize(r)), graze * mix(.34, .62, ramp(.35, .65, dab.g + wash * .3)) * mix(1., .55, ramp(300., 5000., dist)));
    float sparkle = pow(max(dot(normalize(r), uSun.xyz), 0.), 90.) * ramp(.52, .62, dab.g);
    c = mix(c, uGlow.rgb * 1.1, min(sparkle * 1.6, .85));
  }
  c = mix(c, mix(seaColor(30.), uHaze.rgb, .35), ramp(1800., 14000., dist) * .8);
  c = mix(c, uHaze.rgb, (1. - exp(-dist * uHaze.w * .55)) * .8);
  o = vec4(c, 1.);
}`;

export function createSea(gl, detail) {
  const net = new Program(gl, 'light net', SCREEN_VS, NET_FS), paint = new Program(gl, 'sea', SCREEN_VS, FS);
  const tile = new Target(gl, { w: detail.net, h: detail.net, color: ['rgba8'], wrap: 'repeat' });
  bindTexture(gl, 'uNet', tile.color[0]);
  return {
    programs: [net, paint],
    drawNet() {
      tile.bind();
      state(gl, { depth: false, write: false, cull: false });
      net.use();
      drawScreen(gl);
    },
    draw() { paint.use(); drawScreen(gl); },
  };
}
