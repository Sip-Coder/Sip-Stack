import * as T from 'three';

// Studio Hummin keeps the cyan visor, smile and helmet. Wrap the authored
// display shader so the eyes sit closer to anatomical spacing, a wet
// catch follows the key, and idle gaze can scan without rewriting pose.
// Material.clone() in this Three.js build drops onBeforeCompile, so wrap
// the live studio material instead of cloning it.
export function humminVisor(rig) {
  let screen = null;
  rig.head.traverse(node => {
    if (node.isMesh && node.material?.userData?.blueprintId === 'visor') screen = node;
  });
  if (!screen) return null;
  const material = screen.material;
  const gaze = {value: new T.Vector2()};
  const blink = {value: 0};
  const priorCompile = material.onBeforeCompile.bind(material);
  const priorKey = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => priorKey() + '|studio-hummin-visor-v3';
  material.onBeforeCompile = (shader, renderer) => {
    priorCompile(shader, renderer);
    shader.uniforms.visorGaze = gaze;
    shader.uniforms.visorBlink = blink;
    shader.fragmentShader = 'uniform vec2 visorGaze;\nuniform float visorBlink;\n' + shader.fragmentShader
      .replace('vec2 p=screenUV*2.-1.;', 'vec2 p=screenUV*2.-1.; p-=visorGaze*vec2(.07,.045);')
      .replace(
        'float openness=max(.08,expression.x*(1.-.9*mood.y*step(0.,p.x))*(1.-.72*mood.z));',
        'float openness=max(.08,expression.x*(1.-visorBlink)*(1.-.9*mood.y*step(0.,p.x))*(1.-.72*mood.z));',
      )
      .replace('float dx=abs(p.x)-.438;', 'float dx=abs(p.x)-.392;')
      .replace('float arch=-.14+openness*(.165-3.8*dx*dx)+.22*expression.y*dx;',
        'float arch=-.128+openness*(.138-4.15*dx*dx)+.22*expression.y*dx;')
      .replace('float cap=max(abs(dx)-.171,0.);', 'float cap=max(abs(dx)-.124,0.);')
      .replace('float arc=1.-smoothstep(.031,.047,length(vec2(lineDistance,cap)));',
        'float arc=1.-smoothstep(.024,.039,length(vec2(lineDistance,cap)));')
      .replace(
        'float browCurve=.36+.07*(1.-pow(min(1.,abs(dx)/.20),2.))+.38*expression.y*dx;',
        'float browCurve=.318+.055*(1.-pow(min(1.,abs(dx)/.16),2.))+.38*expression.y*dx;',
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
      outgoingLight += vec3(.42,.62,.68)*wet;
    }
    #include <opaque_fragment>`,
      );
  };
  material.needsUpdate = true;
  rig.humminFace = {gaze, blink, screen};
  return rig.humminFace;
}
