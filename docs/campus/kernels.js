import {seeded} from './seeded.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const cache=new WeakMap();
const {PI,sin,cos}=Math;
const hues=['#ecb969','#b2602c','#552b1c','#f5ca6a'];
// A longitudinal furrow in each husk and a short pale hilum on each pea.
// The four swatches also colour the recessed grains below the surface.
function finish(T){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const g=paintContext(canvas),rand=seeded(59);
  hues.forEach((tone,i)=>{
    g.save();g.translate(i*256,0);
    g.beginPath();g.rect(0,0,256,512);g.clip();
    g.fillStyle=tone;g.fillRect(0,0,256,512);g.save();g.scale(1,.5);
    if(i!==3){
      for(let n=0;n<250;n++){
        const u=rand()*256,v=rand()*300-90;
        g.strokeStyle=n%2?'#ffedac3a':'#39190734';g.lineWidth=.5+rand()*3;
        g.beginPath();g.moveTo(u,v);
        g.quadraticCurveTo(u+rand()*13-6,v+116,u+rand()*6-3,v+90+rand()*260);g.stroke();
      }
      for(const [w,c] of [[10,'#ffdd8a99'],[7,'#865120'],[4,'#381500']]){
        g.fillStyle=c;g.beginPath();g.ellipse(128,249,w,220,0,0,2*PI);g.fill();
      }
      g.fillStyle='#ffe4a580';g.beginPath();g.ellipse(128,459,19,27,0,0,2*PI);g.fill();
    }else{
      for(const [w,h,c] of [[10,40,'#b58242'],[8,36,'#fff0c8'],[2,25,'#d6a467']]){
        g.fillStyle=c;g.beginPath();g.ellipse(128,243,w,h,0,0,2*PI);g.fill();
      }
    }
    for(let n=0;n<1100;n++){
      g.fillStyle=n%4?'#592d142b':'#ffedaa59';g.fillRect(rand()*256,rand()*512,2,2+rand()*4);
    }
    g.restore();g.translate(0,256);
    g.fillStyle=['#8b4e22','#783515','#30140e','#b3792d'][i];g.fillRect(0,0,256,256);
    for(let j=0;j<540;j++){
      g.save();g.translate(rand()*256,rand()*256);g.rotate(rand()*PI);
      g.fillStyle=tone;g.globalAlpha=.37+.57*rand();
      g.beginPath();g.ellipse(0,0,i===3?10:18,8,0,0,2*PI);g.fill();
      g.strokeStyle='#351209';g.stroke();g.fillStyle='#4c270a';g.fillRect(-7,0,14,1);g.restore();
    }
    g.restore();
  });
  const map=paintedTexture(canvas,3);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map,vertexColors:true});
  mat.userData.fineDetail=true;
  return mat;
}

function seed(T,type){
  const pea=type===3,n=12,positions=[],uv=[],colors=[],faces=[];
  const shape=pea?[0,.56,.86,.98,1,.96,.86,.55,0]:[0,.61,.94,1,.94,.75,.45,.14,0];
  for(let j=0;j<shape.length;j++){
    const t=j/8,l=2*t-1;
    for(let i=0;i<=n;i++){
      const a=(i-6)*PI/6,depth=pea?.9:.383;
      const groove=i===6?(pea?.09:.38)*(1-l*l):0;
      const r=shape[j]*(1+.035*sin(a*3+l));
      positions.push(r*sin(a)*(pea?1:.426),l,-depth*r*(cos(a)-groove)+.053*l*l);
      const shade=(.78+.2*cos(l*2.3)+.04*sin(a*4+j))*(1-groove);
      colors.push(shade,shade,shade);
      uv.push((type+.02+i/n*.96)/4,.51+.48*t);
      const b=positions.length/3-1;
      if(i&&j)faces.push(b-n-2,b-1,b,b-n-2,b,b-n-1);
    }
  }
  return geometry(T,positions,uv,colors,faces);
}
function geometry(T,pos,uv,colors,index){
  const g=new T.BufferGeometry();
  for(const [key,values,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,size));
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}
export function kernels(k){
  if(cache.has(k))return cache.get(k);
  const T=k.THREE,mat=finish(T),shapes=hues.map((_,i)=>seed(T,i));
  function put(type,x,y,z,size,yaw=0,pitch=0,roll=0){
    k.mesh(shapes[type],mat,x,y,z,yaw,pitch,roll,size);
  }
  // Scatter the top layer over a domed bed. A circular boundary fits sacks
  // and hoppers. The rectangular variant fills the divided tasting trays.
  function pile(x,y,z,w,d,type=0,round=false,count=190){
    const pea=type===3,rand=seeded(Math.floor((x+11)*958+type*347+171*z)>>>0);
    const pos=[],uv=[],colors=[],index=[],n=8;
    const height=(a,b)=>Math.max(0,1-a*a-b*b)*Math.min(w,d)*.109;
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
      let a=j/4-1,b=i/4-1;
      if(round)[a,b]=[a*Math.sqrt(1-b*b/2),b*Math.sqrt(1-a*a/2)];
      pos.push(w*a/2,height(a,b),d*b/2);
      uv.push((type+.01+j/n*.98)/4,.01+i/n*.47);
      colors.push(.8,.8,.8);
      const m=i*(n+1)+j;
      if(i&&j)index.push(m-n-2,m-1,m,m-n-2,m,m-n-1);
    }
    k.mesh(geometry(T,pos,uv,colors,index),mat,x,y,z);
    const size=Math.sqrt(w*d/count)*(pea?.53:1.02)*(round?.88:1);
    for(let j=0;j<count;j++){
      const angle=j*2.39996,dist=Math.sqrt((j+.5)/count);
      const u=round?cos(angle)*dist:rand()*2-1,v=round?sin(angle)*dist:rand()*2-1;
      const r=size*(.76+rand()*.43),yaw=rand()*2*PI;
      const a=u*(1-(round?1.4:pea?1.8:1.2)*r/w),b=v*(1-(round?1.4:pea?1.8:1.2)*r/d);
      const lift=pea?.52:.19;
      put(type,x+a*w/2,y+height(a,b)+r*(lift+.25*rand()),z+b*d/2,r,yaw,pea?rand()*PI:PI/2+.59*(rand()-.5),pea?rand()*PI:1.44*(rand()-.5));
    }
  }
  const api={pile,pea:(...args)=>put(3,...args),barley:(...args)=>put(0,...args)};
  cache.set(k,api);
  return api;
}
