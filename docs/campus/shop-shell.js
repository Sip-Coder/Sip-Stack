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
      // Intersect the mirrored sight line with the glass wall and find
      // the nearest of its vertical LED strips spaced 5/6 of a metre apart.
      if(p.y< -8. && ray.y< -.02){
        float height=(p.y+14.05)/(-ray.y);
        float atDoor=p.x+height*ray.x;
        float dx=abs(fract(atDoor*1.2+.5+grain.x*.17+fleck.y*.21)-.5);
        float coverage=smoothstep(.015,.24,height)*(1.-smoothstep(1.55,2.65,height));
        coverage*=(1.-smoothstep(15.,15.24,abs(atDoor)))*smoothstep(8.,12.,-p.y);
        float strip=.15*exp(-dx*dx*92.)+.057*exp(-dx*dx*13.);
        slab+=vec3(.74,.92,1.)*strip*coverage*(.94+patina);
      }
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

function posterBrushes(c){
  function circle(x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  function path(d,fill){c.fillStyle=fill;c.fill(new Path2D(d))}
  return {circle,path};
}

// Original illustrated wall cards take the place of supplier adverts.
function poster(T,title,ink,light,art,random){
  return paint(T,768,288,(c,w,h)=>{
    const {circle,path}=posterBrushes(c);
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

// Painted enamel panels above the cold wall. Use a single flat print per
// bay so even a close look at the illustration adds no extra scene meshes.
function coolerMural(T,title,kind,ink,sky,field){
  let seed=21087;
  const grain=()=>(seed=seed*16807%2147483647)/2147483647;
  return paint(T,1024,384,(c,w,h)=>{
    const cream='#fff1c0',gold='#efb451',dark='#202125';
    const {circle,path}=posterBrushes(c);
    function wash(colors,horizontal=false){
      const g=horizontal?c.createLinearGradient(-48,0,48,0):c.createLinearGradient(0,0,0,h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    // Late afternoon light over a range and strips of cultivated land.
    c.fillStyle=wash([ink,sky,field]);c.fillRect(0,0,w,h);
    c.save();c.translate(800,188);
    for(let i=0;i<38;i++){
      c.rotate(PI/19);path('M0 0L-32 864H32Z','#ffdf7014');
    }
    c.restore();
    circle(800,188,146,field);circle(800,188,138,cream);
    path('M0 238L70 202L160 242L263 187L316 235L360 226L410 246L562 165L596 177L663 128L743 215L836 180L940 215L1024 143V384H0Z',sky);
    path('M461 219L562 165L596 177L663 128L703 172L668 151L664 171L649 156L615 193L597 185L553 203L569 183Z','#ffe9b785');
    path('M0 196Q130 245 246 239Q366 230 537 228Q701 226 787 202T1024 213V384H0Z',ink);
    path('M0 235Q145 268 309 257Q435 249 571 261Q839 268 1024 224V384H0Z',field);
    for(let i=-4;i<13;i++)path('M412 256L'+(120*i)+' 384h72Z',sky);
    path('M0 296Q198 250 465 304T1024 281V384H0Z',ink);
    path('M0 309Q212 255 457 306Q163 266 0 326Z',gold);
    path('M0 358Q350 328 457 357Q693 314 1024 332V384H0Z',dark);
    for(let i=0;i<19;i++){
      const x=22+i*33,y=285+Math.sin(i*.48)*11;
      c.save();c.translate(x,y);c.scale(1,grain()*.65+.5);
      path('M-7 0L0 -52L7 0Z',ink);c.restore();
    }
    // Offset ink, outline and warm highlight on the handbill lettering.
    c.save();c.translate(347,151);c.rotate(-.049);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.font='italic bold 138px Georgia,serif';
    for(const [x,y,weight,color] of [[6,10,13,dark],[3,6,8,gold],[0,0,9,ink],[0,0,1,cream]]){
      c.strokeStyle=c.fillStyle=color;c.lineWidth=weight;
      c.strokeText(title,x,y,586);c.fillText(title,x,y,586);
    }
    path('M-274 93Q-192 100 -15 90Q110 79 284 98Q97 71 -16 80Q-227 103 -274 93Z',cream);
    c.restore();
    function ear(x,y,angle,stem=162){
      c.save();c.translate(x,y);c.rotate(angle);
      c.fillStyle=gold;c.fillRect(-2,-2,4,stem);
      for(let i=0;i<8;i++)for(const side of [-1,1]){
        c.save();c.translate(0,-i*12);c.scale(side,1);
        path('M0 0Q13 0 16 -19L26 -57L14 -21Q0 -17 0 0',i%2?gold:cream);
        path('M2 -3Q4 -14 13 -17Z','#b7622f');c.restore();
      }
      c.restore();
    }
    function hop(x,y,angle){
      c.save();c.translate(x,y);c.rotate(angle);
      path('M0 -38C-30 -36 -42 9 0 44C43 11 36 -32 0 -38','#214734');
      for(let i=4;i>=0;i--){
        const n=[2,3,3,2,1][i];
        for(let j=0;j<n;j++){
          c.save();c.translate(16*(j-(n-1)*.5),-29+i*12);
          path('M-10 -3Q-14 7 0 19Q14 7 10 -3Q0 -12 -10 -3',j===0?'#719d45':'#558237');
          path('M-9 -4Q-9 9 0 19L-2 7L1 0L4 14L9 4L8 13L0 21Q-11 14 -9 -4','#c7c957');
          c.restore();
        }
      }
      c.restore();
    }
    if(kind==='beer'){
      ear(716,253,-.33);ear(727,257,-.07);ear(907,242,.41);ear(882,234,.24);
    }
    c.save();c.translate(806,189);c.rotate(kind==='beer'?.15:kind==='wine'?.117:-.06);
    const glass=kind==='beer'?['#251413','#7e300f','#b65512','#602711','#381611','#201316']:
      kind==='wine'?['#152222','#345743','#547251','#273e32','#152124']:
        ['#cd762a','#f8b844','#ffdc6b','#f6aa39','#ce6a25'];
    const bottle=new Path2D('M-21 -151Q-16 -72 -35 -45Q-48 -30 -48 -8V145Q-48 159 -34 160H34Q48 159 48 145V-8Q48 -29 35 -45Q16 -72 21 -151Z');
    c.lineWidth=9;c.strokeStyle=cream;c.stroke(bottle);
    c.fillStyle=wash(glass,true);c.fill(bottle);
    path('M-15 -147L-12 -147Q-5 -72 -26 -45Q-35 -33 -35 -4L-42 -2Q-41 -41 -31 -42Q-14 -71 -15 -147Z','#fff8c77a');
    path('M-38 100L-35 97L-34 141L22 146L-39 145Z','#fff1bd66');
    if(kind==='wine'){
      c.fillStyle=wash(['#4c1324','#9d3043','#571131'],true);c.fillRect(-21,-161,42,55);
      c.fillStyle=gold;c.fillRect(-21,-152,42,3);
    }else{
      c.fillStyle=wash([ink,gold,cream,gold,ink],true);c.fillRect(-24,-163,48,16);
      for(let j=-21;j<=21;j+=5){c.fillStyle='#602d1d8a';c.fillRect(j,-162,2,14)}
    }
    path('M-21 -116Q0 -111 21 -116L23 -90Q0 -85 -23 -90Z',gold);
    path('M-47 -6Q0 -23 47 -6V107Q0 120 -47 107Z',wash(['#c69452',cream,'#ffefbf','#dab076'],true));
    circle(0,50,37,ink);circle(0,50,32,gold);circle(0,50,29,ink);
    if(kind==='beer'){
      c.save();c.translate(0,62);c.scale(.29,.29);ear(0,0,.25,52);c.restore();
      c.fillStyle=ink;c.fillRect(-34,5,68,2);c.fillRect(-34,94,68,2);
      for(const side of [-1,1])circle(27*side,87,1.8,ink);
    }else if(kind==='wine'){
      for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)circle((j-1+i*.5)*14,39+i*13,6,cream);
    }else{
      circle(0,50,20,cream);circle(0,50,15,gold);
      c.save();c.translate(0,50);
      for(let i=0;i<8;i++){
        c.rotate(PI/4);path('M-1 0H1V16H-1Z',cream);
      }
      c.restore();
    }
    c.restore();
    if(kind==='beer'){
      hop(717,298,-.32);hop(923,265,.24);hop(888,306,-.19);
    }else if(kind==='wine'){
      path('M693 272C675 227 622 272 648 312Q668 343 688 333C738 352 753 244 704 258Z','#be4932');
      path('M693 274Q695 247 684 230Q695 234 701 275Z',ink);
      path('M697 255Q720 246 732 220Q684 218 697 255Z','#649453');
      path('M658 300Q652 261 680 265Q665 274 658 300Z',gold);
      for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
        const x=858+(j+i*.47)*26,y=248+i*24;
        circle(x,y,16,'#442441');circle(x,y-3,13,'#7c3955');circle(x-4,y-8,4,'#c48383');
      }
    }else{
      for(const [x,y,angle] of [[685,270,.24],[903,288,-.19]]){
        c.save();c.translate(x,y);c.rotate(angle);
        circle(0,0,62,gold);circle(0,0,57,cream);
        for(let i=0;i<9;i++){
          c.rotate(2*PI/9);
          path('M0 -6L-15 -46Q0 -52 15 -46Z',x<800?'#e6892d':'#dd6745');
        }
        c.restore();
      }
    }
    // Glazed edge, punched eyelets and worn flecks in the enamel.
    c.strokeStyle=ink;c.lineWidth=20;c.strokeRect(0,0,w,h);
    c.strokeStyle=cream;c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);
    c.lineWidth=1;c.strokeRect(19,19,w-38,h-38);
    c.fillStyle=wash(['#fbf1bd40','#fdf7da0b','#21132900','#170b152b']);
    c.fillRect(0,0,w,h);
    for(const x of [29,w-29])for(const y of [29,h-29]){
      circle(x,y,6,dark);circle(x,y-1,5,gold);circle(x,y,3,ink);
    }
    for(let i=0;i<4100;i++){
      c.fillStyle=i%2?'#fff9e023':'#13090921';
      c.fillRect(grain()*w,grain()*h,grain()*5,grain()*2);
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
      if(d===1&&i===-1){
        box(16.10,5.25,-10,.2,3.9,10,upper);
        box(16.10,2.91,-14,.2,.78,2,upper);
        box(16.10,2.91,-7.5,.2,.78,5,upper);
      }else box(d*16.10,4.86,i*10,.2,4.68,10,upper);
    }
    for(const x of [-15.5,15.5])box(x,4.86,d*15.1,1,4.68,.2,upper);
    for(const [y,h,color,inset] of [[1.31,2.62,blocks,.08],[2.58,.28,0xb53c3a,.05],
      [2.39,.06,0xffe79f,.02],[.11,.22,0x354040,.05],[6.78,.66,0x515c60,.05]]){
      box(0,y,d*(15+inset),32,h,.2,color);
      if(d===1&&y<3.3){
        box(16+inset,y,-14,.2,h,2,color);
        box(16+inset,y,2.5,.2,h,25,color);
      }else box(d*(16+inset),y,0,.2,h,30,color);
    }
    for(const z of [-9.8,0,9.8])box(d*15.94,3.55,z,.19,7.1,.29,0xc7b38d);
    for(const x of [-15,-5,5,15])box(x,3.55,d*14.94,.29,7.1,.19,0xc7b38d);
  }
}

// The back room shares the cooler cross aisle. Its double-action doors
// stand open, with kick plates inside the jambs and a clear centre line.
function receivingEntry(k){
  const {THREE:T,box,mesh,cyl}=k,mid=-11.5;
  const trim=0x27363d,metal=0xa8b2b3,teal=0x185358,yellow=0xf6b132;
  box(16.1,3.31,mid,.43,.19,3.32,trim);
  box(16.1,.008,mid,.45,.016,3,metal);
  for(const s of [-1,1]){
    const z=mid+1.5*s;
    box(16.1,1.65,z,.41,3.3,.15,trim);
    box(16.88,1.58,z-s*.11,1.36,3.1,.085,teal);
    box(16.88,.48,z-s*.16,1.34,.78,.02,metal);
    box(16.88,1.61,z-s*.16,.69,.93,.038,trim);
    box(16.88,1.61,z-s*.182,.6,.84,.018,0x749998);
    for(const h of [.26,1,2.86])cyl(16.27,h,z-s*.13,.051,.051,.24,metal);
    for(const x of [15.58,17.72]){
      cyl(x,.03,z,.178,.178,.06,trim);
      cyl(x,.46,z,.092,.092,.92,yellow);
      for(const h of [.62,.79])cyl(x,h,z,.095,.095,.086,trim);
      k.block(x,z,.2,.2);
    }
    k.block(16.88,z-s*.11,1.45,.17);
  }
  for(const s of [-1,1]){
    const mark=paint(T,768,144,(c,w,h)=>{
      c.fillStyle=s<0?'#14453f':'#752438';c.fillRect(0,0,w,h);
      c.strokeStyle='#e6bf78';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);
      c.textAlign='center';c.fillStyle='#fff6dc';c.font='bold 86px Arial,sans-serif';
      c.fillText(s<0?'RECEIVING':'SALES FLOOR',w/2,102,w-80);
    });
    box(16.1+s*.18,3.83,mid,.16,.78,3.92,trim);
    mesh(new T.PlaneGeometry(3.81,.7),mark,16.1+s*.266,3.83,mid,s*PI/2);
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
  receivingEntry(k);
  const mural=new T.PlaneGeometry(8.8,3.3);
  for(const [x,...design] of [
    [-10,'Lager & Ale','beer','#143c39','#38776f','#d79336'],
    [0,'Kombucha & Wine','wine','#641f39','#b25954','#edb755'],
    [10,'Cider & More','cold','#173c61','#378791','#f79842']
  ]){
    box(x,4.77,-14.90,8.9,3.4,.07,0x3d3731);
    mesh(mural,coolerMural(T,...design),x,4.77,-14.86);
  }
  card(-15.90,4.7,PI/2,'Whiskey','#60322a','#cf8b39','grain');
  card(-15.90,-4.7,PI/2,'World Whisky','#1d5450','#bf9258','bottles');
  card(15.90,4.7,-PI/2,'Mixers','#1e515a','#e08d46','citrus');
  card(15.90,-4.7,-PI/2,'Soft Drinks','#af4e39','#eda94d','bottles');
  card(10,14.90,PI,'Checkouts','#165451','#db9945','receipt');
  exit(k);
}
