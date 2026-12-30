// Blades of grass and small flowers around the eye. Nothing is stored: every tuft is a cell of a grid that covers what
// the camera sees, and the vertex shader finds its ground, its colour and whether anything grows there at all.
import { createMesh, Program } from './gl.js';

const BLADES = 8;

const VS = `
#include <common>
#include <land>
#include <light>
#include <ground>
layout(location = 0) in vec4 aBlade; // across, up, number of the blade, 1 on the petals of a flower
uniform vec4 uField; // first cell, columns, cell size (ft)
uniform float uReach; // distance at which blades have shrunk to nothing (ft)
flat out vec3 vNormal;
out vec3 vColor;
out vec3 vPetal;
void main() {
  gl_Position = vec4(2., 2., 2., 1.);
  int cols = int(uField.z);
  vec2 cell = uField.xy + vec2(gl_InstanceID % cols, gl_InstanceID / cols);
  vec3 h = hash3(cell + 9000.);
  vec2 p = (cell + h.xy) * uField.w, uv = landUV(p);
  float foot = groundAt(p), above = foot + uPaint.w - uSea.x, dist = distance(uEye.xyz, vec3(p.x, foot, p.y));
  if (above < 1. || dist > uReach) return;

  vec4 cover = textureLod(uCover, uv, 0.), slope = textureLod(uSlope, uv, 0.), broad = textureLod(uNoise, p / 230., 0.), mid = textureLod(uNoise, p / 61., 0.);
  vec3 n = groundNormal(slope.xy);
  float sandy = ramp(.36, .62, .5 - (above - sandLine(cover.r) + (mid.g - .5) * 3.) / 2.4), rocky = max(ramp(.13, .21, steepness(n, cover)), ramp(.66, .84, cover.b));
  float lush = textureLod(uNoise, p / 52. + .3, 0.).g + (cover.g - .5) * .35, bare = max(max(sandy, rocky), max(ramp(.20, .08, cover.a), step(cover.g, .003)));
  float grow = (1. - bare) * mix(.34, 1., ramp(.40, .64, lush + (h.z - .5) * .16));
  if (grow < .12) return;

  float b = aBlade.z, own = fract(h.z * 31. + b * .381), near = ramp(uReach, uReach * .55, dist), px = dist * uLens.z;
  float a = b * 2.4 + h.x * TAU, tall = grow * near * mix(.55, 1.75, own * own + .15 * h.y), t = aBlade.y;
  vec2 out_ = vec2(cos(a), sin(a)), side = normalize(vec2(-uFwd.z, uFwd.x) + 1e-5);
  float gust = uWind.z * (textureLod(uNoise, p / 170. - uWind.xy * uWind.w * .05, 2.).r * 1.5 - .3 + .16 * sin(TIME * 2.6 + p.x * .7 + h.z * 5.));

  vec4 dab = brushAt(p, px * 640.);
  float tone = (dot(n, uSun.xyz) - uSun.y) * .75 + (slope.b - .74) * .85;
  vec3 ground = meadow(p, cover, dab, broad, mid, tone, 9.);
  vec3 tint = fract(own * 7.) > .82 ? mix(SAND, MEADOW_HI, .5) : own < .30 ? mix(MEADOW_LO, LEAF, .5) : mix(MEADOW, MEADOW_HI, own);
  vPetal = vec3(0.);
  vec3 at = vec3(p.x, foot - .06, p.y);
  if (aBlade.w > .5) {
    float drift = ramp(.55, .66, textureLod(uNoise, p / 88. + .4, 0.).g);
    if (h.y > .16 + .5 * drift || dist > uReach * .7) return;
    tall = mix(.55, 1.15, h.z) * near;
    float r = mix(.10, .17, own) * near;
    at.y += tall;
    at.xz += (out_ * .22 + uWind.xy * gust * .5) * tall;
    // Heads tilt between the sky and the eye.
    vec3 face = normalize(vec3(0., 1.1, 0.) + normalize(uEye.xyz - at) + vec3(out_.x, 0., out_.y) * .35), u = normalize(cross(face, vec3(side.x, .01, side.y)));
    at += (u * aBlade.x + cross(face, u) * aBlade.y) * r;
    vPetal = vec3(aBlade.xy, 1. + floor(h.x * 3.));
    vColor = h.x < .34 ? vec3(.99, .80, .36) : h.x < .67 ? BLOOM : mix(BLOOM, vec3(.80, .52, .76), .75);
  } else {
    float lean = mix(.25, .80, fract(own * 13.));
    at.xz += out_ * (.16 * grow + tall * lean * t * t) + uWind.xy * gust * tall * t * t * .75;
    at.y += tall * (t - .30 * lean * t * t);
    at.xz += side * aBlade.x * max(.045 + .03 * tall, px * .95) * (1. - t * t * .85);
    vColor = mix(ground * mix(.96, .80, near), tint, ramp(.0, .85, t) * .85 * near);
  }
  float lit = sunlight(vec3(p.x, foot + .7, p.y), n) * cloudShade(p) * ramp(-.05, .35, dot(n, uSun.xyz));
  vColor = painted(vColor, lit, sat(slope.b * 1.15));
  vNormal = n;
  gl_Position = uViewProj * vec4(at, 1.);
}`;

const FS = `
#include <common>
#include <info>
flat in vec3 vNormal;
in vec3 vColor;
in vec3 vPetal;
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oInfo;
void main() {
  vec3 c = vColor;
  if (vPetal.z > 0.) {
    float r = length(vPetal.xy), a = atan(vPetal.y, vPetal.x);
    if (r > .72 + .26 * cos(a * 5.)) discard;
    c = r < .30 ? c * vec3(.92, .66, .30) : c * mix(.88, 1.04, r);
  }
  oColor = vec4(c, 1.);
  oInfo = vec4(packNormal(vNormal), 0., .45); // too fine for outlines
}`;

export function createMeadow(gl, { grass }) {
  const verts = [], index = [];
  for (let b = 0; b < BLADES; b++) {
    const from = verts.length / 4;
    verts.push(-1, 0, b, 0, 1, 0, b, 0, -1, .5, b, 0, 1, .5, b, 0, 0, 1, b, 0);
    index.push(from, from + 1, from + 2, from + 1, from + 3, from + 2, from + 2, from + 3, from + 4);
  }
  const from = verts.length / 4;
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) verts.push(x, y, 9, 1);
  index.push(from, from + 1, from + 2, from + 1, from + 3, from + 2);
  const mesh = createMesh(gl, { attributes: [{ data: new Float32Array(verts), layout: [[0, 4]] }], index: new Uint16Array(index) });
  const program = new Program(gl, 'meadow', VS, FS), field = [0, 0, 1, grass.cell];
  let count = 0;
  return {
    programs: [program],
    update({ camera, ground, sunk }) {
      count = 0;
      const { eye, pose } = camera, reach = grass.reach;
      if (pose.dist > reach * 1.7 || sunk > 1) return;
      // The box around the ground in view, up to the reach of the grass.
      const box = [1e9, 1e9, -1e9, -1e9];
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, -1], [0, 1]]) {
        const d = camera.ray(x, y), deep = Math.max(eye[1] - Math.max(ground.heightAt(eye[0], eye[2]), ground.sea) + 26, 8), t = d[1] < -.02 ? Math.min(deep / -d[1], reach) : reach;
        const px = eye[0] + d[0] * t, pz = eye[2] + d[2] * t;
        box[0] = Math.min(box[0], px); box[1] = Math.min(box[1], pz); box[2] = Math.max(box[2], px); box[3] = Math.max(box[3], pz);
      }
      const x0 = Math.floor(Math.min(box[0], pose.x - 6) / grass.cell), z0 = Math.floor(Math.min(box[1], pose.z - 6) / grass.cell);
      const cols = Math.min(Math.ceil(Math.max(box[2], pose.x + 6) / grass.cell) - x0, 220), rows = Math.min(Math.ceil(Math.max(box[3], pose.z + 6) / grass.cell) - z0, 220);
      field[0] = x0; field[1] = z0; field[2] = cols;
      count = cols * rows;
    },
    draw() {
      if (!count) return;
      gl.disable(gl.CULL_FACE);
      program.use({ uField: field, uReach: grass.reach });
      gl.bindVertexArray(mesh.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, mesh.type, 0, count);
    },
  };
}
