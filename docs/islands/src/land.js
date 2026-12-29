// The ground: a height map drawn in tiles whose mesh coarsens with distance, painted as sand, meadow, rock or sea bed.
import { createMesh, Program } from './gl.js';
import { inPlanes } from './math.js';
import { CELL, GRID, WORLD } from './island.js';

const TILE = 40, SIDE = GRID / TILE; // cells per tile, tiles per side
const STEPS = [1, 2, 4, 8];

const VS = `
#include <common>
#include <land>
layout(location = 0) in vec3 aGrid; // column, row, 1 on the skirt that hides cracks between tiles
layout(location = 1) in vec2 aTile;
out vec3 vPos;
void main() {
  ivec2 at = clamp(ivec2(aGrid.xy + aTile), ivec2(0), ivec2(${GRID - 1}));
  vec2 xz = (aGrid.xy + aTile + .5) * uWorld.w - uWorld.x * .5;
  vPos = vec3(xz.x, texelFetch(uHeight, at, 0).r - uPaint.w - aGrid.z * 5. - LOWER, xz.y);
  gl_Position = PROJECT * vec4(vPos, 1.);
}`;

const FS = `
#include <common>
#include <land>
#include <light>
#include <info>
#include <ground>
in vec3 vPos;
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oInfo; // normal, how strongly outlines show, unused

void main() {
  vec2 p = vPos.xz, uv = landUV(p);
  float dist = distance(uEye.xyz, vPos), px = dist * uLens.z, h = vPos.y + uPaint.w - uSea.x;
  vec4 slope = texture(uSlope, uv), cover = texture(uCover, uv);
  vec3 n = groundNormal(slope.xy), face = n;
  vec4 dab = brushAt(p, px * 640.), broad = texture(uNoise, p / 230.), mid = texture(uNoise, p / 61.);
  float steep = steepness(n, cover), facing = dot(n, uSun.xyz), ink = 0., weight = .10;

  float sandy = ramp(.30, .70, .5 - (h - sandLine(cover.r) + (dab.r - .5) * 2.6 + (mid.g - .5) * 3.) / 2.4);
  float rocky = max(ramp(.20, .27, steep + (dab.r - .5) * .09 + (mid.r - .5) * .10), ramp(.74, .94, cover.b + (dab.r - .5) * .14));
  // Hollows and far slopes take the darker greens, crests and sunny slopes the yellow ones.
  float tone = (facing - uSun.y) * .75 + (slope.b - .74) * .85 + (slope.a - .5) * .5;
  vec3 c = mix(meadow(p, cover, dab, broad, mid, tone, px), sand(p, dab, broad, mid, px), sandy);

  if (h < 2.6 && rocky < 1.) {
    // Sand the waves have reached is darker, with a firm edge where the last one stopped.
    float reach = .66 + .78 * uWave.y + (mid.g - .5) * .9 + (broad.r - .5) * .6 + (dab.r - .5) * .06;
    c = mix(c, SAND_WET * (1. + (dab.g - .5) * .12), ramp(reach + .05, reach - .04, h) * .88);
    c = mix(c, mix(SAND_WET, SAND, .5) * .93, ramp(.22, .0, abs(h - reach - .9 - (broad.r - .5) * 1.4)) * .35);
    if (h < .2) {
      float patch_ = broad.r * .55 + mid.r * .45 + (dab.r - .5) * .16, weed = ramp(.56, .64, patch_) * ramp(-1.2, -4.5, h);
      vec3 bed = BED * (1. + (mid.g - .5) * .20 + (dab.g - .5) * .10);
      bed = mix(bed, mix(ROCK_LO, LEAF, .35) * .95, weed * .55);
      c = mix(c, bed, ramp(.0, -.8, h));
      rocky = max(rocky, ramp(.60, .72, cover.b + (dab.r - .5) * .22 + (mid.g - .5) * .3) * ramp(-2., -4., h));
    }
  }
  if (rocky > 0.) {
    vec3 stone = rock(vPos, n, dab, broad, mid, px, face, ink);
    // Turf hangs over the edge, and the tide leaves a dark hem.
    float turf = ramp(.62, .84, n.y + (dab.r - .5) * .3) * ramp(5., 12., h) * (1. - ramp(.75, .95, cover.b));
    stone = mix(stone, meadow(p, cover, dab, broad, mid, tone - .16, px), turf * .85);
    stone *= mix(vec3(1.), vec3(.62, .62, .58), ramp(2.8, .4, h + (mid.r - .5) * 2.6) * .8);
    c = mix(c, stone, rocky);
    face = normalize(mix(n, face, rocky * (1. - turf)));
    ink *= rocky * (1. - turf);
    weight = mix(weight, .95, rocky * (1. - turf * .7));
  }

  float lit = ramp(.02, .40, dot(face, uSun.xyz) + (dab.r - .5) * .10) * sunlight(vPos, n) * cloudShade(p);
  c = painted(c, lit, sat(slope.b * 1.15));
  oColor = vec4(c, 1.);
  oInfo = vec4(packNormal(face), weight, 1.);
}`;

export function createLand(gl) {
  // One vertex set serves every step: coarser meshes just skip rows and columns.
  const verts = [], index = [], ranges = [];
  for (let j = 0; j <= TILE; j++) for (let i = 0; i <= TILE; i++) verts.push(i, j, 0);
  const skirt = [];
  for (let k = 0; k <= TILE; k++) for (const [i, j] of [[k, 0], [k, TILE], [0, k], [TILE, k]]) { skirt.push(verts.length / 3); verts.push(i, j, 1); }
  for (const step of STEPS) {
    const from = index.length, id = (i, j) => j * (TILE + 1) + i;
    for (let j = 0; j < TILE; j += step) for (let i = 0; i < TILE; i += step) {
      const a = id(i, j), b = id(i + step, j), c = id(i, j + step), d = id(i + step, j + step);
      // Split along the shorter diagonal pattern, alternating, so ridges do not all lean one way.
      if (((i + j) / step) % 2) index.push(a, c, b, b, c, d); else index.push(a, c, d, a, d, b);
    }
    for (let k = 0; k < TILE; k += step) for (let side = 0; side < 4; side++) {
      const [p, q] = [k, k + step].map(m => [[m, 0], [m, TILE], [0, m], [TILE, m]][side]).map(([i, j]) => id(i, j)), r = skirt[k * 4 + side], s = skirt[(k + step) * 4 + side];
      index.push(p, q, r, q, s, r, p, r, q, q, r, s);
    }
    ranges.push([from, index.length - from]);
  }
  const spots = new Float32Array(SIDE * SIDE * 2);
  const mesh = createMesh(gl, {
    attributes: [{ data: new Float32Array(verts), layout: [[0, 3]] }, { data: spots, layout: [[1, 2]], instanced: true, usage: gl.DYNAMIC_DRAW }],
    index: new Uint16Array(index),
  });
  const programs = {
    paint: new Program(gl, 'land', VS, FS, { PROJECT: 'uViewProj', LOWER: '0.' }),
    shadow: new Program(gl, 'land shadow', VS, 'void main() {}', { PROJECT: 'uShadowView', LOWER: '.9' }),
  };
  const low = new Float32Array(SIDE * SIDE), high = new Float32Array(SIDE * SIDE);

  function draw(program, planes, eye, pixel, sea, coarse) {
    const lists = STEPS.map(() => []), half = TILE * CELL / 2;
    for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
      const k = j * SIDE + i;
      if (high[k] < sea - 30) continue; // too deep to show through the water
      const x = (i + .5) * TILE * CELL - WORLD / 2, z = (j + .5) * TILE * CELL - WORLD / 2, y = (low[k] + high[k]) / 2;
      if (!inPlanes(planes, x, y, z, Math.hypot(half * 1.42, (high[k] - low[k]) / 2 + 3))) continue;
      const near = Math.max(Math.hypot(x - eye[0], y - eye[1], z - eye[2]) - half, 1);
      const step = Math.log2(Math.max(near * pixel * coarse / CELL, 1));
      lists[Math.min(Math.round(step), STEPS.length - 1)].push(i * TILE, j * TILE);
    }
    program.use();
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffers[1]);
    let at = 0;
    for (const list of lists) { spots.set(list, at); at += list.length; }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, spots, 0, at);
    at = 0;
    lists.forEach((list, s) => {
      if (!list.length) return;
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, at * 4);
      gl.drawElementsInstanced(gl.TRIANGLES, ranges[s][1], mesh.type, ranges[s][0] * 2, list.length / 2);
      at += list.length;
    });
  }

  return {
    programs: Object.values(programs),
    /** Measures the height range of the tiles that touch a rectangle of the grid. */
    measure(height, [x, y, w, h] = [0, 0, GRID, GRID]) {
      for (let j = Math.floor(y / TILE); j <= Math.min(Math.floor((y + h) / TILE), SIDE - 1); j++) for (let i = Math.floor(x / TILE); i <= Math.min(Math.floor((x + w) / TILE), SIDE - 1); i++) {
        let lo = 1e9, hi = -1e9;
        for (let r = j * TILE; r <= Math.min((j + 1) * TILE, GRID - 1); r += 2) for (let c = i * TILE; c <= Math.min((i + 1) * TILE, GRID - 1); c += 2) {
          const v = height[r * GRID + c];
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
        low[j * SIDE + i] = lo;
        high[j * SIDE + i] = hi;
      }
    },
    draw: view => draw(programs.paint, view.planes, view.eye, view.pixel, view.sea, view.coarse * 3.2),
    drawShadow: view => draw(programs.shadow, view.shadowPlanes, view.eye, view.pixel, view.sea, view.coarse * 7),
  };
}
