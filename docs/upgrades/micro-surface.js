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

export const grainUniform = 'uniform sampler2D studioTile;\n';

// Insert after the authored normal maps. Work in projected bind coordinates,
// so the pore normals rotate with the mesh without requiring stored tangents.
export function relief(uv,detail,skin,fabric,leather) {
  return /* glsl */`
  float studioSkinMask=${skin};
  float studioOil=0.;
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
  // Vary the surface film over a larger area than a single pore. Damp
  // isolated glints as the pore map approaches the pixel footprint.
  float footprint=256.*max(length(dFdx(weaveUV)),length(dFdy(weaveUV)));
  float resolved=1.-smoothstep(.7,3.4,footprint);
  studioOil=clamp(finishLevel*(.82*flush+.36*veins+.47*variation*resolved-.14*follicles),-.5,.5);
  epidermis+=vec3(.065,.014,-.013)*veins-vec3(.116,.155,.172)*follicles;
  diffuseColor.rgb*=1.+finishLevel*(skinMask*epidermis+
    vec3(weaveMask*(.27*(pore.a-.55)+.063*variation)+hideMask*(.19*(pore.b-.5)+.077*flush)));
  float scratch=skinMask*(.105+.023*resolved-.048*studioOil)+hideMask*.34+weaveMask*.185;
  vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
  vec2 du=dFdx(weaveUV), dv=dFdy(weaveUV);
  vec3 tangent=cross(sy,normal)*du.x+cross(normal,sx)*dv.x;
  vec3 across=cross(sy,normal)*du.y+cross(normal,sx)*dv.y;
  float inv=inversesqrt(max(1.e-16,max(dot(tangent,tangent),dot(across,across))));
  vec2 reliefVector=(pore.rg-.5)*scratch+weaveMask*vec2(.18,-.15)*(pore.a-.55);
  normal=normalize(normal+finishLevel*inv*(tangent*reliefVector.x+across*reliefVector.y));
  #ifdef STANDARD
  roughnessFactor=clamp(roughnessFactor+skinMask*(finishLevel*(.022*(1.-resolved)+.07*variation)-.154*studioOil),.08,1.);
  #endif
  }
  `;
}

// Approximate the softer terminator of skin. The red lobe is broader
// than the blue one. Only diffuse light participates in the exchange.
// A neutral return under hat brims comes from the ambient hemisphere,
// leaving the key's direction and the wet highlights on the eye intact.
export const scatter = /* glsl */`
  #if NUM_DIR_LIGHTS > 0
    if(studioSkinMask>0.) {
      float nlSkin=dot(normal,directionalLights[0].direction);
      vec3 widthSkin=vec3(.48,.28,.19);
      vec3 lobe=max(vec3(0.),(nlSkin+widthSkin)/(1.+widthSkin));
      vec3 diffuseKey=directionalLights[0].color*diffuseColor.rgb*RECIPROCAL_PI;
      vec3 spread=.52*diffuseKey*(lobe-max(nlSkin,0.));
      vec3 bounce=reflectedLight.indirectDiffuse;
      float inShade=1.-smoothstep(.18,.88,
        dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))/
        max(.002,dot(diffuseKey,vec3(.2126,.7152,.0722))));
      // Only the ambient term lifts a fully blocked key. Keep the
      // silhouette warm without putting a luminous band on dark skin.
      outgoingLight+=studioSkinMask*(spread*(1.-.62*inShade)+
        inShade*bounce*vec3(.245,.295,.315));
    }
  #endif
  // Preserve highlights on pale garments while retaining coloured shadows.
  float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
  float excess=max(0.,peak-.72);
  outgoingLight*=1.-(excess-.28*excess/(.28+excess))/max(peak,.001);
`;
