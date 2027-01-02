// Lip charts use signed lateral distance, inner-to-outer distance and
// lower-lip flag. Keep the finish downstream of studio skin pigmentation.
export function lipFinish(shader,chart){
  const token='#include <metalnessmap_fragment>';
  shader.fragmentShader=shader.fragmentShader.replace(token,token+`
    {
      vec3 lip=${chart};
      if(lip.z>=0.){
        float u=abs(lip.x), v=lip.y;
        float pixel=max(.001,fwidth(v));
        float cover=1.-smoothstep(.98,1.01,v);
        float rim=1.-smoothstep(pixel,2.*pixel,abs(v-.92));
        float angle=109.*lip.x+.56*sin(32.*lip.x+v*4.);
        float furrow=pow(.5+.5*cos(angle),5.)*(1.-smoothstep(.7,2.8,fwidth(angle)));
        float corner=smoothstep(.72,1.,u);
        float wet=exp(-15.*(v-.49)*(v-.49))*(1.-u*u);
        vec3 rose=diffuseColor.rgb*vec3(1.09,.73,.8)+vec3(.016,.002,.004);
        diffuseColor.rgb=mix(diffuseColor.rgb,rose*(1.+.13*rim-.17*corner),cover);
        roughnessFactor=mix(roughnessFactor,.61+.14*furrow-(.09+.19*lip.z)*wet,cover);
      }
    }`);
}

// Lower enamel follows the moving lining. Its reveal ends inside the
// first band of triangles, so the lip seal also closes over the teeth.
export const lining=/* glsl */`
  vec3 oralLining(vec3 base,float u,float v){
    float side=1.-smoothstep(.41,.84,abs(u));
    float tongue=side*exp(-54.*(v-.24)*(v-.24));
    float glint=pow(tongue,6.)*exp(-29.*(u+.13)*(u+.13));
    float crown=1.-smoothstep(.055,.107,v+.014*cos(24.*u));
    vec3 tissue=mix(vec3(.12,.022,.031),vec3(.33,.079,.093),tongue)+.046*glint;
    tissue=mix(tissue,vec3(.49,.392,.31),side*crown*.76);
    return mix(tissue,base,smoothstep(.1,.36,base.g));
  }
`;

export function equipLips(material){
  const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-vermilion';
  material.onBeforeCompile=(shader,renderer)=>{
    prior(shader,renderer);
    shader.vertexShader='varying vec3 studioVermilionUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float row=mod(float(gl_VertexID),15.);
      studioVermilionUV=vec3(floor(float(gl_VertexID)/15.)/6.-1.,abs(row-7.5)/3.5,1.-step(7.5,row));`);
    shader.fragmentShader='varying vec3 studioVermilionUV;\n'+shader.fragmentShader;
    lipFinish(shader,'studioVermilionUV');
  };
  return material;
}

// Metres in bind space. Keep the moving seal and the outer edge fixed.
export function lipRelief(u,v,upper){
  const x=Math.abs(u),falloff=Math.sin(Math.PI*v);
  const bow=Math.exp(-(((x-.21)/.16)**2))-Math.exp(-((x/.14)**2));
  const corner=Math.exp(-(((x-.84)/.14)**2));
  return falloff*((upper?.00031*bow:0)-.00029*corner);
}

// Keep a little indirect light in the recess after direct lighting and
// the surface pass. Enamel stays warm and only weakly emissive.
export function oralBounce(shader,mask){
  const token='#include <opaque_fragment>';
  shader.fragmentShader=shader.fragmentShader.replace(token,`
    if(${mask}){
      outgoingLight+=vec3(.012,.006,.005);
      outgoingLight=max(outgoingLight,.42*outgoingLight+vec3(.147,.03,.038));
    }
    ${token}`);
}
