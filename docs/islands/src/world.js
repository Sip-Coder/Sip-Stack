// The renderer: owns the WebGL context, the textures that describe the island and the order of the passes.
import { bindTexture, createTexture, FrameBlock, state, Target, updateTexture } from './gl.js';
import { prepareTextures } from './bake.js';
import { Camera } from './camera.js';
import { FRAME, TINTS } from './glsl.js';
import { CELL, GRID, Ground, SHORE, WORLD } from './island.js';
import { createLand } from './land.js';
import { daylight, PALETTES, seaStrip } from './light.js';
import { clamp, hex, mat, smooth, vec } from './math.js';
import { createMeadow } from './meadow.js';
import { createPaint } from './paint.js';
import { createProps } from './props.js';
import { createSea } from './sea.js';
import { createSky } from './sky.js';

export const LOOK = { hour: 8.5, palette: 'lagoon', waves: 1, foam: 1, clarity: .6, net: 1, clouds: .5, wind: .5, ink: .8, brush: 1, grain: 1 };

/** How much work a device is given to start with; the frame rate then moves the resolution up or down. */
const TIERS = {
  desktop: { pixels: 2.1e6, density: 2, shadow: 2048, net: 384, samples: 4, coarse: 1, shadowEvery: 1, grass: { cell: 1.7, reach: 150 } },
  phone: { pixels: 7.8e5, density: 1.6, shadow: 1024, net: 192, samples: 0, coarse: 1.5, shadowEvery: 2, grass: { cell: 2.3, reach: 85 } },
};

export class World {
  constructor(canvas, { tier = 'desktop', ...forced } = {}) {
    this.canvas = canvas;
    this.detail = { ...TIERS[tier], ...forced };
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL 2 is not available');
    this.frame = new FrameBlock(gl, FRAME);
    this.look = { ...LOOK };
    this.camera = new Camera();
    this.time = 0;
    this.beat = 0;
    this.sunk = 0; // how far the island still has to rise out of the sea (ft)
    this.scale = 1;
    this.frames = 0;

    this.maps = {
      height: createTexture(gl, { w: GRID, h: GRID, format: 'r16f' }),
      slope: createTexture(gl, { w: GRID, h: GRID }),
      cover: createTexture(gl, { w: GRID, h: GRID }),
      shore: createTexture(gl, { w: SHORE, h: SHORE, format: 'rgba16f' }),
      stones: createTexture(gl, { w: SHORE, h: SHORE }),
      ramp: createTexture(gl, { w: 256, h: 1 }),
    };
    for (const [name, map] of Object.entries({ uHeight: 'height', uSlope: 'slope', uCover: 'cover', uShore: 'shore', uStones: 'stones', uRamp: 'ramp' })) bindTexture(gl, name, this.maps[map]);

    this.shadow = new Target(gl, { w: this.detail.shadow, h: this.detail.shadow, depth: true });
    bindTexture(gl, 'uShadow', this.shadow.depth);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.textures = prepareTextures(gl);
    this.land = createLand(gl);
    this.sky = createSky(gl);
    this.sea = createSea(gl, this.detail);
    this.paint = createPaint(gl);
    this.plants = createProps(gl);
    this.props = [this.plants, createMeadow(gl, this.detail)];
    this.resize();
  }

  get programs() { return [this.textures, this.land, this.sky, this.sea, this.paint, ...this.props].flatMap(part => part.programs); }

  /** Bakes the textures once every shader is ready. */
  finish() { this.textures.finish(); }

  /** Takes over a finished island from the generator. */
  setIsland({ height, cover, slope, shore, stones, items, params }) {
    const { gl, maps } = this;
    this.ground = new Ground({ height, cover, shore, sea: params.sea });
    this.slope = slope;
    updateTexture(gl, maps.height, height);
    updateTexture(gl, maps.cover, cover);
    updateTexture(gl, maps.slope, slope);
    updateTexture(gl, maps.shore, shore);
    updateTexture(gl, maps.stones, stones);
    this.land.measure(height);
    this.plants.items = items;
  }

  setShore(shore, stones) {
    if (shore) { this.ground.shore = shore; updateTexture(this.gl, this.maps.shore, shore); }
    updateTexture(this.gl, this.maps.stones, stones);
  }

  /** Uploads what a brush changed, in grid cells. */
  touch(rect, { height = true, cover = false } = {}) {
    if (height) {
      updateTexture(this.gl, this.maps.height, this.ground.height, rect);
      this.land.measure(this.ground.height, rect);
    }
    if (cover) updateTexture(this.gl, this.maps.cover, this.ground.cover, rect);
  }

  touchSlope(rect) { updateTexture(this.gl, this.maps.slope, this.slope, rect); }

  resize() {
    const { gl, canvas, detail } = this, cw = Math.max(canvas.clientWidth, 1), ch = Math.max(canvas.clientHeight, 1);
    const density = Math.min(devicePixelRatio || 1, detail.density, Math.sqrt(detail.pixels / (cw * ch))) * this.scale;
    const w = Math.max(Math.round(cw * density), 16), h = Math.max(Math.round(ch * density), 16), samples = this.scale > .8 ? detail.samples : 0;
    if (this.scene && this.scene.w === w && this.scene.h === h && this.scene.options.samples === samples) return;
    canvas.width = w;
    canvas.height = h;
    if (!this.scene) {
      this.scene = new Target(gl, { w, h, color: ['rgba8', 'rgba8'], depth: true, samples });
      this.mixed = new Target(gl, { w, h, color: ['rgba8'] });
    } else { this.scene.resize(w, h, samples); this.mixed.resize(w, h); }
  }

  fill() {
    const { camera, frame, look, scene: { w, h } } = this, light = daylight(look.hour), sea = this.ground.sea, { pose } = camera;
    const away = smooth(150, 640, pose.dist), pixel = 2 * camera.tanHalf / h;

    // The sun's view of what the camera sees, moved in whole texels so that shadows do not crawl.
    const low = smooth(.6, .15, pose.pitch), radius = clamp(pose.dist * .72 + 34, 64, 600), texel = 2 * radius / this.detail.shadow;
    const heading = vec.unit([camera.forward[0], 0, camera.forward[2]]), focus = vec.add([pose.x, Math.max(pose.y, sea), pose.z], heading, radius * .55 * low);
    const ahead = light.sun.map(v => -v), right = vec.unit(vec.cross(ahead, [0, 1, 0])), up = vec.cross(right, ahead);
    const sunView = mat.view(focus, right, up, ahead);
    sunView[12] = Math.round(sunView[12] / texel) * texel;
    sunView[13] = Math.round(sunView[13] / texel) * texel;
    const shadowView = mat.multiply(mat.ortho(radius, -900, 900), sunView);
    const half = new Float32Array([.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, .5, 0, .5, .5, .5, 1]);

    frame.set('uViewProj', camera.matrix);
    if (this.shadowTurn) {
      this.shadowPlanes = mat.planes(shadowView);
      this.sunTexel = texel;
      frame.set('uShadowView', shadowView);
      frame.set('uShadowMat', mat.multiply(half, shadowView));
    }
    frame.set('uEye', [...camera.eye, this.time]);
    frame.set('uFwd', [...camera.forward, camera.tanHalf]);
    frame.set('uRight', [...camera.right, camera.aspect]);
    frame.set('uUp', [...camera.up, pose.dist]);
    frame.set('uScreen', [w, h, 1 / w, 1 / h]);
    frame.set('uLens', [camera.near, camera.far, pixel, Math.max(h / 760, .75)]);
    frame.set('uSun', [...light.sun, light.day]);
    frame.set('uSunCol', [...light.light, this.sunTexel]);
    frame.set('uShade', [...light.shade, .62 * smooth(.05, .7, look.clouds) * (1 - .4 * (1 - light.day))]);
    frame.set('uHaze', [...light.haze, .00005 + .00006 * look.clouds]);
    frame.set('uSkyTop', [...light.top, look.clouds]);
    frame.set('uSkyLow', [...light.low, 0]);
    frame.set('uGlow', [...light.glow, light.warm]);
    frame.set('uWind', [.80, .60, look.wind, this.time * (.5 + look.wind)]);
    frame.set('uSea', [sea, look.clarity, look.net, look.foam]);
    frame.set('uWave', [this.beat, look.waves, 8.5, away]);
    frame.set('uPaint', [look.ink, look.brush, look.grain, this.sunk]);
    frame.set('uWorld', [WORLD, 1 / WORLD, GRID, CELL]);
    if (this.tinted !== look.palette) {
      this.tinted = look.palette;
      TINTS.forEach((name, i) => frame.set('uTint', [...hex(PALETTES[look.palette].land[name]), 1], i));
    }
    const strip = `${look.palette} ${light.sea}`;
    if (this.strip !== strip) { this.strip = strip; updateTexture(this.gl, this.maps.ramp, seaStrip(look.palette, light.sea)); }
    frame.upload();
    this.view = {
      eye: camera.eye, planes: camera.planes, shadowPlanes: this.shadowPlanes, pixel: pixel * h / Math.max(h, 700), sea: sea + this.sunk, coarse: this.detail.coarse, time: this.time, camera, ground: this.ground, sunk: this.sunk,
    };
  }

  render(dt) {
    const { gl, scene, mixed, camera, detail } = this;
    camera.aspect = scene.w / scene.h;
    camera.update(dt, this.ground);
    this.shadowTurn = this.frames++ % detail.shadowEvery === 0 || dt === 0;
    this.fill();
    for (const prop of this.props) prop.update(this.view, this.shadowTurn);

    this.sea.drawNet();
    if (this.shadowTurn) {
      this.shadow.bind();
      state(gl, { cull: false, offset: [2, 4] });
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.land.drawShadow(this.view);
      for (const prop of this.props) prop.drawShadow?.();
    }

    scene.bind();
    state(gl);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const prop of this.props) prop.draw();
    state(gl);
    this.land.draw(this.view);
    state(gl, { write: false, cull: false });
    this.sky.draw();
    scene.resolve();

    bindTexture(gl, 'uColor', scene.color[0]);
    bindTexture(gl, 'uInfo', scene.color[1]);
    bindTexture(gl, 'uDepth', scene.depth);
    mixed.bind();
    state(gl, { depth: false, write: false, cull: false });
    this.sea.draw();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, scene.w, scene.h);
    bindTexture(gl, 'uSource', mixed.color[0]);
    this.paint.draw();
    gl.bindVertexArray(null);
  }
}
