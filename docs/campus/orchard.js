import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math,turn=2*PI;
const orchards=new WeakMap();

// Oil glands sit in little hollows with a raised lip. Derive both pigment
// and surface normals from the same height field so the highlights move
// across the pores when the fruit rolls. The other atlas tiles sample the
// flat border of this small normal map.
function peel(T,map,rand){
  const h=new Float32Array(256*256),pixels=new Uint8Array(h.length*4),rgb=map.image.data;
  for(let i=0;i<h.length;i++)h[i]=.13*(rand()-.5);
  for(let i=0;i<3700;i++){
    const x=4+248*rand(),y=4+248*rand(),r=.54+.77*rand(),depth=.25+.65*rand();
    for(let v=Math.floor(y)-3;v<=y+3;v++)for(let u=Math.floor(x)-2;u<=x+2;u++){
      const q=((x-u)**2*1.75+(y-v)**2*.65)/(r*r);
      h[u+v*256]+=depth*(q-1)*Math.exp(-q);
    }
  }
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=x+256*y,j=4*i,k=4*(512+x+768*y);
    const edge=Math.min(1,x/5,(255-x)/5,y/5,(255-y)/5);
    const dx=edge?(h[i-1]-h[i+1])*edge:0,dy=edge?(h[i+256]-h[i-256])*edge:0;
    const gain=127/Math.hypot(dx,dy,1);
    pixels[j]=128+dx*gain;pixels[j+1]=128+dy*gain;pixels[j+2]=128+gain;pixels[j+3]=255;
    const bloom=sin(x*.116+sin(y*.18))+cos(y*.095+x*.044)+sin(x*.36+y*.17);
    const shade=Math.min(255,242+edge*(h[i]*52+4*bloom+8*(rand()-.5)));
    rgb[k]=shade;rgb[k+1]=shade;rgb[k+2]=shade;rgb[k+3]=255;
  }
  const normal=new T.DataTexture(pixels,256,256);
  normal.repeat.set(3,2);normal.offset.set(-2,-1);
  normal.flipY=true;normal.generateMipmaps=true;
  normal.minFilter=T.LinearMipmapLinearFilter;normal.magFilter=T.LinearFilter;
  normal.needsUpdate=true;
  return normal;
}

// Fit existing unit UVs, such as a curled strip of zest, to the peel tile.
export function rindUV(geometry){
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const u=Math.min(1,Math.max(0,uv.getX(i)));
    uv.setXY(i,(516+248*u)/768,(260+248*uv.getY(i))/512);
  }
}

export function orchardSkin(T){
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
  const m=new T.MeshPhongMaterial({map,vertexColors:true,shininess:33,specular:0x70593d});
  m.normalMap=peel(T,map,rand);
  m.normalScale.set(.57,.57);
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
    const slice=name==='slice',wheel=name.endsWith('Wheel'),half=name==='half'||name.endsWith('Half');
    const lemon=name.startsWith('lemon'),lime=name.startsWith('lime')||name==='yellowLime';
    const pink=name==='grapefruitWheel';
    const color=slice?white:lemon?0xffd42a:pink?0xffaf41:!lime?0xff8011:name==='yellowLime'?0xd3d439:0x85ba23;
    const n=slice?20:28,steps=slice||wheel?3:half?8:16,extension=lemon?1.22:lime?1.065:.978;
    grid(n,steps,(i,u)=>{
      const t=i/steps,a=turn*u,b=t*PI*(half?.5:1),pole=cos(b);
      // Lemons taper to a nipple, while oranges have a shallow navel.
      const tip=lemon?.069:lime?.023:-.047;
      const h=slice||wheel?[-.17,-.124,.124,.17][i]*(wheel?.7:1):-pole*extension*(1+tip*pole**16);
      const r=(slice||wheel?[.957,1,1,.957][i]:sin(b))*(1+(slice?.042:.011)*sin(3*a+h)+.009*sin(2*a+.6*h));
      const y=slice||wheel?h:h+.019*sin(8*a)*pole**6*r;
      const shade=slice?.89+.095*t+.11*cos(a+.31):.95+.075*cos(a+.31)-.18*pole**8+.047*sin(3*a+2*h);
      point(r*sin(a),y,r*cos(a),516+u*(slice?119:248),slice?500-t*124:wheel?140-t*25:252-t*(half?124:248),color,shade);
    });
    if(slice||wheel||half){
      for(const side of half?[1]:[-1,1]){
        const cx=slice?704:lime||lemon?384:128,scale=slice?59:122;
        grid(n,4,(i,u)=>{
          const a=turn*u*side,rad=[.957,.914,.86,.43,0][i];
          const y=slice?.17:wheel?.119:[0,.009,.021,.033,.026][i];
          const r=(i===0&&half?1:rad)*(1+(slice?.042:.011)*sin(3*a+side*y)+.009*sin(2*a+.6*side*y));
          // Warm the lime cross-section to straw and yellow for lemons.
          const tint=lemon?(i?0xffcc99:0xff9f34):pink&&i>1?0xff999b:white;
          const gain=lemon?(i?1.36:4.3):1;
          point(r*sin(a),side*y,r*cos(a),cx+rad*scale*sin(a),384-(slice?64:0)+rad*scale*cos(a),tint,gain);
        });
      }
    }else{
      // A five-pointed calyx curves over the stem end.
      const end=extension*(lemon?1.069:lime?1.023:.953);
      grid(20,3,(i,u)=>{
        const r=[.162+.072*cos(u*5*turn),.104,.051,0][i];
        point(r*sin(turn*u),end+[lemon?-.066:-.019,.004,.018,.024][i],r*cos(turn*u),649,8,
          [0x557224,0x929535,0x67431d,0xb68741][i]);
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
  const mat=orchardSkin(k.THREE),models=new Map();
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
  // Contact shadows under fruit on flat counters, shared across all trays.
  let disk,shade;
  function contact(x,y,z,r){
    if(!disk){
      const T=k.THREE;
      disk=new T.CircleGeometry(1,16).rotateX(-PI/2);
      const colors=new Float32Array(disk.attributes.position.count*4);
      colors[3]=.74;
      disk.setAttribute('color',new T.BufferAttribute(colors,4));
      shade=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
      shade.userData.fineDetail=true;
    }
    k.mesh(disk,shade,x,y+.001,z,0,0,0,r*1.13);
  }
  // Seven fruit on the base, three in the gaps and one on top. Adjacent
  // layers are separated by the height of a tetrahedron of four fruit.
  function basket(kind,x,y,z,radius,yaw){
    const r=radius*.32,d=2.04*r,stretch=kind==='lemon'?1.28:kind==='lime'?1.08:1;
    const base=y+r*(kind==='lemon'?1.304:kind==='lime'?1.09:.944),rise=d*Math.sqrt(2/3)*stretch;
    contact(x,y,z,r);
    put(kind,x,base,z,r,yaw);
    for(let i=0;i<6;i++){
      const a=yaw+i*PI/3;
      contact(x+d*sin(a),y,z+d*cos(a),r);
      put(kind,x+d*sin(a),base,z+d*cos(a),r,a,.09*sin(4*a));
      if(i%2===0){
        const angle=a+PI/6,b=d/Math.sqrt(3);
        put(kind,x+b*sin(angle),base+rise,z+b*cos(angle),r,angle,.13*cos(3*a));
      }
    }
    put(kind==='orange'?'half':kind+'Half',x,base+2*rise,z,r,yaw,.86);
  }
  const api={
    model,basket,contact,material:mat,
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
