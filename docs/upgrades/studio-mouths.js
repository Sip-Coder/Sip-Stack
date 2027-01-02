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
        float cover=1.-smoothstep(.57,1.,v);
        float rim=1.-smoothstep(pixel,2.*pixel,abs(v-.72));
        float angle=109.*lip.x+.56*sin(32.*lip.x+v*4.);
        float furrow=pow(.5+.5*cos(angle),5.)*(1.-smoothstep(.7,2.8,fwidth(angle)));
        float corner=smoothstep(.72,1.,u);
        float wet=exp(-15.*(v-.49)*(v-.49))*(1.-u*u);
        vec3 rose=diffuseColor.rgb*vec3(1.09,.73,.8)+vec3(.016,.002,.004);
        diffuseColor.rgb=mix(diffuseColor.rgb,rose*(1.+.065*rim-.17*corner),cover);
        roughnessFactor=mix(roughnessFactor,.61+.14*furrow-(.09+.19*lip.z)*wet,cover);
      }
    }`);
}

// Lining charts run from the lower lip to the roof. Keep the teeth
// inside the central arch even when the smile stretches sideways.
export const lining=/* glsl */`
  vec3 oralLining(vec3 base,float u,float v,float reveal){
    float x=abs(u);
    float crest=.53-.44*x*x;
    float body=smoothstep(.065,.23,v)*(1.-smoothstep(crest-.1,crest+.035,v));
    float tongue=(1.-smoothstep(.38,.83,x))*body;
    float glint=exp(-44.*u*u-290.*(v-crest+.105)*(v-crest+.105));
    vec3 back=mix(vec3(.084,.012,.019),vec3(.025,.003,.006),smoothstep(.22,.93,v));
    vec3 tissue=mix(back,vec3(.41,.093,.116)+.085*glint,tongue);
    float side=1.-smoothstep(.29,.52,x);
    float join=pow(abs(cos(16.*x)),14.);
    float height=reveal*(.193-.13*x*x-.018*join);
    float gum=(1.-smoothstep(.035,.075,v))*side*reveal;
    float enamel=smoothstep(.045,.079,v)*(1.-smoothstep(height-.021,height+.012,v));
    tissue=mix(tissue,vec3(.35,.068,.071),gum);
    tissue=mix(tissue,vec3(.74,.65,.52)*(1.-.21*join),enamel*side*reveal);
    return mix(tissue,base,smoothstep(.10,.36,base.g));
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
      outgoingLight=max(outgoingLight,.29*outgoingLight+vec3(.132,.03,.034));
    }
    ${token}`);
}

// Silent articulation study for the Hero rigs. The test floor has no
// dialogue track. Drive the actual lip, enamel and skin morphs together
// on a paused idle pose. Call only on a dedicated review copy.
export function speechStudy(root,roma){
  const layers=new Set();
  root.traverse(node=>{
    if(node.geometry?.attributes.oral)layers.add(node.morphTargetInfluences);
  });
  if(!layers.size)throw Error('Expected Hero mouth layers');
  // "Sip slowly": time, spread vowel, rounded vowel, lip press.
  const keys=[
    [0,0,0,.8],[.11,.19,0,.54],[.24,.52,.08,0],[.35,0,0,1],
    [.49,.13,0,.61],[.61,.25,.13,0],[.76,.08,.79,0],
    [.92,.29,.18,0],[1.08,.56,0,0],[1.28,0,0,.8]
  ];
  return time=>{
    const t=Math.max(0,time%1.28);
    const k=keys.findIndex(key=>key[0]>t);
    const a=keys[k-1],b=keys[k];
    const u=(t-a[0])/(b[0]-a[0]),s=u*u*(3-2*u);
    for(const w of layers){
      w.fill(0);
      w[0]=a[1]+s*(b[1]-a[1]);
      w[roma?1:2]=a[2]+s*(b[2]-a[2]);
      w[roma?3:1]=a[3]+s*(b[3]-a[3]);
    }
  };
}
