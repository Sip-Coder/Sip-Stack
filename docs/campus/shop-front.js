import {paintContext,paintedTexture} from './surface-texture.js';

// A brick warehouse on Merchant Row. The guide stands outside one of the
// display bays, leaving the double sliding doors clear of people and props.
export function shopFront(k,{x,z}){
  const {THREE:T,box,cyl,rod,mesh}=k;
  const {PI}=Math,sides=[-1,1];
  const teal=0x164445,ink=0x122f32,ruby=0x862c42,brass=0xd59a49,ivory=0xffeac2,
    stone=0xe8ba86,sand=0xb68258,iron=0x263133,oak=0x805034,walnut=0x48291f;
  const glow=new T.MeshBasicMaterial({color:0xffe293});
  const glass=new T.MeshPhongMaterial({color:0x98c9cb,transparent:true,opacity:.19,depthWrite:false,
    specular:0xfdf5e4,shininess:70});
  const beam=(u,y,v,...rest)=>box(x+u,y,z+v,...rest);
  function paint(w,h,draw){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(paintContext(canvas));
    const map=paintedTexture(canvas,4);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  // A single enamel sign sheet for the fascia, entrance and hanging blade.
  const sign=new T.MeshBasicMaterial({map:paint(1024,512,c=>{
    function panel(y,h,w,color){
      c.fillStyle=color;c.fillRect(0,y,w,h);
      c.strokeStyle='#eabb6b';c.lineWidth=4;c.strokeRect(7,y+7,w-14,h-14);
      c.lineWidth=1.5;c.strokeRect(13,y+13,w-26,h-26);
      for(const u of [24,w-24])for(const v of [y+24,y+h-24]){
        c.fillStyle='#eabb6b';c.beginPath();c.arc(u,v,4,0,2*PI);c.fill();
      }
    }
    c.textAlign='center';
    panel(0,176,1024,'#133e39');
    c.font='bold 111px Georgia,serif';c.fillStyle='#fff2cb';
    c.fillText('Bottle Shop',512,119);
    for(const u of [133,891]){
      c.fillStyle='#ecc27e';
      for(const y of [0,1,2])for(let i=0;i<=y;i++){
        c.beginPath();c.arc(u+21*(i-y/2),114-y*19,10,0,2*PI);c.fill();
      }
      c.beginPath();c.ellipse(u+10,55,16,6,-.51,0,2*PI);c.fill();
      c.fillRect(u-3,44,4,20);
      for(const side of sides)c.fillRect(u+side*64-23,85,46,3);
    }
    panel(176,128,1024,'#73223a');
    c.font='bold 55px system-ui';c.fillStyle='#fff3d7';
    c.fillText('WINE   ·   BEER   ·   SPIRITS',512,261);
    panel(304,208,512,'#143d35');
    c.font='bold 69px Georgia,serif';c.fillStyle='#fff1c8';c.fillText('Bottle Shop',256,403);
    c.font='bold 34px system-ui';c.fillStyle='#ffce83';c.fillText('M E R C H A N T   R O W',256,463);
    c.fillStyle='#fff1d9';c.fillRect(512,304,512,208);
    c.fillStyle='#ded1bb';c.fillRect(512,304,512,33);
    c.fillStyle='#283e3e';c.font='bold 65px system-ui';c.fillText('C A S E',768,412);
    c.font='bold 35px system-ui';c.fillText('THIS SIDE UP  ↑',768,470);
  })});
  function plaque(width,height,offset,rows,column=0,cols=1024){
    const plane=new T.PlaneGeometry(width,height),uv=plane.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=column+2+(cols-4)*uv.getX(i),v=offset+2+(rows-4)*(1-uv.getY(i));
      uv.setXY(i,u/1024,1-v/512);
    }
    return (u,y,v,yaw=PI)=>mesh(plane,sign,x+u,y,z+v,yaw);
  }
  const fascia=plaque(5.39,.9,0,176),departments=plaque(4.86,.61,176,128);
  const blade=plaque(1.11,.45,304,208,0,512),sticker=plaque(.377,.155,304,208,512,512);
  const brick=new T.MeshLambertMaterial({map:paint(512,512,c=>{
    c.fillStyle='#d9b490';c.fillRect(0,0,512,512);
    const tones=['#9e4b30','#914435','#ac5737','#a86143','#a55131'];
    for(let i=0;i<16;i++)for(let j=-1;j<6;j++){
      const u=85.333*(j+(i%2)*.5),v=i*32;
      c.fillStyle=tones[(i*i+3*j*j+7*i+j)%tones.length];
      c.fillRect(u+1,v+1,83,29);
      c.fillStyle='#4f291f56';c.fillRect(u+1,v+27,83,3);
      c.fillStyle='#f8c69e6b';c.fillRect(u+2,v+1,82,3);
    }
  })});
  brick.map.wrapS=brick.map.wrapT=T.RepeatWrapping;
  brick.map.repeat.set(3,1.5);

  // Keep the market path east and the driver's side of the van west open.
  // The two plinths project beyond the recessed threshold.
  k.block(x,z+4,6.14,8);
  for(const s of sides){
    beam(2.87*s,2.04,4,.38,4.16,8,brick);
    beam(2.87*s,.24,4,.46,.55,8.05,sand);
    beam(2.87*s,.54,4,.49,.11,8.08,stone);
  }
  beam(0,2.04,7.846,5.56,4.16,.3,brick);
  beam(0,.24,7.86,5.56,.55,.316,sand);
  beam(0,.54,7.86,5.56,.11,.35,stone);
  beam(0,3.86,4.35,6.2,.18,7.42,stone);
  beam(0,4.07,3.85,6.32,.26,8.61,ink);
  beam(0,4.24,3.85,6.44,.13,8.7,teal);
  beam(0,4.32,3.85,6.45,.044,8.71,brass);
  beam(0,4.33,3.85,6.1,.04,8.38,0x49585c);
  // Parapet coping, roof lantern and two high rows of vents.
  for(const v of [-.43,8.13])beam(0,4.44,v,6.23,.29,.17,teal);
  for(const s of sides){
    for(const v of [-.01,2.68,5.36,7.86]){
      beam(s*3.03,2.06,v,.215,3.88,.33,stone);
      for(const y of [.23,3.78])beam(s*3.03,y,v,.254,.54,.41,sand);
    }
    beam(s*3.11,4.44,3.85,.17,.29,8.61,teal);
    beam(s*3.07,2.93,4.04,.09,.89,1.87,walnut);
    for(let j=0;j<8;j++)beam(s*3.126,2.58+j*.1,4.04,.13,.061,1.78,iron,0,0,-s*.43);
    beam(s*.83,4.61,4.08,1.81,.074,5.03,0x467179,0,0,-s*.39);
    for(let i=-4;i<=4;i++)beam(s*.83,4.64,4.08+i*.61,1.83,.06,.054,iron,0,0,-s*.39);
  }
  beam(0,4.98,4.08,.155,.124,5.18,teal);
  beam(0,1.41,8.025,2.31,2.8,.12,iron);
  for(const s of sides){
    beam(s*.56,1.34,8.106,1.08,2.67,.074,teal);
    beam(s*.11,1.13,8.17,.05,.34,.07,brass);
  }
  beam(0,2.85,8.16,2.63,.14,.55,teal);

  // Illuminated sign and a perpendicular blade visible from the quay.
  beam(0,2.99,.27,6.18,1.06,1.45,teal);
  for(const y of [2.49,3.49]){
    beam(0,y,-.465,6.22,.092,.22,ink);
    beam(0,y,-.58,6.23,.039,.029,brass);
  }
  fascia(0,2.99,-.46);
  beam(0,3.73,.23,6.08,.42,1.44,sand);
  for(let i=-13;i<=13;i++)beam(i*.221,3.78,-.522,.124,.21,.21,stone);
  beam(2.91,3.04,-1.08,.067,.075,1.35,ink);
  beam(2.91,2.61,-1.17,.077,.46,1.12,brass);
  for(const v of [-.72,-1.59])beam(2.91,2.931,v,.031,.172,.031,ink);
  for(const s of sides)blade(2.91+.04*s,2.61,-1.17,s*PI/2);

  // The same bottle family fills the two windows and the back wall.
  const liquids=[0x5c2221,0x1c3c2c,0x975019,0xadd3c6,0x6d3922,0x193e42];
  function bottle(u,y,v,i){
    const c=liquids[i%liquids.length],foil=[brass,ruby,ivory][i%3],r=i%3===1?.055:.062;
    const band=(dy,rt,rb,h,tone)=>cyl(x+u,y+dy,z+v,rt,rb,h,tone,9);
    band(.124,r,r,.246,c);
    band(.27,.024,r,.05,c);
    band(.342,.024,.024,.102,c);
    band(.386,.026,.026,.05,foil);
    band(.124,r+.001,r+.001,.117,i%2?0xf3dcaf:ink);
    if(v<0){
      band(.158,r+.002,r+.002,.015,foil);
      beam(u,.111+y,v-r-.003,.025,.024,.004,foil,0,0,PI/4);
    }
  }
  // Leave a sightline between the two stacks into the receiving aisle.
  // Recess both glass leaves behind the lit display bays.
  beam(0,.025,3.875,5.44,.07,7.65,0xc1b8a6);
  for(let v=1;v<=7;v++)beam(0,.061,v,5.3,.003,.013,sand);
  for(const u of [-2,-1,0,1,2])beam(u,.061,3.875,.013,.003,7.65,sand);
  beam(0,2.075,7.65,5.25,4.1,.04,0xc7b074);
  for(const v of [1.35,3.75,6.15]){
    beam(0,3.31,v,2.75,.07,.285,iron);
    beam(0,3.266,v,2.7,.026,.254,glow);
    for(const s of sides)beam(s*1.014,3.61,v,.012,.58,.012,iron);
  }
  beam(0,2.431,4.43,4.92,.64,.14,ruby);
  departments(0,2.431,4.356);
  for(const s of sides){
    beam(s*1.143,1.22,.29,.114,2.49,1.35,teal);
    beam(s*1.448,3.046,4.43,.022,.636,.022,iron);
    beam(s*.55,1.21,.03,1.099,2.29,.032,glass);
    for(const u of [.013,1.08])beam(s*u,1.248,0,.023,2.4,.081,iron);
    for(const y of [.129,1.056,2.34])beam(s*.546,y,-.01,1.067,.073,.07,brass);
    for(const y of [1.21,1.26])beam(s*.55,y,-.013,1.042,.024,.016,ivory);
    for(let row=0;row<3;row++){
      const u=s*1.52,v=1.65+1.53*row;
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){
        const base=u+s*.652*i,y=.365+.617*j;
        const color=[0x91423c,0xf8dfab,0xbb8c56][(j+row)%3];
        beam(base,y,v,.644,.61,.95,color);
        beam(base,y,v,.651,.26,.968,(row+i)%2?teal:ruby);
        sticker(base,y,v-.492);
        if(i===0)sticker(base-.332*s,y,v,-s*PI/2);
        if(j===2)for(let n=-1;n<=1;n++)bottle(base+.179*n,y+.306,v-.32,3+row);
      }
    }
  }
  beam(0,2.39,-.022,2.235,.121,.131,ink);
  beam(0,1.22,7.48,5.21,2.41,.13,0x1c383c);
  for(let j=0;j<5;j++){
    const level=.182+j*.454;
    beam(0,level-.03,7.24,5.21,.06,.43,iron);
    beam(0,level-.03,7.012,5.19,.028,.027,ivory);
    for(let i=-10;i<=10;i++)bottle(i*.19,level,7.145,Math.floor((i+11)/3)+j);
  }
  for(const u of [-2.4,-.86,.86,2.4])beam(u,1.22,6.994,.055,2.38,.086,iron);
  beam(0,2.44,7.25,5.18,.084,.512,glow);
  beam(0,2.39,-.102,.23,.062,.033,iron);
  beam(0,2.395,-.125,.042,.022,.012,glow);
  beam(0,.038,-.228,2.09,.067,.577,ink);
  beam(0,.02,-.899,2.08,.034,.951,iron);
  for(let i=-7;i<=7;i++)beam(0,.04,-.899+i*.061,2.08,.015,.035,ink);

  for(const s of sides){
    const mid=s*2.107;
    k.block(x+mid,z-.208,1.906,.446);
    beam(mid,.41,.116,1.94,.824,1.055,teal);
    beam(mid,.468,-.418,1.59,.552,.02,ink);
    for(const y of [.18,.755])beam(mid,y,-.424,1.67,.029,.037,brass);
    beam(mid,.848,-.014,1.88,.092,.916,stone);
    beam(mid,1.64,.381,1.91,1.63,.16,walnut);
    for(let j=0;j<3;j++){
      const y=.923+j*.487;
      beam(mid,y-.027,-.026,1.83,.05,.561,oak);
      beam(mid,y-.027,-.319,1.83,.029,.036,brass);
      for(let i=0;i<9;i++)bottle(mid+.172*(i-4),y,-.142,Math.floor(i/3)+2*j+(s<0?1:0));
    }
    beam(mid,2.376,-.019,1.75,.05,.174,glow);
    beam(mid,1.626,-.371,1.74,1.473,.019,glass);
    for(const u of [1.18,3]){
      beam(u*s,1.44,-.365,.158,2.22,.197,teal);
      for(const y of [.836,2.365])beam(u*s,y,-.365,.188,.08,.219,brass);
    }
    const u=1.18*s;
    rod([x+u,2.19,z-.381],[x+u,2.19,z-.734],.029,ink);
    cyl(x+u,2.15,z-.724,.047,.171,.14,brass,6);
    cyl(x+u,1.975,z-.724,.129,.084,.219,glow,6);
    cyl(x+u,1.836,z-.724,.104,.038,.071,ink,6);
    k.quayGlow?.(x+u,1.97,z-.724,1.42,.5);
  }
}
