// Model the wet front of the eye separately from its iris. xy is the
// projected offset from the corneal centre divided by its radius. Use
// the head axes, including the handedness of a mirrored eye. Normalizing
// each axis cancels the vertical squeeze of a squint.
export function cornealLight(shader,{uniforms,xy,mask,basis}) {
  if(basis)shader.uniforms.skullFrame={value:basis};
  const frame=basis?'mat3(modelViewMatrix)*skullFrame':'mat3(modelViewMatrix)';
  shader.vertexShader=uniforms+'\nvarying vec3 lensNormal;\n'+
    (basis?'uniform mat3 skullFrame;\n':'')+shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      {
        vec2 u=clamp(${xy},vec2(-1.),vec2(1.));
        mat3 axes=${frame};
        lensNormal=normalize(axes[0])*u.x+normalize(axes[1])*u.y+
          normalize(axes[2])*sqrt(max(.065,1.-dot(u,u)));
      }`);
  // Add the source images after lighting so they can travel over both
  // pupil and iris. Increase filter width as the eye gets smaller.
  shader.fragmentShader='varying vec3 lensNormal;\n'+shader.fragmentShader.replace(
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
            glimmer+=directionalLights[j].color*(.43*exp(-d/blur)+.026*exp(-49.*d))*
              smoothstep(1.4,2.6,incident);
          }
        vec3 card=normalize(viewer+vec3(-.124,.121,0.));
        float d=max(0.,1.-dot(n,card));
        glimmer+=vec3(.46,.55,.64)*exp(-d/(.77*blur));
        #endif
        outgoingLight+=visibility*glimmer*(1.-smoothstep(.078,.46,pixel));
      }
    }
    #include <opaque_fragment>`);
}
