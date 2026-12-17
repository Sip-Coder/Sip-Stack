import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math,turn=2*PI;
const orchards=new WeakMap();

// Keep the wax, rind and cut faces in one small sheet. The lime and the
// orange share a neutral dimpled rind, tinted on the mesh. Painted pores
// and veins follow the surface even on a rolling or upside-down fruit.
function skin(T){
  if(typeof document==='undefined')return new T.MeshPhongMaterial({vertexColors:true});
  const sheet=document.createElement('canvas');
  sheet.width=768;sheet.height=512;
  const c=paintContext(sheet);
  let seed=2791;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  function oval(x,y,w,h,ink,a=0){
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,a,0,turn);c.fill();
  }
  function tile(n,draw){
    c.save();c.translate(n%3*256,n>=3?256:0);
    c.beginPath();c.rect(0,0,256,256);c.clip();draw();c.restore();
  }
  function apple(green){
    const shade=c.createLinearGradient(0,0,0,256);
    (green?['#817b25','#eada4d','#bad641','#91ad25','#96701b']:
      ['#81371b','#fe9341','#de2924','#c91124','#7a1f14']).forEach((s,i)=>shade.addColorStop(i/4,s));
    c.fillStyle=shade;c.fillRect(0,0,256,256);
    for(let i=0;i<390;i++){
      const x=rand()*256,y=rand()*200;
      oval(x,y,.25+rand()*1.8,rand()*117,green?'#fff17f19':i%4?'#920e232e':'#ffbc4a37',rand()*.046-.023);
    }
    for(let i=0;i<490;i++)oval(rand()*256,rand()*256,.18+rand()*.52,.45+rand()*.57,i%5?'#ffe8a382':'#4e3a1899');
  }
  tile(0,()=>apple(false));tile(1,()=>apple(true));
  tile(2,()=>{
    c.fillStyle='#f5f5f5';c.fillRect(0,0,256,256);
    for(let i=0;i<4600;i++){
      const x=rand()*256,y=rand()*256,r=.28+.77*rand();
      oval(x,y,r,r*1.33,'#41241344');
      oval(x,y+r*.91,r,.45,'#ffffffcf');
    }
  });
  function citrus(lime){
    c.fillStyle=lime?'#7bb125':'#f67907';c.fillRect(0,0,256,256);
    c.translate(128,128);
    oval(0,0,113,113,lime?'#fffddd':'#ffefbc');
    for(let i=0;i<360;i++){
      const a=turn*rand(),r=103+rand()*11;
      oval(r*cos(a),r*sin(a),1.4,.69,'#ffffff94',a);
    }
    for(let i=0;i<10;i++){
      c.rotate(turn/10);
      const flesh=c.createRadialGradient(0,0,9,0,0,111);
      flesh.addColorStop(0,lime?'#ecf3a3':'#ffca62');
      flesh.addColorStop(.64,lime?'#b7d34b':i%2?'#ff8e12':'#fc810c');
      flesh.addColorStop(1,lime?'#edf786':'#ffba3c');
      c.fillStyle=flesh;
      c.beginPath();c.arc(0,0,105+3*rand(),-.286,.286);
      c.quadraticCurveTo(92,28,12,3);c.quadraticCurveTo(6,0,13,-3);
      c.quadraticCurveTo(96,-28,102,-30);c.fill();
      // Juice vesicles fan towards the central pith inside each membrane.
      for(let j=0;j<142;j++){
        const r=16+81*Math.sqrt(rand()),a=.465*(rand()-.5);
        oval(r*cos(a),r*sin(a),3+rand()*7,.45+.98*rand(),j%3?'#fff9b64e':'#95461135',a+.44*(rand()-.5));
      }
      if(!lime&&(i===3||i===8)){
        oval(32,0,9,4,'#c57b33');oval(32,-1,8,3.4,'#fff3bf');
      }
    }
  }
  tile(3,()=>citrus(false));tile(4,()=>citrus(true));
  tile(5,()=>{
    c.fillStyle='#d5a162';c.fillRect(0,0,128,256);
    for(let i=0;i<750;i++)oval(128*rand(),256*rand(),.26+rand()*.67,rand()*14,i%2?'#fedcae7f':'#834e2a45',.06);
    for(let j=0;j<8;j++){
      const y=j*35+1;
      for(let n=0;n<4;n++){
        c.beginPath();c.moveTo(0,y+n);
        c.bezierCurveTo(53,y+13+n*2,91,y-12+n,128,y+n);
        c.lineWidth=1+n*.45;
        c.strokeStyle=['#80421c69','#9d6439ad','#f9ce89','#ffdfa933'][n];c.stroke();
      }
    }
    oval(192,64,64,64,'#ffcc43');
    for(let i=0;i<720;i++){
      const a=turn*rand(),r=57*Math.sqrt(rand());
      oval(192+cos(a)*r,64+sin(a)*r,1+3*rand(),.6,i%3?'#fff6b580':'#a3702d55',a);
    }
    c.fillStyle='#48822f';c.fillRect(128,128,128,128);
    c.lineWidth=2;
    for(let i=0;i<12;i++)for(const s of [-1,1]){
      c.beginPath();c.moveTo(192,158+i*10);
      c.quadraticCurveTo(192+s*28,146+i*10,192+s*61,120+i*10);
      c.strokeStyle=i%2?'#b5c94477':'#1d561f99';c.stroke();
    }
    c.fillStyle='#b1c964';c.fillRect(190,128,4,128);
    c.fillStyle='#fff';c.fillRect(128,0,17,17);
  });
  const map=paintedTexture(sheet,3);map.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshPhongMaterial({map,vertexColors:true,shininess:27,specular:0x44362b});
  m.userData.fineDetail=true;
  return m;
}

// Sweep the profile around +Y. Duplicate the seam for UVs, then reunite
// the normals so the light rolls smoothly across both edges of the peel.
function form(T,name,radius){
  const pos=[],uv=[],tints=[],faces=[],seams=[],ink=new T.Color();
  function point(x,y,z,u,v,c,shade=1){
    pos.push(x*radius,y*radius,z*radius);
    uv.push(u/768,1-v/512);
    ink.setHex(c).multiplyScalar(shade);
    tints.push(ink.r,ink.g,ink.b);
  }
  function grid(n,m,sample,closed=true){
    for(let i=0;i<=m;i++){
      const first=pos.length/3;
      for(let j=0;j<=n;j++){
        sample(i,j/n);
        if(!i||!j)continue;
        const k=first+j;
        faces.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
      }
      if(closed)seams.push([first,first+n]);
    }
  }
  function stem(y){
    grid(7,3,(i,u)=>{
      const r=[.054,.038,.043,0][i];
      point(r*sin(turn*u)+i*.038,y+[0,.18,.37,.38][i],r*cos(turn*u),649,8,i===3?0x66341b:0x80502d);
    });
  }
  const white=0xffffff;
  if(name==='apple'||name==='greenApple'||name==='pear'){
    const pear=name==='pear';
    const rows=pear?[[0,-1.31],[.36,-1.42],[.67,-1.34],[.91,-1.05],[1,-.66],[.96,-.27],
      [.78,.11],[.5,.53],[.411,.96],[.331,1.26],[.19,1.395],[0,1.31]]:
      [[0,-.69],[.349,-.85],[.53,-.808],[.713,-.654],[.896,-.356],[.996,0],
        [.989,.351],[.868,.647],[.641,.827],[.389,.852],[.201,.752],[.127,.657],[0,.60]];
    grid(20,rows.length-1,(i,u)=>{
      const [r,y]=rows[i],a=turn*u,f=sin(5*a+.3*y),v=i/(rows.length-1);
      const w=r*(1+f*(.013+.034*y*y)+.035*sin(a-.3*y));
      point(w*sin(a)+.045*y,y+.046*f*r*y,w*cos(a),4+(name==='apple'?0:256)+u*248,252-248*v,white,
        .62+.48*Math.min(1,r*1.24)+.1*sin(3*a+y));
    });
    stem(pear?1.31:.6);
  }else if(name==='leaf'){
    grid(4,7,(i,u)=>{
      const t=i/7,w=2*u-1,width=.197*sin(t*PI)**.72;
      point(t*.96,.15*sin(t*PI)+.05*w*w-.16*t,width*w,764-u*120,508-119*t,white);
    },false);
  }else if(name==='ginger'){
    // Broad knuckles, constricted joints and emerging side shoots.
    function finger(x,y,z,length,width,yaw,lift){
      const rows=[0,.56,.86,1,.96,.83,.88,.97,.93,.821,.74,.81,.826,.754,.625,.45,0];
      grid(12,rows.length-1,(i,u)=>{
        const a=u*turn,t=i===15?.982:i/(rows.length-1),r=rows[i]*width*(1+.065*sin(3*a+t*4));
        const v=-r*sin(a),d=r*.89*cos(a)+.08*sin(t*4),h=t*length;
        const l=h*cos(lift)-v*sin(lift);
        point(x+cos(yaw)*l+sin(yaw)*d,y+sin(lift)*h+cos(lift)*v,z-sin(yaw)*l+cos(yaw)*d,
          516+119*u,507-244*t,i>=14?0xffdbc3:white,.76+.31*t);
      });
    }
    finger(-.94,-.135,0,1.88,.36,.05,.04);
    finger(-.53,-.08,0,.735,.254,-1.38,.276);
    finger(-.21,-.091,-.04,.723,.282,1.16,.36);
    finger(.075,-.116,.096,.68,.26,-.94,.45);
    finger(.43,.003,-.015,.625,.212,1.04,.41);
    finger(-.65,.016,.03,.49,.211,2.1,1);
  }else{
    const slice=name==='slice',half=name==='half'||name==='limeHalf'||name==='lemonHalf';
    const lemon=name==='lemon'||name==='lemonHalf';
    const lime=name==='lime'||name==='limeHalf'||name==='yellowLime';
    const color=slice?white:lemon?0xffcf1b:!lime?0xff8815:name==='yellowLime'?0xe1d737:0x91bb31;
    const n=20,steps=slice?3:half?7:13,extension=lemon?1.24:lime?1.075:.986;
    grid(n,steps,(i,u)=>{
      const t=i/steps,a=turn*u,b=t*PI*(half?.5:1);
      const h=slice?[-.17,-.124,.124,.17][i]:-cos(b)*extension*(lemon?1+.08*cos(b)**14:1);
      const r=(slice?[.957,1,1,.957][i]:sin(b))*(1+(slice?.042:.015)*sin(3*a+h)+.019*sin(2*a+.6*h));
      point(r*sin(a),h,r*cos(a),516+u*(slice?119:248),slice?500-t*124:252-t*248,color,.89+.095*t+.11*cos(a+.31));
    });
    if(slice||half){
      for(const side of slice?[-1,1]:[1]){
        const cx=slice?704:lime||lemon?384:128,scale=slice?59:122;
        grid(n,4,(i,u)=>{
          const a=turn*u*side,rad=[.957,.914,.86,.43,0][i];
          const y=slice?.17:[0,.009,.021,.033,.026][i];
          const r=(i===0&&!slice?1:rad)*(1+(slice?.042:.015)*sin(3*a+side*y)+.019*sin(2*a+.6*side*y));
          // Warm the lime cross-section to straw and yellow for lemons.
          const tint=lemon?(i?0xffcc99:0xff9f34):white,gain=lemon?(i?1.36:4.3):1;
          point(r*sin(a),side*y,r*cos(a),cx+rad*scale*sin(a),384-(slice?64:0)+rad*scale*cos(a),tint,gain);
        });
      }
    }else{
      // Small green calyx in a shallow depression at the stem end.
      grid(10,2,(i,u)=>{
        const r=[.16+.066*cos(u*5*turn),.086,0][i];
        point(r*sin(turn*u),extension*(lemon?1.08:1)+[-.028,.016,.031][i],r*cos(turn*u),649,8,i===2?0x80502a:0x667533);
      });
    }
  }
  const g=new T.BufferGeometry();
  g.name=name;
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  const n=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3();
  for(const [i,j] of seams){
    a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,j)).normalize();
    n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(j,a.x,a.y,a.z);
  }
  g.computeBoundingSphere();
  return g;
}

export function orchard(k){
  if(orchards.has(k))return orchards.get(k);
  const mat=skin(k.THREE),models=new Map();
  function model(name,r=1){
    const key=name+'/'+r;
    if(!models.has(key))models.set(key,[form(k.THREE,name,r),mat]);
    return models.get(key);
  }
  function put(name,x,y,z,r,yaw,tilt=0){
    k.mesh(...model(name),x,y,z,yaw,tilt,0,r);
  }
  let count=0;
  function pome(name,x,y,z,r,yaw){
    put(name,x,y,z,r,yaw);
    if(++count%3===1)put('leaf',x+r*.088*cos(yaw),y+r*(name==='pear'?1.62:.919),z-r*.088*sin(yaw),r,yaw,.18);
  }
  const api={
    model,
    apple:(x,y,z,r,green=false,yaw=0)=>pome(green?'greenApple':'apple',x,y,z,r,yaw),
    pear:(x,y,z,r,yaw=0)=>pome('pear',x,y,z,r,yaw),
    orange:(x,y,z,r,yaw=0)=>put('orange',x,y,z,r,yaw),
    half:(x,y,z,r,yaw=0,tilt=.85)=>put('half',x,y,z,r,yaw,tilt),
    lime:(x,y,z,r,yaw=0,yellow=false)=>put(yellow?'yellowLime':'lime',x,y,z,r,yaw),
    limeHalf:(x,y,z,r,yaw=0,tilt=.85)=>put('limeHalf',x,y,z,r,yaw,tilt),
    lemon:(x,y,z,r,yaw=0)=>put('lemon',x,y,z,r,yaw),
    lemonHalf:(x,y,z,r,yaw=0,tilt=.85)=>put('lemonHalf',x,y,z,r,yaw,tilt),
    ginger:(x,y,z,r,yaw=0)=>put('ginger',x,y,z,r,yaw),
    slice:(x,y,z,r,yaw=0,tilt=0)=>put('slice',x,y,z,r,yaw,tilt)
  };
  orchards.set(k,api);
  return api;
}
