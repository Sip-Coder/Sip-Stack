import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math,turn=2*PI;
const kits=new WeakMap();

// One small, neutral sheet for waxy bloom, ridged fruits, fibrous roots
// and the mottled skin of a pickling cucumber. Tints live on the meshes.
function surface(T){
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x18120d,shininess:15});
  mat.userData.fineDetail=true;
  if(typeof document==='undefined')return mat;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=paintContext(canvas);
  let seed=192;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const dot=(x,y,w,h,ink)=>{
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fill();
  };
  c.fillStyle='#fffcfa';c.fillRect(0,0,512,512);
  for(let i=0;i<1550;i++){
    const x=rand()*256,y=rand()*256,r=rand()*4;
    dot(x,y,r,r*.8,i%3?'#2e293d1c':'#fefeff52');
  }
  for(let i=0;i<10;i++){
    const x=256+(i+.5)*25.6;
    for(const [w,col] of [[11,'#d8b37b'],[7,'#9c6b3c'],[4,'#fef8df']]){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,0);
      c.bezierCurveTo(x-9,68,x+7,178,x,256);c.stroke();
    }
    c.fillStyle='#a97741ba';c.fillRect(x+12,0,1.8,256);
  }
  c.fillStyle='#eddebe';c.fillRect(0,256,256,256);
  for(let i=0;i<980;i++){
    const x=rand()*256,y=256+rand()*256;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rand()*5-2,y+16,x+rand()*8-4,y+rand()*104);
    c.lineWidth=.6+rand()*3;c.strokeStyle=i%3?'#6d401c63':'#fff5c7b8';c.stroke();
  }
  for(let i=0;i<17;i++){
    const x=256+rand()*256;
    dot(x,507,6+rand()*10,rand()*221,'#36641340');
  }
  for(let i=0;i<1700;i++){
    const x=256+rand()*256,y=256+rand()*256;
    dot(x,y,1+rand()*2,1+rand()*2,i%5?'#33511866':'#fff98a77');
  }
  mat.map=paintedTexture(canvas,2);mat.map.colorSpace=T.SRGBColorSpace;
  return mat;
}

function specimen(T,id){
  const p=[],indices=[],uv=[],colors=[],tone=new T.Color();
  // Profiles run base to tip. Share normals across each longitude seam.
  const seams=[];
  function grid(nx,ny,tile,vertex){
    for(let j=0;j<=ny;j++){
      const first=p.length/3;
      for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny,a=turn*u;
        const [x,y,z,tint,brightness=1]=vertex(a,v,j);
        p.push(x,y,z);
        tone.set(tint).multiplyScalar(brightness);
        colors.push(tone.r,tone.g,tone.b);
        if(tile<0)uv.push(.02,.97);
        else uv.push(((tile%2)*256+3+250*u)/512,1-(Math.floor(tile/2)*256+253-250*v)/512);
        if(i&&j){
          const b=first+i;
          indices.push(b-nx-2,b-nx-1,b,b-nx-2,b,b-1);
        }
      }
      seams.push([first,first+nx]);
    }
  }
  if(id==='juniper'){
    // Three fused cone scales meet in a little triangular scar at the apex.
    grid(12,7,0,(a,t,j)=>{
      const r=[0,.65,.91,1,.93,.67,.36+.053*cos(3*a),0][j];
      const y=[-.96,-.78,-.39,.014,.39,.746,.916,.88][j];
      return [sin(a)*r,y,cos(a)*r,j===7?0x261533:0x566080,.48+.68*t+.09*sin(5*a)];
    });
    grid(12,2,-1,(a,t,j)=>{
      const r=[.16+.085*cos(3*a),.107,0][j];
      return [sin(a)*r,.931+.015*t+.026*sin(PI*t),cos(a)*r,j===1?0x987350:0x382333];
    });
  }else if(id==='coriander'){
    // Globular dry fruits, each made up of two mericarps.
    grid(20,7,1,(a,t,j)=>{
      const r=sin(PI*t)*(.97+.055*cos(10*a)+.02*cos(2*a));
      return [sin(a)*r,-cos(PI*t),cos(a)*r,j===7?0x7e391b:0xf2bc6d,.64+.4*t];
    });
    grid(6,2,-1,(a,t)=>[.13*(1-t)*sin(a),.917+.24*t,.13*(1-t)*cos(a),0x9d5423]);
  }else if(id==='angelica'){
    // Cut crown with cream centre, longitudinal furrows and forked rootlets.
    grid(12,8,2,(a,t,j)=>{
      const r=(.27+.02*sin(a*4+t*3))*(1-.64*t);
      return [1.03-1.98*t,.083*sin(5*t)+r*cos(a),.09*cos(8*t)+r*sin(a),0xe1a769,j===1?.67:1];
    });
    grid(12,3,-1,(a,t,j)=>{
      const r=[.27+.02*sin(4*a),.205,.12,0][j];
      return [1.03+.007*t,r*cos(a),.09+r*sin(a),[0xa05b26,0xf6cf89,0xe2af5c,0xffdf9a][j]];
    });
    for(let n=0;n<5;n++){
      const b=n*2.4;
      grid(5,5,2,(a,t)=>{
        const q=.18-n*.215-t*(.73+n*.039),r=.102*(1-t),d=.08+.29*t;
        return [q,d*cos(b)+r*cos(a)+.063*sin(7*t),d*sin(b)+r*sin(a),0xe4b16c];
      });
    }
  }else if(id==='cucumber'){
    grid(20,12,3,(a,t)=>{
      const r=.411*Math.pow(Math.max(0,sin(t*PI)),.36)*(1+.046*sin(a*5)+.035*sin(3*a+7*t));
      return [1-2*t,.102*cos(turn*t)+r*cos(a),.064*sin(t*PI)+r*sin(a),t<.7?0x457127:0x87aa35,.8+.21*cos(a)];
    });
    grid(6,3,-1,(a,t)=>[1+.148*t,.102+.083*t*t+.045*cos(a),.044*sin(a),0x48521f]);
    for(let i=0;i<19;i++){
      const a=i*2.4,t=.13+.74*((i*5)%19)/18;
      const h=.407*sin(PI*t)**.36*(1+.046*sin(a*5)+.035*sin(3*a+7*t));
      grid(5,1,-1,(b,v)=>{
        const r=h+.049*v,w=.042*(1-v);
        return [1-2*t+w*sin(b),.102*cos(turn*t)+r*cos(a)-w*cos(b)*sin(a),
          .064*sin(t*PI)+r*sin(a)+w*cos(b)*cos(a),v?0xc0c878:0x779434];
      });
    }
  }else{
    const date=id==='date';
    grid(date?7:12,5,date?2:1,(a,t,j)=>{
      const r=sin(PI*t)**(date?.5:.79)*(1+(date?.034:.125)*sin(3*a));
      return [r*sin(a),(t-.5)*(date?3.42:3.1),r*cos(a),date?(j===5?0x8d6427:0xdc7126):0xafc653,.73+.36*t];
    });
  }
  const g=new T.BufferGeometry();g.name=id;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
  const norm=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
  for(const [i,j] of seams){
    v.fromBufferAttribute(norm,i).add(w.fromBufferAttribute(norm,j)).normalize();
    norm.setXYZ(i,v.x,v.y,v.z);norm.setXYZ(j,v.x,v.y,v.z);
  }
  return g;
}

export function spices(k){
  if(kits.has(k))return kits.get(k);
  const mat=surface(k.THREE),forms=new Map();
  function put(id,x,y,z,r,yaw=0,pitch=0,roll=0){
    if(!forms.has(id))forms.set(id,specimen(k.THREE,id));
    k.mesh(forms.get(id),mat,x,y,z,yaw,pitch,roll,r);
  }
  // Radius of the conservatory sample dish is 0.30. The small still
  // display uses the same arrangement scaled to a shallow bowl.
  function tray(id,x,y,z,scale=1){
    if(id==='angelica'){
      for(let i=0;i<8;i++){
        const a=2.4*i,r=i<6?.158:.057;
        put(id,x+r*cos(a),y+.044+.029*Math.floor(i/3),z+r*sin(a),.125+.018*sin(i*5),1.3-a,i,.123*sin(a));
      }
      return;
    }
    const r=id==='juniper'?.049:.033,n=id==='juniper'?21:47;
    for(let i=0;i<n;i++){
      const a=i*2.4,d=scale*.221*Math.sqrt(i/n),size=scale*r*(1+.092*cos(i*7));
      put(id,x+d*cos(a),y+size,z+d*sin(a),size,a,.78*sin(i*7),.83*cos(i));
      if(i<n*.53)put(id,x-d*cos(a),y+size*2.51,z-d*sin(a),size*.98,a,.52*cos(i*4),.41*sin(i));
    }
  }
  const api={put,tray};kits.set(k,api);return api;
}
