import * as T from 'three';
import {shapeCode} from './hummin-expressions.js';

// Studio Hummin keeps the cyan visor, smile and helmet. Wrap the authored
// display shader so the eyes sit closer to anatomical spacing, a wet
// catch follows the key, and idle gaze can scan without rewriting pose.
// Material.clone() in this Three.js build drops onBeforeCompile, so wrap
// the live studio material instead of cloning it.
//
// visorPreset = 0 keeps the previous mirrored eyes. visorPreset = 1 reads
// per-eye curve, lids and brows so the two sides can differ.

function earRingSource(mat) {
  if (!mat || Array.isArray(mat)) return false;
  if (mat.userData?.blueprintId === 'cyan') return true;
  return Boolean(mat.emissive && mat.emissive.getHexString() === '3fc9bd');
}

function earRingMaterial(rig) {
  const rings = [];
  rig.head.traverse(node => {
    if (!node.isMesh) return;
    let parent = node.parent;
    while (parent && parent.name !== 'Service receiver') parent = parent.parent;
    if (!parent) return;
    if (earRingSource(node.material)) rings.push(node);
  });
  if (!rings.length) return null;
  const source = rings[0].material;
  // Runtime clone only. Keep the authored name and the mesh material slot.
  const material = source.clone();
  material.name = source.name;
  material.userData = {...source.userData, humminEarRing: true};
  for (const mesh of rings) mesh.material = material;
  return {material, rings, source};
}

export function humminVisor(rig) {
  let screen = null;
  rig.head.traverse(node => {
    if (node.isMesh && node.material?.userData?.blueprintId === 'visor') screen = node;
  });
  if (!screen) return null;
  const material = screen.material;
  const gaze = {value: new T.Vector2()};
  const blink = {value: 0};
  const preset = {value: 0};
  const eyeL0 = {value: new T.Vector4(1, 0, 0, 0)};
  const eyeL1 = {value: new T.Vector4(0, 0, 1, 0)};
  const eyeR0 = {value: new T.Vector4(1, 0, 0, 0)};
  const eyeR1 = {value: new T.Vector4(0, 0, 1, 0)};
  const browL = {value: new T.Vector3(0, 0, 0)};
  const browR = {value: new T.Vector3(0, 0, 0)};
  const shapeL = {value: new T.Vector3(0, 0, 0)};
  const shapeR = {value: new T.Vector3(0, 0, 0)};
  const faceY = {value: new T.Vector4(1, 1, 1, 1)};
  const eyeSpacingScale = {value: 1};
  const priorCompile = material.onBeforeCompile.bind(material);
  const priorKey = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => priorKey() + '|studio-hummin-visor-v6';
  material.onBeforeCompile = (shader, renderer) => {
    priorCompile(shader, renderer);
    Object.assign(shader.uniforms, {
      visorGaze: gaze, visorBlink: blink, visorPreset: preset,
      eyeL0, eyeL1, eyeR0, eyeR1, browL, browR, shapeL, shapeR, faceY, eyeSpacingScale,
    });
    shader.fragmentShader =
      'uniform vec2 visorGaze;\nuniform float visorBlink;\nuniform float visorPreset;\n' +
      'uniform vec4 eyeL0;\nuniform vec4 eyeL1;\nuniform vec4 eyeR0;\nuniform vec4 eyeR1;\n' +
      'uniform vec3 browL;\nuniform vec3 browR;\nuniform vec3 shapeL;\nuniform vec3 shapeR;\n' +
      'uniform vec4 faceY;\nuniform float eyeSpacingScale;\n' +
      shader.fragmentShader
      .replace('vec2 p=screenUV*2.-1.;', 'vec2 p=screenUV*2.-1.; p-=visorGaze*vec2(.07,.045);')
      .replace(
        'float openness=max(.08,expression.x*(1.-.9*mood.y*step(0.,p.x))*(1.-.72*mood.z));',
        `bool posSide=p.x>=0.;
      vec4 e0=mix(vec4(1.,expression.y,0.,0.), posSide?eyeL0:eyeR0, visorPreset);
      vec4 e1=mix(vec4(0.,0.,1.,0.), posSide?eyeL1:eyeR1, visorPreset);
      vec3 br=mix(vec3(expression.y, expression.y, 0.), posSide?browL:browR, visorPreset);
      vec3 sh=mix(vec3(expression.w, mood.x, expression.z), posSide?shapeL:shapeR, visorPreset);
      float sideOpen=mix(1., posSide?faceY.x:faceY.y, visorPreset);
      float liveWink=(1.-visorPreset)*.9*mood.y*step(0.,p.x);
      float liveSleep=(1.-visorPreset)*.72*mood.z;
      float openness=max(.08,expression.x*(1.-visorBlink)*sideOpen*(1.-liveWink)*(1.-liveSleep));`,
      )
      .replace('float dx=abs(p.x)-.438;',
        'float dx=abs(p.x)-mix(.392,.392*eyeSpacingScale,visorPreset);')
      .replace('float arch=-.14+openness*(.165-3.8*dx*dx)+.22*expression.y*dx;',
        `float dxs=dx/max(e1.z,.3);
      float arch=-.128+openness*e0.x*(.138-4.15*dxs*dxs)+.22*e0.y*dxs*openness+e1.w*visorPreset;
      float lidInner=posSide?-1.:1.;
      float lidU=arch+.034-e0.z*.092+e0.w*.05*dxs*lidInner;
      float lidD=arch-.030+e1.y*.078+e1.x*.045*dxs;
      float lidMaskU=step(.001,e0.z);
      float lidMaskD=step(.001,e1.y);`)
      .replace('float lineDistance=abs(p.y-arch)/sqrt(1.+pow(7.6*dx*openness,2.));',
        'float lineDistance=abs(p.y-arch)/sqrt(1.+pow(7.6*dxs*openness,2.));')
      .replace('float cap=max(abs(dx)-.171,0.);',
        'float cap=max(abs(dxs)-.124,0.);')
      .replace('float arc=1.-smoothstep(.031,.047,length(vec2(lineDistance,cap)));',
        `float arc=1.-smoothstep(.024,.039,length(vec2(lineDistance,cap)));
      arc*=mix(1.,mix(1.,1.-smoothstep(lidU-.012,lidU+.012,p.y),lidMaskU),visorPreset);
      arc*=mix(1.,mix(1.,smoothstep(lidD-.012,lidD+.012,p.y),lidMaskD),visorPreset);`)
      .replace('vec2 e=vec2(dx,(p.y+.115)/openness);',
        'vec2 e=vec2(dxs,(p.y+.115)/openness);')
      .replace('float eye=mix(arc,dotEye,expression.w);',
        'float eye=mix(arc,dotEye,sh.x);')
      .replace('eye=mix(eye,heart,mood.x);',
        'eye=mix(eye,heart,sh.y);')
      .replace('eye=mix(eye,spiral,expression.z);',
        `eye=mix(eye,spiral,sh.z);
      eye*=mix(1.,mix(1.,1.-smoothstep(lidU-.012,lidU+.012,p.y),lidMaskU),visorPreset);
      eye*=mix(1.,mix(1.,smoothstep(lidD-.012,lidD+.012,p.y),lidMaskD),visorPreset);`)
      .replace(
        'float browCurve=.36+.07*(1.-pow(min(1.,abs(dx)/.20),2.))+.38*expression.y*dx;',
        'float browCurve=.318+.055*(1.-pow(min(1.,abs(dxs)/.16),2.))+.38*br.y*dxs+.042*br.z*visorPreset;',
      )
      .replace(
        'float brow=(1.-smoothstep(.015,.035,abs(p.y-browCurve)))*(1.-smoothstep(.14,.19,abs(dx)));',
        'float brow=(1.-smoothstep(.015,.035,abs(p.y-browCurve)))*(1.-smoothstep(.12,.17,abs(dxs)));',
      )
      .replace(
        'totalEmissiveRadiance += phosphor*(1.28*max(eye,lip)+.37*expression.y*brow+halo);',
        'totalEmissiveRadiance += phosphor*mix(1.,faceY.z,visorPreset)*(1.28*max(eye,lip)+mix(.37*expression.y,.62*br.x,visorPreset)*brow+halo);',
      )
      .replace(
        '#include <opaque_fragment>',
        `{
      vec3 viewer=vec3(0.,0.,1.);
      vec3 n=normalize(vec3((screenUV.x*2.-1.)*.42,(screenUV.y*2.-1.)*.58,1.));
      float wet=0.;
      #if NUM_DIR_LIGHTS > 0
        for(int j=0;j<NUM_DIR_LIGHTS;j++){
          vec3 hlf=normalize(viewer+directionalLights[j].direction);
          wet+=pow(max(0.,dot(n,hlf)),92.)*.18;
        }
      #endif
      outgoingLight += vec3(.42,.62,.68)*wet*mix(1., faceY.w, visorPreset);
    }
    #include <opaque_fragment>`,
      );
  };
  material.needsUpdate = true;
  const ears = earRingMaterial(rig);
  const phosphor = material.userData.finishInks?.cyan;
  const face = {
    gaze, blink, screen, preset, eyeL0, eyeL1, eyeR0, eyeR1, browL, browR,
    shapeL, shapeR, faceY, eyeSpacingScale, phosphor, ears,
    apply(state) {
      if (!state) {
        preset.value = 0;
        if (phosphor) phosphor.set('#53c4cc');
        return;
      }
      preset.value = 1;
      const L = state.eyes.posX, R = state.eyes.negX;
      eyeL0.value.set(L.curve, L.tilt, L.upperLid, L.upperLidAngle);
      eyeL1.value.set(L.lowerLidAngle, L.lowerLid, L.width, L.eyeY);
      eyeR0.value.set(R.curve, R.tilt, R.upperLid, R.upperLidAngle);
      eyeR1.value.set(R.lowerLidAngle, R.lowerLid, R.width, R.eyeY);
      browL.value.set(L.brow, L.browTilt, L.browLift);
      browR.value.set(R.brow, R.browTilt, R.browLift);
      const pack = (eye, target) => {
        const code = shapeCode(eye.eyeShape);
        target.set(
          code === 1 ? eye.shapeMix : 0,
          code === 2 ? eye.shapeMix : 0,
          code === 3 ? eye.shapeMix : 0,
        );
      };
      pack(L, shapeL.value);
      pack(R, shapeR.value);
      faceY.value.set(L.openness, R.openness, state.emissive.glow, state.eyes.gaze.highlight);
      eyeSpacingScale.value = state.eyes.eyeSpacing;
      if (phosphor) phosphor.set(state.emissive.phosphor);
    },
  };
  rig.humminFace = face;
  return face;
}
