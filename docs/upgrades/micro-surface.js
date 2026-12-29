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
  {
  float skinMask=studioSkinMask, weaveMask=${fabric}, hideMask=${leather};
  vec2 weaveUV=(${uv})*(8.+skinMask*5.+weaveMask*11.);
  vec4 pore=texture2D(studioTile,weaveUV);
  vec2 warp=vec2(.8*weaveUV.x-.6*weaveUV.y,.6*weaveUV.x+.8*weaveUV.y);
  float variation=texture2D(studioTile,warp*.096).b-.5;
  float flush=texture2D(studioTile,warp*.027).b-.5;
  float finishLevel=${detail};
  vec3 epidermis=vec3(.063,-.049,-.048)*flush + vec3(.072,.046,.038)*variation
    + vec3(.064*(pore.b-.5));
  diffuseColor.rgb*=1.+finishLevel*(skinMask*epidermis+
    vec3(weaveMask*(.27*(pore.a-.55)+.063*variation)+hideMask*(.19*(pore.b-.5)+.077*flush)));
  float scratch=skinMask*.113+hideMask*.34+weaveMask*.185;
  vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
  vec2 du=dFdx(weaveUV), dv=dFdy(weaveUV);
  vec3 tangent=cross(sy,normal)*du.x+cross(normal,sx)*dv.x;
  vec3 across=cross(sy,normal)*du.y+cross(normal,sx)*dv.y;
  float inv=inversesqrt(max(1.e-16,max(dot(tangent,tangent),dot(across,across))));
  vec2 reliefVector=(pore.rg-.5)*scratch+weaveMask*vec2(.18,-.15)*(pore.a-.55);
  normal=normalize(normal+finishLevel*inv*(tangent*reliefVector.x+across*reliefVector.y));
  #ifdef STANDARD
  roughnessFactor=clamp(roughnessFactor+finishLevel*(variation*.12+flush*.058)*skinMask,.08,1.);
  #endif
  }
  `;
}

// A shallow, warm penumbra on skin and a small grazing response from fine
// fabric fibres. Use the actual key direction, respecting each light preset.
export const scatter = /* glsl */`
  #if NUM_DIR_LIGHTS > 0
    float nlSkin=dot(normal,directionalLights[0].direction);
    float wrapSkin=max(0.,(nlSkin+.37)/1.37)-max(0.,nlSkin);
    vec3 tissueLight=directionalLights[0].color*diffuseColor.rgb*vec3(.104,.042,.026);
    outgoingLight+=studioSkinMask*tissueLight*wrapSkin;
  #endif
  // Preserve highlights on pale garments while retaining coloured shadows.
  float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
  float excess=max(0.,peak-.72);
  outgoingLight*=1.-(excess-.28*excess/(.28+excess))/max(peak,.001);
`;
