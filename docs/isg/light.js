// Shared gallery lighting. Project glazing in world space so beams stay put
// through a turn, and soften junctions of floors, walls and plaster cornices.
function galleryLight(T,world,at,model){
 const volume={value:new T.Vector4()},story={value:new T.Vector4()},direction={value:new T.Vector3()};
 const sunColor={value:new T.Color()},skyTop={value:new T.Color()},haze={value:new T.Color()};
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const g=canvas.getContext('2d'),data=g.createImageData(512,512);
 let seed=4482;
 function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 const grid=new Float32Array(65536);for(let i=0;i<grid.length;i++)grid[i]=rand();
 function hazeAt(x,y,p){
  x*=p/512;y*=p/512;const i=x|0,j=y|0;
  let s=x-i,t=y-j;s=s*s*(3-2*s);t=t*t*(3-2*t);
  const a=(i+1)%p,b=(j+1)%p;
  return (grid[i+j*256]*(1-s)+grid[a+j*256]*s)*(1-t)+(grid[i+b*256]*(1-s)+grid[a+b*256]*s)*t
 }
 for(let y=0,i=0;y<512;y++)for(let x=0;x<512;x++){
  let n=0;
  for(let p=4;p<=256;p*=2)n+=hazeAt(x,y,p)*Math.pow(p/4,-.53);
  data.data[i++]=255*rand();data.data[i++]=Math.min(255,Math.max(0,147*n-94));data.data[i++]=hazeAt(x,y,128)*255;data.data[i++]=255
 }
 g.putImageData(data,0,0);
 const atlas=new T.CanvasTexture(canvas);atlas.wrapS=atlas.wrapT=T.RepeatWrapping;
 const uniforms={uVolume:volume,uStory:story,uRay:direction,uSun:sunColor,uAir:haze,uSky:skyTop,uNoise:{value:atlas}};
 const shader=`
 varying vec3 galleryP;
 uniform vec4 uVolume,uStory;
 uniform vec3 uRay,uSun,uAir,uSky;
 uniform sampler2D uNoise;
 vec3 bounceLight(vec3 rgb,vec3 n,float metal,float rough){
   vec3 p=galleryP;
   vec3 v=normalize(cameraPosition-p);
   vec2 uv=p.xz+vec2(.717,.53)*p.y;
   vec3 fleck=texture2D(uNoise,uv*.334).rgb-.5;
   vec3 grain=texture2D(uNoise,uv*2.48).rgb-.5;
   float age=fleck.g+grain.g*.28;
   float height=p.y-uStory.x;
   vec2 edge=uVolume.zw-abs(p.xz-uVolume.xy);
   float up=max(n.y,0.);
   float facing=clamp(dot(n,v),0.,1.);
   float facingSun=max(0.,dot(uRay,n));
   float mode=uStory.z;
   float quality=uStory.w;
   float d=length(p-cameraPosition);
   float tone=.92+age*.13+fleck.b*.075+grain.r*.125;
   vec3 light=vec3(tone);
   vec3 glint=vec3(0.);
   if(mode<.5){
    // Reflected warm pools under each chandelier and cool daylight across the floors.
    vec2 ab=p.xz-uVolume.xy;
    float along=uVolume.z>uVolume.w?ab.x:ab.y;
    float across=uVolume.z>uVolume.w?ab.y:ab.x;
    float width=max(uVolume.z,uVolume.w)*2.;
    float period=width/max(1.,floor(width/6.));
    float toLamp=(fract(along/period+floor(width/6.)*.5)-.5)*period;
    float pool=1./(1.+dot(vec2(toLamp,across),vec2(toLamp,across))*.185);
    float spot=.5+.5*cos((p.x+p.z)*1.84+.72);
    float wash=(.23+.77*spot)*exp(-.59*pow(abs(height-2.12),2.))*(1.-abs(n.y)*.73);
    float corners=exp(-8.*max(0.,min(edge.x,edge.y)))*up;
    float occl=1.-.47*corners-.33*exp(-abs(height)*6.)*(1.-up)-.27*exp(-abs(uStory.y-height)*4.);
    float taper=1.-smoothstep(uStory.y*.49,uStory.y,height)*.36;
    light*=vec3(.755,.745,.74)+pool*vec3(.39,.29,.17)+wash*vec3(.62,.47,.28);
    light*=clamp(occl*taper,.37,1.);
    // A soft muntin pattern in diffuse reflected light.
    float stripe=abs(fract((along+.45*across+height*.16)/5.75)-.5);
    float band=1.-smoothstep(.123,.214,stripe);
    float crossbar=smoothstep(.008,.035,abs(stripe-.054));
    float fall=exp(-.077*across*across);
    glint+=rgb*uSun*band*(.48+.52*crossbar)*fall*(.05+.86*up);
    glint+=vec3(.17,.106,.046)*pool*up*pow(1.-facing,3.);
   }else if(mode<1.5){
    // Sidelight under the glazed roof, with the same projection as the sun.
    vec2 ray=p.xz+uRay.xz*(23.0-p.y)/max(uRay.y,.1);
    float openSky=(1.-smoothstep(10.2,11.6,abs(ray.x)))*(1.-smoothstep(7.05,8.25,abs(ray.y)));
    vec2 rib=abs(fract((ray+vec2(11.5,0.))/vec2(.96,1.17)+.5)-.5);
    float shadow=1.-smoothstep(.012,.088,min(rib.x,rib.y));
    light*=.68+.17*smoothstep(.0,3.9,p.y)+.30*openSky;
    light*=1.-.27*shadow*openSky*facingSun;
    glint+=rgb*uSun*(.144+facingSun*.43)*openSky*(1.-shadow);
   }else if(mode<2.5){
    float turf=texture2D(uNoise,uv*.115).g;
    light*=.88+turf*.24+fleck.g*.12;
    glint+=vec3(.018,.023,.027)*up;
   }else{
    light=vec3(.91)+vec3(.22)*smoothstep(-.06,1.47,p.y);
   }
   if(metal>.05||rough<.39){
    vec3 r=reflect(-v,normalize(n+fleck*.043+grain*.022));
    float fr=pow(1.-facing,3.0);
    float band=exp(-abs(r.y-.18)*6.)+.34*max(0.,r.y);
    float window=pow(max(0.,dot(r,normalize(vec3(-.84,.45,.13)))),12.)+
                 pow(max(0.,dot(r,normalize(vec3(.93,.12,-.09)))),19.);
    vec3 reflection=mix(vec3(.112,.057,.021),uSky,smoothstep(-.45,.64,r.y));
    reflection+=vec3(.95,.68,.4)*(band*.29+window*.815);
    glint+=reflection*(.07+.9*metal+.29*fr)*pow(1.-rough,.77);
    if(metal>.5){
     glint*=vec3(.94,.72,.42);
     glint+=vec3(.23,.46,.35)*smoothstep(.14,.42,age)*(.6-.4*facing);
     light*=1.+.33*age;
    }
   }
   #ifdef MANSHIP
    // The cast is darker than the gilt mirror. Subdue the gallery reflections in the recesses.
    vec3 rr=reflect(-v,n);
    float worn=smoothstep(-.25,.23,age+.12*grain.b);
    float side=pow(max(dot(rr,normalize(vec3(-.74,.24,.6))),0.),28.);
    float above=pow(max(dot(rr,normalize(vec3(.24,.68,.61))),0.),18.);
    float below=pow(max(dot(rr,normalize(vec3(.1,-.73,.62))),0.),6.);
    float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 warm=mix(vec3(.72,.73,.74),vec3(.97,.77,.52),worn*max(0.,n.y+.13));
    glint=warm*(.024+.058*max(rr.y,0.)+.203*side+.185*above+.072*below+.052*rim);
    glint*=.77+.2*grain.r+.17*fleck.b+.18*worn;
    light*=vec3(.72,.86,1.)*(.72+.25*age+.074*grain.r);
    if(metal<.3){glint*=.14;light*=.9+.45*age;}
   #endif
   vec3 lit=rgb*light+glint;
   // Highlight roll-off retains relief on pale marble and gilding.
   vec3 bright=max(lit-vec3(.68),vec3(0.));
   return max(vec3(0.),(lit-bright+bright/(1.+bright*2.38)-.012)*1.065);
 }`;
 function shade(shaderProgram){
  Object.assign(shaderProgram.uniforms,uniforms);
  shaderProgram.vertexShader='varying vec3 galleryP;\n'+shaderProgram.vertexShader.replace('#include <project_vertex>',`
   vec4 gp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    gp=instanceMatrix*gp;
   #endif
   galleryP=(modelMatrix*gp).xyz;
   #include <project_vertex>`);
  shaderProgram.fragmentShader=shader+'\n'+shaderProgram.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=bounceLight(outgoingLight,inverseTransformDirection(normal,viewMatrix),metalnessFactor,roughnessFactor);
   #include <opaque_fragment>`)
 }
 world.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.onBeforeCompile=shade});
 const dome=new T.Mesh(new T.SphereGeometry(156,36,18),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir; uniform vec3 uAir,uSky,uRay,uSun;uniform sampler2D uNoise;
  void main(){
   vec3 d=normalize(dir);
   vec3 c=mix(uAir,uSky,smoothstep(-.045,.745,d.y));
   vec2 st=d.xz/(.13+max(d.y,0.))*.173;
   float clouds=texture2D(uNoise,st).g*.74+texture2D(uNoise,st*3.).g*.26;
   c=mix(c,uAir*1.35,smoothstep(.494,.826,clouds)*smoothstep(0.,.32,d.y)*.72);
   c+=uSun*(pow(max(0.,dot(d,uRay)),12.)*.26+pow(max(0.,dot(d,uRay)),183.)*.97);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }));world.add(dome);
 const mirror=new T.PerspectiveCamera(),{panel,w,h}=model.mirror;
 const center=new T.Vector3(model.markers.get('10.3.16').x,model.mirror.y,at(10).z1+model.mirror.z);
 const pane=new T.Box3().setFromCenterAndSize(center,new T.Vector3(w,h,.002));
 const sight=new T.Frustum(),clip=new T.Matrix4();
 let target=null;
 function reflect(renderer,camera,quality){
  panel.visible=false;
  if(!model.sections.get(10).visible||!quality)return;
  const dist=camera.position.z-center.z;
  if(dist<.14||dist>12)return;
  // A neighbouring gallery can keep this section loaded while the glass
  // is behind the visitor. Skip the extra render outside the main view.
  sight.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(!sight.intersectsBox(pane))return;
  const x=camera.position.x-center.x,y=center.y-camera.position.y;
  mirror.position.copy(camera.position);mirror.position.z=center.z-dist;mirror.rotation.y=Math.PI;
  mirror.projectionMatrix.makePerspective(x-w/2,x+w/2,y+h/2,y-h/2,dist+.009,dist+22);
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  if(!target){
   target=new T.WebGLRenderTarget(Math.round(550*w/h),550);panel.map=target.texture;
   panel.map.repeat.x=-1;panel.map.offset.x=1;panel.needsUpdate=true
  }
  const old=renderer.getRenderTarget();
  try{renderer.setRenderTarget(target);renderer.render(world,mirror)}
  finally{renderer.setRenderTarget(old);panel.visible=true}
 }
 // A quiet museum sweep behind the isolated cast, with no artificial horizon.
 const sweep=document.createElement('canvas');sweep.width=sweep.height=512;
 const ctx=sweep.getContext('2d'),gradient=ctx.createRadialGradient(259,253,10,259,253,367);
 gradient.addColorStop(0,'#aea898');gradient.addColorStop(.42,'#69716c');
 gradient.addColorStop(.76,'#233633');gradient.addColorStop(1,'#0c1b1a');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);
 const studio=new T.CanvasTexture(sweep);studio.colorSpace=T.SRGBColorSpace;
 function set(id,study,sun,quality,key,fill,bounce,point,renderer){
  const r=at(id),outside=[40,48,55].includes(id),court=[3,6,50,51,52,47].includes(id);
  const h=r.l<0?5.4:[4.365,5.911,5.78][r.l];
  story.value.set(r.y,h,study?3:outside?2:court?1:0,quality);
  volume.value.set(r.x,r.z,r.w*.5,r.d*.5);
  skyTop.value.setHex([0x5d94bf,0x4d99d6,0x535386][sun]);haze.value.setHex([0xffead1,0xe6f4ff,0xf2ab8c][sun]);
  sunColor.value.setHex([0xffd59d,0xfff4df,0xff935a][sun]);
  direction.value.set(...(study?[2.6,4.1,2.3]:court?[[-8,38,11],[-4,45,6],[-19,33,12]][sun]:[[-33,33,27],[-15,54,13],[-53,21,29]][sun])).normalize();
  dome.visible=!study;
  world.fog=study?null:new T.FogExp2(haze.value,outside?.0095:court?.009:.0055);
  world.background=study?studio:haze.value;
  fill.color.setHex([0xe2eeff,0xf5fbff,0xc3cdfb][sun]);fill.groundColor.setHex(0xd8ae87);
  key.color.copy(sunColor.value);key.intensity=(study?3.8:outside?3.08:court?2.12:1.47)*[1,1.1,.84][sun];
  fill.intensity=(study?1.47:outside?1.53:court?2.05:2.36)*[1,1.07,.76][sun];
  bounce.intensity=study?3.2:outside?.73:.61;
  point.intensity=study?7.53:outside?.35:court?2.1:4.84;
  if(study)bounce.position.set(-2.3,1.1,-2.4);else bounce.position.set(4,3,-5);
  key.target.position.set(...(outside?[-33,2,32]:[0,0,0]));key.target.updateMatrixWorld();
  key.position.copy(key.target.position).addScaledVector(direction.value,72);
  if(!quality&&target){panel.map=null;panel.needsUpdate=true;target.dispose();target=null}
  if(!renderer)return;
  const size=outside?50:court?17:3;
  Object.assign(key.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:168});key.shadow.camera.updateProjectionMatrix();
  key.castShadow=renderer.shadowMap.enabled=!!quality&&(outside||court);
  renderer.shadowMap.needsUpdate=true
 }
 return {set,reflect,follow:cam=>dome.position.copy(cam.position)}
}
