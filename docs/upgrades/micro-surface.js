import * as T from 'three';

// A single 256² tile shared across the studio. The two normal components,
// pigment field and twill are filtered independently by the hardware. At
// full-body distance the mip levels tend to a flat surface with no shimmer.
let tile;
export function microSurface() {
  if (tile) return tile;
  const n=256, height=new Float32Array(n*n), data=new Uint8Array(n*n*4);
  let seed=4711;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const at=(x,y)=>(x&255)+n*(y&255);
  const byte=x=>Math.round(255*T.MathUtils.clamp(x,0,1));
  const {sin,cos,PI,pow}=Math;
  for(let i=0;i<height.length;i++) height[i]=random();
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const i=at(x,y), p=height[i], u=x*PI/4, v=y*PI/4;
    let mass=0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)mass+=height[at(x+a,y+b)];
    // Pores and follicle depressions have a soft shoulder and a deeper core.
    const slope=(a,b)=>.23*(a-b)+.31*(pow(a,7)-pow(b,7));
    data[i*4]=byte(.5+slope(height[at(x+1,y)],height[at(x-1,y)]));
    data[i*4+1]=byte(.5+slope(height[at(x,y+1)],height[at(x,y-1)]));
    data[i*4+2]=byte((mass/9-.5)*1.68+.5+.18*(p-.5));
    const rib=.5+.5*sin((u+v)*.5);
    data[i*4+3]=byte(.46+.28*(rib*cos(u)+(1-rib)*cos(v))+.18*rib+.2*(p-.5));
  }
  tile=new T.DataTexture(data,n,n);
  tile.name='Studio · pore normals, pigment and twill';
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.magFilter=T.LinearFilter;
  tile.minFilter=T.LinearMipmapLinearFilter;
  tile.generateMipmaps=true;
  tile.needsUpdate=true;
  return tile;
}

// Pre-integrated skin LUT, generated once and shared by every character.
// x is N·L remapped to 0..1, y is curvature. RGB stores the diffused
// response of a six-lobe skin profile wrapped around a cylinder section.
let lut;
export function skinLUT() {
  if (lut) return lut;
  const W=64, H=16, data=new Uint8Array(W*H*4);
  const G=[
    [0.0064,[0.233,0.455,0.649]],[0.0484,[0.100,0.336,0.344]],
    [0.1870,[0.118,0.198,0.000]],[0.5670,[0.113,0.007,0.007]],
    [1.9900,[0.358,0.004,0.000]],[7.4100,[0.078,0.000,0.000]]
  ];
  const profile=(r,c)=>G.reduce((s,[v,w])=>s+w[c]*Math.exp(-r*r/(2*v))/(2*Math.PI*v),0);
  for(let y=0;y<H;y++){
    const curvature=y/(H-1), scatterWidth=Math.max(.04,curvature*1.35);
    for(let x=0;x<W;x++){
      const theta=Math.acos(T.MathUtils.clamp((x/(W-1))*2-1,-1,1));
      const out=[0,0,0], norm=[0,0,0];
      for(let k=-32;k<=32;k++){
        const dt=(k/32)*Math.PI, t=theta+dt, ndl=Math.max(0,Math.cos(t));
        for(let c=0;c<3;c++){
          const w=profile(dt/scatterWidth,c);
          out[c]+=ndl*w; norm[c]+=w;
        }
      }
      const i=(y*W+x)*4;
      for(let c=0;c<3;c++) data[i+c]=Math.round(255*Math.min(1,out[c]/Math.max(norm[c],1e-6)));
      data[i+3]=255;
    }
  }
  lut=new T.DataTexture(data,W,H);
  lut.name='Studio · pre-integrated skin diffusion';
  lut.minFilter=lut.magFilter=T.LinearFilter;
  lut.wrapS=lut.wrapT=T.ClampToEdgeWrapping;
  lut.needsUpdate=true;
  return lut;
}

// Coarse pointers keep the cheaper skin path. Fine pointers take the
// extra pore octave, fill-light LUT, translucency and peach-fuzz rim.
export function skinFine() {
  return matchMedia('(pointer: coarse)').matches ? 0 : 1;
}

export const grainUniform = 'uniform sampler2D studioTile;\nuniform sampler2D skinLUT;\nuniform float studioSkinFine;\n';

// Insert after the authored normal maps. Work in projected bind coordinates,
// so the pore normals rotate with the mesh without requiring stored tangents.
export function relief(uv,detail,skin,fabric,leather) {
  return /* glsl */`
  float studioSkinMask=${skin};
  vec3 studioSkinNormal=normal;
  {
  float skinMask=studioSkinMask, weaveMask=${fabric}, hideMask=${leather};
  vec2 weaveUV=(${uv})*(8.+skinMask*5.+weaveMask*11.);
  vec4 pore=texture2D(studioTile,weaveUV);
  vec2 warp=vec2(.8*weaveUV.x-.6*weaveUV.y,.6*weaveUV.x+.8*weaveUV.y);
  float variation=texture2D(studioTile,warp*.096).b-.5;
  float flush=texture2D(studioTile,warp*.027).b-.5;
  float finishLevel=${detail};
  vec3 epidermis=vec3(.058,-.042,-.039)*flush + vec3(.096,.072,.065)*variation
    + vec3(.074*(pore.b-.5));
  // Broad circulation and tiny pigment islands occupy different scales.
  // Move both with the skin and fade isolated marks with pixel footprint.
  float veins=texture2D(studioTile,warp*.0097).b-.5;
  float follicles=smoothstep(.811,.987,texture2D(studioTile,warp*.226).b);
  epidermis+=vec3(.065,.014,-.013)*veins-vec3(.116,.155,.172)*follicles;
  float cavity=0.;
  vec2 fineSlope=vec2(0.);
  if (studioSkinFine>.5 && skinMask>.5) {
    vec4 fine=texture2D(studioTile,weaveUV*2.65+vec2(.37,.11));
    float fade=1.-smoothstep(.28,1.15,length(fwidth(weaveUV*2.65)));
    fineSlope=(fine.rg-.5)*fade;
    cavity=fade*smoothstep(.52,.9,1.-fine.b);
    epidermis-=vec3(.045,.062,.058)*cavity;
  }
  diffuseColor.rgb*=1.+finishLevel*(skinMask*epidermis+
    vec3(weaveMask*(.27*(pore.a-.55)+.063*variation)+hideMask*(.19*(pore.b-.5)+.077*flush)));
  #ifdef LAB_SKINMAP
  {
    vec3 red=vec3(.105,-.058,-.046);
    float region=vLabSkin.x*.42+vLabSkin.y*.88+vLabSkin.z*.64;
    diffuseColor.rgb*=1.+finishLevel*skinMask*region*red;
  }
  #endif
  float scratch=skinMask*(.128+.046*studioSkinFine)+hideMask*.34+weaveMask*.185;
  vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
  vec2 du=dFdx(weaveUV), dv=dFdy(weaveUV);
  vec3 tangent=cross(sy,normal)*du.x+cross(normal,sx)*dv.x;
  vec3 across=cross(sy,normal)*du.y+cross(normal,sx)*dv.y;
  float inv=inversesqrt(max(1.e-16,max(dot(tangent,tangent),dot(across,across))));
  vec2 reliefVector=(pore.rg-.5)*scratch+fineSlope*skinMask*.11+weaveMask*vec2(.18,-.15)*(pore.a-.55);
  normal=normalize(normal+finishLevel*inv*(tangent*reliefVector.x+across*reliefVector.y));
  #ifdef STANDARD
  roughnessFactor=clamp(roughnessFactor+finishLevel*(variation*(.12+.04*studioSkinFine)+flush*.058+cavity*.07)*skinMask,.08,1.);
  #endif
  }
  `;
}

// Pre-integrated diffusion replaces the earlier wrap as the main scatter.
// Thin ears and nostrils pick up a cheap back-light term. A warm peach-fuzz
// rim sits on the silhouette. Mobile keeps the LUT on the key light only.
export const scatter = /* glsl */`
  #if NUM_DIR_LIGHTS > 0
    if(studioSkinMask>0.) {
      float nlSkin=dot(studioSkinNormal,directionalLights[0].direction);
      vec3 widthSkin=vec3(.48,.28,.19);
      vec3 wrapLobe=max(vec3(0.),(nlSkin+widthSkin)/(1.+widthSkin));
      float curvature=studioSkinFine>.5
        ? clamp(length(fwidth(studioSkinNormal))/max(length(fwidth(-vViewPosition)),1e-5)*18.,0.,1.)
        : .38;
      #ifdef LAB_SKINMAP
        curvature=clamp(max(curvature,vLabSkin.w*.72+vLabSkin.y*.28),0.,1.);
      #endif
      vec3 lutLobe=texture2D(skinLUT,vec2(nlSkin*.5+.5,curvature)).rgb;
      vec3 lobe=mix(wrapLobe,lutLobe,.82);
      vec3 diffuseKey=directionalLights[0].color*diffuseColor.rgb*RECIPROCAL_PI;
      vec3 spread=.58*diffuseKey*(lobe-max(nlSkin,0.));
      vec3 bounce=reflectedLight.indirectDiffuse;
      float inShade=1.-smoothstep(.18,.88,
        dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))/
        max(.002,dot(diffuseKey,vec3(.2126,.7152,.0722))));
      outgoingLight+=studioSkinMask*(spread*(1.-.62*inShade)+
        inShade*bounce*vec3(.245,.295,.315));
      if (studioSkinFine>.5) {
        #if NUM_DIR_LIGHTS > 1
          float nlFill=dot(studioSkinNormal,directionalLights[1].direction);
          vec3 fillLobe=texture2D(skinLUT,vec2(nlFill*.5+.5,curvature)).rgb;
          outgoingLight+=studioSkinMask*directionalLights[1].color*diffuseColor.rgb*RECIPROCAL_PI
            *.22*(fillLobe-max(nlFill,0.));
          vec3 viewDir=normalize(vViewPosition);
          float behind=pow(clamp(dot(viewDir,-directionalLights[1].direction),0.,1.),2.4);
          float thin=clamp(curvature*.55,0.,1.);
          #ifdef LAB_SKINMAP
            thin=clamp(max(thin,vLabSkin.z*.9+vLabSkin.y*.55),0.,1.);
          #endif
          float through=clamp(.32-dot(studioSkinNormal,directionalLights[1].direction),0.,1.);
          outgoingLight+=studioSkinMask*diffuseColor.rgb*directionalLights[1].color
            *vec3(1.,.34,.18)*behind*thin*through*.42;
        #endif
        float graze=1.-clamp(dot(studioSkinNormal,normalize(vViewPosition)),0.,1.);
        float footprint=length(fwidth(vViewPosition));
        float fuzzFade=1.-smoothstep(.004,.018,footprint);
        float backlit=0.;
        #if NUM_DIR_LIGHTS > 1
          backlit=clamp(dot(normalize(vViewPosition),-directionalLights[1].direction),0.,1.);
        #endif
        outgoingLight+=studioSkinMask*vec3(1.,.78,.62)*pow(graze,2.15)
          *(.28+.72*backlit)*fuzzFade*.085;
      }
    }
  #endif
  // Preserve highlights on pale garments while retaining coloured shadows.
  float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
  float excess=max(0.,peak-.72);
  outgoingLight*=1.-(excess-.28*excess/(.28+excess))/max(peak,.001);
`;
