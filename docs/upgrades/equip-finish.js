import {equipLips} from './studio-mouths.js';
import {groomHair} from './equip-hair.js';
import {microSurface, grainUniform, relief, scatter} from './micro-surface.js';
import * as T from 'three';

const dyes = {
  lagoon: new T.Color(0x227b77),
  terracotta: new T.Color(0xb55c39),
  indigo: new T.Color(0x575185)
};

// One gzip archive for all 125 desktop actors. The Uint32 byte offsets are
// indexed by the "shots-N" IDs shared with People. Each range follows the
// exported vertex order, including separate tools with zero garment weights.
let masks;
async function loadMasks() {
  const res = await fetch(new URL('./finish-data/equip.bin?v=2', import.meta.url));
  if (!res.ok) throw new Error('Equip finish data unavailable (' + res.status + ')');
  const bytes = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const offsets = new Uint32Array(bytes, 0, 126);
  return {offsets, data:new Uint8Array(bytes, offsets.byteLength)};
}

const varyings = /* glsl */`
  varying vec4 vFinish; // Skin, hair, gloss, strand or binding coordinate
  varying vec2 vFabric; // Textile coverage and dye absorption
  varying vec3 vRest;
  varying vec4 vPanel; // Bodice, lower garment, sleeve, face
`;

// Thread spacing is in the actor's bind space. Project before skinning so the
// weave moves with each cuff. Fade each frequency below its screen resolution.
const pigment = /* glsl */`
  float skin = vFinish.x;
  float hair = vFinish.y;
  float fabric = vFabric.x;
  float gloss = vFinish.z;
  float fibreU = vFinish.w;
  vec2 cut = vRest.xy + vRest.z * vec2(0.71, -0.63);
  vec2 footprint = fwidth(cut);
  float pixel = max(footprint.x, footprint.y);
  float fine = 1.0 - smoothstep(.0007, .003, pixel);
  float medium = 1.0 - smoothstep(.0015, .006, pixel);

  // Dye the garment panels, retaining their folds, trim and relative values.
  float value = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
  vec3 dyed = uDye.rgb * (.61 + 1.91 * value) + .55 * value * value;
  diffuseColor.rgb = mix(diffuseColor.rgb, dyed, uDye.a * vFabric.y);

  // Sparse pale stitching at the two edges of bound collars and aprons.
  float edgeDistance = abs(min(fibreU,1.0-fibreU) - .135);
  float needle = 1.0 - smoothstep(.015, .044 + .4*fwidth(fibreU), edgeDistance);
  float dashed = smoothstep(-.25,.1,sin(dot(cut,vec2(587.,1050.))));
  float seam = needle * (dashed - .27) * fine;

  // Alternate warp and weft highlights across each twill rib.
  vec2 threads = cut * vec2(1610., 2030.);
  float weave = sin(threads.x) * cos(threads.y) + .35 * sin(threads.x + .6 * threads.y);
  float lint = fract(52.982 * fract(dot(floor(cut * 565.), vec2(.06711,.00584)))) - .5;
  float clothRelief = fine * .126 * weave + medium * .16 * lint + .62 * seam;

  // Broad folds follow the cut of the garment. Work from joint-local
  // metres so the drape stays attached as a shoulder rotates or a hand lifts.
  float side = abs(vRest.x);
  float y = vRest.y;
  float waist = (1. - smoothstep(.05,.24,abs(y))) * vPanel.x;
  float tuck = 90. * (y + side * side * 1.8) + 5. * vRest.z;
  float roll = vPanel.z * (1. - smoothstep(.02,.093,abs(y + .193)));
  float crease = y * 175. + vRest.x * 32. + vRest.z * 48.;
  float fitted = 1. - smoothstep(.004,.018,pixel);
  clothRelief += fitted * (
    waist * (.058 * sin(tuck) - .033 * cos(tuck * 1.74) - .064) +
    roll * (.073 * sin(crease) + .036 * cos(crease * 1.64)) +
    vPanel.y * (.046 * sin(72. * side + y*4.) - .054 * cos(35. * side + y*5.))
  );

  // Raised topstitching in the apron and coat, with a darker seam beside it.
  float hemDist = side - (.132 - .115*y);
  float blur = max(.001,fwidth(hemDist));
  float piping = 1. - smoothstep(.001,.002+blur,abs(hemDist));
  float shadow = 1. - smoothstep(.002,.005+blur,abs(hemDist+.005));
  float stitch = .68 + medium * .31 * sin(y*780.);
  clothRelief += fitted * vPanel.y * (.42 * piping * stitch - .24 * shadow);

  // The face mask excludes tools, glasses and flesh-coloured garment trim.
  float cheek = 1. - smoothstep(.005,.027,length(vec2(side-.047, y-.105)));
  float warmthMask = skin * vPanel.w * smoothstep(.021,.064,vRest.z);
  diffuseColor.rgb *= vec3(1.) + uDetail * warmthMask * cheek * vec3(.044,-.023,-.017);

  // Under-eye tissue, the fold under the lower lip and the recess at
  // either side of the nose retain a little occlusion under broad light.
  // Bind coordinates stay fixed through smiling and speaking.
  vec2 cheekUV=vec2(side,y)*1000.;
  float dx=cheekUV.x-32.;
  float lowerLid=cheekUV.y-120.5-.014*dx*dx;
  float socket=exp(-.0027*dx*dx-.0049*pow(abs(cheekUV.y-132.),2.));
  float tear=exp(-.0029*dx*dx-.18*lowerLid*lowerLid);
  float subLip=exp(-.0023*cheekUV.x*cheekUV.x-.045*pow(abs(cheekUV.y-54.),2.));
  float creaseX=cheekUV.x-16.-.48*(93.-cheekUV.y);
  float labial=exp(-.047*creaseX*creaseX-.004*pow(abs(cheekUV.y-82.),2.));
  float philtrum=exp(-.062*cheekUV.x*cheekUV.x-.03*pow(abs(cheekUV.y-80.),2.));
  vec3 contour=vec3(.14,.2,.18)*socket+vec3(.079,.101,.095)*tear
    +vec3(.16,.21,.2)*subLip+vec3(.032,.051,.041)*labial+vec3(.09,.14,.14)*philtrum;
  diffuseColor.rgb *= 1.-uDetail*warmthMask*contour;

  // Strand direction follows the sculpted hair sections and changes with
  // each actor's grooming. Broad bands survive when fine fibres fade out.
  float strand = fibreU * 142. + 6. * sin(vRest.y*28. + vRest.x*18.);
  float comb = cos(strand) * (1.0 - smoothstep(1.,3.,fwidth(strand)));
  // A wider lock band stays readable when the fine comb fades at portrait size.
  float lock = fibreU * 46. + 3. * sin(vRest.y*14. + vRest.x*9.);
  float broad = cos(lock) * (1.0 - smoothstep(1.1,3.2,fwidth(lock)));
  // Fine strands split off the larger locks. Filter independently so the
  // hairline keeps its colour at a distance and during camera rotation.
  float fibres = 4.8*strand+1.9*sin(strand*1.19)+1.22*sin(strand*.47+vRest.y*54.);
  float hairs = (sin(fibres)+.61*cos(fibres*1.43)) * (1.-smoothstep(.9,3.1,fwidth(fibres)));
  comb=.62*broad+.74*comb+.9*hairs;
  float root = smoothstep(.13,.198,y) * smoothstep(.018,.07,vRest.z);
  diffuseColor.rgb*=1.-hair*root*uDetail*.11;
  float relief = fabric * clothRelief + hair * .42 * comb + skin * .078 * medium * lint;
  diffuseColor.rgb *= 1.0 + uDetail * relief;
`;

const finish = /* glsl */`
  float polished = mix(roughnessFactor, .78, fabric);
  float tZone = warmthMask * (1.-smoothstep(.009,.026,side)) * smoothstep(.081,.101,y);
  polished = mix(polished, .565 - .101*tZone + .044*cheek*warmthMask, skin);
  polished = mix(polished, .66 - .04 * uDetail * comb, hair);
  polished = mix(polished, .155, gloss);
  float coverage = clamp(skin + hair + fabric + gloss, 0., 1.);
  float satin = mix(.97, polished, min(1., uSheen));
  satin *= 1. - .37 * max(0.,uSheen-1.);
  roughnessFactor = mix(roughnessFactor, max(.125,satin), coverage);
`;

const fill = /* glsl */`
  float grazing = 1. - clamp(dot(geometryViewDir, normal),0.,1.);
  vec3 soft = reflectedLight.indirectDiffuse + .22 * reflectedLight.directDiffuse;
  vec3 warmth = skin * vec3(.093,.074,.068) * (1. + 3. * grazing * grazing);
  float fuzz = (.22 * fabric + .53 * hair) * grazing * grazing * uSheen;
  outgoingLight += soft * (warmth + fuzz);
  // Sculpted Equip hair: two shifted Kajiya-Kay lobes along the comb.
  // The strand runs across the gradient of the comb coordinate.
  if (hair > .04) {
    vec3 hairN = normalize(normal);
    vec3 hairV = normalize(vViewPosition);
    vec3 across = dFdx(vViewPosition) * dFdx(fibreU) + dFdy(vViewPosition) * dFdy(fibreU);
    vec3 hairT = cross(hairN, across);
    if (dot(hairT, hairT) > 1e-8) {
      hairT = normalize(hairT);
      float hairU = clamp((y - .12) / .12, 0., 1.);
      diffuseColor.rgb *= mix(vec3(.78,.76,.74), vec3(1.02,1.0,.985), smoothstep(0.,.62,hairU));
      #if NUM_DIR_LIGHTS > 0
      for (int li = 0; li < NUM_DIR_LIGHTS; li++) {
        vec3 hairL = directionalLights[li].direction;
        vec3 hairH = normalize(hairL + hairV);
        float facing = clamp(dot(hairN, hairL) * .5 + .5, 0., 1.);
        vec3 primaryT = normalize(hairT + hairN * -.08);
        vec3 secondaryT = normalize(hairT + hairN * .11);
        float primary = pow(sqrt(max(0., 1. - pow(dot(primaryT, hairH), 2.))), 118.);
        float secondary = pow(sqrt(max(0., 1. - pow(dot(secondaryT, hairH), 2.))), 32.);
        // Both lobes follow the sculpted hair colour. A white primary on
        // dark Equip hair reads as blond streaks across the crown.
        outgoingLight += directionalLights[li].color * hair * facing *
          (diffuseColor.rgb * primary * .20 + diffuseColor.rgb * secondary * .28);
      }
      #endif
    }
  }
`;

function upgrade(material, uniforms, drape=false, face=false) {
  const copy = material.clone();
  const grain=relief('cut','uDetail','skin','fabric','0.');
  const occlusion=face?' outgoingLight *= 1. - .95*fibreU;':'';
  copy.customProgramCacheKey = () => face ? 'equip-face-v3' : drape ? 'equip-finish-drape-v3' : 'equip-finish-v8';
  copy.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    const rest=drape ? 'attribute vec3 restPosition;\n' : '';
    shader.vertexShader = rest + varyings + 'uniform vec4 uPanels; attribute vec4 finishMask; attribute vec2 fabricMask;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vFinish = finishMask;
        vFabric = fabricMask;
        vRest = ${drape ? 'restPosition' : 'position'};
        float part = skinIndex.x;
        vPanel = vec4(
          float(part == uPanels.x || part == uPanels.x + 1.),
          float(part == uPanels.x + 2. && part < uPanels.y),
          float(part == uPanels.z || part == uPanels.z+1. || part == uPanels.w || part == uPanels.w+1.),
          float(part == uPanels.y)
        );
      `);
    shader.fragmentShader = grainUniform + varyings + 'uniform vec4 uDye; uniform float uDetail, uSheen;\n' +
      shader.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + pigment)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + finish)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+grain)
        .replace('#include <opaque_fragment>', fill + scatter + occlusion + '\n#include <opaque_fragment>');
  };
  return copy;
}

// The hand vertices are rebuilt in world coordinates at each pose. Freeze
// their texture coordinates once, before playback, to avoid sliding grain.
// The two extra coordinates mark distance and direction around a finger.
function finishHand(mesh,uniforms) {
  const {geometry,userData,material}=mesh;
  const {position:p}=geometry.attributes;
  const exposed=userData.nails.length>0;
  const reader=mesh.parent.userData.action==='Follow a line of text';
  const map=new T.BufferAttribute(new Float32Array(p.count*4),4);
  for (let i=0;i<p.count;i++) {
    map.setXYZW(i,p.getX(i)+.61*p.getZ(i),p.getY(i)-.79*p.getZ(i),-1,0);
  }
  for (const [start,end] of userData.digits) {
    // Lay one 18 mm strip along each digit, continuous across the nail.
    // Use the palm's lateral coordinate at the shared web. Keep grain
    // density even as the hand opens or closes around an object.
    for (let i=start;i<end;i++) {
      const n=(i-start)%144, f=Math.floor((i-start)/144);
      const station=Math.floor(n/12), angle=n*Math.PI/6;
      if(exposed)map.setXY(i,.018*f-.027+.008*Math.sin(angle),
        (f===4 ? .047 : .093)+.007*station);
      map.setZ(i,station);
      map.setW(i,Math.cos(angle));
    }
  }
  for (const shell of userData.palms) shell.mapPalm(map);
  geometry.setAttribute('handMap',map);
  if(exposed) {
    // Keep the pore pattern attached to each hand. The wrist shares the
    // digit block, while the palm shells follow both sets of digits.
    const seed=new Uint8Array(p.count);
    for(const [s,[start]] of userData.digits.entries()) {
      const value=Math.round(255*geometry.attributes.color.getY(start))+97*s;
      seed.fill(value,start,userData.digits[s+1]?.[0] ?? userData.palms[0].tail);
      seed.fill(value,userData.palms[s].tail,userData.palms[s+1]?.tail);
    }
    geometry.setAttribute('handGrain',new T.BufferAttribute(seed,1,true));
  }
  const skin=Array.isArray(material)?material[0]:material;
  const copy=skin.clone();
  copy.customProgramCacheKey=()=> exposed ? 'equip-hand-skin-v4' : 'equip-hand-v3';
  copy.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    if(exposed)shader.uniforms.firstJoint={value:reader ? 3 : 2};
    const grain=exposed?'attribute float handGrain; varying float handSeed;\n':'';
    shader.vertexShader=grain+'attribute vec4 handMap; attribute float pressure; varying vec4 pad; varying float contact;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\npad=handMap;contact=pressure;'+
        (exposed?'handSeed=handGrain;':''));
    const skinPass=exposed?'#define EXPOSED_HAND\nuniform float firstJoint; varying float handSeed;\n':'';
    shader.fragmentShader=skinPass+grainUniform+'uniform float uDetail,uSheen; varying vec4 pad; varying float contact;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float bare=smoothstep(.0,.06,diffuseColor.r-diffuseColor.b);
        // Palm lines wrap around the thumb mound. The dorsal side has
        // shallow tendons, pressure colour and a subtler, cooler vein.
        vec2 mm=pad.xy*1000.;
        float x=mm.x,y=mm.y;
        float width=max(.14,length(fwidth(mm)));
        float detail=(1.-smoothstep(.7,3.5,width))*uDetail;
        #ifdef EXPOSED_HAND
          detail*=1.-smoothstep(-2.,0.,pad.z);
        #else
          detail*=step(pad.z,-1.5);
        #endif
        float back=smoothstep(.32,.91,pad.w);
        float inside=smoothstep(.22,.82,-pad.w);
        // Follow the knuckle arc and extensor fan of the palm shell.
        // The index and little finger meet the hand at different heights.
        #ifdef EXPOSED_HAND
          float mcp=83.3+.204*x-.0113*x*x;
          float arch=y-mcp;
          // Open reading hands use a flatter, 18 mm knuckle spacing.
          float openHand=step(2.5,firstJoint);
          back=mix(back,smoothstep(.10,.65,pad.w),openHand*smoothstep(0.,2.,-pad.z));
          float spacing=mix(.3696,.3491,openHand);
          float jointRow=.5-.5*cos(spacing*x);
          float crest=jointRow*exp(-pow2((arch+3.5)/7.8));
          float hollow=(1.-jointRow)*exp(-pow2(arch/14.));
          float knuckles=exp(-pow2((arch+4.5)/10.5))*(.16+.84*jointRow);
          float fan=x/(.57+.43*smoothstep(8.,60.,y));
          float tendons=-cos(spacing*fan+.18*sin(.11*y))*exp(-pow2((y-44.)/31.));
          float vein=x-3.5*sin(y*.084)+.13*y-4.+.52*sin(.24*y);
          float branch=vein+.56*(y-12.)+1.12*sin(.19*y);
          float cool=exp(-pow2(vein/1.91)-pow2((y-19.)/45.))+
            .68*exp(-pow2(branch/1.32)-pow2((y-31.)/13.));
        #else
          float web=cos(.3696*x/(.57+.43*smoothstep(8.,60.,y)));
          float tendons=web*exp(-pow2((y-47.)/35.));
          float knuckles=exp(-pow2((y-76.+.012*x*x)/9.))*(.6-.4*cos(.3696*x));
          float vein=x-4.3*sin(y*.084)+.13*y-4.;
          float cool=exp(-pow2(vein/2.15)-pow2((y-19.)/45.));
        #endif
        float heel=abs(y-4.+.06*x+.002*x*x);
        float diagonal=abs(y-54.+.30*x-.010*x*x);
        float arc=abs(x-3.-.016*pow2(y-29.));
        float distal=abs(y-67.-.21*x+.003*x*x);
        float lines=min(min(heel,abs(heel-4.5)),min(distal,min(arc,diagonal)));
        float furrow=(1.-smoothstep(.13,.78+.5*width,lines))*inside;
        float compression=sin(1.14*y+.36*x+1.46*sin(x*.18)) * exp(-pow2((y-7.)/14.));
        vec3 warmth=bare*back*(knuckles*vec3(.12,-.074,-.07)+cool*vec3(-.106,.014,.066));
        diffuseColor.rgb*=1.+detail*(warmth+vec3(.076*back*tendons-.155*furrow+
          (1.-bare)*.14*compression));
        float isDigit=smoothstep(.0,1.,pad.z);
        float ridge=pad.z+.11*pad.w+.04*sin(830.*pad.x);
        float blur=fwidth(ridge);
        float band=isDigit*uDetail*(1.-smoothstep(.15,1.25,blur));
        #ifdef EXPOSED_HAND
          // Short, curved dorsal folds break up before the sides of the
          // fingers. The flexor surface closes on a single broader line.
          float digit=floor(x/18.+2.), across=(x+27.-18.*digit)*.125;
          float thumb=step(3.5,digit);
          float proximal=mix(firstJoint,2.,thumb);
          float distalJoint=step((proximal+6.)*.5,pad.z);
          float u=pad.z-mix(proximal,6.,distalJoint);
          float w=u+.136*across*across+.035*sin(5.*across+2.8*digit);
          float edge=1.-smoothstep(.45,1.,abs(across));
          float sharp=1.-smoothstep(.12,.51,blur);
          float folds=exp(-pow2(w/.113))+
            .65*exp(-pow2((w-.31+.115*across)/.077))+
            .52*exp(-pow2((w+.29+.084*across)/.066));
          float dorsal=back*edge*(1.-.78*thumb*(1.-distalJoint));
          float softLine=exp(-pow2((u+.09)/.145));
          float joint=exp(-pow2((ridge-proximal)/1.35));
          float crease=sharp*(dorsal*folds+.76*inside*softLine);
          float knuckle=back*exp(-pow2(u/.94))*(1.-.28*distalJoint);
          float root=back*exp(-pow2((pad.z-.39)/.96))*(1.-thumb);
          float tip=smoothstep(7.,10.,pad.z)*(1.-contact);
          float skinDetail=detail*back;
          float foldY=arch+1.4*jointRow+3.6+.28*sin(x*.57);
          float arcFold=jointRow*(exp(-pow2(foldY/.73))+
            .57*exp(-pow2((foldY+1.98+.42*cos(.52*x))/.57)));
          float palmFold=detail*(furrow+.73*back*arcFold);
          float heat=.86*skinDetail*knuckles+band*(.57*root+.81*knuckle+.79*tip);
          // Small pigment and roughness changes share the pore tile.
          vec2 handUV=pad.xy+vec2(.19,.49)*handSeed;
          float grain=(texture2D(studioTile,handUV*6.5).b-.5)*(detail+band);
          diffuseColor.rgb*=1.+vec3(.066,-.093,-.069)*heat+.084*grain+
            skinDetail*(.105*crest-.164*hollow-.185*arcFold+.042*tendons);
          // Relief in metres. Keep the pressure patch smooth and let
          // fine folds dissolve below the sampling limit.
          float reliefHeight=skinDetail*(.00054*tendons+.0013*crest-.00051*hollow+.00034*cool)-
            .00021*palmFold+.000071*grain+band*(.00043*knuckle-.000147*crease)*(1.-contact);
        #else
          float fold=min(abs(ridge-2.24),abs(ridge-6.12));
          float crease=(1.-smoothstep(.023,.14+blur,fold))+
            .5*(1.-smoothstep(.012,.09+blur,abs(fold-.235)));
          float knuckle=exp(-fold*fold*.97)*max(0.,pad.w);
          float joint=exp(-pow2((ridge-2.08)/1.35));
        #endif
        // The pads lose colour where the surface is in firm contact.
        // Capillary warmth returns just outside that small patch. Rubber
        // instead reflects a thin compressed rim with a shallow fold.
        float rim=4.*contact*(1.-contact), blanched=smoothstep(.57,1.,contact);
        float gloveFold=sin(15.*ridge+5.*pad.w)*rim*(1.-bare);
        vec3 press=bare*(rim*vec3(.092,-.031,-.045)+blanched*vec3(.06,.22,.26))+
          (1.-bare)*(.12*blanched-.086*rim+.084*gloveFold);
        diffuseColor.rgb*=1.+band*(knuckle*bare*vec3(.105,-.035,-.039)-.21*crease+
          press-.13*joint*(1.-abs(pad.w)));
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.105*(1.-uSheen)+band*(.07*crease-.089*contact),.28,.84);
        #ifdef EXPOSED_HAND
          roughnessFactor=clamp(roughnessFactor+.054*palmFold-.081*heat+.107*grain,.28,.84);
        #endif
      `)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+
        relief(exposed?'handUV':'pad.xy','uDetail','bare','0.','(1.-bare)*.35')+`
        #ifdef EXPOSED_HAND
          vec3 dxHand=dFdx(-vViewPosition), dyHand=dFdy(-vViewPosition);
          vec3 rightHand=cross(dyHand,normal), upHand=cross(normal,dxHand);
          float detHand=dot(dxHand,rightHand);
          vec3 slopeHand=dFdx(reliefHeight)*rightHand+dFdy(reliefHeight)*upHand;
          slopeHand*=sign(detHand)/max(abs(detHand),1.e-12);
          normal=normalize(normal-slopeHand*min(1.,.32/max(.001,length(slopeHand))));
        #endif
      `)
      .replace('#include <opaque_fragment>',scatter+'\n#include <opaque_fragment>');
  };
  return {material:Array.isArray(material)?[copy,material[1]]:copy, dispose:()=>copy.dispose()};
}

export async function createEquipFinish(root, row, signal) {
  if (root.userData.duetSide) {
    const {guestFinishes}=await import('./equip-cafe.js');
    return guestFinishes(root,signal,createEquipFinish);
  }
  const id = Number(row.image.match(/shots-(\d+)\.webp$/)?.[1]);
  // A quick switch between actors can share the same small download.
  masks ??= loadMasks().catch(error => { masks = null; throw error; });
  const {offsets, data} = await masks;
  signal?.throwIfAborted();
  const {geometry, material} = root;
  const bytes = data.subarray(offsets[id], offsets[id+1]);
  if (bytes.length !== 6 * geometry.attributes.position.count) {
    throw new Error('Mismatched Equip finish for ' + row.name);
  }
  const mask = new T.InterleavedBuffer(bytes, 6);
  geometry.setAttribute('finishMask', new T.InterleavedBufferAttribute(mask, 4, 0, true));
  geometry.setAttribute('fabricMask', new T.InterleavedBufferAttribute(mask, 2, 4, true));
  const uniforms = {
    uPanels:{value:root.userData.equipPanels ?? new T.Vector4(-4,-4,-4,-4)},
    studioTile:{value:microSurface()}, uDye:{value:new T.Vector4()},
    uDetail:{value:1},
    uSheen:{value:1}
  };
  const hair=groomHair(root);
  const face=root.getObjectByName('Facial contours');
  const hands=root.getObjectByName('Fingertips');
  const originalHands=hands.material;
  const palms=finishHand(hands,uniforms);
  const lids=root.getObjectByName('Eyelid folds');
  const lips=root.getObjectByName('Lip contours');
  const baseSkin=face.material;
  const complexion=upgrade(baseSkin,uniforms,false,true);
  const vermilion=equipLips(upgrade(baseSkin,uniforms,false,true));
  const drape=geometry.hasAttribute('restPosition');
  const materials = material.map(base => upgrade(base, uniforms,drape));
  return {
    apply({detail=1, palette='original', sheen=1}) {
      const dye = dyes[palette];
      if (dye) uniforms.uDye.value.set(dye.r, dye.g, dye.b, .9);
      else uniforms.uDye.value.set(0,0,0,0);
      uniforms.uDetail.value = detail;
      uniforms.uSheen.value = sheen;
      root.material = materials;
      lips.material = vermilion;
      lids.material = face.material = complexion;
      hands.material = palms.material;
      if (hair) {
        hair.visible=detail>.01;
        hair.material.opacity=Math.min(1,detail);
        hair.material.roughness=.76-.21*sheen;
      }
    },
    restore() {
      root.material = material;
      lips.material = lids.material = face.material = baseSkin;
      hands.material = originalHands;
    },
    dispose() {
      root.material = material;
      lips.material = lids.material = face.material = baseSkin;
      hands.material = originalHands;
      palms.dispose();
      complexion.dispose();
      vermilion.dispose();
      if (hair) {
        hair.removeFromParent();
        hair.geometry.dispose();
        hair.material.dispose();
      }
      for (const upgraded of materials) upgraded.dispose();
      // Keep both attributes attached for the actor's geometry.dispose()
      // so Three can release their shared GPU buffer with the other streams.
    }
  };
}
