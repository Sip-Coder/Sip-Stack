import * as T from 'three';

// Shared fibre shading for every studio hair surface. Hair is a bundle of
// cylinders, so its highlight follows the strand tangent rather than the
// surface normal. Two shifted lobes stand in for the Marschner R and TRT
// paths: a narrow, nearly white primary reflection set toward the root and
// a wider, hair-tinted secondary set toward the tip. A root-to-tip ramp
// darkens hair where it leaves the scalp and warms the ends, and a thin
// transmission term lights flyaways when the key sits behind the head.
//
// References (ideas only, no code or assets copied):
//   Kajiya & Kay 1989, "Rendering fur with three dimensional textures"
//   Marschner et al. 2003, "Light scattering from human hair fibers"
//   Scheuermann 2004, "Practical Real-Time Hair Rendering and Shading"

// Coarse pointers and small memories mark phones and small tablets. They
// keep the shading but grow fewer strands.
export function hairTier() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const memory = typeof navigator !== 'undefined' ? navigator.deviceMemory : undefined;
  return coarse || (memory && memory <= 4) ? 'low' : 'high';
}

const shift = (t, n, s) => `normalize(${t}+${n}*${s})`;
const lobe = (t, h, e) => `pow(sqrt(max(0.,1.-pow(dot(${t},${h}),2.))),${e})`;

// Adds the fibre highlight to a compiled shader. `tangent` is a GLSL vec3
// expression in view space, `along` a float from 0 at the root to 1 at the
// tip, `mask` a float hair coverage, and `tint` the hair colour.
export function fibreLight({tangent, along, mask = '1.', tint = 'diffuseColor.rgb', gain = '1.', varyings = ''} = {}) {
  return {
    varyings,
    fragment: `
      {
        float hairMask=${mask};
        if(hairMask>.002) {
          vec3 hairT=normalize(${tangent});
          vec3 hairV=normalize(vViewPosition);
          vec3 hairN=normalize(normal);
          float hairU=clamp(${along},0.,1.);
          vec3 hairTint=${tint};
          float hairGain=${gain};
          float hairLuma=dot(hairTint,vec3(.24,.67,.09));
          // Darker, cooler roots and warmer, lighter tips. The ramp is
          // strong enough to read at portrait distance without recolouring
          // the groom.
          diffuseColor.rgb*=mix(vec3(.76,.73,.71),vec3(1.07,1.035,1.005),smoothstep(0.,.7,hairU));
          vec3 fibreLight=vec3(0.);
          #if NUM_DIR_LIGHTS > 0
          for(int li=0;li<NUM_DIR_LIGHTS;li++) {
            vec3 hairL=directionalLights[li].direction;
            vec3 hairH=normalize(hairL+hairV);
            float facing=clamp(dot(hairN,hairL)*.5+.5,0.,1.);
            // Per-fragment jitter breaks the highlight into fibres.
            float jitter=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
            vec3 primaryT=${shift('hairT', 'hairN', '-.085+jitter*.05')};
            vec3 secondaryT=${shift('hairT', 'hairN', '.11+jitter*.06')};
            float primary=${lobe('primaryT', 'hairH', '78.')};
            float secondary=${lobe('secondaryT', 'hairH', '17.')};
            // Transmission: light behind the head glows through thin edges.
            float behind=pow(clamp(dot(hairV,-hairL),0.,1.),3.)*pow(1.-abs(dot(hairN,hairV)),1.5);
            vec3 lamp=directionalLights[li].color;
            // A white primary on near-black hair reads as silver. Dark
            // grooms keep a tinted band, lifted enough to show at portrait
            // distance. Lighter hair can carry a paler one.
            vec3 primaryTint=mix(hairTint*2.15+vec3(.045,.032,.022),vec3(.96,.94,.9),smoothstep(.03,.22,hairLuma));
            float primaryLift=mix(.5,.82,smoothstep(.025,.24,hairLuma));
            fibreLight+=lamp*(primaryTint*primary*primaryLift*facing
              +hairTint*secondary*.92*(.4+.6*facing)
              +hairTint*behind*.46);
          }
          #endif
          // Soft sky sheen keeps the crown from going flat between lobes.
          float skySheen=${lobe('hairT', 'normalize(hairV+vec3(0.,1.,.2))', '9.')};
          fibreLight+=vec3(.07,.066,.06)*skySheen;
          outgoingLight+=fibreLight*hairMask*hairGain;
        }
      }
    `
  };
}

// Patch any lit material whose geometry carries a `strandTangent`
// attribute (and optionally `strandRoot`, 0 root to 1 tip).
export function fibreMaterial(material, {gain = 1, key = 'fibre'} = {}) {
  const prior = material.onBeforeCompile, priorKey = material.customProgramCacheKey();
  material.customProgramCacheKey = () => priorKey + '|hair-' + key;
  material.onBeforeCompile = (shader, renderer) => {
    prior.call(material, shader, renderer);
    const light = fibreLight({tangent: 'vStrandTangent', along: 'vStrandRoot', gain: gain.toFixed(3)});
    shader.vertexShader = 'attribute vec3 strandTangent; attribute float strandRoot;\nvarying vec3 vStrandTangent; varying float vStrandRoot;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_SKINNING
        vStrandTangent=mat3(modelViewMatrix)*mat3(skinMatrix)*strandTangent;
      #else
        vStrandTangent=normalMatrix*strandTangent;
      #endif
        vStrandRoot=strandRoot;`);
    shader.fragmentShader = 'varying vec3 vStrandTangent; varying float vStrandRoot;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', light.fragment + '\n#include <opaque_fragment>');
  };
  return material;
}

// Fill strandTangent and strandRoot for a ribbon strip whose vertices come
// in left/right pairs along each strand. Root vertices are those whose two
// sides coincide or that start a new strip in the index buffer.
export function ribbonTangents(geometry) {
  const p = geometry.attributes.position, index = geometry.index;
  const count = p.count;
  const tangent = new Float32Array(count * 3), root = new Float32Array(count);
  const centre = i => [(p.getX(2*i)+p.getX(2*i+1))/2, (p.getY(2*i)+p.getY(2*i+1))/2, (p.getZ(2*i)+p.getZ(2*i+1))/2];
  const pairs = count >> 1;
  // A pair starts a strand when no earlier triangle links it backward.
  const start = new Uint8Array(pairs).fill(1);
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i) >> 1, b = index.getX(i+1) >> 1, c = index.getX(i+2) >> 1;
      for (const [x, y] of [[a,b],[b,c],[c,a]]) if (y === x + 1) start[y] = 0;
    }
  }
  let begin = 0;
  for (let i = 0; i < pairs; i++) {
    if (start[i]) begin = i;
    let end = i;
    while (end + 1 < pairs && !start[end+1]) end++;
    const a = centre(Math.max(begin, i-1)), b = centre(Math.min(end, i+1));
    let tx = b[0]-a[0], ty = b[1]-a[1], tz = b[2]-a[2];
    const len = Math.hypot(tx, ty, tz) || 1;
    tx /= len; ty /= len; tz /= len;
    const u = end > begin ? (i-begin)/(end-begin) : 0;
    for (const k of [2*i, 2*i+1]) {
      tangent[3*k] = tx; tangent[3*k+1] = ty; tangent[3*k+2] = tz; root[k] = u;
    }
  }
  const set = (name, array, size) => {
    const existing = geometry.attributes[name];
    if (existing && existing.array.length === array.length) { existing.array.set(array); existing.needsUpdate = true; }
    else geometry.setAttribute(name, new T.BufferAttribute(array, size).setUsage(p.usage));
  };
  set('strandTangent', tangent, 3);
  set('strandRoot', root, 1);
}

// Strand direction on a sculpted hair shell. Each vertex follows the
// surface toward the crown or the tip, whichever neighbour continues the
// local flow, and strandRoot is the height from the lowest hairline.
export function shellTangents(geometry, along = 'y') {
  const p = geometry.attributes.position, nrm = geometry.attributes.normal;
  const count = p.count;
  const tangent = new Float32Array(count * 3), root = new Float32Array(count);
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < count; i++) {
    const y = along === 'y' ? p.getY(i) : p.getZ(i);
    if (y < min) min = y;
    if (y > max) max = y;
  }
  const span = Math.max(1e-5, max - min);
  const axis = along === 'y' ? [0, 1, 0] : [0, 0, 1];
  for (let i = 0; i < count; i++) {
    let nx = nrm ? nrm.getX(i) : 0, ny = nrm ? nrm.getY(i) : 1, nz = nrm ? nrm.getZ(i) : 0;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    // Project the chosen axis onto the tangent plane.
    const d = axis[0]*nx + axis[1]*ny + axis[2]*nz;
    let tx = axis[0] - nx*d, ty = axis[1] - ny*d, tz = axis[2] - nz*d;
    const tl = Math.hypot(tx, ty, tz);
    if (tl < 1e-5) { tx = 1; ty = 0; tz = 0; }
    else { tx /= tl; ty /= tl; tz /= tl; }
    tangent[3*i] = tx; tangent[3*i+1] = ty; tangent[3*i+2] = tz;
    const y = along === 'y' ? p.getY(i) : p.getZ(i);
    root[i] = (y - min) / span;
  }
  geometry.setAttribute('strandTangent', new T.BufferAttribute(tangent, 3));
  geometry.setAttribute('strandRoot', new T.BufferAttribute(root, 1));
}
