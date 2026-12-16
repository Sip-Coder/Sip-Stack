import {reserveCases,counterBays} from './shop-layout.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math;

function paint(T,w,h,draw){
  const cover=document.createElement('canvas');
  cover.width=w;cover.height=h;
  draw(paintContext(cover),w,h);
  const map=paintedTexture(cover,4);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map});
}

// Pack a floor plan and two tiles of surface grain into one texture. The
// red channel stays registered to the furniture, while green and blue
// repeat at different scales for the trowel marks and exposed aggregate.
function concrete(k,random){
  const T=k.THREE;
  const floor=paint(T,512,512,(c,w,h)=>{
    c.fillStyle='white';c.fillRect(0,0,w,h);
    c.translate(w/2,h/2);c.scale(w/32,h/30);
    c.fillStyle=c.shadowColor='#191919';
    function shade(x,z,width,depth){
      for(const blur of [21,6]){
        c.shadowBlur=blur;
        c.fillRect(x-width/2,z-depth/2,width,depth);
      }
    }
    for(const x of [-15.7,-10,-5,0,5,10,15.7]){
      for(const z of [-4.7,4.7])shade(x,z,Math.abs(x)>15?.6:1.14,5.35);
      if(Math.abs(x)<11)shade(x,8.02,1.27,.83);
    }
    for(const x of [7,11])shade(x,12.2,.96,2.7);
    for(const {x,z,w,d} of [...reserveCases,...counterBays])shade(x,z,w-.05,d-.04);
    shade(0,-14.6,29.6,1.16);
    c.lineWidth=.12;c.strokeStyle=c.fillStyle;c.strokeRect(-16,-15,32,30);
    const image=c.getImageData(0,0,w,h),p=image.data;
    // Smooth periodic noise. All octave sizes divide the tile exactly.
    const noise=new Float32Array(w*h);
    for(let step=128;step>1;step/=2){
      const n=w/step;
      const g=Float32Array.from({length:n*n},()=>random()-.5);
      const gain=18+Math.sqrt(step)*6;
      for(let y=0;y<h;y++){
        const a=(y/step|0)*n,b=(a+n)%(n*n),v=(y%step)/step;
        for(let x=0;x<w;x++){
          const i=x/step|0,j=(i+1)%n,u=(x%step)/step;
          noise[y*w+x]+=gain*((1-v)*(g[a+i]*(1-u)+g[a+j]*u)+v*(g[b+i]*(1-u)+g[b+j]*u));
        }
      }
    }
    for(let i=0;i<noise.length;i++){
      p[i*4+1]=128+noise[i];
      p[i*4+2]=128+random()*110-55-(random()<.02?70:0);
    }
    c.putImageData(image,0,0);
  });
  const {map}=floor;
  map.colorSpace=T.NoColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  // Reflect the regular ceiling array in the polished slab analytically.
  // There is no second render pass or per-light loop on a phone.
  floor.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=(vMapUv-.5)*vec2(32.,-30.);
      float shade=texture2D(map,vMapUv).r;
      vec2 grain=texture2D(map,p*.16).gb-.5;
      vec2 fleck=texture2D(map,p*.53).gb-.5;
      float patina=grain.x*.45+grain.y*.20+fleck.x*.24+fleck.y*.25;
      vec2 joint=abs(mod(p+2.5,5.)-2.5);
      float seam=min(joint.x,joint.y);
      float saw=.18*(1.-smoothstep(.003,.013,seam));
      float wear=.04*(1.-smoothstep(.01,.05,seam));
      vec3 slab=vec3(.236,.247,.235)*(1.+patina-saw+wear);
      vec2 ray=(p-cameraPosition.xz)/max(cameraPosition.y,.35);
      vec2 mirror=p+ray*5.69;
      vec2 lamp=vec2(2.5,0.)+5.*clamp(floor((mirror+vec2(0.,2.5))/5.),vec2(-3.,-2.),vec2(2.));
      vec2 d=abs(mirror-lamp+grain*.8+fleck*.65);
      float radius=length(max(d-vec2(.28,.54),0.));
      float glow=.29*exp(-radius*radius*1.8)+.074*exp(-radius*radius*.17);
      slab+=vec3(.96,.978,1.)*glow*(.94+patina);
      diffuseColor.rgb=slab*(.23+.77*shade);
    `);
  };
  k.mesh(new T.PlaneGeometry(32,30),floor,0,0,0,0,-PI/2);
}

function roof(k){
  const {box,cyl,rod,THREE:T}=k;
  const steel=0x757f94,iron=0x48556a,bone=0xc7cfd0,red=0xa53237;
  const metal=new T.MeshPhongMaterial({color:0x87969f,shininess:15,specular:0x667787});
  const panel=new T.MeshBasicMaterial({color:0xfffef7});
  box(0,7.24,0,32.1,.16,30.1,0x687990);
  for(let i=-62;i<=62;i++)box(0,7.125,i*.24,32,.072,.086,steel);
  for(let x=-15;x<=15;x+=5){
    for(const y of [7.06,6.43]){
      box(x,y,0,.16,.045,30,iron);
      box(x,y+.04,0,.045,.06,30,steel);
    }
    for(let i=-10;i<10;i++){
      const z=i*1.5;
      for(const s of [-1,1])rod([x,6.46,z+.75],[x,7.06,z+.75+.75*s],.04,steel,5);
    }
    for(const s of [-1,1])box(x,6.38,s*14.88,.28,.13,.24,iron);
  }
  // Suspended air trunks, band clamps, down-facing diffusers and red mains.
  for(const x of [-5,5]){
    cyl(x,6.02,0,.32,.32,30,metal,24,PI/2);
    for(let z=-14;z<=14;z++){
      cyl(x,6.02,z,.331,.331,.034,iron,16,PI/2);
      if(z%4)continue;
      for(const s of [-1,1])cyl(x+s*.34,6.45,z,.018,.018,1.32,iron,5);
      box(x,5.68,z,.77,.05,.06,steel);
      box(x,5.68,z+1,.46,.16,.93,bone);
      for(let i=-4;i<=4;i++)box(x,5.597,z+1+i*.09,.42,.012,.047,iron);
    }
  }
  cyl(-.85,6.07,0,.125,.125,30,red,14,PI/2);
  for(let z=-12;z<=12;z+=6){
    cyl(0,5.44,z,.052,.052,32,red,9,0,0,PI/2);
    cyl(-.85,5.77,z,.073,.073,.7,red,9);
    cyl(-.85,6.07,z,.149,.149,.23,0x7f2834,12,PI/2);
    for(let x=-15;x<=15;x+=5){
      cyl(x,5.96,z,.014,.014,1,steel,5);
      cyl(x,5.39,z,.04,.035,.2,0xb09460,6);
      cyl(x,5.29,z,.064,.064,.018,bone,8);
    }
  }
  // Parallel to the aisles. Keep the array in sync with the floor reflection.
  for(let x=-12.5;x<=12.5;x+=5)for(let z=-10;z<=10;z+=5){
    for(const s of [-1,1])cyl(x,6.43,z+s*.52,.011,.011,1.34,iron,5);
    box(x,5.77,z,.73,.14,1.52,bone);
    box(x,5.69,z,.665,.027,1.45,panel);
    box(x,5.672,z,.011,.014,1.46,bone);
  }
}

// Original illustrated wall cards take the place of supplier adverts.
function poster(T,title,ink,light,art,random){
  return paint(T,768,288,(c,w,h)=>{
    function circle(x,y,r,fill){
      c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
    }
    function path(d,fill){c.fillStyle=fill;c.fill(new Path2D(d))}
    c.fillStyle=ink;c.fillRect(0,0,w,h);
    const ivory='#ffefc9';
    circle(615,128,103,light);
    // Rays, distant foothills and converging crop rows.
    c.save();c.translate(615,128);
    for(let i=0;i<36;i++){
      c.rotate(PI/18);path('M0 0L-5 102L5 102Z','#ffffff20');
    }
    c.restore();
    path('M0 223Q165 199 345 219Q465 225 552 188T768 162V288H0Z',light);
    path('M0 254Q175 191 399 242Q556 276 768 184V288H0Z',ink);
    for(let i=0;i<10;i++)path('M405 245L'+(140+i*47)+' 288h25Z',light);
    c.save();c.translate(615,139);
    if(art==='grain'){
      for(let n=-1;n<=1;n++){
        c.save();c.translate(n*30,15);c.rotate(n*.24);
        c.fillStyle=ink;c.fillRect(-2,-45,4,125);
        for(const s of [-1,1])for(let i=0;i<5;i++){
          c.save();c.translate(0,22-i*15);c.scale(s,1);
          path('M0 0Q23 0 18 -30Q18 -17 0 -12Z',ink);c.restore();
        }
        path('M0 -44Q-17 -56 0 -94Q17 -56 0 -44',ink);c.restore();
      }
    }else if(art==='citrus'){
      circle(0,0,75,ink);circle(0,0,68,ivory);
      for(let i=0;i<9;i++){
        c.rotate(2*PI/9);
        path('M-2 -10L-18 -55Q0 -62 18 -55L2 -10Z',light);
      }
    }else if(art==='receipt'){
      c.rotate(.1);
      path('M-52 70V-77H52V70L39 61L26 70L13 61L0 70L-13 61L-26 70L-39 61Z',ivory);
      c.fillStyle=ink;
      for(let y=-61;y<0;y+=16){
        c.fillRect(-39,y,45,6);c.fillRect(22,y,17,6);
      }
      for(let x=-38;x<=38;x+=5)c.fillRect(x,15,x%3?2:4,28);
    }else if(art==='grapes'){
      path('M0 -43Q-45 -46 -66 -75Q-18 -95 0 -43Q29 -94 69 -76Q43 -45 0 -43',ink);
      for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)circle(35*(j-1.5+i*.5),i*32-22,16,ink);
    }else{
      for(const x of [-41,0,41]){
        c.save();c.translate(x,x?20:-17);
        path('M-7 -62H7L9 -24Q19 -19 18 -7V57Q18 62 12 62H-12Q-18 62 -18 57V-7Q-19 -19 -9 -24Z',ink);
        c.fillStyle=ivory;c.fillRect(-13,5,26,34);circle(0,15,6,light);c.restore();
      }
    }
    c.restore();
    c.textAlign='center';c.textBaseline='middle';
    c.font='bold 87px Georgia,serif';
    c.fillStyle='#0004';c.fillText(title,260,138,440);
    c.fillStyle=ivory;c.fillText(title,257,134,440);
    c.strokeStyle=ivory;c.lineWidth=3;c.strokeRect(10,10,w-20,h-20);
    for(let i=0;i<2800;i++){
      c.fillStyle=i%2?'#ffffff18':'#290e091e';
      c.fillRect(w*random(),h*random(),random()*4,random()*2);
    }
  });
}

// A repeating upper wall spans a bay between pilasters. Light catches
// the middle of each bay, leaving a shaded band under the roof trusses.
function walls(k,random){
  const {THREE:T,box}=k;
  const enamel=tint=>paint(T,512,256,(c,w,h)=>{
    const light=c.createLinearGradient(0,0,0,h);
    light.addColorStop(0,'#202832b8');light.addColorStop(.23,'#292e381c');
    light.addColorStop(.76,'#ffecd408');light.addColorStop(1,'#fff4cd42');
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    c.fillStyle=light;c.fillRect(0,0,w,h);
    const shade=c.createLinearGradient(0,0,w,0);
    for(const [t,v] of [[0,'45'],[.1,'00'],[.9,'00'],[1,'45']])shade.addColorStop(t,'#432b16'+v);
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    for(let i=0;i<2500;i++){
      c.fillStyle=i%2?'#ffffff0d':'#18160a10';
      c.fillRect(w*random(),h*random(),4*random(),3*random());
    }
  });
  const blocks=paint(T,512,256,(c,w,h)=>{
    c.fillStyle='#bcb29f';c.fillRect(0,0,w,h);
    for(let i=0;i<10;i++)for(let j=-1;j<10;j++){
      const x=(j+(i%2)/2)*w/10,y=i*h/10;
      c.fillStyle=random()>.5?'#d3c7b0':'#d5c9b2';c.fillRect(x+.3,y+.5,50.65,24.9);
      c.fillStyle='#ddd6c4';c.fillRect(x,y+.5,50.6,1);
    }
    const shadow=c.createLinearGradient(0,0,0,h);
    shadow.addColorStop(0,'#40120050');shadow.addColorStop(.18,'#47300000');
    shadow.addColorStop(.76,'#57300000');shadow.addColorStop(1,'#39230258');
    c.fillStyle=shadow;c.fillRect(0,0,w,h);
  });
  blocks.map.wrapS=T.RepeatWrapping;blocks.map.repeat.x=6;
  for(const d of [-1,1]){
    const upper=enamel(d===1?'#cead82':'#9ea85b');
    for(let i=-1;i<=1;i++){
      box(i*10,4.86,d*15.10,10,4.68,.2,upper);
      box(d*16.10,4.86,i*10,.2,4.68,10,upper);
    }
    for(const x of [-15.5,15.5])box(x,4.86,d*15.1,1,4.68,.2,upper);
    for(const [y,h,color,inset] of [[1.31,2.62,blocks,.08],[2.58,.28,0xb53c3a,.05],
      [2.39,.06,0xffe79f,.02],[.11,.22,0x354040,.05],[6.78,.66,0x515c60,.05]]){
      box(0,y,d*(15+inset),32,h,.2,color);
      box(d*(16+inset),y,0,.2,h,30,color);
    }
    for(const z of [-9.8,0,9.8])box(d*15.94,3.55,z,.19,7.1,.29,0xc7b38d);
    for(const x of [-15,-5,5,15])box(x,3.55,d*14.94,.29,7.1,.19,0xc7b38d);
  }
}

function exit(k){
  const {THREE:T,box,mesh}=k;
  const casing=0x27383d,alloy=0x93a4a7;
  const frost=paint(T,256,256,c=>{
    const wash=c.createLinearGradient(0,0,100,256);
    wash.addColorStop(0,'#c2e2e9');wash.addColorStop(.53,'#fff3d3');wash.addColorStop(1,'#86a4a4');
    c.fillStyle=wash;c.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=4){c.fillStyle='#f1f4ef31';c.fillRect(i,0,2,256)}
  });
  box(0,1.38,14.942,5.64,2.76,.089,frost);
  for(let i=-2;i<=2;i++)box(i*1.4,1.38,14.846,.075,2.76,.114,casing);
  for(const y of [.08,1.02,2.65])box(0,y,14.847,5.68,.106,.122,casing);
  box(0,2.76,14.79,5.76,.24,.35,alloy);
  box(0,2.74,14.58,.32,.14,.1,casing);
  for(const s of [-1,1]){
    box(s*.7,1.11,14.778,1.35,.07,.046,0xca9a37);
    box(s*.7,.135,14.76,1.33,.19,.063,alloy);
  }
  const exitSign=paint(T,384,128,c=>{
    c.fillStyle='#086040';c.fillRect(0,0,384,128);
    c.lineWidth=4;c.strokeStyle=c.fillStyle='white';c.strokeRect(5,5,374,118);
    c.font='bold 100px Arial,sans-serif';c.textAlign='center';c.fillText('EXIT',192,99);
  });
  box(0,3.25,14.84,1.72,.61,.21,casing);
  mesh(new T.PlaneGeometry(1.66,.56),exitSign,0,3.25,14.726,PI);
  box(0,.011,14.07,4.82,.022,1.53,0x222b2b);
  for(let i=-15;i<=15;i++)box(0,.024,14.07+.045*i,4.64,.007,.023,0x384341);
}

export function shopShell(k){
  const {THREE:T,box,mesh}=k;
  let seed=29961;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  concrete(k,random);
  roof(k);
  const print=new T.PlaneGeometry(7.36,2.76);
  function card(x,z,yaw,...design){
    box(x,4.77,z,7.46,2.86,.07,0x3d3731,yaw);
    mesh(print,poster(T,...design,random),x+.04*sin(yaw),4.77,z+.04*cos(yaw),yaw);
  }
  walls(k,random);
  card(-10,-14.90,0,'Lager & Ale','#195051','#d99e39','grain');
  card(0,-14.90,0,'Cider & Wine','#7c303d','#d19c51','grapes');
  card(10,-14.90,0,'Cold Drinks','#155570','#ee993c','citrus');
  card(-15.90,4.7,PI/2,'Whiskey','#60322a','#cf8b39','grain');
  card(-15.90,-4.7,PI/2,'World Whisky','#1d5450','#bf9258','bottles');
  card(15.90,4.7,-PI/2,'Mixers','#1e515a','#e08d46','citrus');
  card(15.90,-4.7,-PI/2,'Soft Drinks','#af4e39','#eda94d','bottles');
  card(10,14.90,PI,'Checkouts','#165451','#db9945','receipt');
  exit(k);
}
