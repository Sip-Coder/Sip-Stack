import * as T from 'three';

// Shared fibre shading for every studio hair surface. Hair is a bundle of
// cylinders, so its highlight follows the strand tangent rather than the
// surface normal. Two shifted lobes stand in for the Marschner R and TRT
// paths. Both lobes take the hair's own colour, so a dark groom gets a
// dark warm band and never a white or blond one. A root-to-tip ramp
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
const lobe = (t, h, e) => `pow(sqrt(max(0.,1.-pow(abs(dot(${t},${h})),2.))),${e})`;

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
          vec3 strand=${tangent};
          vec3 hairT=strand*inversesqrt(max(dot(strand,strand),1.e-12));
          vec3 hairV=normalize(vViewPosition);
          vec3 hairN=normalize(normal);
          float hairU=clamp(${along},0.,1.);
          vec3 hairTint=${tint};
          float hairGain=${gain};
          float hairLuma=dot(hairTint,vec3(.24,.67,.09));
          // Darker roots and slightly warmer tips. The tip stays close to
          // the groom's own value so dark hair does not lift toward blond.
          diffuseColor.rgb*=mix(vec3(.84,.82,.80),vec3(1.012,1.0,.986),smoothstep(0.,.68,hairU));
          vec3 fibreLight=vec3(0.);
          #if NUM_DIR_LIGHTS > 0
          float jitter=vFibreOffset;
          for(int li=0;li<NUM_DIR_LIGHTS;li++) {
            vec3 hairL=directionalLights[li].direction;
            vec3 hairH=normalize(hairL+hairV);
            float facing=clamp(dot(hairN,hairL)*.5+.5,0.,1.);
            vec3 primaryT=${shift('hairT', 'hairN', '-.085+jitter*.05')};
            vec3 secondaryT=${shift('hairT', 'hairN', '.11+jitter*.06')};
            // Narrower lobes. The intensity stays low so the band reads as
            // the same hair catching light, not a pale stripe.
            float primary=${lobe('primaryT', 'hairH', '128.')};
            float secondary=${lobe('secondaryT', 'hairH', '34.')};
            // Transmission: light behind the head glows through thin edges.
            float behind=pow(clamp(dot(hairV,-hairL),0.,1.),3.)*pow(max(0.,1.-abs(dot(hairN,hairV))),1.5);
            vec3 lamp=directionalLights[li].color;
            vec3 primaryTint=hairTint*1.12;
            float primaryLift=mix(.14,.22,smoothstep(.04,.42,hairLuma));
            fibreLight+=lamp*(primaryTint*primary*primaryLift*facing
              +hairTint*secondary*.26*(.42+.58*facing)
              +hairTint*behind*.22);
          }
          #endif
          // Soft sky sheen keeps the crown from going flat between lobes.
          // It follows the hair colour, so grey and dark grooms stay put.
          float skySheen=${lobe('hairT', 'normalize(hairV+vec3(0.,1.,.2))', '16.')};
          fibreLight+=hairTint*.045*skySheen;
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
    shader.vertexShader = 'attribute vec3 strandTangent; attribute float strandRoot;\nvarying vec3 vStrandTangent; varying float vStrandRoot, vFibreOffset;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_SKINNING
        vStrandTangent=mat3(modelViewMatrix)*mat3(skinMatrix)*strandTangent;
      #else
        vStrandTangent=normalMatrix*strandTangent;
      #endif
        // Anchor both sides of each fibre to the same highlight. Screen
        // coordinates would make the hair sparkle whenever the camera pans.
        vFibreOffset=fract(float(gl_VertexID/2)*.61803399)-.5;
        vStrandRoot=strandRoot;`);
    shader.fragmentShader = 'varying vec3 vStrandTangent; varying float vStrandRoot, vFibreOffset;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', light.fragment + '\n#include <opaque_fragment>');
  };
  return material;
}

// Posed campus hair changes every frame but strip connectivity is constant.
// Cache the two neighbouring pair indices and upload root distances once.
const strips=new WeakMap();
export function ribbonTangents(geometry) {
  const {position:p}=geometry.attributes, index=geometry.index;
  const count=p.count, pairs=count/2;
  let strip=strips.get(geometry);
  if(!strip || strip.count!==count || strip.index!==index || strip.version!==index?.version){
    const prev=new Uint32Array(pairs), next=new Uint32Array(pairs);
    const root=new Float32Array(count);
    for(let i=0;i<pairs;i++)prev[i]=next[i]=i;
    // Either triangle winding is valid. Never cross a break between strips.
    if(index)for(let i=0;i<index.count;i+=3){
      const a=index.getX(i)>>1,b=index.getX(i+1)>>1,c=index.getX(i+2)>>1;
      const lo=Math.min(a,b,c), hi=Math.max(a,b,c);
      if(hi===lo+1){next[lo]=hi;prev[hi]=lo}
    }
    for(let begin=0;begin<pairs;){
      let end=begin;
      while(next[end]!==end)end++;
      const span=Math.max(1,end-begin);
      for(let i=begin;i<=end;i++)root[2*i]=root[2*i+1]=(i-begin)/span;
      begin=end+1;
    }
    const tangent=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(p.usage);
    geometry.setAttribute('strandRoot',new T.BufferAttribute(root,1));
    geometry.setAttribute('strandTangent',tangent);
    strip={prev,next,count,index,version:index?.version,tangent};
    strips.set(geometry,strip);
  }
  const {prev,next,tangent}=strip;
  for(let i=0;i<pairs;i++){
    const a=2*prev[i],b=2*next[i];
    const x=p.getX(b)+p.getX(b+1)-p.getX(a)-p.getX(a+1);
    const y=p.getY(b)+p.getY(b+1)-p.getY(a)-p.getY(a+1);
    const z=p.getZ(b)+p.getZ(b+1)-p.getZ(a)-p.getZ(a+1);
    const inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
    tangent.setXYZ(2*i,x*inv,y*inv,z*inv);
    tangent.setXYZ(2*i+1,x*inv,y*inv,z*inv);
  }
  tangent.needsUpdate=true;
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
