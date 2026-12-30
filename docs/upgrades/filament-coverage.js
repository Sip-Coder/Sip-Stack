// The low tier uses one sample per pixel. When a tapered strand
// is a fraction of a pixel wide, a single sample can turn it fully
// opaque. Use its transverse coordinate to estimate projected width.
// All of these meshes are generated specifically for the upgraded rig.
const covered=new WeakSet();
const strips=new Set(['Combed strands','Hairline and loose fibres','Brow strands',
  'Guide fibres','Swept fibres']);

export function filamentCoverage(node) {
  const {name,material}=node;
  let kind;
  if(strips.has(name))kind='strip';
  else if(name==='Upper eyelashes'||name==='Lower eyelashes')kind='tube';
  else if(name==='Lashes and brow fibres')kind='lash';
  else return false;
  if(!material?.isMaterial)return false;
  if(covered.has(material))return true;
  covered.add(material);

  // The strand pairs, triangular lash rings and three unindexed campus
  // triangles each have a stable vertex order through morphs and blinks.
  const coordinate=kind==='strip'?`
    vAcrossHair=vec2(float(gl_VertexID%2),0.);
  `:kind==='tube'?`
    int ring=gl_VertexID%3;
    vAcrossHair=vec2(ring==0 ? 1. : 0.,ring==1 ? 1. : 0.);
  `:`
    int corner=gl_VertexID%9;
    float side=(corner==1||corner==2||corner==4||corner==7) ? 1. : 0.;
    vAcrossHair=vec2(corner==8 ? .5 : side,0.);
  `;
  // Keep depth testing against opaque hair, hat brims and glasses frames.
  // A partial strand must not occlude everything drawn behind it.
  material.transparent=true;
  material.depthWrite=false;
  material.forceSinglePass=true;
  const prior=material.onBeforeCompile, key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|width-'+kind;
  material.onBeforeCompile=function(shader,renderer) {
    prior.call(this,shader,renderer);
    shader.vertexShader='varying vec2 vAcrossHair;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+coordinate);
    shader.fragmentShader='varying vec2 vAcrossHair;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec2 dxHair=dFdx(vAcrossHair),dyHair=dFdy(vAcrossHair);
        float hairPixels=inversesqrt(max(.0001,dot(dxHair,dxHair)+dot(dyHair,dyHair)));
        diffuseColor.a*=smoothstep(.0,1.18,hairPixels);
        #include <opaque_fragment>
      `);
  };
  material.needsUpdate=true;
  return true;
}
