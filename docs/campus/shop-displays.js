import {paintContext,paintedTexture} from './surface-texture.js';
import {aisles} from './shop-layout.js';

// The front run uses cut-down cases, with two coopered tables at the ends.
// All artwork is category copy. Each type gets a distinct bottle silhouette.
const cases=[
  // name, shelf cue, paper, ink, glass, seal, bottle height, shoulder, neck
  ['Bourbon','AMERICAN WHISKEY','#f5e7c9','#3c2521','#793015','#a3271e',.289,.61,.75],
  ['Gin','JUNIPER SPIRIT','#1b6571','#fff6dc','#7db1b4','#173956',.303,.65,.74],
  ['Orange Liqueur','CITRUS PEEL','#fff6de','#ae4019','#994115','#c64415',.268,.64,.82],
  ['Sparkling Wine','WINE','#25263b','#f1d29a','#163228','#d3ad65',.318,.44,.81],
  ['Hard Cider','FERMENTED APPLE','#83283b','#fff0cf','#643821','#98a657',.292,.5,.73]
];
const sides=[-1,1];
const steel=0xbcc4c6,black=0x1b2022,metal=0x42474b,red=0xab2836;
const tab=(i)=>[868+(i%2)*78,88+168*Math.floor(i/2),74,74];

function printSheet(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const c=paintContext(sheet);
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function text(copy,x,y,width,font,color){
    c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(copy,x,y,width);
  }
  rect(0,0,1024,1024,'#ad845e');
  cases.forEach(([name,cue,paper,ink,glass,seal],n)=>{
    c.save();
    c.translate(0,n*168);
    // Outer carton, including fold, handling marks and case code.
    rect(0,0,222,164,paper);
    rect(0,0,222,13,ink);
    rect(0,140,222,24,ink);
    rect(6,17,210,2,ink);
    rect(0,20,222,3,'#4d240e27');
    rect(98,0,26,28,'#b695745e');
    text(cue,111,45,160,'bold 12px sans-serif',ink);
    text(name.toUpperCase(),111,90,196,'bold 38px Georgia',ink);
    text('12   ×   750 mL',61,126,90,'bold 12px sans-serif',ink);
    rect(144,107,62,24,'#fff');
    for(let x=0;x<54;x+=3)rect(148+x,109,1+(x%5<2),20,'#242329');
    text('↑   ↑      GLASS      ↑   ↑',111,155,172,'bold 13px sans-serif',paper);
    for(const x of [0,207]){
      const shade=c.createLinearGradient(x,0,x+15,0);
      shade.addColorStop(x?1:0,'#28160340');shade.addColorStop(x?0:1,'#28160300');
      rect(x,0,15,164,shade);
    }
    // Bottle wrap. Highlights from long strip lights along the glass.
    rect(232,0,208,164,glass);
    rect(232,0,208,n===3?44:23,seal);
    rect(232,16,208,2,'#e5c577');
    rect(232,150,208,14,'#120b0970');
    for(const x of [244,281,367,407]){
      rect(x,0,6,156,'#fff5e337');
      rect(x,0,2,154,'#fffdec69');
    }
    rect(294,66,84,70,paper);
    rect(297,70,78,2,ink);
    rect(297,129,78,2,ink);
    text('◆',336,90,24,'18px Georgia',seal);
    text(name,336,108,74,'bold 18px Georgia',ink);
    text(cue,336,122,70,'bold 8px sans-serif',ink);
    // Red-framed shelf talker. Keep letters broad enough to read on phones.
    rect(448,0,412,164,'#b11d2d');
    rect(456,8,396,148,'#fff9ee');
    rect(470,22,368,4,'#b11d2d');
    text(name,654,92,352,'bold 61px Georgia','#251f20');
    text(cue,654,134,352,'bold 27px sans-serif','#9d2332');
    // Point back to the regular shelf from the secondary display.
    rect(868,0,152,82,'#fff4dc');
    rect(870,2,148,78,'#'+aisles[n].color.toString(16).padStart(6,'0'));
    text('More '+name.toLowerCase(),944,29,133,'bold 19px Georgia','#fff4dc');
    text('← '+aisles[n].number,944,69,134,'bold 41px sans-serif','#fff4dc');
    c.restore();
  });
  aisles.forEach(({number,color},i)=>{
    const [x,y,w,h]=tab(i);
    rect(x,y,w,h,'#'+color.toString(16).padStart(6,'0'));
    text(number,x+37,y+48,63,'bold 44px Georgia','#fff4dc');
  });
  for(const n of [1,2]){
    const x=(n-1)*172;
    rect(x,850,166,166,'#f5e4c0');
    rect(x+8,858,150,150,'#1c5149');
    text(n,x+83,987,120,'bold 146px sans-serif','#fff7dc');
  }
  rect(350,850,250,166,'#112127');
  rect(350,850,250,36,'#24615b');
  text('CHECKOUT',475,876,200,'bold 22px sans-serif','#fff');
  for(let i=0;i<4;i++) for(let j=0;j<5;j++)rect(360+46*j,898+26*i,38,20,j===4?'#59706f':'#34444e');
  // Stave grain and joint shadows on the barrel tables.
  for(let i=0;i<24;i++){
    const x=616+16*i;
    rect(x,850,16,166,i%3?'#a55b2d':'#b77842');
    rect(x,850,1.5,166,'#54270c');
    for(let j=0;j<15;j++)rect(x+j,850+((i+1)*j*37)%116,1,50,j%2?'#5e351846':'#e4be7838');
  }
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Reuse one artwork atlas across the lathed bottles, cases and signs.
// Leave a gutter inside each printed area for mip filtering.
function panel(geometry,x,y,w,h,top=false){
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    if(top&&Math.abs(geometry.attributes.normal.getY(i))>.99)uv.setXY(i,.92,.23);
    else uv.setXY(i,(x+2+(w-4)*uv.getX(i))/1024,1-(y+2+(h-4)*(1-uv.getY(i)))/1024);
  }
  return geometry;
}

export function shopDisplays(k){
  const {THREE:T,box,cyl,mesh,block}=k;
  const map=printSheet(T);
  const card=new T.MeshLambertMaterial({map});
  const glass=new T.MeshPhongMaterial({map,shininess:54,specular:0x9e9a8e});
  const backlit=new T.MeshBasicMaterial({map});
  const barrel=panel(new T.LatheGeometry([
    [.34,0],[.361,.12],[.387,.32],[.395,.48],[.387,.64],[.361,.84],[.34,.96]
  ].map(([x,y])=>new T.Vector2(x,y)),24),616,850,384,166);

  function cask(x,z){
    mesh(barrel,card,x,0,z);
    for(const [h,r] of [[.06,.358],[.22,.381],[.48,.402],[.74,.381],[.9,.358]])
      cyl(x,h,z,r,r,.041,metal,24);
    cyl(x,.955,z,.341,.345,.026,0x97512a,24);
    cyl(x,.996,z,.397,.397,.056,0xbe8151,32);
  }

  // Small matching number tabs make it possible to orient at the cross
  // aisle or on the way back from the cold wall. Both read from the floor.
  const numbers=aisles.map((_,i)=>panel(new T.PlaneGeometry(.42,.42),...tab(i)));
  cases.forEach((product,i)=>{
    const [,,,,,,height,shoulder,neck]=product;
    const x=(i-2)*5,z=8.02,y=i*168;
    const onCask=i===0||i===4;
    for(const end of [-7.4,-2,2,7.4]){
      const dir=end===2||end===-7.4?-1:1;
      box(x,.97,end+dir*.012,1.185,1.94,.024,0x34353a);
      for(const s of sides){
        const index=s===1?i+1:i;
        box(x+s*.29,1.903,end+dir*.027,.57,.063,.013,aisles[index].color);
        box(x+s*.29,.089,end+dir*.027,.57,.118,.013,aisles[index].color);
        box(x+s*.549,.994,end+dir*.027,.019,1.695,.013,steel);
        if(end!==7.4){
          box(x+s*.26,1.55,end+dir*.029,.439,.439,.014,steel);
          mesh(numbers[index],backlit,x+s*.26,1.55,end+dir*.04,dir===1?0:Math.PI);
        }
      }
    }
    const locator=panel(new T.PlaneGeometry(.99,.457),868,y,152,82);
    mesh(locator,backlit,x,1.635,7.44);
    const carton=panel(new T.BoxGeometry(.422,.334,.321),0,y,222,164,true);
    const notice=panel(new T.PlaneGeometry(.57,.231),448,y,412,164);
    const radius=i===2?.047:.043;
    const profile=[[0,0],[radius,.02],[radius,shoulder],[radius*.88,shoulder+.066],[.016,neck],[.015,.932],[.018,.94],[.018,1],[0,1]];
    const bottle=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h*height)),12,-Math.PI);
    const {uv,position}=bottle.attributes;
    for(let j=0;j<uv.count;j++)uv.setY(j,position.getY(j)/height);
    panel(bottle,232,y,208,164);
    function stack(u,v,rows){
      for(let j=0;j<rows;j++)mesh(carton,card,u,j*.337+.167,v);
      const base=rows*.337;
      box(u,base+.01,v,.421,.02,.32,0x916e44);
      for(const side of sides){
        box(u+side*.206,base+.055,v,.009,.108,.32,0xb69260);
        box(u,base+.048,v+side*.155,.418,.092,.009,0xe7ce9f);
        box(u,base+.022,v+side*.161,.417,.016,.004,red);
      }
      for(let m=0;m<4;m++)for(let n=0;n<3;n++){
        mesh(bottle,glass,u+.099*(m-1.5),base+.02,v+.1*(n-1),.13*Math.sin(4*m+n+i));
      }
    }
    const side=i===0?1:-1;
    if(onCask){
      cask(x-side*.25,z);
      for(const v of [-.17,.17])stack(x+side*.413,z+v,v>0?2:3);
      for(let j=0;j<14;j++){
        const angle=j*Math.PI/7;
        mesh(bottle,glass,x-side*.25+.29*Math.sin(angle),1.024,z+.29*Math.cos(angle),angle);
      }
      cyl(x-side*.25,1.086,z,.196,.196,.124,0x773e22,24);
      for(let j=0;j<6;j++){
        const angle=j*Math.PI/3;
        mesh(bottle,glass,x-side*.25+.124*Math.sin(angle),1.148,z+.124*Math.cos(angle),angle);
      }
    }else{
      for(const offset of [-.43,0,.43]){
        stack(x+offset,z-.107,3);
        stack(x+offset,z+.225,offset===0||i===1?2:3);
      }
    }
    const u=onCask?x-side*.25:x;
    box(u,.725,z+.4,.075,.043,.073,metal);
    box(u,.906,z+.419,.021,.375,.019,metal);
    box(u,1.1,z+.439,.586,.247,.017,red);
    mesh(notice,card,u,1.1,z+.449);
    block(x,z,1.31,.89);
  });

  const screen=panel(new T.PlaneGeometry(.382,.253),350,850,250,166);
  for(const [n,x] of [7,11].entries()){
    const z=12.2;
    // The belt feeds the flatbed scanner. Leave a packing surface beyond it.
    block(x,z,1.12,2.83);
    box(x,.09,z,.84,.18,2.58,black);
    box(x,.49,z,.96,.67,2.7,metal);
    box(x,.815,z,1,.07,2.76,red);
    box(x,.858,z,1.024,.048,2.814,steel);
    box(x,.882,z-.691,.82,.022,1.332,black);
    for(const s of sides){
      box(x+s*.476,.914,z,.072,.074,2.76,metal);
      box(x+s*.476,.956,z,.076,.014,2.76,steel);
      cyl(x,.883,z-.691+s*.658,.02,.02,.835,metal,10,0,0,Math.PI/2);
      box(x+s*.487,.719,z,.014,.041,2.68,steel);
    }
    for(let i=0;i<6;i++)box(x,.886,z+.63+i*.102,.778,.01,.021,0x939fa4);
    box(x,.893,z+.255,.56,.045,.477,metal);
    box(x,.919,z+.255,.422,.008,.389,0x17313a);
    box(x,.925,z+.255,.34,.004,.009,red,.31);
    // Till, pole-mounted display, terminal and receipt printer.
    box(x-.37,.967,z+.345,.239,.17,.504,black);
    cyl(x-.37,1.138,z+.21,.022,.022,.195,metal);
    box(x-.37,1.339,z+.21,.051,.295,.423,black,0,0,-.19);
    mesh(screen,backlit,x-.397,1.339,z+.21,-Math.PI/2,-.19);
    box(x+.373,1.033,z+.234,.096,.286,.174,black,0,0,.41);
    box(x+.43,1.099,z+.234,.012,.102,.132,0x267e7a,0,0,.41);
    for(let r=0;r<4;r++)for(let b=0;b<3;b++)box(x+.398-r*.014,1.02-r*.032,z+.193+.041*b,.014,.023,.028,r===3?0xc6a854:steel,0,0,.41);
    box(x-.37,1.134,z+.498,.193,.158,.182,metal);
    box(x-.37,1.214,z+.498,.136,.006,.033,black);
    box(x-.37,1.243,z+.498,.108,.064,.005,0xf3eed8,0,-.25);
    // A cable ties the terminal base to the counter.
    k.rod([x+.412,.952,z+.193],[x+.398,.88,z+.018],.009,black);
    const number=panel(new T.PlaneGeometry(.423,.423),172*n,850,166,166);
    cyl(x-.423,1.837,z-.48,.032,.032,1.824,steel);
    box(x-.423,2.789,z-.48,.45,.45,.209,metal);
    for(const s of sides)mesh(number,backlit,x-.423,2.789,z-.48+.106*s,s===1?0:Math.PI);
  }
}
