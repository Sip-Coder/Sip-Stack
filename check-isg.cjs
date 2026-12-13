// Run the actual local Three.js build on a CPU WebGL context; print test metrics.
const fs=require('node:fs'), assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas'),createGL=require('gl');
const W=640,H=408;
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
const code=['catalogue.js','plates-0.js','plates-1.js','plates-2.js','light.js','architecture.js'].map(src).join('\n');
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
assert.equal(model.markers.size,1006);
assert.equal(paints.length,129);
assert.equal(stops.length,45);
console.log("Testing",stops.length,"viewpoints",paints.length,"artwork images");
for(const f of fs.readdirSync('docs/isg/art')){
 const tiles=JSON.parse(fs.readFileSync('docs/isg/art/'+f,'utf8'));
 for(const [k,v] of Object.entries(tiles)){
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
for(const id of stops.concat(['10.3.18','balcony','park','evening','visitor','study','light'])){
 if(id==='balcony'){locate(3);Object.assign(eye,{x:-3.18,y:12.397,z:-6.832,yaw:2.778,pitch:-.614})}
 else if(id==='park'||id==='visitor'||id==='light'){locate(40);if(id==='visitor'){Object.assign(eye,{x:-52.91,y:1.37,z:31.66,pitch:-.102,yaw:Math.PI})}}
 else if(id==='evening')locate(3);
 else if(id==='study'){focus(model.markers.get('10.3.18'),cam.aspect,true);orbit=.82;tilt=.12;zoom=.78}
 else 
 if(typeof id==='number')locate(id);else focus(model.markers.get(id),cam.aspect,true);
 const show=visibility();model.sections.forEach((g,k)=>g.visible=show.has(k));
 lighting.set(current,study,id==='evening'?2:id==='park'?1:0,id==='light'?0:2,key,fill,bounce,point,renderer);
 placeCamera(cam);
 if(study)point.position.set(-2,2.75,1.85);
 else point.position.copy(cam.position).add(new T.Vector3(0,.612,0));
 model.animate(3,eye);lighting.follow(cam);lighting.reflect(renderer,cam,id==='light'?0:2);renderer.render(world,cam);
 const raw=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,raw);
 assert.equal(gl.getError(),gl.NO_ERROR);
 let ysum=0,whites=0,blacks=0;
 for(let i=0;i<raw.length;i+=4){
  const y=(raw[i]+raw[i+1]+raw[i+2])/3;
  ysum+=y;if(y>247)whites++;if(y<10)blacks++;
 }
 console.log('Frame',id,renderer.info.render.calls,renderer.info.render.triangles,Math.round(ysum/W/H),Math.round(100*whites/W/H),Math.round(100*blacks/W/H));
 assert.ok(ysum/W/H>15&&ysum/W/H<245);
 if([3,40,17,10,23,1,4,18,21,7,'10.3.18','balcony','park','evening','visitor','study','light'].includes(id)){
  const canvas=createCanvas(W,H),g=canvas.getContext('2d'),im=g.createImageData(W,H);
  for(let j=0;j<H;j++)im.data.set(raw.subarray(4*W*(H-1-j),4*W*(H-j)),4*W*j);
  g.putImageData(im,0,0);for(const chunk of canvas.toBuffer('image/jpeg',80).toString('base64').match(/.{1,4900}/g))console.log('Preview',id,chunk);fs.writeFileSync('frame-'+id+'.jpg',canvas.toBuffer('image/jpeg',78))
 }
}
`;
const main=new Function("T","document","renderer","assert","loadImage","createCanvas","fs","gl","W","H","return (async()=>{"+code+"\n"+tests+"})();");
main(T,{createElement:()=>createCanvas(1,1)},renderer,assert,loadImage,createCanvas,fs,gl,W,H).then(()=>process.stdout.write("All frames complete.\\n",()=>process.exit(0))).catch(e=>{console.error(e);process.exit(1)});
