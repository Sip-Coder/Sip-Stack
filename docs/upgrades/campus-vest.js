// The shop roster specifies amber safety vests on both runners and the
// receiving driver. Fit a second layer to each posed uniform, allowing the
// original shirt to show through the open front, collar and armholes.
import * as T from 'three';

function panels(color,patch) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const g=canvas.getContext('2d');
  g.fillStyle='#'+color.toString(16).padStart(6,'0');
  g.fillRect(0,0,1024,512);
  for(let k=0;k<512;k+=3){
    g.fillStyle='rgba(85,40,16,.13)';g.fillRect(0,k,1024,1);
  }
  g.lineJoin='round';
  const dark='#363a38',silver='#e4eadc',light='#ffd896';
  const edge=(stroke,width,path)=>{
    g.lineWidth=width;g.strokeStyle=stroke;g.stroke(path);
  };
  function band(path) {
    edge('#915428',38,path);
    edge('#c78f51',34,path);
    edge(silver,27,path);
    edge('#c6cdc2',19,path);
    g.setLineDash([5,4]);edge('#fffbee',1.5,path);g.setLineDash([]);
  }
  function bound(path){
    g.save();g.globalCompositeOperation='destination-out';
    g.fillStyle='#000';g.fill(path);g.restore();
    edge(dark,10,path);
    g.setLineDash([4,4]);edge(light,1,path);g.setLineDash([]);
  }
  for(const x of [102,410,614,922]){
    const p=new Path2D();
    p.moveTo(x,368);p.lineTo(x,147);
    p.quadraticCurveTo(x,72,x+(x%512>256?-1:1)*81,-15);
    band(p);
  }
  for(const y of [367,427])band(new Path2D('M0 '+y+' H1024'));
  const gap=new Path2D('M-2 -8 H143 Q106 100 19 242 L12 512 H-2Z');
  bound(gap);
  g.save();g.translate(1024,0);g.scale(-1,1);bound(gap);g.restore();
  for(const x of [256,768]) {
    const hole=new Path2D();
    hole.ellipse(x,164,98,139,0,0,2*Math.PI);
    bound(hole);
  }
  bound(new Path2D('M375 -6 Q512 137 649 -6Z'));
  g.clearRect(0,482,1024,30);
  edge(dark,7,new Path2D('M0 482 H1024'));
  for(const x of [48,856]){
    g.fillStyle='#663e2399';g.fillRect(x,274,120,67);
    g.fillStyle='#e59c3d';g.fillRect(x+2,276,116,60);
    g.fillStyle=dark;g.fillRect(x,270,120,24);
    g.fillStyle=light;g.beginPath();g.arc(x+60,282,4,0,Math.PI*2);g.fill();
  }
  g.fillStyle=dark;g.fillRect(413,131,198,59);
  g.fillStyle='#fff5d9';g.textAlign='center';g.font='bold 30px system-ui';
  g.fillText(patch,512,171);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function fitVest(mesh,actor,id) {
  const body=mesh.groups.find(g=>g.shirt||/Stand collar blouse|Linen work shirt|Jacquard sweater/.test(g.name));
  const color=actor.spec.vest;
  const I=mesh.indices;
  const width=Math.max(I[body.start+1],I[body.start+2])-body.vert;
  let end=body.start,rows=1;
  do {end+=6*width;rows++;} while(end<body.end&&I[end]===body.vert+width*(rows-1));
  const count=rows*(width+1);
  const geo=new T.BufferGeometry(),tris=[];
  const uv=new T.BufferAttribute(new Float32Array(count*2),2);
  const position=new T.BufferAttribute(new Float32Array(count*3),3);
  const normal=new T.BufferAttribute(new Float32Array(count*3),3);
  const sampler=[];
  for(let y=0;y<rows;y++)for(let x=0;x<=width;x++) {
    const i=y*(width+1)+x,k=3*(body.vert+y*width+x%width);
    const h=mesh.V[k+1],u=x/width,v=(h-(mesh.man?104:102))/(mesh.man?42:38);
    uv.setXY(i,u,v);
    const pocket=Math.exp(-(((u-.078)/.071)**2+((v-.593)/.202)**2));
    const ease=.0068+.0047*pocket+.0015*Math.sin(6.28*u*21+v*7)+.0028*(1-v);
    sampler.push([k,3*i,ease]);
    if(x<width&&y<rows-1)tris.push(i,i+1,i+width+1,i+1,i+width+2,i+width+1);
  }
  geo.setIndex(tris);
  geo.setAttribute('position',position);
  geo.setAttribute('normal',normal);
  geo.setAttribute('uv',uv);
  const patch=id===82?'DOCK 01':id===75?'AISLE 04':'AISLE 02';
  const vest=new T.Mesh(geo,new T.MeshStandardMaterial({map:panels(color,patch),
    alphaTest:.56,roughness:.73,side:T.DoubleSide}));
  vest.name='Safety vest';
  actor.obj.add(vest);
  const {positions:p,normals:n}=actor.rig;
  return ()=>{
    for(const [k,i,amount] of sampler)for(let j=0;j<3;j++) {
      normal.array[i+j]=n[k+j];
      position.array[i+j]=p[k+j]+amount*n[k+j];
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}
