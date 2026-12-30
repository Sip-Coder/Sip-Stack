import {microSurface, skinLUT, skinFine, grainUniform, relief, scatter} from './micro-surface.js';
import * as T from 'three';

const palettes = {
  lagoon: new T.Color('#227b77'), terracotta: new T.Color('#b55c39'), indigo: new T.Color('#575185')
};

// The first five indices share the Village worker's tissue convention.
const surfaces = ['skin','cloth','leather','hair','eye','metal','plumage','fur','water','stone','mixed','wood','clay'];
function profile(row, node, mat) {
  if (row.kind === 'Sculpture') return mat.userData.medium || 'stone';
  if (row.kind === 'Wildlife') {
    if (/seal|ray|trout|salmon|koi|fish/i.test(row.name) && !/kingfisher/i.test(row.name)) return 'water';
    if (/bird|kingfisher|finch|swallow|swan|mallard|duck|goose|gull|fly|bee|monarch/i.test(row.name)) return 'plumage';
    return 'fur';
  }
  const finish = mat.userData.surfaceDetail?.kind;
  if (['cotton','wool','silk'].includes(finish)) return 'cloth';
  if (['gold','metal'].includes(finish)) return 'metal';
  if (finish === 'skin' || finish === 'hair') return finish;
  if (finish === 'leather') return 'leather';
  if (row.kind === 'Robot' || mat.metalness > .32) return 'metal';
  const label = (node.name || node.parent?.name || '') + ' ' + mat.name;
  const sketch = mat.userData.blueprintId;
  if (['skin','flush','lips','mouth'].includes(sketch)) return 'skin';
  if (['pupil','sclera'].includes(sketch)) return 'eye';
  if (/iris|eye\b/i.test(label)) return 'eye';
  if (/hair|brow/i.test(label)) return 'hair';
  if (/nasal|auricle|eyelid|closed lid|skin|hand|smile|face|sippy-head/i.test(label)) return 'skin';
  if (/boot|shoe|backpack|pouch|satchel/i.test(label)) return 'leather';
  if (row.tab === 'Heroes' || /fabric|cloth/i.test(label)) return 'cloth';
  return 'mixed';
}

// Antialias individual threads in object space. The sampled width grows at
// shallow angles or long range, leaving just the broader colour and sheen.
const finish = /* glsl */`
uniform vec2 labResponse;
uniform vec3 labDye;
uniform float labType;
uniform float labCut;
#ifdef LAB_LABELED
varying float labSurface;
#endif
#ifdef LAB_VILLAGE
uniform vec4 labShirt;
#endif
varying vec3 labPoint;
float labLine(float x) {
  return sin(x)*(1.0-smoothstep(0.6,3.15,fwidth(x)));
}
float labSpeck(vec2 uv) {
  vec3 cell=fract(floor(uv).xyx*vec3(.173,.113,.159));
  cell+=dot(cell,cell.zyx+29.32);
  return (fract((cell.x+cell.y)*cell.z)-.5)*(1.-smoothstep(.35,1.2,length(fwidth(uv))));
}
`;
const pattern = /* glsl */`
float labKind=labType;
vec2 labUV=labPoint.xy+vec2(.58,-.36)*labPoint.z;
#ifdef LAB_CAMPUS
  // Preserve the authored shirt panels, apron crests, and facial UVs.
  if (cloth.z>.5) {
    labKind=cloth.z>9.5?2.:1.;
    labUV=cloth.xy;
  } else if (cloth.z<-.5) {
    labKind=cloth.z < -1.5?4.:0.;
  }
  #ifdef LAB_CAMPUS_HAIR
    if (campusLock.z>.5) labKind=3.;
  #endif
#elif defined(LAB_LABELED)
  labKind = floor(labSurface+.5);
#elif defined(LAB_VILLAGE)
  labKind=floor(substance+.5);
#endif
vec3 labInk=diffuseColor.rgb;
float labValue=dot(labInk,vec3(.24,.67,.09));
#ifdef LAB_MUSEUM
  // Weave on the cut pieces, so the thread follows the fabric through
  // every bend. Distinct finishes for each cut, with no painted-on belt.
  if (labKind>10.5) {
    vec3 cm=labPoint*100.;
    float warp=cm.x+.47*cm.z;
    float weft=cm.y+.11*cm.z;
    float pick=0.;
    if (labKind==12.) {
      pick=.17*labLine(10.8*warp)+.047*labLine(16.*weft);
    } else if (labCut==0.) {
      // Broken twill on the pea coat.
      pick=.126*labLine(4.7*weft+3.3*abs(sin(warp*1.18)));
    } else if (labCut==1.) {
      pick=.072*labLine(8.1*warp-2.*weft);
    } else if (labCut==2.) {
      // Two alternating courses of knitted ribs.
      pick=.118*labLine(3.82*warp+.62*sin(weft*2.9))+.064*labLine(6.*weft+3.*abs(cos(warp*1.91)));
    } else if (labCut==3.) {
      float stripe=labLine(3.4*warp);
      pick=.15*stripe+.052*labLine(6.8*warp);
    } else if (labCut==4.) {
      pick=.074*labLine((warp+weft*.72)*7.6);
    } else {
      pick=.058*labLine(10.3*warp)*labLine(8.7*weft);
    }
    labInk*=1.+labResponse.x*pick;
    labKind=1.;
  }
#endif
if (labKind>9.5 && labKind<10.5) {
  // Baked visitor / tour buffers lack clothing IDs. Keep warm skin and
  // dark hair pigments out of the dye pass, even on a combined mesh.
  bool warm=labInk.r>labInk.g*1.23 && labInk.g>labInk.b*1.14;
  bool ochre=labInk.b<.15*labInk.g;
  labKind=warm && !ochre ? (labValue<.067?3.:0.) : (labValue<.018?3.:1.);
}
#ifdef LAB_VILLAGE
  // The apron shares the shirt triangles. Skip this painted finish on
  // the separately tailored waistcoat and the garments it covers.
  float labX=abs(labPoint.x), labY=labPoint.y;
  vec2 labAA=clamp(fwidth(labPoint.xy),.0003,.006);
  vec2 labButton=vec2(labX,mod(labY-1.034,.065)-.0325);
  float labStud=1.-smoothstep(.005,.005+labAA.x,length(labButton));
  if(labKind==1. && labShirt.w>=0. && labPoint.z>.025 && labY>1.017 && labY<1.465 && labX<.205) {
    float join=1.-smoothstep(.14,.19,labX);
    if(labShirt.w>0.) {
      float edge=min(.12-.04*smoothstep(1.,1.35,labY)-labX,1.338-labY);
      float strap=labY>1.335 ? 1.-smoothstep(.011,.014,abs(labX-.067)) : 0.;
      float panel=max(smoothstep(-labAA.y,labAA.y,edge),strap);
      labInk=mix(labInk,mix(labShirt.rgb,vec3(.041,.131,.126),panel),join);
      float piping=1.-smoothstep(.001,.003+labAA.y,abs(edge-.005));
      labInk+=join*piping*vec3(.16,.104,.049);
      labStud=0.;
    }
    float facing=1.-smoothstep(.008,.011,labX);
    labInk*=1.-.25*facing;
    float pocket=max(abs(labPoint.x-.076)-.039,abs(labY-1.232)-.044);
    float thread=1.-smoothstep(.0007,.0012+labAA.x,abs(pocket));
    labInk+=thread*vec3(.08,.05,.025);
    labInk=mix(labInk,vec3(.69,.43,.17),labStud);
  }
#endif
float labGrain=labSpeck(labUV*410.);
float labDetail=labResponse.x;
float labGloss=labResponse.y;
float labTint=0.;
float labSatin=0.;
float labPattern=0.;
if (labKind<.5) {
  labPattern=.058*labGrain;
  labInk*=vec3(1.008,.996,.986);
} else if (labKind<1.5) {
  float yarn=labLine(labUV.x*1160.)*labLine(labUV.y*1740.);
  float twill=labLine((labUV.x+labUV.y*.63)*462.);
  labPattern=.057*yarn+.017*twill+.052*labGrain;
  labTint=.78;
  labSatin=.13;
} else if (labKind<2.5) {
  labPattern=.17*labGrain+.026*labLine((labUV.x-labUV.y)*290.);
  labTint=.16;
  labSatin=.28;
} else if (labKind<3.5) {
  float arc=labPoint.x+.34*labPoint.z+.027*sin(14.*labPoint.y+labPoint.x*9.);
  #ifndef LAB_CAMPUS_HAIR
    labPattern=.115*labLine(1550.*arc)+.067*labLine(430.*arc);
  #endif
  labSatin=.25;
} else if (labKind<4.5) {
  labSatin=.29;
} else if (labKind<5.5) {
  labPattern=.074*labLine(labUV.y*1620.)+.048*labGrain;
  labSatin=.53;
  labTint=.45;
} else if (labKind<6.5) {
  float barb=labUV.y+.28*abs(labUV.x)+.05*sin(13.*labUV.x);
  labPattern=.116*labLine(485.*barb)+.058*labLine(116.*barb);
  labSatin=.28;
  labTint=.45;
} else if (labKind<7.5) {
  float fibre=labUV.x+.038*sin(labUV.y*15.+labPoint.z*4.);
  labPattern=.093*labLine(fibre*920.)+.155*labGrain+.054*labLine(fibre*184.);
  labSatin=.17;
  labTint=.22;
} else if (labKind<8.5) {
  labPattern=.10*labLine((labUV.x+labUV.y)*222.)*labLine((labUV.x-labUV.y)*222.);
  labSatin=.49;
  labTint=.36;
} else if (labKind>11.5) {
  labPattern=.22*labGrain+.042*labSpeck(labUV*138.);
  labSatin=.16;
  labTint=.31;
} else if (labKind>10.5) {
  float ring=labUV.x+.013*sin(22.*labPoint.y)+.025*sin(13.*labPoint.z);
  labPattern=.058*labLine(ring*234.)+.06*labLine(ring*489.)+.075*labGrain;
  labSatin=.23;
  labTint=.31;
} else {
  float vein=sin(36.*labUV.y+4.*sin(labUV.x*9.)+1.3*sin(labPoint.z*18.));
  labPattern=.064*vein+.158*labGrain-.08*smoothstep(.82,.99,vein);
  labSatin=.13;
  labTint=.37;
}
if (labDye.r>=0.) {
  // Retain painted shadows, light thread and dark insets when re-dyeing.
  labValue=dot(labInk,vec3(.24,.67,.09));
  float weight=labTint*smoothstep(.009,.06,labValue)*(1.-smoothstep(.50,.86,labValue));
  vec3 hue=labDye/dot(labDye,vec3(.24,.67,.09));
  labInk=mix(labInk,hue*labValue,weight);
}
diffuseColor.rgb=labInk*(1.+labDetail*labPattern);
`;

const reflectance = /* glsl */`
float labRim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
vec3 labEdge=labKind<.5?vec3(1.,.51,.29):vec3(.85,.93,1.);
float labBand=smoothstep(.47,.89,labRim);
float labStrength=labKind<.5?.038:labSatin;
vec3 labBounce=sqrt(max(outgoingLight,vec3(0.)))*labEdge;
outgoingLight+=labBounce*labGloss*labStrength*(.14+.78*labBand);
`;

// Fold the human explorers’ high, square yokes down over the deltoids.
// Work after skinning in the moving chest frame so the shirt, jacket,
// shoulder tabs and straps all follow the same curve. Keep the head free.
const drape = /* glsl */`
  // Move the vertex itself so projection, shadow coordinates and depth
  // describe the same shoulder. The cuff and the forearm stay independent.
  vec3 atSeam = (modelMatrix * vec4(transformed,1.)).xyz - labYoke[3].xyz;
  vec3 local = (atSeam * mat3(labYoke)) / dot(labYoke[1].xyz,labYoke[1].xyz);
  float rise = smoothstep(.065,.191,local.y)*(1.-smoothstep(.218,.267,local.y));
  float curve = smoothstep(.025,.138,abs(local.x));
  float width = 1.-smoothstep(.134,.18,abs(local.x));
  float drop = (.003+.024*curve)*rise*width;
  transformed -= inverse(mat3(modelMatrix))*labYoke[1].xyz*drop;
`;

function shoulderFit(shader,yoke) {
  shader.uniforms.labYoke={value:yoke};
  shader.vertexShader='uniform mat4 labYoke;\n'+shader.vertexShader.replace(
    '#include <project_vertex>',drape+'\n#include <project_vertex>'
  );
}

function bakeSkinMap(node, actor) {
  const geometry = node.geometry;
  if (geometry.attributes.labSkin) return;
  const pos = geometry.attributes.labRest || geometry.attributes.position;
  const n = pos.count, data = new Float32Array(n * 4);
  const v = new T.Vector3(), actorH = Math.max(actor.max.y - actor.min.y, 1e-4);
  node.updateWorldMatrix(true, false);
  const mesh = new T.Box3();
  for (let i = 0; i < n; i++) mesh.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld));
  const mc = mesh.getCenter(new T.Vector3()), ms = mesh.getSize(new T.Vector3());
  const invX = 1 / Math.max(ms.x * .5, 1e-4), invZ = 1 / Math.max(ms.z * .5, 1e-4);
  const facial = ms.y < actorH * .28;
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld);
    const lx = (v.x - mc.x) * invX, lz = (v.z - mc.z) * invZ;
    const fromTop = (actor.max.y - v.y) / actorH;
    const head = facial ? 1 : 1 - T.MathUtils.smoothstep(fromTop, .30, .38);
    const band = facial ? (v.y - mesh.min.y) / Math.max(ms.y, 1e-4) : 1 - fromTop / .36;
    const ear = head * T.MathUtils.smoothstep(Math.abs(lx), .58, .86);
    const nose = head * (1 - T.MathUtils.smoothstep(Math.abs(lx), .10, .28)) * T.MathUtils.smoothstep(lz, .18, .55)
      * (1 - Math.min(1, Math.abs(band - .42) / .16));
    const cheek = head * T.MathUtils.smoothstep(Math.abs(lx), .22, .40) * (1 - T.MathUtils.smoothstep(Math.abs(lx), .62, .82))
      * T.MathUtils.smoothstep(lz, .02, .38) * (1 - Math.min(1, Math.abs(band - .48) / .18));
    data[i * 4] = cheek;
    data[i * 4 + 1] = nose;
    data[i * 4 + 2] = ear;
    data[i * 4 + 3] = Math.max(ear, nose * .75);
  }
  geometry.setAttribute('labSkin', new T.BufferAttribute(data, 4));
}

function upgrade(source, geometry, uniforms, kind, fixed, scale, yoke) {
  // The campus swallows and pond fish have painted faces without normals.
  // Derive the face normals in the fragment shader for animated geometry.
  const base = source.isMeshBasicMaterial
    ? new T.MeshStandardMaterial({
      color:source.color, map:source.map, side:source.side, vertexColors:source.vertexColors,
      transparent:source.transparent, opacity:source.opacity, alphaTest:source.alphaTest,
      flatShading:!geometry.attributes.normal, roughness:.6
    })
    : source.clone();
  const marker = geometry.attributes.astraSurface ? 'LAB_LABELED' : geometry.attributes.stitch ? 'LAB_CAMPUS' : geometry.attributes.tissue ? 'LAB_VILLAGE' : '';
  const mapped = !!geometry.attributes.labSkin;
  const position = fixed ? 'labRest' : 'position';
  const original = source.customProgramCacheKey();
  const grain=relief('labUV','labDetail','float(labKind<.5)','float(labKind==1.)','float(labKind==2.)');
  base.customProgramCacheKey = () => [original, 'lab-4', marker, position, source.userData.cut != null,!!yoke,mapped].join('|');
  base.onBeforeCompile = (shader, renderer) => {
    source.onBeforeCompile(shader, renderer);
    if (yoke) shoulderFit(shader,yoke);
    // The background crowd carries the same tissue IDs as a full worker.
    // Its simpler material does not forward them to the fragment shader.
    if (marker === 'LAB_VILLAGE' && !source.isMeshPhysicalMaterial) {
      shader.vertexShader = 'attribute float tissue; varying float substance;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsubstance=tissue;');
      shader.fragmentShader = 'varying float substance;\n' + shader.fragmentShader;
    }
    if (marker === 'LAB_LABELED') {
      shader.vertexShader = 'attribute float astraSurface; varying float labSurface;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlabSurface=astraSurface;');
    }
    Object.assign(shader.uniforms, uniforms, {
      labType:{value:surfaces.indexOf(kind)}, labCut:{value:source.userData.cut ?? 0}, labScale:{value:scale}
    });
    shader.vertexShader = (fixed ? 'attribute vec3 labRest;\n' : '') +
      (mapped ? 'attribute vec4 labSkin; varying vec4 vLabSkin;\n' : '') +
      'varying vec3 labPoint; uniform float labScale;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', `#include <begin_vertex>\nlabPoint=${position}*labScale;` +
          (mapped ? '\nvLabSkin=labSkin;' : '')
      );
    shader.fragmentShader = (source.userData.cut != null ? '#define LAB_MUSEUM\n' : '') + (marker ? '#define '+marker+'\n' : '') +
      (mapped ? '#define LAB_SKINMAP\nvarying vec4 vLabSkin;\n' : '') +
      grainUniform + finish + shader.fragmentShader
        .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n'+pattern)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          float baseRough=labKind<.5 ? mix(.83,.536,clamp(labGloss,0.,1.)) : roughnessFactor;
          if(labKind==1.)baseRough=max(.78,baseRough);
          roughnessFactor=clamp(baseRough-labGloss*labSatin*.47,.125,1.);`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+grain)
        .replace('#include <opaque_fragment>', reflectance+scatter+'\n#include <opaque_fragment>');
  };
  return base;
}

export async function createSurface(root, row, signal) {
  if (row.tab === 'Sip Equip' && row.kind === 'Human') {
    const {createEquipFinish} = await import('./equip-finish.js');
    return createEquipFinish(root,row,signal);
  }
  const uniforms = {
    studioTile:{value:microSurface()}, skinLUT:{value:skinLUT()}, studioSkinFine:{value:skinFine()},
    labResponse:{value:new T.Vector2(1,1)}, labDye:{value:new T.Color()}
  };
  function villageShirt(image) {
    const cloth = new T.Vector4(0,0,0,0);
    if (image.includes('cast-taster.')) cloth.set(...new T.Color(0xf0e3cc), 2);
    else if (/cast-(porter|cooper|talk|pier-hand)\./.test(image)) cloth.w=-1;
    return {value:cloth};
  }
  const bindings = new Map(), variants = new Map();
  const chest = row.tab === 'Heroes' && root.children[0].userData.yoke;
  let shoulderDepth;
  if(chest) {
    shoulderDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
    shoulderDepth.customProgramCacheKey=()=> 'draped-yoke-depth';
    shoulderDepth.onBeforeCompile=shader=>shoulderFit(shader,chest);
  }
  const bounds = new T.Box3(), size = new T.Vector3();
  const actorBox = new T.Box3();
  if (row.kind === 'Human') {
    root.updateMatrixWorld(true);
    actorBox.setFromObject(root);
  }
  function prepare(node) {
    if (!node.isMesh) return;
    const geometry = node.geometry;
    if (bindings.get(node)?.geometry === geometry) return;
    const original = node.material;
    const pos = geometry.attributes.position;
    const fixed = pos.usage === T.DynamicDrawUsage && !node.isSkinnedMesh;
    // Position is a live stream on CPU-posed visitor, campus and tour rigs.
    // Keep a separate surface coordinate across pose updates.
    if (fixed && !geometry.attributes.labRest) geometry.setAttribute('labRest',new T.BufferAttribute(pos.array.slice(),3));
    if (row.kind === 'Human' && !actorBox.isEmpty()) bakeSkinMap(node, actorBox);
    let scale = 1;
    if (row.kind === 'Sculpture' || row.kind === 'Wildlife') {
      // Astra reserves a larger CPU stream than the active triangle list.
      if (row.tab === 'Astra') {
        bounds.setFromArray(pos.array.subarray(0,geometry.drawRange.count*3));
      } else bounds.setFromBufferAttribute(pos);
      bounds.getSize(size);
      scale = 1 / Math.max(.001,size.x,size.y,size.z);
    }
    function variant(m) {
      if (m.isShaderMaterial || (m.isMeshBasicMaterial && row.kind !== 'Wildlife') ||
          (m.transparent && m.opacity < .4)) return m;
      const kind = profile(row,node,m);
      const yoke = !node.userData.aboveCollar && chest;
      const village = row.tab === 'Village' && (node.userData.villageImage || row.image);
      const key = [m.uuid,kind,fixed,scale,!!yoke,village].join('|');
      if (!variants.has(key)) {
        const shared=village ? {...uniforms,labShirt:villageShirt(village)} : uniforms;
        variants.set(key,upgrade(m,geometry,shared,kind,fixed,scale,yoke));
      }
      return variants.get(key);
    }
    const improved = Array.isArray(original) ? original.map(variant) : variant(original);
    if (chest && !node.userData.aboveCollar && !node.customDepthMaterial)
      node.customDepthMaterial=shoulderDepth;
    bindings.set(node,{geometry,original,improved});
  }
  root.traverse(prepare);
  function restore() {
    for (const [node, pair] of bindings) node.material=pair.original;
  }
  return {
    apply({detail=1, sheen=1, palette='original'}) {
      uniforms.labResponse.value.set(detail,sheen);
      if (palettes[palette]) uniforms.labDye.value.copy(palettes[palette]);
      else uniforms.labDye.value.setRGB(-1,-1,-1);
      // Astra builds additional blink and expression meshes on demand.
      if (row.tab === 'Astra') root.traverse(prepare);
      for (const [node, pair] of bindings) node.material=pair.improved;
    },
    restore,
    dispose() {
      restore();
      for (const material of variants.values()) material.dispose();
      if (shoulderDepth) {
        for (const node of bindings.keys())
          if(node.customDepthMaterial===shoulderDepth) node.customDepthMaterial=undefined;
        shoulderDepth.dispose();
      }
      variants.clear();
      bindings.clear();
    }
  };
}
