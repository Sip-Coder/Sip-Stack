// Trees, palms, bushes, plants, stones and what lies on the beach, all drawn as instances of the meshes in shapes.js.
import { createMesh, Program } from './gl.js';
import { clamp, inPlanes } from './math.js';
import { buildShapes, PALM_TOP, STUFF, VERTEX } from './shapes.js';

const FLOATS = 8; // per instance: foot 3, scale, heading, lean, tone, a number of its own

const STAND = `
#include <common>
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aMore;
layout(location = 5) in vec4 iSpot;
layout(location = 6) in vec4 iTurn;
uniform vec3 uLimb; // height at which a plant leans in full, how far the wind carries it, 1 if all of it hangs from that height
#ifdef SHADOW
#define PROJECT uShadowView
#else
#define PROJECT uViewProj
#endif
vec3 spin(vec3 v) { float s = sin(iTurn.x), c = cos(iTurn.x); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }
float gust(vec2 p) { return uWind.z * (textureLod(uNoise, p / 300. - uWind.xy * uWind.w * .02, 3.).r * 1.6 - .35 + .22 * sin(uWind.w * 2.1 + p.x * .11 + p.y * .07)); }
vec3 stand(vec3 p) {
  float h = mix(clamp(p.y, 0., uLimb.x), uLimb.x, uLimb.z);
  p.x += iTurn.y * h * h / uLimb.x;
  p.y -= iTurn.y * iTurn.y * h * .35;
  vec3 w = spin(p) * iSpot.w + iSpot.xyz;
  h *= iSpot.w;
  w.xz += uWind.xy * gust(iSpot.xz) * h * h * uLimb.y;
  w.y -= uPaint.w;
  return w;
}`;

const HEAD = `
#include <common>
#include <light>
#include <info>
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oInfo;`;

// ---------------------------------------------------------------- foliage of trees and bushes

const LEAF_VS = `${STAND}
#include <light>
out vec3 vCorner; // place in the atlas, blur
out vec3 vNormal;
out vec4 vMood; // sunlight, depth inside the crown, tone of the card, tone of the plant
flat out float vBloom;
void main() {
  vec3 at = stand(aPos), n = spin(aNormal), toEye = uEye.xyz - at;
  float dist = length(toEye), size = aMore.x * iSpot.w, cell = aMore.z;
  vec3 h = hash3(aMore.xy * 91.7 + aMore.zw * 13.1 + iTurn.w * 57.);
#ifdef SHADOW
  vec3 right = vec3(uShadowView[0].x, uShadowView[1].x, uShadowView[2].x), up = vec3(uShadowView[0].y, uShadowView[1].y, uShadowView[2].y);
  right = normalize(right); up = normalize(up);
  size *= .92;
#else
  // Cards on the far side hide behind the core of their crown.
  if (dot(n, toEye) < -.42 * dist) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 face = normalize(toEye / dist + n * .55), right = normalize(cross(uUp.xyz, face)), up = cross(face, right);
#endif
  float roll = aMore.y + sin(TIME * (1.3 + h.x * 1.4) + h.y * TAU) * .07 * uWind.z;
  vec2 q = turn(roll) * aUv;
  vCorner = vec3((vec2(mod(cell, 4.), floor(cell * .25)) + aUv * .488 + .5) * .25, log2(max(128. * dist * uLens.z / size, 1.)));
  vNormal = n;
  vMood = vec4(1., aMore.w, h.z, iTurn.z);
  vBloom = step(6.5, cell);
#ifndef SHADOW
  vMood.x = sunlight(at + uSun.xyz * 2.4 * min(iSpot.w, 1.) + n * .8, n) * cloudShade(at.xz);
#endif
  at += (right * q.x + up * q.y) * size;
  gl_Position = PROJECT * vec4(at, 1.);
}`;

const LEAF_FS = `${HEAD}
uniform sampler2D uLeaf;
in vec3 vCorner;
in vec3 vNormal;
in vec4 vMood;
flat in float vBloom;
void main() {
  vec4 leaf = textureLod(uLeaf, vCorner.xy, vCorner.z);
  if (leaf.a * (1. + vCorner.z * .10) < .5) discard;
#ifndef SHADOW
  vec3 n = normalize(vNormal);
  float facing = dot(n, uSun.xyz), one = (leaf.r - .5) * .62 + (leaf.g - .5) * .55 + (vMood.z - .5) * .40;
  // Three paints from the shaded underside to the sunny top, laid leaf by leaf.
  float k = .50 + .26 * n.y + .22 * facing + one - vMood.y * .55;
  vec3 c = mix(LEAF_LO, LEAF, ramp(.16, .44, k));
  c = mix(c, LEAF_HI, ramp(.56, .92, k));
  c *= mix(vec3(1.07, 1.02, .84), vec3(.86, .97, 1.10), ramp(.1, .9, vMood.w));
  float lit = ramp(-.12, .42, facing + one * .6 - vMood.y * .5) * vMood.x;
  if (vBloom > .5 && leaf.b > .6) c = mix(mix(vec3(.90, .42, .52), BLOOM, step(.45, vMood.w)), vec3(.99, .84, .62), ramp(.3, .1, leaf.g));
  c = painted(c, lit, 1. - vMood.y * .8);
  oColor = vec4(c, 1.);
  oInfo = vec4(packNormal(n), .06, .75);
#endif
}`;

// ---------------------------------------------------------------- leaves with a shape of their own: palm fronds and small plants

const FROND_VS = `${STAND}
out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vMore;
out vec2 vTone;
void main() {
  vec3 at = stand(aPos);
  float t = aMore.z, loose = t * t * iSpot.w * mix(.4, 1.3, uLimb.z), own = iTurn.w * TAU + atan(aPos.z, aPos.x) * 2.;
  at.xz += uWind.xy * gust(at.xz) * loose;
  at.y += sin(TIME * 1.6 + own) * loose * .22 * uWind.z;
  vPos = at;
  vNormal = spin(aNormal);
  vUv = aUv;
  vMore = aMore;
  vTone = iTurn.zw;
  gl_Position = PROJECT * vec4(at, 1.);
}`;

const FROND_FS = `${HEAD}
uniform sampler2D uLeaf;
uniform float uGreen; // 0 palm .. 1 undergrowth
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vMore;
in vec2 vTone;
void main() {
  vec2 grad = vec2(length(dFdx(vUv)), length(dFdy(vUv))) * 1024.;
  float blur = max(log2(max(grad.x, grad.y)) - .3, 0.);
  vec4 leaf = textureLod(uLeaf, vUv, blur);
  if (leaf.a * (1. + blur * .16) < .5) discard;
#ifndef SHADOW
  vec3 n = normalize(vNormal), toEye = normalize(uEye.xyz - vPos);
  if (dot(n, toEye) < 0.) n = -n;
  // Thin leaves glow when the sun stands behind them.
  float facing = dot(n, uSun.xyz), through = max(-facing, 0.) * .85, one = (leaf.r - .5) * .55 + (leaf.g - .5) * .45;
  float k = .40 + .30 * n.y + .18 * facing + one + (vMore.y - .75) * .7 + (vMore.z - .4) * .22;
  vec3 c = mix(mix(LEAF_LO, LEAF, .25), FROND, ramp(.10, .40, k));
  c = mix(c, FROND_HI, ramp(.48, .86, k + through * .35));
  c = mix(c, mix(mix(LEAF_LO, LEAF, ramp(.1, .5, k)), MEADOW_HI, ramp(.5, .95, k)), uGreen * .62);
  c *= mix(vec3(1.05, 1.01, .88), vec3(.90, .98, 1.05), vTone.x);
  c = mix(c, mix(BARK, ROCK_RUST, .45 + one), vMore.x * .9);
  float lit = ramp(-.06, .40, max(facing, through) + one * .5) * sunlight(vPos + uSun.xyz * mix(1.3, .3, uGreen), n) * cloudShade(vPos.xz);
  c = painted(c, lit * mix(.55, 1., vMore.y), .55 + .45 * vMore.y);
  oColor = vec4(c, 1.);
  oInfo = vec4(packNormal(n), .12, .75);
#endif
}`;

// ---------------------------------------------------------------- bark, the cores of crowns, nuts, shells and driftwood

const SOLID_VS = `${STAND}
out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vMore;
flat out vec2 vTone;
void main() {
  vPos = stand(aPos);
  vNormal = spin(aNormal);
  vUv = aUv;
  vMore = aMore;
  vTone = iTurn.zw;
  gl_Position = PROJECT * vec4(vPos, 1.);
}`;

const SOLID_FS = `${HEAD}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vMore;
flat in vec2 vTone;
void main() {
#ifndef SHADOW
  vec3 n = normalize(vNormal), c;
  float px = distance(uEye.xyz, vPos) * uLens.z, kind = floor(vMore.x + .5), weight = .35, open = vMore.y, soft = .30;
  vec4 streak = texture(uNoise, vec2(vUv.x * .6 + vTone.y, vMore.z / 26.)), dab = brushAt(vPos.xz * .7 + vPos.y * vec2(.6, .8), px * 640.);
  if (kind == ${STUFF.bark}.) {
    float furrow = textureLod(uBrush, vec2(vMore.z / 14. + vTone.y, vUv.x * .5), log2(max(px * 70., 1.))).b;
    c = BARK * (.94 + (streak.r - .5) * .7 + (dab.g - .5) * .24) * mix(1., .70, ramp(.52, .70, furrow));
    c = mix(c, mix(LEAF, BARK, .45), ramp(.56, .70, streak.g) * ramp(-.4, .5, n.y + n.x * .4) * .5);
  } else if (kind == ${STUFF.palm}.) {
    float along = vMore.z / .95 + (streak.r - .5) * .7, ring = fract(along);
    c = mix(BARK, ROCK, .38) * (.98 + (streak.g - .5) * .34 + (dab.g - .5) * .22);
    c *= 1. - .30 * ramp(.16, .02, ring) * ramp(.28, .08, px) - .10 * ramp(.6, 1., ring);
    c = mix(c, c * vec3(.80, .74, .74), ramp(3., .0, vMore.z - 1.5) * .7);
  } else if (kind == ${STUFF.core}.) {
    float k = .5 + .3 * n.y + (dab.r - .5) * .9;
    c = mix(LEAF_LO * .92, mix(LEAF_LO, LEAF, .55), ramp(.45, .85, k));
    open = .55; weight = .05;
  } else if (kind == ${STUFF.coconut}.) c = mix(mix(BARK, SOIL, .5), FROND, ramp(.4, .8, vTone.x)) * (.9 + (dab.r - .5) * .3);
  else if (kind == ${STUFF.drift}.) {
    float furrow = textureLod(uBrush, vec2(vMore.z / 9. + vTone.y, vUv.x * .5), log2(max(px * 110., 1.))).b;
    c = mix(mix(BARK, vec3(dot(BARK, vec3(.33))), .45) * 1.30, ROCK_LO, ramp(.53, .68, furrow) * .75) * (1. + (dab.g - .5) * .2);
  } else {
    vec3 one = vTone.x < .30 ? vec3(.93, .74, .76) : vTone.x < .52 ? vec3(.66, .80, .86) : vTone.x < .76 ? vec3(.96, .88, .74) : vec3(.74, .64, .82), two = mix(one, vec3(1., .96, .9), .65);
    if (kind == ${STUFF.shell}.) c = mix(one * mix(.80, 1., ramp(.0, .35, abs(fract(vUv.x * 11. + .25) - .5) * 2.)), two, ramp(.35, .2, vUv.y) + .5 * ramp(.08, .0, abs(vUv.y - .66)));
    else if (kind == ${STUFF.pearl}.) c = mix(two, one * .86, ramp(.35, .6, abs(fract(vUv.x * 2. + vUv.y * 3.) - .5) * 2.));
    else c = mix(mix(ROCK, vec3(.62, .68, .74), step(.5, vTone.x)), ROCK_LO, step(.75, fract(vTone.x * 7.)) * .7) * (.96 + (dab.r - .5) * .3);
    weight = .7;
  }
  float lit = ramp(.0, soft + .1, dot(n, uSun.xyz) + (dab.r - .5) * .16) * sunlight(vPos, n) * cloudShade(vPos.xz);
  c = painted(c, lit * open, open);
  oColor = vec4(c, 1.);
  oInfo = vec4(packNormal(n), weight, .75);
#endif
}`;

// ---------------------------------------------------------------- stones and sea stacks

const ROCK_FS = `${HEAD}
#include <ground>
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vMore; // y: 1 worn round
flat in vec2 vTone;
uniform float uTurf; // moss and grass on top of a stack
void main() {
#ifndef SHADOW
  vec3 n = normalize(vNormal), face;
  vec2 p = vPos.xz + vPos.y * vec2(.62, .41);
  float px = distance(uEye.xyz, vPos) * uLens.z, h = vPos.y + uPaint.w - uSea.x, ink, worn = vUv.x;
  vec4 dab = brushAt(p, px * 640.), broad = texture(uNoise, p / 230. + vTone.y), mid = texture(uNoise, p / 61. + vTone.y * 3.);
  vec3 c = rock(vPos + vec3(vTone.y * 60., vTone.x * 9., 0.), n, dab, broad, mid, px, face, ink);
  vec3 plain = mix(ROCK, ROCK_LO, .30 + (dab.g - .5) * .5 + (mid.r - .5) * .9);
  // Every stone has a colour of its own: ochre, olive, slate or the cream of the cliffs.
  vec3 tinge = vTone.x < .22 ? vec3(1.10, .97, .70) : vTone.x < .42 ? vec3(.88, .97, .80) : vTone.x < .70 ? vec3(.84, .91, 1.02) : vec3(1.02, .99, .95);
  c = mix(mix(c, dot(c, vec3(.35, .45, .2)) * vec3(1.05, 1.01, .96), .22), plain * tinge * 1.06, mix(.16, .82, worn));
  ink *= mix(1., .15, worn);
  face = normalize(mix(face, n, mix(.55, .9, worn)));
  // Paler where edges catch the weather, moss on top, a dark hem at the tide.
  c = mix(c, ROCK_HI, ramp(.55, .85, n.y + (dab.r - .5) * .5) * .38);
  float moss = ramp(.58, .82, n.y + (mid.g - .5) * 1.1 + (dab.r - .5) * .35) * ramp(3.5, 9., h + (mid.r - .5) * 6.);
  c = mix(c, mix(MEADOW_LO, MEADOW, ramp(.35, .65, dab.r + (mid.r - .5))), moss * mix(.55, .95, uTurf));
  c *= mix(vec3(1.), vec3(.60, .61, .58), ramp(2.6, .5, h + (mid.r - .5) * 2.2) * ramp(-3., -.2, h) * .85);
  c = mix(c, mix(ROCK_LO, LEAF, .42), ramp(.0, -1.5, h) * ramp(.52, .66, mid.g + (dab.r - .5) * .3) * .55);
  float lit = ramp(.0, mix(.34, .55, worn), dot(face, uSun.xyz) + (dab.r - .5) * .12) * sunlight(vPos, n) * cloudShade(vPos.xz);
  c = painted(c, lit, sat(.62 + .45 * n.y));
  oColor = vec4(c, 1.);
  oInfo = vec4(packNormal(face), mix(.95, .5, worn), .75);
#endif
}`;

// What a species needs beyond its meshes: its ball for culling (radius, middle), the picture radii in px from which finer
// levels take over, and how it stands (see uLimb). `least` is the smallest radius in px that is still drawn.
const BODY = {
  tree: { r: 18, mid: 14, fine: [115, 34], limb: [24, .0011, 0], least: 1 },
  palm: { r: 15, mid: 17, fine: [130, 34], limb: [PALM_TOP, .0026, 0], least: 1 },
  bush: { r: 6.5, mid: 2, fine: [70, 22], limb: [6, .006, 0], least: 1 },
  plant: { r: 4, mid: 1.6, fine: [46, 15], limb: [4, .0, 0], least: 1.2, green: 1 },
  stone: { r: 1.5, mid: 0, fine: [], limb: [1, 0, 0], least: .8 },
  stack: { r: .85, mid: .45, fine: [], limb: [1, 0, 0], least: 1, turf: 1 },
  shell: { r: 1.1, mid: .1, fine: [], limb: [1, 0, 0], least: 1.1 },
  drift: { r: 4, mid: .6, fine: [], limb: [3, 0, 0], least: 1.5 },
};

const springy = t => { if (t >= 1) return 1; const u = t - 1; return Math.max(1 + 2.4 * u * u * u + 1.4 * u * u, .001); };

export function createProps(gl) {
  const sources = { leaf: [LEAF_VS, LEAF_FS], frond: [FROND_VS, FROND_FS], solid: [SOLID_VS, SOLID_FS], rock: [SOLID_VS, ROCK_FS] };
  const programs = {};
  for (const [name, [vs, fs]] of Object.entries(sources)) programs[name] = { paint: new Program(gl, name, vs, fs), shadow: new Program(gl, `${name} shadow`, vs, fs, { SHADOW: 1 }) };

  const groups = {}; // species -> shape -> level -> [{ kind, mesh }]
  for (const [species, shapes] of Object.entries(buildShapes())) {
    groups[species] = shapes.map(levels => levels.map(parts => Object.entries(parts).map(([kind, { data, index }]) => ({ kind, mesh: createMesh(gl, { attributes: [{ data, layout: VERTEX }], index }) }))));
  }
  for (const shapes of Object.values(groups)) for (const levels of shapes) for (const parts of levels) for (const { mesh } of parts) {
    gl.bindVertexArray(mesh.vao);
    for (const slot of [5, 6]) { gl.enableVertexAttribArray(slot); gl.vertexAttribDivisor(slot, 1); }
  }
  gl.bindVertexArray(null);

  const stream = () => ({ buffer: gl.createBuffer(), data: new Float32Array(4096 * FLOATS), room: 0, runs: [] });
  const passes = { paint: stream(), shadow: stream() };
  let items = [], clockNow = 0;

  function gather(pass, planes, view, coarser) {
    const bins = new Map(), { eye, pixel, coarse } = view;
    for (const item of items) {
      const body = BODY[item.kind], r = body.r * item.scale, y = item.y + body.mid * item.scale;
      if (!inPlanes(planes, item.x, y, item.z, r)) continue;
      const seen = r / (Math.hypot(item.x - eye[0], y - eye[1], item.z - eye[2]) * pixel) / coarse;
      if (seen < body.least * (coarser ? 1.6 : 1)) continue;
      let level = body.fine.length;
      while (level > 0 && seen > body.fine[level - 1]) level--;
      const shapes = groups[item.kind], shape = item.shape % shapes.length, key = `${item.kind} ${shape} ${Math.min(level + coarser, shapes[shape].length - 1)}`;
      if (!bins.has(key)) bins.set(key, []);
      bins.get(key).push(item);
    }
    pass.runs = [];
    let total = 0;
    for (const list of bins.values()) total += list.length;
    if (total * FLOATS > pass.data.length) pass.data = new Float32Array(total * FLOATS * 1.5);
    let at = 0;
    for (const [key, list] of bins) {
      const [species, shape, level] = key.split(' ');
      pass.runs.push({ species, parts: groups[species][shape][level], from: at, count: list.length });
      for (const o of list) {
        const grown = springy(clamp((clockNow - o.born) / .75));
        pass.data.set([o.x, o.y, o.z, o.scale * grown, o.yaw, o.lean, o.tone, o.salt ?? (o.salt = Math.abs(Math.sin(o.x * 12.99 + o.z * 78.23) * 437.5) % 1)], at * FLOATS);
        at++;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, pass.buffer);
    if (pass.room < pass.data.length) { gl.bufferData(gl.ARRAY_BUFFER, pass.data.byteLength, gl.DYNAMIC_DRAW); pass.room = pass.data.length; }
    if (at) gl.bufferSubData(gl.ARRAY_BUFFER, 0, pass.data, 0, at * FLOATS);
  }

  function draw(name) {
    const pass = passes[name];
    // One program after another; within it all plants that use it.
    for (const kind in programs) {
      let program = null;
      for (const run of pass.runs) for (const part of run.parts) {
        if (part.kind !== kind) continue;
        const body = BODY[run.species];
        program = programs[kind][name].use({ uLimb: kind === 'frond' && run.species === 'palm' ? [PALM_TOP, body.limb[1], 1] : body.limb, uGreen: body.green || 0, uTurf: body.turf || 0 });
        gl.bindVertexArray(part.mesh.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, pass.buffer);
        gl.vertexAttribPointer(5, 4, gl.FLOAT, false, FLOATS * 4, run.from * FLOATS * 4);
        gl.vertexAttribPointer(6, 4, gl.FLOAT, false, FLOATS * 4, run.from * FLOATS * 4 + 16);
        gl.drawElementsInstanced(gl.TRIANGLES, part.mesh.count, part.mesh.type, 0, run.count);
      }
    }
  }

  return {
    programs: Object.values(programs).flatMap(p => [p.paint, p.shadow]),
    get items() { return items; },
    set items(list) { items = list; },
    update(view, shadowTurn) {
      clockNow = view.time;
      gather(passes.paint, view.planes, view, 0);
      if (shadowTurn) gather(passes.shadow, view.shadowPlanes, view, 1);
    },
    draw() { gl.disable(gl.CULL_FACE); draw('paint'); },
    drawShadow() { gl.disable(gl.CULL_FACE); draw('shadow'); },
  };
}
