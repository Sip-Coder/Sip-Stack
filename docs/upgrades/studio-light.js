import * as T from 'three';

// Sky, ground, ambient intensity, then the key, back and fill lights.
// Keep the People light positions and colours for the reference render.
// The studio presets take most of their ambient light from softboxes, so
// their hemisphere is only a floor under the darkest cloth.
export const lights = {
  gallery: [0xfffbf4, 0xe3e0d5, 1.68,
    [-4,6,4,2.1,0xfff5e6], [3,3,-3,2.1,0xfff0db], [4,0,4,.6,0xd7eeff]],
  studio: [0xeef4ff, 0xcbad91, .58,
    [-3.4,4.4,5.1,3.05,0xfff1e0], [3.6,3.5,-4.4,1.55,0xd7e6ff], [4.1,1.05,3.4,1.18,0xe6f0ff]],
  daylight: [0xe2f2ff, 0xfff3de, .92,
    [3.1,6.1,4.5,2.55,0xfff9ed], [-3.5,4.1,-3.7,1.55,0xf0f8ff], [-4.1,.5,3.6,1.05,0xd6e8ff]],
  dusk: [0xdfddff, 0x9686b3, .46,
    [4.1,2.5,4.5,2.7,0xffc08a], [-4.1,2.1,-3.3,1.7,0xff8a4c], [-3.5,1.05,3.7,1.22,0x9fc2ff]]
};

// Room colour from floor to ceiling, then one row per softbox: direction,
// half width, half height, radiance and colour. The boxes sit behind the
// matching lamps, so a wet or polished highlight agrees with the shading.
const rooms = {
  studio: {exposure:1.08, intensity:.48, floor:[.11,.09,.075], wall:[.14,.145,.155], roof:[.26,.27,.29], boxes:[
    [-3.4,4.4,5.1,.4,.55,4.4,1,.95,.88], [4.1,1.05,3.4,.48,.72,1.15,.86,.93,1],
    [3.6,3.5,-4.4,.18,.72,5.4,.9,.95,1], [-4.4,2.3,-3.2,.15,.7,2.8,.92,.96,1]]},
  daylight: {exposure:1.04, intensity:.42, floor:[.28,.26,.22], wall:[.34,.39,.44], roof:[.58,.68,.8], boxes:[
    [3.1,6.1,4.5,.72,.72,2.7,1,.97,.92], [-4.1,.5,3.6,.58,.78,.82,.86,.94,1],
    [-3.5,4.1,-3.7,.48,.68,2.2,.92,.97,1]]},
  dusk: {exposure:1.1, intensity:.4, floor:[.11,.075,.085], wall:[.12,.11,.18], roof:[.16,.17,.31], boxes:[
    [4.1,2.5,4.5,.42,.48,3.8,1,.74,.5], [-3.5,1.05,3.7,.48,.76,1.15,.62,.78,1],
    [-4.1,2.1,-3.3,.2,.74,5.2,1,.58,.34]]}
};

function normal([x,y,z]) {
  const length=Math.hypot(x,y,z);
  return [x/length,y/length,z/length];
}

// Paint the room straight into a small half-float panorama. There is no
// image to download or credit, and no scene to compile before the blur.
export function panorama(room,width) {
  const height=width/2, data=new Uint16Array(width*height*4), rgb=[0,0,0];
  const smooth=T.MathUtils.smoothstep, one=T.DataUtils.toHalfFloat(1);
  const boxes=room.boxes.map(([x,y,z,w,h,power,...color])=>{
    const at=normal([x,y,z]), side=normal([at[2],0,-at[0]]);
    const up=[at[1]*side[2]-at[2]*side[1],at[2]*side[0]-at[0]*side[2],at[0]*side[1]-at[1]*side[0]];
    return {at,side,up,w,h,power,color};
  });
  const dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z;
  for(let row=0,k=0;row<height;row++) {
    const tilt=((row+.5)/height-.5)*Math.PI, y=Math.sin(tilt), flat=Math.cos(tilt);
    const [from,to]=y<0?[room.wall,room.floor]:[room.wall,room.roof];
    const mix=smooth(Math.abs(y),.05,.8);
    for(let column=0;column<width;column++,k+=4) {
      const turn=((column+.5)/width-.5)*2*Math.PI, x=flat*Math.cos(turn), z=flat*Math.sin(turn);
      for(let c=0;c<3;c++) rgb[c]=from[c]+(to[c]-from[c])*mix;
      for(const box of boxes) {
        const depth=dot(box.at,x,y,z);
        if(depth<.2) continue;
        const u=Math.abs(dot(box.side,x,y,z)/depth)/box.w, v=Math.abs(dot(box.up,x,y,z)/depth)/box.h;
        // Real diffusion cloth is brightest over the lamp and falls off
        // toward the frame.
        const cloth=(1-smooth(u,.82,1.08))*(1-smooth(v,.82,1.08))*(1-.3*Math.min(1,(u*u+v*v)/2));
        for(let c=0;c<3;c++) rgb[c]+=box.power*cloth*box.color[c];
      }
      for(let c=0;c<3;c++) data[k+c]=T.DataUtils.toHalfFloat(rgb[c]);
      data[k+3]=one;
    }
  }
  const map=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType,T.EquirectangularReflectionMapping,
    T.RepeatWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter);
  map.needsUpdate=true;
  return map;
}

// One entry per device class. Only the high tier pays for a depth texture
// and an occlusion pass; phones light and tone-map in the material itself.
// Low skips MSAA, the depth passes and the larger shadow map. Mid renders
// a contact shadow. Only high adds screen-space occlusion.
export const tiers = {
  low:  {panorama:128, shadow:512,  radius:1.4,  contact:false, occlusion:false, msaa:false, dpr:1.5, pixels:6e5},
  mid:  {panorama:256, shadow:1024, radius:1.9,  contact:true,  occlusion:false, msaa:true,  dpr:2,   pixels:1.2e6},
  high: {panorama:512, shadow:1536, radius:2.2,  contact:true,  occlusion:true,  msaa:true,  dpr:2,   pixels:2.4e6}
};

export function pickTier({gpu='',coarse=false,shortSide=1000,cores=4,memory=4,floatTarget=true,samples=4}) {
  // A software rasterizer has no spare fill rate at any screen size.
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return 'low';
  if (coarse && shortSide<600) return 'low';
  if (cores<=2 || memory<=2) return 'low';
  if (coarse || cores<=4 || memory<=4 || !floatTarget || samples<4) return 'mid';
  return 'high';
}

// Antialiasing is fixed when the real context is created, so the tier has
// to be known first. This probe is discarded before that context opens.
export function previewTier() {
  const asked=new URLSearchParams(location.search).get('tier');
  if (Object.hasOwn(tiers,asked)) return asked;
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
  if (!gl) return 'low';
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const tier=pickTier({
    gpu:String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)),
    coarse:matchMedia('(pointer: coarse)').matches,
    shortSide:Math.min(screen.width,screen.height),
    cores:navigator.hardwareConcurrency||4, memory:navigator.deviceMemory??8,
    floatTarget:Boolean(gl.getExtension('EXT_color_buffer_float')),
    samples:gl.getParameter(gl.MAX_SAMPLES)||1
  });
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return tier;
}

export function lighting(scene,renderer,tier) {
  const sky=new T.HemisphereLight();
  const lamps=Array.from({length:3},()=>new T.DirectionalLight());
  scene.add(sky,...lamps);
  // One key follows the light preset. The pivot normalises every pose to a
  // two-unit stage, so shadow coverage and offsets stay camera independent.
  const key=lamps[0], depth=key.shadow, {shadow,radius,panorama:width}=tiers[tier];
  Object.assign(depth.camera,{left:-1.36,right:1.36,top:1.36,bottom:-1.36,near:2,far:11});
  depth.camera.updateProjectionMatrix();
  depth.mapSize.set(shadow,shadow);
  // At 512² the old fixed PCF taps picked up the skin itself on a
  // sloping cheek. Interpolate neighbouring samples and offset by
  // roughly one texel along the normal, keeping the phone budget.
  const low=tier==='low';
  renderer.shadowMap.type=low ? T.PCFSoftShadowMap : T.PCFShadowMap;
  depth.normalBias=low ? .00525 : .0034;
  depth.bias=low ? -.00024 : -.00019;
  depth.radius=radius;

  // Filter a room the first time its preset is chosen.
  const filtered=new Map();
  function environment(name) {
    if(!filtered.has(name)) {
      const source=panorama(rooms[name],width), generator=new T.PMREMGenerator(renderer);
      filtered.set(name,generator.fromEquirectangular(source));
      generator.dispose();
      source.dispose();
    }
    return filtered.get(name).texture;
  }
  function clear() {
    for(const target of filtered.values()) target.dispose();
    filtered.clear();
  }
  function setLight(name) {
    const room=rooms[name];
    key.castShadow=Boolean(room);
    // The reference pane keeps the untouched People output. Its materials
    // never see the room or the film curve.
    scene.environment=room?environment(name):null;
    scene.environmentIntensity=room?room.intensity:1;
    // Neutral keeps the wardrobe and skin hues. AgX is the filmic fallback
    // if a later pass needs a stronger highlight shoulder.
    renderer.toneMapping=room?T.NeutralToneMapping:T.NoToneMapping;
    renderer.toneMappingExposure=room?room.exposure:1;
    const [top,bottom,intensity,...specs]=lights[name];
    sky.color.set(top);
    sky.groundColor.set(bottom);
    sky.intensity=intensity;
    specs.forEach(([x,y,z,power,color],i)=>{
      lamps[i].position.set(x,y,z);
      lamps[i].intensity=power;
      lamps[i].color.set(color);
    });
  }
  setLight.restore=clear;
  setLight.dispose=()=>{ clear(); depth.dispose(); };
  return setLight;
}
