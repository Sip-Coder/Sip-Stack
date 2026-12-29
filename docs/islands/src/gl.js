// Small WebGL 2 layer: programs built from shared chunks, one uniform block per frame,
// fixed texture units, meshes and render targets.

const chunks = {};
export const chunk = (name, source) => { chunks[name] = source; };

function expand(source, seen = new Set()) {
  return source.replace(/^[ \t]*#include <(\w+)>[ \t]*$/gm, (_, name) => {
    if (seen.has(name)) return '';
    seen.add(name);
    if (!(name in chunks)) throw new Error(`Unknown shader chunk "${name}"`);
    return expand(chunks[name], seen);
  });
}

// Every sampler name owns one texture unit, so programs never rebind what they share.
export const UNITS = {
  uNoise: 0, uBrush: 1, uLace: 2, uFacet: 3, uLeaf: 4, uNet: 5, uHeight: 6, uSlope: 7,
  uCover: 8, uShore: 9, uShadow: 10, uRamp: 11, uColor: 12, uInfo: 13, uDepth: 14, uSource: 15, uStones: 16,
};

const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DShadow;
// GLSL leaves smoothstep undefined when its edges fall, and falling ramps are everywhere here.
float ramp(float a, float b, float v) { v = clamp((v - a) / (b - a), 0., 1.); return v * v * (3. - 2. * v); }
`;

export class Program {
  constructor(gl, name, vs, fs, defines = {}) {
    Object.assign(this, { gl, name, locations: null });
    const head = HEAD + Object.entries(defines).map(([k, v]) => `#define ${k} ${v}\n`).join('');
    this.stages = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, head + expand(source));
      gl.compileShader(shader);
      return shader;
    });
    this.handle = gl.createProgram();
    for (const shader of this.stages) gl.attachShader(this.handle, shader);
    gl.linkProgram(this.handle);
  }

  /** False while the driver still compiles in the background. */
  get done() {
    const ext = this.gl.getExtension('KHR_parallel_shader_compile');
    return !!this.locations || !ext || this.gl.getProgramParameter(this.handle, ext.COMPLETION_STATUS_KHR);
  }

  finish() {
    const { gl, handle } = this;
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS) && !gl.isContextLost()) {
      const log = this.stages.map(s => gl.getShaderInfoLog(s)).filter(Boolean).join('\n') || gl.getProgramInfoLog(handle);
      throw new Error(`Shader "${this.name}" failed: ${log}`);
    }
    for (const shader of this.stages) gl.deleteShader(shader);
    this.locations = {};
    gl.useProgram(handle);
    const count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(handle, i), at = gl.getUniformLocation(handle, info.name);
      if (!at) continue; // a member of the frame block
      const name = info.name.replace(/\[0\]$/, '');
      this.locations[name] = [at, info.type, info.size];
      if (name in UNITS) gl.uniform1i(at, UNITS[name]);
    }
    const block = gl.getUniformBlockIndex(handle, 'Frame');
    if (block !== gl.INVALID_INDEX) gl.uniformBlockBinding(handle, block, 0);
  }

  use(values) {
    if (!this.locations) this.finish();
    const { gl } = this;
    gl.useProgram(this.handle);
    for (const name in values) {
      const slot = this.locations[name];
      if (!slot) continue;
      const [at, type, size] = slot, v = values[name];
      if (type === gl.FLOAT) size > 1 ? gl.uniform1fv(at, v) : gl.uniform1f(at, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
      else if (type === gl.FLOAT_VEC4) gl.uniform4fv(at, v);
      else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, v);
      else gl.uniform1i(at, v);
    }
    return this;
  }
}

/** Per-frame values shared by every program, as vec4 slots in a std140 block. */
export class FrameBlock {
  constructor(gl, fields) {
    this.gl = gl;
    this.slots = {};
    let size = 0;
    const lines = fields.map(([name, type, count = 1]) => {
      this.slots[name] = size;
      size += (type === 'mat4' ? 16 : 4) * count;
      return `  ${type} ${name}${count > 1 ? `[${count}]` : ''};`;
    });
    this.data = new Float32Array(size);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.buffer);
    gl.bufferData(gl.UNIFORM_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.buffer);
    chunk('frame', `layout(std140) uniform Frame {\n${lines.join('\n')}\n};`);
  }

  set(name, values, index = 0) { this.data.set(values, this.slots[name] + index * 4); }

  upload() {
    this.gl.bindBuffer(this.gl.UNIFORM_BUFFER, this.buffer);
    this.gl.bufferSubData(this.gl.UNIFORM_BUFFER, 0, this.data);
  }
}

const formats = gl => ({
  rgba8: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
  r16f: [gl.R16F, gl.RED, gl.FLOAT],
  rgba16f: [gl.RGBA16F, gl.RGBA, gl.FLOAT],
  depth: [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT],
});

export function createTexture(gl, { w, h, format = 'rgba8', data = null, filter = 'linear', wrap = 'clamp', mips = false }) {
  const [internal, layout, type] = formats(gl)[format], texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + UNITS.uSource);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, internal, w, h);
  if (data) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, layout, type, data);
  const mode = filter === 'nearest' ? gl.NEAREST : gl.LINEAR, edge = wrap === 'repeat' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : mode);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mode);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, edge);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, edge);
  Object.assign(texture, { w, h, layout, type, mips });
  return texture;
}

/** Rewrites a rectangle of a texture from an array that covers all of it. */
export function updateTexture(gl, texture, data, [x, y, w, h] = [0, 0, texture.w, texture.h]) {
  gl.activeTexture(gl.TEXTURE0 + UNITS.uSource);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH, texture.w);
  gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x);
  gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, texture.layout, texture.type, data);
  for (const key of [gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS]) gl.pixelStorei(key, 0);
}

export function bindTexture(gl, name, texture) {
  gl.activeTexture(gl.TEXTURE0 + UNITS[name]);
  gl.bindTexture(gl.TEXTURE_2D, texture);
}

export function buildMips(gl, texture, anisotropy = 0) {
  gl.activeTexture(gl.TEXTURE0 + UNITS.uSource);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.generateMipmap(gl.TEXTURE_2D);
  const ext = anisotropy && gl.getExtension('EXT_texture_filter_anisotropic');
  if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(anisotropy, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}

/** Colour textures plus an optional depth texture. With `samples` it draws multisampled and `resolve()` fills the textures. */
export class Target {
  constructor(gl, options) {
    Object.assign(this, { gl, color: [], depth: null, ...options, options });
    this.build();
  }

  build() {
    const { gl, options, w, h } = this;
    const samples = Math.min(options.samples || 0, gl.getParameter(gl.MAX_SAMPLES));
    this.color = (options.color || []).map(format => createTexture(gl, { w, h, format, wrap: options.wrap, mips: options.mips, filter: options.filter }));
    this.depth = options.depth ? createTexture(gl, { w, h, format: 'depth', filter: 'nearest' }) : null;
    this.fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    const slots = this.color.map((texture, i) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
      return gl.COLOR_ATTACHMENT0 + i;
    });
    if (this.depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.depth, 0);
    gl.drawBuffers(slots.length ? slots : [gl.NONE]);
    const state = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (state !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) throw new Error(`Render target ${w}×${h} is incomplete (0x${state.toString(16)})`);
    this.smooth = null;
    if (samples > 1) {
      const buffers = [...this.color, this.depth].filter(Boolean).map(() => gl.createRenderbuffer());
      this.smooth = { fbo: gl.createFramebuffer(), buffers };
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.smooth.fbo);
      buffers.forEach((buffer, i) => {
        const isDepth = i === this.color.length;
        gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, isDepth ? gl.DEPTH_COMPONENT24 : gl.RGBA8, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, isDepth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0 + i, gl.RENDERBUFFER, buffer);
      });
      gl.drawBuffers(slots);
    }
  }

  bind() {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.smooth ? this.smooth.fbo : this.fbo);
    this.gl.viewport(0, 0, this.w, this.h);
  }

  resolve() {
    if (!this.smooth) return;
    const { gl, w, h } = this, count = this.color.length;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.smooth.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
    for (let i = 0; i < count; i++) {
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.drawBuffers(Array.from({ length: count }, (_, k) => (k === i ? gl.COLOR_ATTACHMENT0 + k : gl.NONE)));
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | (i || !this.depth ? 0 : gl.DEPTH_BUFFER_BIT), gl.NEAREST);
    }
    gl.drawBuffers(Array.from({ length: count }, (_, k) => gl.COLOR_ATTACHMENT0 + k));
  }

  resize(w, h, samples = this.options.samples) {
    if (this.w === w && this.h === h && this.options.samples === samples) return false;
    this.dispose();
    this.options = { ...this.options, samples };
    Object.assign(this, { w, h });
    this.build();
    return true;
  }

  dispose() {
    const { gl } = this;
    for (const texture of [...this.color, this.depth]) if (texture) gl.deleteTexture(texture);
    gl.deleteFramebuffer(this.fbo);
    if (this.smooth) {
      this.smooth.buffers.forEach(buffer => gl.deleteRenderbuffer(buffer));
      gl.deleteFramebuffer(this.smooth.fbo);
    }
  }
}

/** Vertex array from interleaved or separate float buffers. `instanced` attributes advance once per instance. */
export function createMesh(gl, { attributes, index }) {
  const vao = gl.createVertexArray(), buffers = [];
  gl.bindVertexArray(vao);
  for (const { data, layout, instanced = false, usage = gl.STATIC_DRAW } of attributes) {
    const buffer = gl.createBuffer(), stride = layout.reduce((sum, [, size]) => sum + size, 0) * 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    let offset = 0;
    for (const [slot, size] of layout) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, stride, offset);
      if (instanced) gl.vertexAttribDivisor(slot, 1);
      offset += size * 4;
    }
    buffers.push(buffer);
  }
  if (index) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return { vao, buffers, count: index ? index.length : 0, type: index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
}

export function state(gl, { depth = true, write = true, cull = true, blend = false, offset = null } = {}) {
  depth ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST);
  cull ? gl.enable(gl.CULL_FACE) : gl.disable(gl.CULL_FACE);
  blend ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND);
  if (blend) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (offset) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(...offset); } else gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.depthMask(write);
  gl.depthFunc(gl.LEQUAL);
}

// Lies on the far plane, so a depth test keeps only what nothing else has covered.
export const SCREEN_VS = `
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(vUv * 2. - 1., 1., 1.);
}`;

let emptyVao = null, emptyOwner = null;
/** One triangle that covers the target. */
export function drawScreen(gl) {
  if (emptyOwner !== gl) [emptyVao, emptyOwner] = [gl.createVertexArray(), gl];
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
