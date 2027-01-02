import * as T from 'three';

function earRingMaterial(source) {
  const material = source.clone();
  material.name = source.name;
  material.userData.humminEarRing = true;
  material.emissiveIntensity = 1.78;
  return material;
}

// Named looks share the existing display's UVs and finish. Live mode
// runs the original shader branch, including its controller uniforms.
export function humminDisplay(rig) {
  let screen, ears;
  rig.root.traverse(n=>{
    if(n.material?.userData.blueprintId==='visor') screen=n.material;
    if(n.name==='Ear ring'){
      ears ??= {material:earRingMaterial(n.material)};
      n.material=ears.material;
    }
  });
  const params={visorPreset:{value:0},wave:{value:0}};
  const vectors=['eyeL0','eyeR0','lidL','lidR','browL','browR','lookL','lookR','mouthShape'];
  for(const name of vectors)params[name]={value:new T.Vector4()};
  const compile=screen.onBeforeCompile, key=screen.customProgramCacheKey();
  screen.customProgramCacheKey=()=>key+'-studio-33';
  screen.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,params);
    const start='vec2 p=screenUV*2.-1.;';
    const end='sin(screenUV.y*140.));';
    if(!shader.fragmentShader.includes(start)||!shader.fragmentShader.includes(end))
      throw Error('Hummin screen shader changed');
    shader.fragmentShader='uniform float visorPreset,wave; uniform vec4 '+vectors.join(',')+';\n'+
      shader.fragmentShader.replace(start,start+`
      if(visorPreset>.5){
        bool posSide=p.x>0.;
        vec4 eye=posSide?eyeL0:eyeR0;
        vec4 lid=posSide?lidL:lidR;
        vec4 brow=posSide?browL:browR;
        vec4 look=posSide?lookL:lookR;
        float x=(abs(p.x)-.42-look.x)/eye.w;
        float y=p.y-look.y-eye.z*x;
        float lidU=.245-lid.x+lid.z*x;
        float lidD=-.245+lid.y+lid.w*x;
        float arc=length(vec2(max(0.,abs(x)-.16),y-eye.y*(.07-5.*x*x)))-.037;
        vec2 q=vec2(x,y/max(.08,eye.x));
        float shape=max(length(q*vec2(1.3,1.))-.213,max(y-lidU,lidD-y));
        if(look.z>1.5){
          vec2 v=q*4.5;
          shape=look.z>2.5?max(length(q)-.22,.09*(abs(sin(atan(v.y,v.x)-length(v)*7.))-.38)):
            length(vec2(q.x,q.y-.145*sqrt(abs(v.x))+.04))-.174;
        }
        float ink=mix(arc,shape,look.w);
        float line=abs(p.y-.35-brow.z-brow.y*x)-.031;
        ink=min(ink,max(line,abs(x)-brow.x*.175+max(0.,.2-brow.x)));
        float u=p.x/mouthShape.x;
        float v=p.y+.405-mouthShape.y*u*u-mouthShape.z*u-wave*sin(5.*u);
        float lip=max(abs(v)-.033,abs(u)-1.);
        if(mouthShape.w>.01)lip=abs(length(vec2(u,v/mouthShape.w))-1.)*.14-.033;
        float mask=1.-smoothstep(-.009,.014,min(ink,lip));
        totalEmissiveRadiance+=phosphor*mask*1.55;
      }else{`).replace(end,end+'}');
  };
  return {ears,apply(p){
    params.visorPreset.value=Number(!!p);
    if(!p)return;
    for(const [side,e] of [['L',p.eyes.posX],['R',p.eyes.negX]]){
      params['eye'+side+'0'].value.set(e.openness,e.curve,e.tilt,e.width);
      params['lid'+side].value.set(e.upperLid,e.lowerLid,e.upperLidAngle,e.lowerLidAngle);
      params['brow'+side].value.set(e.brow,e.browTilt,e.browLift,0);
      params['look'+side].value.set(e.gazeX,e.gazeY,['arc','dot','heart','spiral'].indexOf(e.eyeShape),e.shapeMix);
    }
    params.mouthShape.value.fromArray(p.mouth);
    params.wave.value=p.mouth[4];
  }};
}
