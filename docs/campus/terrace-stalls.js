import {paintContext,paintedTexture} from './surface-texture.js';
import {packedProduct} from './packages.js';

const {PI,sin,cos}=Math;
const oak=0x965630,chestnut=0x5a3021,cream=0xffedc2,brass=0xe5b957;
const teal=0x11524a,iron=0x203936,clay=0xb35838,limestone=0xe8c599;
const hex=color=>'#'+color.toString(16).padStart(6,'0');

function paint(T,width,height,draw,lit=false){
  const c=document.createElement('canvas');c.width=width;c.height=height;
  draw(paintContext(c),width,height);
  const map=paintedTexture(c,3);map.colorSpace=T.SRGBColorSpace;
  return lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
}

function border(c,w,h,color){
  c.fillStyle=hex(color);c.fillRect(0,0,w,h);
  c.strokeStyle='#f6d68f';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#fff2cd';c.textAlign='center';c.textBaseline='middle';
}
function plaque(k,x,y,z,w,h,title,tint=teal,yaw=0){
  const T=k.THREE;
  const sign=paint(T,512,88,(c,W,H)=>{
    border(c,W,H,tint);
    c.font='bold 58px Georgia,serif';c.fillText(title,W/2,H/2+1,W-40);
  },true);
  k.box(x,y,z,w+.045,h+.042,.06,chestnut,yaw);
  k.mesh(new T.PlaneGeometry(w,h),sign,x+.033*sin(yaw),y,z+.033*cos(yaw),yaw);
}

// A pale stone courtyard runs between the counters. Inlaid rays repeat
// the solar roundel on the building's tower.
function paving(T){
  return paint(T,768,768,(c,w,h)=>{
    c.fillStyle='#9d7c60';c.fillRect(0,0,w,h);
    for(let r=0;r<48;r++)for(let i=-1;i<32;i++){
      const x=i*24+(r%2)*12,y=r*16;
      c.fillStyle=['#e0c9a4','#d4bb9a','#dfc29c','#e7cdac'][Math.floor(2+1.98*sin(43*i+r*13))];
      c.fillRect(x,y,23.4,15.46);
      c.fillStyle='#fff0cc88';c.fillRect(x,y,23,1);
    }
    for(const x of [264,504]){
      c.fillStyle='#85543c';c.fillRect(x-7,0,14,h);
      c.fillStyle='#fae7bb';c.fillRect(x-5,0,10,h);
      for(let i=0;i<64;i++){
        c.save();c.translate(x,6+i*12);c.rotate(PI/4);
        c.fillStyle='#17514a';c.fillRect(-3,-3,6,6);c.restore();
      }
    }
    c.translate(384,384);
    for(const [r,bg] of [[91,'#875137'],[88,'#fae7bb'],[82,'#1e5a52'],[68,'#f2d39a'],[63,'#16524b']]){
      c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle=bg;c.fill();
    }
    for(let i=0;i<24;i++){
      c.rotate(PI/12);c.fillStyle=i%2?'#ebac58':'#ffdf98';
      c.beginPath();c.moveTo(0,i%2?47:61);c.lineTo(-3,26);c.lineTo(3,26);c.closePath();c.fill();
      c.fillRect(-2,72,4,4);
    }
    c.beginPath();c.arc(0,0,23,0,2*PI);c.fill();
  });
}

function flowers(k,x,y,z,w){
  const {box,ball}=k;
  box(x,y,z,w,.23,.28,clay);
  box(x,y+.104,z,w+.04,.061,.32,0xd1784a);
  for(let i=0;i<11;i++){
    const u=x+w*(i/11-.45),v=z+.072*cos(i*1.7);
    ball(u,y+.21+.044*sin(i),v,.149,.144,.139,i%2?0x426737:0x75852b,5);
    for(let j=0;j<3;j++)ball(u+.066*cos(j*2),y+.277+.066*sin(i+j),v+.097*sin(j*2),.061,.062,.061,
      [0xd24353,0xec6880,cream][(i+j)%3],6);
  }
}

function citrusFoliage(k){
  const T=k.THREE;
  const leaves=paint(T,128,128,c=>{
    for(let i=0;i<17;i++){
      c.save();c.translate(64,67);c.rotate(i*2.4);
      const h=32+29*(.5+.5*sin(i*7));
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-18,-h*.39,-11,-h*.72,0,-h);
      c.bezierCurveTo(16,-h*.74,14,-h*.35,0,0);
      c.fillStyle=['#377238','#5d8d45','#759b36','#95ae45'][i%4];c.fill();
      c.lineWidth=.9;c.strokeStyle='#d9de7690';c.beginPath();
      c.moveTo(0,0);c.lineTo(0,-h*.94);c.stroke();c.restore();
    }
  });
  leaves.side=T.DoubleSide;leaves.alphaTest=.44;
  const twig=new T.PlaneGeometry(.54,.55);
  return (x,y,z,a)=>k.mesh(twig,leaves,x,y,z,a,.53*sin(a*2),a*.25);
}

export function marketCourt(k){
  const {THREE:T,box,cyl,rod,mesh,ball}=k;
  const lamp=new T.MeshBasicMaterial({color:0xffe7a2});
  box(18,-.111,0,16.02,.22,16,paving(T));
  box(18,3.27,8.1,16,6.54,.2,0xe6b47d);
  box(18,3.27,-8.1,16,6.54,.2,0xe9ae76);
  box(26.1,3.27,0,.2,6.54,16,0xf0c08b);
  box(10.055,5.4,0,.11,2.3,16,0xebbc84);
  const sky=paint(T,256,256,c=>{
    const light=c.createRadialGradient(113,132,18,128,128,153);
    light.addColorStop(0,'#77b6ee');light.addColorStop(.87,'#ffe6b5');light.addColorStop(1,'#fff4c6');
    c.fillStyle=light;c.fillRect(0,0,256,256);
    c.strokeStyle='#ffffff44';c.lineWidth=4;
    for(let i=0;i<16;i++){c.beginPath();c.moveTo(i*17,0);c.lineTo(i*17,256);c.stroke()}
  },true);
  // A skylit iron arcade keeps the market open to daylight.
  box(18,6.56,0,16,.14,16,sky);
  for(const x of [10.2,13,15.4,18,20.6,23,25.8])box(x,6.385,0,.085,.17,16,iron);
  for(const z of [-7.9,-4,0,4,7.9])box(18,6.34,z,16,.19,.11,iron);
  for(const dir of [-1,1]){
    const z=7.9*dir;
    for(const y of [.29,3.53,5.97])box(18,y,z,16,.23,.25,limestone);
    for(const x of [10.25,14.7,16.35,19.65,21.3,25.75]){
      box(x,1.72,z,.283,3.56,.29,cream);
      box(x,3.24,z,.44,.22,.45,limestone);
    }
    for(const x of [12.4,15.24,18,20.76,23.6]){
      box(x,4.75,z,1.11,1.86,.27,0x663c29);
      box(x,4.75,z-dir*.16,1,1.72,.046,0x48645f);
      box(x,4.75,z-dir*.2,.05,1.75,.046,cream);
      for(const y of [4.46,5.04])box(x,y,z-dir*.2,1,.05,.046,cream);
      for(const side of [-1,1]){
        box(x+side*.835,4.75,z-dir*.08,.49,1.86,.21,teal);
        for(let j=0;j<8;j++)box(x+side*.835,4+j*.211,z-dir*.2,.42,.11,.052,0x277066);
      }
      box(x,3.74,z-dir*.11,2.35,.12,.54,cream);
      flowers(k,x,3.88,z-dir*.26,1.51);
    }
    for(const x of [12.42,23.58]){
      box(x,1.77,z-dir*.08,3.56,2.85,.28,chestnut);
      box(x,1.77,z-dir*.246,3.36,2.66,.052,0x38584f);
      for(const dx of [-.85,0,.85])box(x+dx,1.77,z-dir*.32,.063,2.74,.104,oak);
      for(const y of [1.28,2.17])box(x,y,z-dir*.32,3.4,.088,.104,oak);
      flowers(k,x,.68,z-dir*.47,2.4);
    }
  }
  // Main entrance and the cross passage to the restaurant.
  for(const s of [-1,1]){
    box(18+.72*s,1.66,7.71,1.44,3.35,.15,teal);
    for(const y of [.64,2.01])box(18+.72*s,y,7.615,1.17,1.09,.066,0x22665d);
    cyl(18+s*.17,1.18,7.52,.025,.025,.5,brass,9);
  }
  plaque(k,18,3.01,7.56,2.82,.41,'Exit to campus',teal,PI);

  k.block(18,7.74,3.35,.48);
  k.discover({name:'Return outside',kind:'Terrace Market',market:true,exit:true,action:'Exit',
    x:18,y:1.61,z:7.6,w:3.3,h:3.17,d:.41});
  // The far wall has a tiled sun dial and a low stone basin.
  box(18,1.89,-7.75,4.28,3.34,.21,teal);
  for(const [r,color,z] of [[1.46,brass,-7.56],[1.36,0x0f433d,-7.51],[.525,brass,-7.47]])
    cyl(18,1.93,z,r,r,.075,color,42,PI/2);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    box(18+.91*sin(a),1.93+.91*cos(a),-7.435,.091,i%2?.59:.42,.055,brass,0,0,-a);
  }
  box(18,.35,-7.26,3.31,.68,1.04,limestone);
  box(18,.71,-7.26,3.42,.107,1.12,cream);
  box(18,.772,-7.23,3.21,.025,.91,0x68a6aa);
  for(const x of [17,18,19]){
    cyl(x,1.02,-7.36,.047,.047,.461,brass,8,PI/2);
    cyl(x,.902,-7.15,.025,.025,.266,0xa2dfe1,6);
  }
  k.block(18,-7.26,3.45,1.16);
  const spray=citrusFoliage(k);
  for(const x of [15.44,20.56]){
    cyl(x,.35,-7,.38,.24,.7,clay,12);
    cyl(x,.666,-7,.414,.414,.111,0xc67a50,12);
    cyl(x,1.29,-7,.057,.094,1.36,oak,8);
    for(let i=0;i<11;i++){
      const a=i*2.4,u=x+.43*cos(a),v=-7+.42*sin(a);
      const y=1.77+i*.087;
      rod([x,1.53,-7],[u,y,v],.039,oak);
      for(let j=0;j<8;j++){
        const f=a+j*2.4;
        spray(u+.21*cos(f),y+.18*sin(4*f),v+.21*sin(f),f);
      }
      const fruit=[u+.317*cos(a),y-.122,v+.307*sin(a)];
      rod([u,y,v],fruit,.009,0x546125,5);
      ball(...fruit,.086,.085,.086,0xff9b20,9);
    }
    k.block(x,-7,.87,.87);
  }
  const shade=paint(T,96,96,c=>{
    const fade=c.createRadialGradient(48,48,0,48,48,48);
    fade.addColorStop(0,'#391306ae');fade.addColorStop(.54,'#4f211266');fade.addColorStop(1,'#4f211200');
    c.fillStyle=fade;c.fillRect(0,0,96,96);
  },true);
  shade.transparent=true;shade.depthWrite=false;
  const counterShadow=new T.PlaneGeometry(4.44,5.45);
  for(const x of [14.27,21.73])for(const z of [2.7,-1.3,-5.3])mesh(counterShadow,shade,x,.013,z,0,-PI/2);
  const potShadow=new T.PlaneGeometry(1.84,1.01);
  for(const x of [15.44,20.56])mesh(potShadow,shade,x,.013,-6.95,0,-PI/2);
  for(const z of [-5.17,-1.26,3.28]){
    let prev;
    for(let i=0;i<=24;i++){
      const x=10+i*2/3,y=5.69-1.33*sin(i*PI/24),p=[x,y,z];
      if(prev)rod(prev,p,.011,iron,4);
      prev=p;
      cyl(x,y-.069,z,.041,.032,.141,iron,6);
      ball(x,y-.168,z,.08,.09,.08,lamp,7);
    }
  }
  for(const x of [16.52,19.48])cyl(x,4.95,.6,.014,.014,2.94,iron,5);
  plaque(k,18,3.43,.6,4.08,.72,'Terrace Market');
  plaque(k,18,3.43,.54,4.08,.72,'Sunset Terrace',teal,PI);
}

// Each counter gets a single printed strip, including the product names
// and prices used by the practice checkout.
function goodsDisplay(k,stall,items){
  const T=k.THREE,{x,z,dir}=stall;
  const yaw=dir*PI/2;
  const strip=paint(T,1024,72,(c,W,H)=>{
    border(c,W,H,0x193e35);
    for(const item of items){
      const X=W*(.5+item.x/3.36);
      c.fillStyle='#fff4d5';c.font='bold 28px Georgia,serif';
      c.fillText(item.label,X,24,260);
      c.fillStyle='#f7ce79';c.font='bold 21px sans-serif';
      c.fillText(item.price,X,52);
    }
  },true);
  k.mesh(new T.PlaneGeometry(3.36,.237),strip,0,.836,.513);
  for(const {x:u,id} of items){
    // The featured units use the same printed packages as the lot tour.
    if(!['smoothie','kefir','tisane'].includes(id)){
      const pack=packedProduct(T,id,384);
      const group=new T.Group();
      group.name='Market order · '+id;
      group.position.set(x+dir*.16,1.04,z-dir*u);group.rotation.y=yaw;
      const units=new T.InstancedMesh(pack.geometry,pack.material,6);
      const width=['tea','coffee'].includes(id)?.18:.149;
      for(let i=0;i<6;i++){
        const pose=new T.Matrix4().makeScale(1.14,1.14,1.14);
        pose.setPosition((i%3-1)*width,0,i<3?.136:-.035);
        units.setMatrixAt(i,pose);
      }
      group.add(units);k.scene.add(group);
    }else{
      const drink=id==='smoothie',tin=id==='tisane';
      for(let j=-1;j<=1;j++){
        const a=u+j*.145;
        k.cyl(a,1.137,.25,.065,.051,.19,drink?0xbc4266:tin?teal:cream,12);
        k.cyl(a,1.238,.25,.07,.07,.016,tin?brass:drink?cream:0x629ab1,12);
        if(drink)k.rod([a,1.227,.25],[a+.041,1.349,.25],.007,0xedcca6,6);
      }
    }
  }
}

export function marketStall(k,stall,items){
  const {THREE:T,box,cyl,ball}=k;
  const {x,z,dir,color,title,index}=stall;
  const yaw=dir*PI/2;
  const frame=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z);
  k.block(x-dir*1.921,z,4.88,3.87);
  k.withTransform(frame,()=>{
    // Fluted counter with a rubbed oak top and painted inlay.
    box(0,.483,0,3.52,.962,.93,chestnut);
    box(0,.545,.479,3.38,.776,.03,color);
    for(let j=-10;j<=10;j++)box(j*.158,.443,.5,.016,.5,.024,oak);
    for(const y of [.159,.683])box(0,y,.51,3.5,.043,.041,brass);
    box(0,1,0,3.68,.08,1.04,oak);
    for(const side of [-1,1]){
      box(1.705*side,1.51,-.596,.111,3.02,.121,chestnut);
      box(1.705*side,1.68,-2.34,.111,3.36,.12,chestnut);
      box(1.705*side,2.93,-.799,.08,.078,3.53,oak,0,.255);
      for(const h of [.22,1.86,2.64])box(1.705*side,h,-.596,.127,.067,.138,brass);
    }
    box(0,1.76,-2.41,3.52,3.45,.153,chestnut);
    for(let j=-9;j<=9;j++)box(j*.18,1.81,-2.304,.171,3.13,.056,oak);
    for(const y of [.91,1.44,1.97])box(0,y,-2.09,3.42,.075,.473,chestnut);
    for(let j=-6;j<=6;j++){
      const u=j*.285;
      const cloth=j%2?cream:color;
      box(u,3.076,-.82,.286,.064,3.49,cloth,0,.248);
      box(u,2.547,.868,.286,.232,.059,cloth);
      cyl(u,2.436,.87,.143,.143,.062,cloth,16,PI/2);
    }
    plaque(k,0,2.654,.932,2.52,.402,title,color);
    // Woven runner, with a fine gold stripe on each selvedge.
    box(0,1.04,.01,3.36,.006,.778,color);
    for(const v of [-.332,.355])box(0,1.045,v,3.36,.005,.015,brass);
    goodsDisplay(k,stall,items);
    stallCraft(k,index,color);
  });
}

function stallCraft(k,index,color){
  const {box,cyl,ball,rod}=k;
  const T=k.THREE;
  // Every jar reuses one crest printed for the maker's own stand.
  const sticker=paint(T,96,96,c=>{
    c.fillStyle='#fff3c8';c.fillRect(0,0,96,96);
    c.translate(48,48);c.fillStyle=hex(color);
    c.beginPath();c.arc(0,0,33,0,2*PI);c.fill();c.fillStyle='#ffdb86';
    c.beginPath();c.arc(0,0,11,0,2*PI);c.fill();
    for(let j=0;j<14;j++){c.rotate(PI/7);c.fillRect(-2,15,4,12)}
  });
  const stamp=new T.CircleGeometry(.047,12);
  const ingredients=[0xff9027,cream,0x78432c,0xad3f4e,0x8daa41,0xcb4b31];
  const shade=ingredients[index];
  for(let i=0;i<13;i++){
    const u=(i-6)*.241;
    for(const y of [.95,1.48,2.01]){
      const ink=i%2?shade:color;
      cyl(u,y+.118,-2.08,.082,.082,.236,ink,9);
      cyl(u,y+.116,-2.08,.084,.084,.114,i%3?cream:teal,9);
      k.mesh(stamp,sticker,u,y+.116,-1.994);
      if(index!==2)cyl(u,y+.273,-2.08,.031,.077,.089,ink,9);
      cyl(u,y+(index===2?.253:.34),-2.08,index===2?.086:.037,index===2?.086:.037,.042,brass,9);
    }
  }
  for(const s of [-1,1]){
    const x=s*1.423;
    if(index===1){
      cyl(x,1.21,0,.151,.145,.341,0xb7bdbb,14);
      cyl(x,1.43,0,.085,.151,.109,0xa4b0b5,14);
      cyl(x,1.513,0,.103,.103,.078,0xdfdedd,14);
      for(const dir of [-1,1])box(x+.151*dir,1.38,0,.087,.034,.097,iron);
    }else if(index===2){
      cyl(x,1.125,0,.205,.152,.17,oak,14);
      for(let j=0;j<30;j++){
        const a=j*2.4,r=.16*Math.sqrt(j/30);
        ball(x+r*cos(a),1.243-r*.22,r*sin(a),.039,.028,.032,s<0?0x533227:0x54712b,6);
      }
    }else if(index===3){
      cyl(x,1.288,0,.147,.146,.49,s<0?0x9e4d23:0xac2343,14);
      cyl(x,1.54,0,.161,.161,.044,brass,14);
      cyl(x,1.267,0,.151,.151,.147,cream,14);
      rod([x,1.123,0],[x,1.123,.22],.025,brass);
    }else{
      cyl(x,1.145,0,.212,.137,.209,0xcb914d,12);
      for(let i=0;i<4;i++)cyl(x,1.064+.06*i,0,.156+i*.021,.156+i*.021,.019,oak,12);
      for(let j=0;j<10;j++){
        const a=j*2.4,r=.168*Math.sqrt(j/10);
        const u=x+r*cos(a),y=1.405-r*.87,v=r*sin(a);
        ball(u,y,v,.072,.07,.071,j%4?shade:index===0?0xb0c73f:0xe9c533,8);
        if(index===5){
          ball(u,y-.011,v+.039,.05,.051,.048,cream);
          ball(u,y-.008,v+.068,.039,.041,.041,0x2c1719);
        }
      }
    }
  }
}
