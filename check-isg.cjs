// Run the actual local Three.js build on a CPU WebGL context; print test metrics.
const fs=require('node:fs'), assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas'),createGL=require('gl');
const W=552,H=528;
const T=require('./docs/isg/three.min.js');
// Adapt the non-DOM node canvas to typed pixels on headless-gl.
T.CanvasTexture=class extends T.DataTexture {
 constructor(c){
  if(!c){super();return}
  const {width,height}=c,pixels=c.getContext('2d').getImageData(0,0,width,height);
  super(new Uint8Array(pixels.data),width,height);
  this.flipY=true;this.magFilter=T.LinearFilter;this.minFilter=T.LinearFilter;this.needsUpdate=true
 }
};
const gl=createGL(W,H,{preserveDrawingBuffer:true,antialias:false,alpha:false});assert.ok(gl);
const canvas={width:W,height:H,addEventListener(){},removeEventListener(){},getContext(){return gl},style:{}};
const renderer=new T.WebGLRenderer({canvas,context:gl});
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
const src=f=>fs.readFileSync('docs/isg/'+f,'utf8');
const code=['catalogue.js','plates-0.js','plates-1.js','plates-2.js','plates-3.js','light.js','diana.js','plates-4.js','objects.js','studies.js','plates-5.js','architecture.js'].map(src).join('\n');
const tour=src('tour.js').split('(function(T){')[1].split('function start(){')[0];
const tests=`
const {at,stops,places,build,titles}=gardnerSite();
const world=new T.Scene(),paints=[],model=build(T,world,paints);const cam=new T.PerspectiveCamera(64,W/H,.023,214);
const key=new T.DirectionalLight(0xffe5bf,2.19),fill=new T.HemisphereLight(0xfff6e8,0xd7b58e,1.91),bounce=new T.DirectionalLight(0xb3d7ff,.81),point=new T.PointLight(0xffddaa,3.9,8,1.52);
world.add(fill,key,bounce,point);key.position.set(-37,44,21);bounce.position.set(4,3,-5);
const lighting=galleryLight(T,world,at,model);
renderer.shadowMap.type=T.PCFSoftShadowMap;
key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00022;key.shadow.normalBias=.023;
renderer.debug.onShaderError=(gl,pg,v,f)=>{throw Error(gl.getShaderInfoLog(v)+' '+gl.getShaderInfoLog(f))};
`+tour.slice(tour.indexOf('const limit='),tour.indexOf('let renderer;'))+`
for(const [k,v] of Object.entries(STUDY_GROUPS)){
 if(!PLATES[k])throw Error('Missing texture '+k);
 const dim=await loadImage(Buffer.from(PLATES[k].b,'base64'));
 assert.equal(dim.width,PLATES[k].w);assert.equal(dim.height,PLATES[k].h);
 if(!fs.existsSync('docs/isg/art/'+v+'.json'))throw Error('Missing details '+v)
}
console.log('Total entries',model.markers.size,paints.length);
assert.equal(model.markers.size,1167);
assert.equal(new Set(paints.map(([k])=>k)).size,320);
for (const m of model.exhibits) {
 if(m.kind==='hanging'&&m.k.startsWith('18.')&&/tapestry/i.test(m.e[1])){
  const ratio=PLATES[m.k]?PLATES[m.k].w/PLATES[m.k].h:544/392;
  assert.ok(Math.abs(m.w/m.h-ratio)<.002,'aspect '+m.k)
 }
 assert.ok(m?.r&&m.e&&Number.isFinite(m.x+m.y+m.z),m?.k);
 if(![54,57].includes(m.r.id))continue;
 for(const p of m.r.doors[m.j])assert.ok(Math.abs(p.c-(m.j%2?m.x:m.z))>(p.w+m.w)*.5,m.k+' touches a door')
}
assert.equal(paints.length,320);
assert.equal(stops.length,45);
console.log("Testing",stops.length,"viewpoints",paints.length,"artwork images");
for(const f of fs.readdirSync('docs/isg/art')){
 const tiles=JSON.parse(fs.readFileSync('docs/isg/art/'+f,'utf8'));
 for(const [k,v] of Object.entries(tiles)){
  if(STUDY_GROUPS[k])assert.equal(f,STUDY_GROUPS[k]+'.json');
  const data=await loadImage(Buffer.from(v,'base64'));
  assert.ok(data.width>0&&data.height>0);
  PLATES[k]={b:v,w:data.width,h:data.height}
 }
}
for(const [k,m] of paints){
 const data=await loadImage(Buffer.from(PLATES[k].b,'base64'));
 assert.equal(data.width,PLATES[k].w);assert.equal(data.height,PLATES[k].h);
 const c=createCanvas(data.width,data.height);c.getContext('2d').drawImage(data,0,0);
 const {width,height}=data;
 const tex=new T.DataTexture(new Uint8Array(c.getContext('2d').getImageData(0,0,width,height).data),width,height);
 tex.flipY=true;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;m.map=tex;m.color.setHex(0xffffff);m.needsUpdate=true
}
for(const m of model.exhibits.filter(m=>m.kind==='label')){
 focus(m,cam.aspect);
 assert.ok(eye.y>=m.r.y && eye.y<=m.r.y+5 && Math.abs(eye.y-m.panel.y)<.001,'panel '+m.k)
}
for(const k of Object.keys(COMPARISONS)){
 const e=model.markers.get(k);
 assert.equal(e.kind,'label');assert.ok(e.comparison&&e.inspect);
 assert.ok(e.panel);
}
for(const id of [40,41,42,44,56,57,58,45,46,43,48,47,49,6,3,50,10,22,0,54,25,17,16,2,55,52,53,24,11,51,14,5,12,15,8,18,13,4,20,23,21,9,1,19,7,"10.1.6","10.3.25","0.0.4","0.1.7","0.1.13","0.2.21","25.0.4","25.1.21","5.0.3","5.3.12","21.3.13","7.1.4","10.2.15:gifts","9.2.6","9.2.7","9.2.8","9.2.9","9.2.7:face","5.3.5","5.3.5:items","5.3.5:jar","5.3.5:censers","9.2.15:items","9.3.28:items","25.0.9:items","25.0.9:viola","narrow-25.0.9:mandolin","23.0.6:items","15.1.11:items","15.0.2","10.1.13:items","23.0.1:items","25.1.22:items","0.1.16:items","0.2.6:items","9.2.12:items","5.1.13:surface","10.0.8:surface","12.0.10:surface","18.2.19:surface","18.1.12:surface","18.1.10:surface","0.1.9:surface","10.0.13:surface","23.0.13:surface","23.1.4:surface","8.0.29:surface","8.1.9:surface","18.0.11:surface","4.0.15:surface","4.2.17:surface","12.1.7:surface","10.0.15:surface","8.0.23:surface","8.1.2:surface","5.1.13:beads","0.1.9:keys","18.1.12:tools","narrow-10.0.13:surface","18.2.19:tools","0.3.11:weave","10.0.13","0.1.9","23.1.4","narrow-0.1.9:keys","10.3.25:weave","10.2.15","10.2.15:drawers","10.2.15:cloth","10.3.4","10.1.5","10.1.11","10.2.22","narrow-10.3.4:flowers","10.2.22:tripod","0.1.7:weave","10.1.6:splat","10.1.6:feet","narrow-10.3.25:rail","narrow-25.0.4:weave","0.2.21:rail","10.3.18","6.h.11436:mane","14.h.11655:race","12.h.11789","8.1.7","25.1.3"]){
 const narrow=typeof id==='string'&&id.startsWith('narrow-');
 renderer.setViewport(0,0,narrow?284:W,H);cam.aspect=(narrow?284:W)/H;
 if(typeof id==='string'&&id.includes(':')){const [key,name]=id.replace('narrow-','').split(':');focus(model.markers.get(key),cam.aspect,true);setStudyView(name)}else if(id==='band'){focus(model.markers.get('7.P30c1.8'),cam.aspect,false)}else if(id==='lion-profile'||id==='lion-rear'||id==='lion-room'||id==='lion-face'){focus(model.markers.get(LION_KEY),cam.aspect,id!=='lion-room');if(id==='lion-profile')orbit=0;if(id==='lion-rear')orbit=3.18;if(id==='lion-face')orbit=1.33;}else if(id.startsWith?.('portrait')){
    renderer.setViewport(0,0,378,H);
    cam.aspect=378/H;focus(model.markers.get(id==='portraitLion'?LION_KEY:'10.3.18'),cam.aspect,true);
    if(id==='portraitFace')inspectBronze('face');if(id==='portraitDog')inspectBronze('dog');
 }else if(id==='mosaic'){locate(3);Object.assign(eye,{x:0,z:0,yaw:.59,pitch:-1.27})}
 else if(id==='rear'){locate(40);Object.assign(eye,{x:-29,z:-24,yaw:2.72,pitch:.38})}
 else if(id==='highwalk'){locate(3);Object.assign(eye,{x:0,z:0,yaw:.78,pitch:.516})}
 else if(id==='balcony'){locate(3);Object.assign(eye,{x:-3.18,y:12.397,z:-6.832,yaw:2.778,pitch:-.614})}
 else if(id==='park'||id==='visitor'||id==='light'){locate(40);if(id==='visitor'){Object.assign(eye,{x:-52.91,y:1.37,z:31.66,pitch:-.102,yaw:Math.PI})}}
 else if(id==='evening')locate(3);
 else if(id==='room'){focus(model.markers.get('10.3.18'),cam.aspect,false)}
 else if(['front','right','profile','back','face','dog','cloth','crown','plinth'].includes(id)){
  focus(model.markers.get('10.3.18'),cam.aspect,true);
  if(id==='front')orbit=0;
  if(id==='right')orbit=1.56;if(id==='profile')orbit=-.87;
  if(id==='back')orbit=3.36;
  if(['face','dog','cloth','crown','plinth'].includes(id))inspectBronze(id);
 }
 else if(id==='study'){focus(model.markers.get('10.3.18'),cam.aspect,true);orbit=.676;tilt=.068;zoom=.965}
 else 
 if(typeof id==='number')locate(id);else focus(model.markers.get(id),cam.aspect,true);
 const show=visibility();model.sections.forEach((g,k)=>g.visible=show.has(k));
 lighting.set(current,study,id==='evening'?2:id==='park'?1:0,id==='light'?0:2,key,fill,bounce,point,renderer);
 placeCamera(cam);
 if(study)point.position.set(-2,2.75,1.85);
 else point.position.copy(cam.position).add(new T.Vector3(0,.612,0));
 model.animate(3,eye,detail);lighting.follow(cam);lighting.reflect(renderer,cam,id==='light'?0:2);renderer.render(world,cam);
 const raw=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,raw);
 assert.equal(gl.getError(),gl.NO_ERROR);
 let ysum=0,whites=0,blacks=0;
 for(let i=0;i<raw.length;i+=4){
  const y=(raw[i]+raw[i+1]+raw[i+2])/3;
  ysum+=y;if(y>247)whites++;if(y<10)blacks++;
 }
 console.log('Frame',id,renderer.info.render.calls,renderer.info.render.triangles,Math.round(ysum/W/H),Math.round(100*whites/W/H),Math.round(100*blacks/W/H));
 assert.ok(ysum/W/H>15&&ysum/W/H<245);
 if(["10.1.6","10.3.25","0.0.4","0.1.7","0.1.13","0.2.21","25.0.4","25.1.21","5.0.3","5.3.12","21.3.13","7.1.4","10.2.15:gifts","9.2.6","9.2.7","9.2.8","9.2.9","9.2.7:face","5.3.5","5.3.5:items","5.3.5:jar","5.3.5:censers","9.2.15:items","9.3.28:items","25.0.9:items","25.0.9:viola","narrow-25.0.9:mandolin","23.0.6:items","15.1.11:items","15.0.2","10.1.13:items","23.0.1:items","25.1.22:items","0.1.16:items","0.2.6:items","9.2.12:items","5.1.13:surface","10.0.8:surface","12.0.10:surface","18.2.19:surface","18.1.12:surface","18.1.10:surface","0.1.9:surface","10.0.13:surface","23.0.13:surface","23.1.4:surface","8.0.29:surface","8.1.9:surface","18.0.11:surface","4.0.15:surface","4.2.17:surface","12.1.7:surface","10.0.15:surface","8.0.23:surface","8.1.2:surface","5.1.13:beads","0.1.9:keys","18.1.12:tools","narrow-10.0.13:surface","18.2.19:tools","0.3.11:weave","10.0.13","0.1.9","23.1.4","narrow-0.1.9:keys","10.3.25:weave","10.2.15","10.2.15:drawers","10.2.15:cloth","10.3.4","10.1.5","10.1.11","10.2.22","narrow-10.3.4:flowers","10.2.22:tripod","0.1.7:weave","10.1.6:splat","10.1.6:feet","narrow-10.3.25:rail","narrow-25.0.4:weave","0.2.21:rail","10.3.18","6.h.11436:mane","14.h.11655:race","12.h.11789","8.1.7","25.1.3"].includes(id)){
  const canvas=createCanvas(narrow?284:id.startsWith?.('portrait')?378:W,H),g=canvas.getContext('2d'),im=g.createImageData(W,H);
  for(let j=0;j<H;j++)im.data.set(raw.subarray(4*W*(H-1-j),4*W*(H-j)),4*W*j);
  g.putImageData(im,0,0);for(const chunk of canvas.toBuffer('image/jpeg',93).toString('base64').match(/.{1,4900}/g))console.log('Preview',id,chunk);fs.writeFileSync('frame-'+String(id).replace(':','_')+'.jpg',canvas.toBuffer('image/jpeg',78))
 }
}
`;
const main=new Function("T","document","renderer","assert","loadImage","createCanvas","fs","gl","W","H","return (async()=>{"+code+"\n"+tests+"})();");
main(T,{createElement:()=>createCanvas(1,1)},renderer,assert,loadImage,createCanvas,fs,gl,W,H).then(()=>process.stdout.write("All frames complete.\\n",()=>process.exit(0))).catch(e=>{console.error(e);process.exit(1)});
