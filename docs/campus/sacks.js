import {paintContext,paintedTexture} from './surface-texture.js';
import {kernels} from './kernels.js';

const {sin,cos,PI}=Math;
const cache=new WeakMap();

// The label is stamped onto the cloth before adding flecks and running
// stitches, so the weave and the print follow the same creases.
function burlap(T){
  if(typeof document==='undefined')return null;
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=512;
  const c=paintContext(sheet);
  let seed=8931;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  c.fillStyle='#a37647';c.fillRect(0,0,1024,512);
  const weave=['#cc9b65','#dbb580','#dbaf74','#e2be85','#ce9d62'];
  for(let j=0;j<128;j++)for(let i=0;i<256;i++){
    const x=i*4,y=j*4;
    c.fillStyle=weave[Math.floor(rand()*weave.length)];
    if((i+j)%2)c.fillRect(x,y-.9,3.5,5.9);
    else c.fillRect(x-.9,y,5.9,3.45);
  }
  c.fillStyle='#6f3022d8';
  for(const v of [120,418])for(const h of [-9,0,9])
    c.fillRect(0,v+h,1024,h?2:5);
  c.save();c.translate(512,264);
  c.textAlign='center';c.fillStyle='#172d21ed';
  c.font='bold 63px Georgia,serif';c.fillText('BARLEY',0,44,224);
  c.font='bold 19px sans-serif';c.fillText('W H O L E   G R A I N',0,78,190);
  c.fillRect(-94,57,188,2);
  c.fillStyle=c.strokeStyle='#773318';c.lineWidth=2;
  for(let i=-1;i<=1;i++){
    c.save();c.translate(i*8,-14);c.rotate(i*.44);
    c.beginPath();c.moveTo(0,0);c.lineTo(0,i?-53:-67);c.stroke();
    for(let j=0;j<(i?4:5);j++)for(const side of [-1,1]){
      const y=-17-11*j+(side>0?4:0);
      c.beginPath();c.ellipse(5*side,y,3.5,8.7,.52*side,0,2*PI);c.fill();
      c.beginPath();c.moveTo(8*side,y-5);c.lineTo(13*side,y-31);c.stroke();
    }
    c.restore();
  }
  c.restore();
  for(let i=0;i<8400;i++){
    c.fillStyle=i%3?'#fff1c443':'#6638155c';
    const x=rand()*1024,y=rand()*512;
    if(i%2)c.fillRect(x,y,.94,rand()*9);
    else c.fillRect(x,y,rand()*10,1.02);
  }
  for(const x of [256,768]){
    c.fillStyle='#5d341e75';c.fillRect(x-10,0,23,512);
    c.fillStyle='#fff2c580';c.fillRect(x-7,0,3,512);
    c.fillStyle='#43271491';c.fillRect(x,0,3,512);
    for(let y=0;y<512;y+=11){
      c.beginPath();c.moveTo(x-7,y);c.lineTo(x+9,y+5);
      c.strokeStyle='#f4d9a2';c.lineWidth=3.2;c.stroke();
    }
  }
  const map=paintedTexture(sheet,3);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Trace the cloth from the base over the turned-back cuff and down the
// inside of the mouth. Each ring carries radius, height and occlusion.
function openSack(T){
  const rings=[[0,0,.48],[.237,0,.52],[.291,.014,.62],[.31,.042,.91],[.307,.082,.85],
    [.328,.121,1],[.315,.151,.83],[.329,.197,1],[.332,.23,1],[.318,.262,.95],
    [.327,.324,1],[.32,.389,.99],[.326,.44,1],[.314,.501,.97],[.316,.55,1],
    [.298,.599,.94],[.274,.667,.68],[.295,.7,.69],[.309,.679,.81],[.32,.665,.82],
    [.331,.675,1],[.324,.706,.94],[.332,.735,1],[.323,.76,1],[.305,.776,1],
    [.278,.779,1],[.264,.768,.92],[.258,.743,.83],[.26,.717,.65],[.26,.63,.48]];
  const n=48,pos=[],uv=[],index=[],colors=[];
  rings.forEach(([r,h,shade],j)=>{
    for(let i=0;i<=n;i++){
      const a=2*PI*(i/n-.5);
      const seam=Math.abs(cos(a))<.03?.009:0;
      const crease=.011*sin(a*8+h*9)+.007*cos(a*13+h*6);
      const radius=r+seam+crease*(.6+.32*cos(8*h))+.009*sin(3*a+4*h);
      const lift=h*(.023*sin(3*a+.2)+.009*cos(5*a))+.012*sin(a*2+17*h)*sin(PI*h/.8);
      const y=h+lift;
      pos.push(j?radius*sin(a):0,y,j?radius*cos(a):0);
      uv.push(i/n,.009+h*1.25);
      colors.push(shade,shade,shade);
      const at=j*(n+1)+i;
      if(i&&j)index.push(at-n-2,at-n-1,at,at-n-2,at,at-1);
    }
  });
  const g=new T.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}

export function grainSacks(k){
  if(cache.has(k))return cache.get(k);
  const T=k.THREE,cloth=openSack(T),grain=kernels(k);
  const mat=new T.MeshLambertMaterial({map:burlap(T),vertexColors:true,side:T.DoubleSide});
  function sack(x,y,z,scale=1,yaw=0){
    k.mesh(cloth,mat,x,y,z,yaw,0,0,scale);
    const diameter=.544*scale;
    grain.pile(x,y+.708*scale,z,diameter,diameter,0,true,70);
  }
  cache.set(k,sack);
  return sack;
}
