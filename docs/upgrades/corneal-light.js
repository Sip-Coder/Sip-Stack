// Model the wet front of the eye separately from its iris. xy is the
// projected offset from the corneal centre divided by its radius. Use
// the head axes, including the handedness of a mirrored eye. Normalizing
// each axis cancels the vertical squeeze of a squint.

export const CORNEA_IOR = 1.376;

export function cornealSetup(shader, {uniforms, xy, basis}) {
  if (shader.vertexShader.includes('varying vec3 lensNormal')) return;
  if (basis) shader.uniforms.skullFrame = {value: basis};
  const frame = basis ? 'mat3(modelViewMatrix)*skullFrame' : 'mat3(modelViewMatrix)';
  shader.vertexShader = uniforms + '\nvarying vec3 lensNormal;\nvarying vec2 lensUV;\nvarying vec3 lensView;\n' +
    (basis ? 'uniform mat3 skullFrame;\n' : '') + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      {
        vec2 u=clamp(${xy},vec2(-1.),vec2(1.));
        mat3 axes=${frame};
        lensUV=u;
        lensNormal=normalize(axes[0])*u.x+normalize(axes[1])*u.y+
          normalize(axes[2])*sqrt(max(.065,1.-dot(u,u)));
        lensView=normalize(-(modelViewMatrix*vec4(transformed,1.)).xyz);
      }`);
  shader.fragmentShader = 'varying vec3 lensNormal;\nvarying vec2 lensUV;\nvarying vec3 lensView;\n' +
    REFRACT_IRIS + shader.fragmentShader;
}

// Refract the view ray at IOR 1.376 against a steeper corneal bulge,
// then walk to an iris plane behind the apex so the iris shifts with angle.
export const REFRACT_IRIS = `
    vec2 refractIris(vec2 p) {
      vec3 n=normalize(lensNormal);
      vec3 bulge=normalize(n+vec3(lensUV*0.62,0.0));
      vec3 viewer=isOrthographic?vec3(0.,0.,1.):normalize(lensView);
      vec3 bent=refract(-viewer,bulge,1.0/1.376);
      if(dot(bent,bent)<1e-5) bent=-viewer;
      float travel=0.33/max(0.20,-bent.z);
      // Straight-on, the pupil stays circular for the face check. Parallax
      // grows as the camera leaves the corneal axis.
      float oblique=smoothstep(.08,.42,length(viewer.xy));
      return p+bent.xy*travel*0.34*oblique;
    }
`;

export function cornealLight(shader, {uniforms, xy, mask, basis}) {
  cornealSetup(shader, {uniforms, xy, basis});
  // Add the source images after lighting so they can travel over both
  // pupil and iris. Increase filter width as the eye gets smaller.
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>', `
    {
      float visibility=${mask};
      if(visibility>.001){
        vec3 viewer=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
        vec3 n=normalize(lensNormal);
        float pixel=clamp(length(fwidth(n)),.008,.6);
        float blur=.17*pixel*pixel+.00186;
        vec3 glimmer=vec3(0.);
        #if NUM_DIR_LIGHTS > 0
          for(int j=0;j<NUM_DIR_LIGHTS;j++){
            vec3 h=viewer+directionalLights[j].direction;
            float incident=dot(h,h);
            h*=inversesqrt(max(.001,incident));
            float d=max(0.,1.-dot(n,h));
            glimmer+=directionalLights[j].color*(.50*exp(-d/(blur*.58))+.016*exp(-78.*d))*
              smoothstep(1.4,2.6,incident);
          }
        vec3 card=normalize(viewer+vec3(-.124,.121,0.));
        float d=max(0.,1.-dot(n,card));
        glimmer+=vec3(.46,.55,.64)*exp(-d/(.26*blur));
        #endif
        float rim=smoothstep(.46,.62,length(lensUV));
        float tear=exp(-pow((lensUV.y+.78)/.055,2.))*(1.-smoothstep(.62,.96,abs(lensUV.x)))*rim;
        float water=exp(-pow((lensUV.y+.70)/.08,2.))*(1.-smoothstep(.72,1.02,length(lensUV)))*rim;
        glimmer+=vec3(1.,.97,.92)*tear*.16+vec3(.82,.90,.96)*water*.05;
        outgoingLight+=visibility*glimmer*(1.-smoothstep(.078,.46,pixel));
      }
    }
    #include <opaque_fragment>`);
}
