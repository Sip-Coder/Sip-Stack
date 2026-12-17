import {paintContext,paintedTexture} from './surface-texture.js';

const {sin,cos,PI,pow}=Math;
const crops=new WeakMap();

// Neutral artwork shared by fresh, withered and dry material. The mesh
// carries the colour of each stage. Keep a gutter around every tile.
function surfaces(T){
  if(typeof document==='undefined')return new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide});
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=paintContext(canvas);
  let seed=13;
  const rand=()=> (seed=Math.imul(16807,seed)>>>0)/4294967296;
  function bands(stops){
    const g=c.createLinearGradient(0,0,0,256);
    for(const [v,tone] of stops)g.addColorStop(v,tone);
    c.fillStyle=g;c.fillRect(0,0,256,256);
  }
  // Opposing lateral veins rise from the pale midrib towards the tip.
  bands([[0,'#ffffc0'],[.06,'#d4dbaa'],[.29,'#f4ffc6'],[.48,'#b7cdac'],
    [.5,'#f6ffb8'],[.54,'#c3cfaa'],[.97,'#eef5cc'],[1,'#fffab3']]);
  for(let s of [-1,1])for(let i=0;i<12;i++){
    const x=-23+i*22+(s===1?9:0);
    c.beginPath();c.moveTo(x,128);
    c.bezierCurveTo(x+21,128+s*24,x+24,128+s*80,x+63,128+s*128);
    c.strokeStyle='#59653e52';c.lineWidth=4;c.stroke();
    c.strokeStyle='#ffffaea6';c.lineWidth=1.8;c.stroke();
  }
  c.fillStyle='#ffffc1';c.fillRect(0,125.5,256,5);
  // Transverse grooves in the roast surround a strip of silverskin
  // following the sinuous centre cut. Keep the back free of the seam.
  c.save();c.translate(256,0);
  bands([[0,'#e9dbce'],[.394,'#fff5e6'],[.451,'#c38458'],[.481,'#422315'],
    [.495,'#64351f'],[.503,'#ffce85'],[.511,'#9a5b2a'],[.524,'#462511'],[.56,'#d6956e'],
    [.61,'#fff0d6'],[1,'#e9dbce']]);
  for(let j=0;j<170;j++){
    const x=256*rand(),y=254*rand();
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y+9,x+3,y+17);
    c.lineWidth=rand()*2;c.strokeStyle=j%2?'#661d0e3b':'#ffdfaa73';c.stroke();
  }
  c.restore();c.save();c.translate(0,256);
  // Dappled fruit skins with a darker blossom scar at the pole.
  bands([[0,'#67311e'],[.046,'#a15227'],[.08,'#e6baa3'],[.325,'#fff3db'],[.69,'#fff2d7'],[.94,'#d6a88f'],[1,'#643f23']]);
  c.restore();c.fillStyle='#f1eadf';c.fillRect(256,256,256,256);
  for(let i=0;i<8500;i++){
    const x=512*rand(),y=512*rand(),r=.35+rand()*1.6;
    c.fillStyle=i%2?'#ffffff60':'#54290d32';
    c.fillRect(x,y,r,r*(x<256&&y<256?3:1));
  }
  const map=paintedTexture(canvas,2);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,
    specular:0x26221a,shininess:21});
  mat.userData.fineDetail=true;
  return mat;
}

// A few indexed patches describe an entire seed, fruit or leaf. Reuse
// their vertices at every size, from the picking bed to the exhibit.
function specimen(T,name){
  const xyz=[],uv=[],rgb=[],faces=[];
  function skin(tile,colour,cols,rows,surface){
    const base=xyz.length/3,ink=new T.Color(colour);
    // Keep the seam UVs but trim the collapsed faces at the tips.
    function same(a,b){
      return Math.abs(xyz[3*a]-xyz[3*b])+Math.abs(xyz[3*a+1]-xyz[3*b+1])+Math.abs(xyz[3*a+2]-xyz[3*b+2])<1e-6;
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows;
      const [x,y,z,light=1,s=u,t=v]=surface(u,v);
      xyz.push(x,y,z);rgb.push(ink.r*light,ink.g*light,ink.b*light);
      uv.push((256*(tile%2)+4+248*s)/512,1-(256*(tile>>1)+4+248*t)/512);
      if(!i||!j)continue;
      const p=base+j*(cols+1)+i,q=p-cols-1;
      if(!same(q-1,p-1)&&!same(p-1,p))faces.push(q-1,p-1,p);
      if(!same(p,q)&&!same(q,q-1))faces.push(q-1,p,q);
    }
  }
  const seeds={green:0xb7bc7d,parchment:0xedcf8a,roast:0x8e4926};
  const blades={tip:0xa7cc4c,leaf:0x4c8c38,withered:0xb59949,dried:0x874021};
  if(seeds[name]){
    // Each bean has a convex back and two shoulders folded towards the
    // flat, furrowed face. Densest cross sections trace the actual groove.
    const profile=[[-.01,-.51],[-.53,-.34],[-.692,.036],[-.57,.279],[-.294,.365],
      [-.085,.282],[0,.102],[.085,.282],[.31,.39],[.58,.258],[.675,0],[.51,-.35],[-.01,-.51]];
    skin(1,seeds[name],7,profile.length-1,(u,v)=>{
      const [z,h]=profile[Math.round((profile.length-1)*v)],x=-cos(u*PI),r=sin(u*PI);
      const seam=.111*sin(PI*x)*(1-Math.abs(z));
      const swell=name==='roast'?1:.907;
      return [x,r*h*swell,(z+seam)*r*swell,.68+.32*r,u,.5+Math.sign(v-.5)*pow(Math.abs(v-.5)*2,1.53)*.5];
    });
  }else if(blades[name]){
    const curled=name==='dried',width=curled?.11:name==='tip'?.161:.205;
    skin(0,blades[name],8,4,(u,v)=>{
      const w=v*2-1,side=sin(u*PI),rise=curled?.23:.119;
      const edge=1-.055*cos(u*PI*10);
      const curl=curled?sin(u*PI*2+.3):sin(PI*u);
      return [u-.036*w*w*side,rise*curl+.073*u-.066*Math.abs(w)*side+.06*w*u*side,
        width*w*pow(side,.76)*edge+.057*curl,.73+.31*u+.065*cos(v*PI)];
    });
  }else if(name==='basil'||name==='mint'||name==='verbena'){
    // Broad cupped basil, toothed mint and narrow lemon verbena use the
    // same vein network. Extra edge vertices trace the teeth on mint.
    const basil=name==='basil',mint=name==='mint';
    const colour=basil?0x387d32:mint?0x579b42:0x96bd3e;
    const width=basil?.313:mint?.295:.116;
    skin(0,colour,basil?7:14,basil?4:2,(u,v)=>{
      const w=2*v-1,curve=sin(u*PI),edge=w*w*curve;
      const tooth=basil?0:cos(u*PI*14)*(mint?.136:.059);
      const side=pow(curve,basil?.655:.812)*(1.21-.46*u)*(1+tooth);
      return [u-(basil?.037:tooth*.199)*edge,(basil?.202:.115)*curve+
        .057*u-(basil?.148:.091)*edge+.049*w*u*curve,
        w*width*side+.043*curve,.74+.29*u-.041*w];
    });
  }else if(name==='guarana'){
    // An open three-valved capsule. A white aril embraces the base of
    // the dark seed and folds forward at the lower lip.
    for(let lobe=0;lobe<3;lobe++){
      skin(2,0xed4522,5,5,(u,v)=>{
        const a=(2*lobe+.5)*PI/3+(u-.5)*(1.8-.68*v);
        const r=.95*sin(v*1.76)+.29*v*v;
        return [sin(a)*r,cos(a)*r,v*1.45-.83-.25*(2*u-1)**2*v,.68+.62*v,u,.12+.75*v];
      });
    }
    skin(3,0xffefca,10,6,(u,v)=>{
      const a=PI*2*u,r=sin(v*PI);
      return [.82*r*sin(a),.857*r*cos(a)-.032,.14-.735*cos(v*PI)-.125*r*cos(a)];
    });
  }else if(name==='seed'){
    skin(3,0x2b1816,10,7,(u,v)=>{
      const r=sin(v*PI),a=2*PI*u;
      return [.526*r*sin(a),-.568*cos(v*PI),.501*r*cos(a)];
    });
  }else if(name==='pod'){
    skin(0,0x90b938,8,24,(u,v)=>{
      const a=PI*2*u,r=.137*pow(sin(v*PI),.42)*(1-.118*cos(v*PI*12));
      return [.089*sin(v*PI)+r*sin(a),-v,.78*r*cos(a),.83+.24*sin(v*PI),v,.39+.22*u];
    });
  }else if(name==='split'){
    // Two flared valves anchored to one seam. The open centre takes
    // individual yellow peas so it can be inspected from above.
    for(const sign of [-1,1])skin(3,0x9fb750,14,5,(u,v)=>{
      const r=.134*pow(sin(u*PI),.47)*(1-.042*cos(u*PI*12));
      return [u,.47*r*v*v+.03*u,sign*r*sin(v*1.61),.7+.59*v];
    });
  }else if(name==='husk'){
    skin(2,0xe9d198,4,4,(u,v)=>[(2*u-1),.57*(v-.5)**2+.11*sin(u*PI),1.1*(v-.5)*sin(u*PI),1,u,.25+.55*v]);
  }else if(name==='fine'||name==='coarse'){
    skin(3,name==='fine'?0xffedc0:0xeaba67,16,8,(u,v)=>{
      const a=u*PI*2,r=.001+v;
      return [sin(a)*r,.51*(1-v)+.048*sin(7*a+v*11)*v+.031*cos(3*a-v*13),cos(a)*r,
        1-.41*v+.115*sin(7*a-v*17),.5+.47*r*sin(a),.5+.47*r*cos(a)];
    });
  }else if(name==='cherry'||name==='unripe'){
    skin(2,name==='cherry'?0xd21d22:0x86b526,10,8,(u,v)=>{
      const a=u*PI*2,r=sin(v*PI)*(1-.079*cos(v*PI));
      return [sin(a)*r,-1.157*cos(v*PI)+.113*cos(v*PI)**9,.95*cos(a)*r,.69+.32*sin(v*PI)];
    });
  }else throw Error('Unknown crop '+name);
  const geometry=new T.BufferGeometry();
  geometry.name='Crop · '+name;
  for(const [key,data,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,size));
  geometry.setIndex(faces);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  return geometry;
}

export function steepCrops(k){
  if(crops.has(k))return crops.get(k);
  const material=surfaces(k.THREE),items=new Map();
  const glossy=material.clone();
  glossy.specular.setHex(0xa4947e);glossy.shininess=59;
  function model(name){
    if(!items.has(name)){
      const shine=['seed','cherry','unripe'].includes(name);
      items.set(name,[specimen(k.THREE,name),shine?glossy:material]);
    }
    return items.get(name);
  }
  function place(name,x,y,z,r,yaw=0,pitch=0,roll=0){
    k.mesh(...model(name),x,y,z,yaw,pitch,roll,r);
  }
  place.model=model;
  crops.set(k,place);
  return place;
}
