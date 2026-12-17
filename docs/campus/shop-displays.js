import {paintContext,paintedTexture} from './surface-texture.js';
import {aisles,faces} from './shop-layout.js';

// The front run uses cut-down cases, with two coopered tables at the ends.
// All artwork is category copy. Each type gets a distinct bottle silhouette.
const cases=[
  // name, shelf cue, paper, ink, glass, seal, bottle height, shoulder, neck
  ['Bourbon','AMERICAN WHISKEY','#f5e7c9','#3c2521','#793015','#a3271e',.289,.61,.75],
  ['Gin','JUNIPER SPIRIT','#1b6571','#fff6dc','#7db1b4','#173956',.303,.65,.74],
  ['Orange Liqueur','CITRUS PEEL','#fff6de','#ae4019','#994115','#c64415',.268,.64,.82],
  ['Chardonnay','WHITE GRAPES','#f3edcb','#2a5236','#587040','#c39949',.302,.46,.79],
  ['Sparkling Wine','WINE','#25263b','#f1d29a','#163228','#d3ad65',.318,.44,.81],
  ['Hard Cider','FERMENTED APPLE','#83283b','#fff0cf','#643821','#98a657',.292,.5,.73]
];
// The two rows seen when walking back from the cooler face southbound
// shoppers. Each item points to a matching section immediately beside it.
const crossing=[
  [...cases[0],'american'],
  [...cases[1],'gin'],
  [...cases[2],'cordial'],
  ['Pinot noir','RED WINE','#5f2936','#f6dca7','#2b2419','#912342',.297,.47,.78,'red'],
  ['Rioja','SPAIN','#e6d2af','#702033','#271e14','#93352c',.305,.59,.75,'worldWine'],
  ['Tonic water','QUININE','#095e65','#fff8da','#729ea7','#e7b237',.278,.59,.76,'mixers']
];
const rear=[
  ['Japanese whisky','WORLD WHISKY','#f4e9ce','#483025','#722c0d','#14262a',.287,.64,.76,'world'],
  ['Reposado','TEQUILA','#e8c275','#3d2414','#bb833b','#843325',.268,.56,.69,'agave'],
  ['Amaro','BITTERSWEET','#263b31','#ffd779','#472114','#c4963a',.294,.66,.79,'bitters'],
  ['Shiraz','RED GRAPES','#401730','#e5c692','#201317','#3a2446',.298,.56,.77,'bold'],
  [...cases[4],'sparkling'],
  ['Sparkling water','CARBONATED','#e1f5ec','#224e6a','#377e8f','#9ed9cd',.309,.53,.76,'water']
];
const sides=[-1,1];
const steel=0xbcc4c6,black=0x1b2022,metal=0x42474b,red=0xab2836;
const row=i=>i===5?1024:168*i;
const tab=(i)=>i===6?[868,1112,74,74]:[868+(i%2)*78,88+168*Math.floor(i/2),74,74];

function printSheet(T,range){
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=1200;
  const c=paintContext(sheet);
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function text(copy,x,y,width,font,color){
    c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(copy,x,y,width);
  }
  rect(0,0,1024,1024,'#ad845e');
  range.forEach(([name,cue,paper,ink,glass,seal],n)=>{
    c.save();
    c.translate(0,row(n));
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
    rect(232,0,208,n===4?44:23,seal);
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
    rect(249,101,32,30,'#fffbe9');
    for(let j=0;j<12;j++)rect(251+2.3*j,104,(j+n)%3?1.6:.8,21,'#241d1c');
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
  // The screen lists the two bottles already in each bag. The till is
  // still open while the remaining items wait on the infeed belt.
  rect(350,850,250,166,'#112127');
  rect(350,850,250,32,'#24615b');
  text('CHECKOUT',475,874,205,'bold 22px sans-serif','#fff');
  for(const [i,product] of [3,4].entries()){
    const y=886+28*i;
    rect(355,y,240,25,i?'#ebe4d8':'#faf6ea');
    text('1',371,y+19,18,'bold 17px sans-serif','#1d383a');
    text(cases[product][0],483,y+19,186,'bold 17px sans-serif','#1d383a');
  }
  rect(355,942,240,30,'#ffcf6f');
  text('Verify age',475,965,204,'bold 21px sans-serif','#352310');
  ['QTY','LOOKUP','VOID','PAY'].forEach((word,i)=>{
    rect(356+61*i,977,55,33,i===3?'#277769':'#425a63');
    text(word,383+61*i,1000,48,'bold 15px sans-serif','#fff');
  });
  // Two unused spaces next to the aisle tabs fit the payment terminal.
  rect(868,592,152,74,'#0f232b');
  text('Please wait',944,623,127,'bold 20px sans-serif','#ebfff6');
  for(let i=0;i<4;i++){
    c.strokeStyle='#8cd9ce';c.lineWidth=2.5;c.beginPath();
    c.arc(937,644,5+i*5,-.78,.78);c.stroke();
  }
  rect(868,760,152,74,'#151e20');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=874+36*j,y=763+17*i;
    rect(x,y,32,15,j===3?['#293339','#b42e31','#d5991f','#278c66'][i]:'#495558');
    text(['123 ','456×','789←',' 0·✓'][i][j],x+16,y+13,29,'bold 15px sans-serif','#fff');
  }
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
    else uv.setXY(i,(x+2+(w-4)*uv.getX(i))/1024,1-(y+2+(h-4)*(1-uv.getY(i)))/1200);
  }
  return geometry;
}

export function shopDisplays(k){
  const {THREE:T,box,cyl,mesh,block}=k;
  const map=printSheet(T,cases);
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
  function merchandise(product,i,card,glass){
    const [,,,,,,height,shoulder,neck]=product,y=row(i);

    const carton=panel(new T.BoxGeometry(.422,.334,.321),0,y,222,164,true);
    const notice=panel(new T.PlaneGeometry(.57,.231),448,y,412,164);
    const radius=i===2?.047:.043;
    const profile=[[0,0],[radius,.02],[radius,shoulder],[radius*.88,shoulder+.066],[.016,neck],[.015,.932],[.018,.94],[.018,1],[0,1]];
    const bottle=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h*height)),12,-Math.PI);
    const {uv,position}=bottle.attributes;
    for(let j=0;j<uv.count;j++)uv.setY(j,position.getY(j)/height);
    panel(bottle,232,y,208,164);
    function stack(u,v,rows,yaw=0){
      for(let j=0;j<rows;j++)mesh(carton,card,u,j*.337+.167,v);
      const base=rows*.337;
      box(u,base+.01,v,.421,.02,.32,0x916e44);
      for(const side of sides){
        box(u+side*.206,base+.055,v,.009,.108,.32,0xb69260);
        box(u,base+.048,v+side*.155,.418,.092,.009,0xe7ce9f);
        box(u,base+.022,v+side*.161,.417,.016,.004,red);
      }
      for(let m=0;m<4;m++)for(let n=0;n<3;n++){
        mesh(bottle,glass,u+.099*(m-1.5),base+.02,v+.1*(n-1),yaw+.13*Math.sin(4*m+n+i));
      }
    }
    return {stack,notice,bottle};
  }
  const bottles=cases.map((product,i)=>{
    const {stack,notice,bottle}=merchandise(product,i,card,glass);
    const x=(i-2)*5,z=8.02,y=row(i);
    const onCask=i===0||i===5;
    for(const end of [-7.4,-2,2,7.4]){
      if(end===-2)continue; // The locked cabinets provide their own backs and headers.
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
    return bottle;
  });
  // Stagger two columns beneath the number plates. A single case depth
  // at the crossing keeps a clear lane opposite the locked cabinets.
  for(const [range,end] of [[crossing,2],[rear,-7.4]]){
    const map=printSheet(T,range);
    const sleeve=new T.MeshLambertMaterial({map});
    const finish=new T.MeshPhongMaterial({map,shininess:54,specular:0x9c9c99});
    range.forEach((product,i)=>{
      const x=(i-2)*5,z=end-.235;
      const {stack,notice}=merchandise(product,i,sleeve,finish);
      const shelf=faces.find(f=>f.id===product[9]);
      for(const side of sides)stack(x+side*.221,z,side===1?2:3,Math.PI);
      box(x,.505,z-.18,.586,.247,.017,red);
      mesh(notice,sleeve,x,.505,z-.19,Math.PI);
      block(x,z,.91,.41);
      k.discover({x,z,y:.68,w:.94,h:1.36,d:.43,front:-1,name:product[0],
        kind:'Case display · Aisle '+shelf.number,action:'Study display',
        detail:'Look for '+product[0].toLowerCase()+' on the '+shelf.name.toLowerCase()+
          ' shelf in aisle '+shelf.number+'. '+shelf.detail});
    });
  }
  // Keep the twelve purchases in their own instance batches, so a
  // close-up at a register can still cull the endcap displays.
  checkouts(k,bottles,glass.clone(),backlit);
}

// The entrance is to the west of the lanes. The operator stands east
// (+X) of the belt and looks across the scanner toward the entrance.
// Shoppers walk along the west side from the belt to the packing area.
function checkouts(k,bottles,glass,backlit){
  const {THREE:T,box,cyl,mesh,rod,block}=k;
  const screen=panel(new T.PlaneGeometry(.367,.241),350,850,250,166);
  const reader=panel(new T.PlaneGeometry(.122,.074),868,592,152,74);
  const pad=panel(new T.PlaneGeometry(.128,.095),868,760,152,74);
  for(const [n,x] of [7,11].entries()){
    const z=12.2;
    block(x,z,1.12,2.83);
    box(x,.09,z,.84,.18,2.58,black);
    box(x,.49,z,.96,.67,2.7,metal);
    box(x,.815,z,1,.07,2.76,red);
    box(x,.858,z,1.024,.048,2.814,steel);
    box(x,.882,z-.792,.82,.022,1.126,black);
    for(const s of sides){
      box(x+s*.476,.914,z,.072,.074,2.76,metal);
      box(x+s*.476,.956,z,.076,.014,2.76,steel);
      cyl(x,.883,z-.792+s*.556,.02,.02,.835,metal,10,0,0,Math.PI/2);
      box(x+s*.487,.719,z,.014,.041,2.68,steel);
    }
    // Flush scanner glass between belt and packing slide.
    for(let i=0;i<7;i++)box(x,.886,z+.63+i*.102,.778,.01,.021,0x939fa4);
    box(x,.89,z,.64,.028,.458,metal);
    box(x,.906,z,.576,.007,.405,0x161d21);
    box(x,.913,z,.428,.013,.367,0x17313a);
    for(const side of sides)box(x,.921,z,.34,.003,.006,0xe93e38,side*.31);
    box(x+.257,.913,z+.136,.014,.008,.032,0x65c592);
    // Closed cash drawer under the operator side of the scanner.
    box(x+.487,.65,z,.023,.196,.536,black);
    box(x+.503,.653,z,.012,.154,.501,0x343a3d);
    box(x+.511,.692,z,.014,.035,.307,black);
    box(x+.52,.706,z,.022,.011,.31,steel);
    cyl(x+.515,.627,z,.017,.017,.011,steel,10,0,0,Math.PI/2);
    box(x+.522,.627,z,.006,.018,.004,black);
    // Local display coordinates keep the bezels, screens and keys
    // together as each device tilts towards its user.
    function device(u,y,v,yaw,tilt,width,height,depth){
      const rot=new T.Euler(tilt,yaw,0,'YXZ');
      function at(dy,dz){
        const a=new T.Vector3(0,dy,dz).applyEuler(rot);
        return [x+u+a.x,y+a.y,z+v+a.z];
      }
      box(x+u,y,z+v,width,height,depth,black,yaw,tilt);
      return (face,dy=0)=>mesh(face,backlit,...at(dy,depth/2+.001),yaw,tilt);
    }
    box(x+.29,.923,z+.663,.255,.08,.236,black);
    cyl(x+.29,1.081,z+.663,.031,.042,.274,metal);
    const till=device(.304,1.302,.637,2.42,-.22,.408,.281,.058);
    till(screen);
    // PIN pad and flexible cable on the customer side.
    cyl(x-.361,.967,z+.424,.034,.052,.17,black);
    const terminal=device(-.373,1.123,.409,-2.33,-.67,.146,.215,.054);
    terminal(reader,.053);terminal(pad,-.042);
    rod([x-.356,1.083,z+.433],[x-.294,.938,z+.546],.007,black);
    rod([x-.294,.938,z+.546],[x-.356,.892,z+.519],.007,black);
    // Thermal receipt printer with a feed control and tear bar.
    box(x+.336,.983,z+.345,.186,.201,.179,metal);
    box(x+.336,1.06,z+.345,.188,.011,.181,black);
    box(x+.431,1.012,z+.33,.006,.013,.039,0x72bdb0);
    box(x+.431,1.012,z+.38,.006,.018,.023,black);
    box(x+.336,1.091,z+.345,.179,.018,.172,black);
    box(x+.336,1.102,z+.319,.111,.008,.014,0x101413);
    box(x+.336,1.118,z+.317,.084,.032,.002,0xfff6de,0,-.18);
    // Distinct purchases on each belt, with the next divider behind.
    const order=n?[1,1,2,3]:[0,4,1,2];
    order.forEach((id,i)=>mesh(bottles[id],glass,x+[-.1,.154,.058,-.165][i],.893,
      z-.481-i*.149,Math.PI+(i%2?.7:-.43)));
    box(x,.915,z-1.19,.731,.044,.054,red);
    box(x,.937,z-1.19,.596,.004,.028,0xffeccc);
    // Kraft carry bag with open gussets and two loop handles.
    const bx=x-.105,bz=z+1.096;
    box(bx,.896,bz,.236,.01,.163,0x8c5a31);
    for(const s of sides){
      box(bx,1.011,bz+s*.082,.236,.239,.006,0xc3955f);
      box(bx,1.112,bz+s*.086,.236,.021,.003,0xd8ac71);
      for(const a of sides){
        box(bx+s*.106,1.011,bz+a*.041,.006,.239,.085,0xb57e47,s*a*.28);
        rod([bx+a*.054,1.106,bz+s*.087],[bx+a*.054,1.206,bz+s*.087],.005,0x8a572e);
      }
      rod([bx-.054,1.206,bz+s*.087],[bx+.054,1.206,bz+s*.087],.005,0x8a572e);
      mesh(bottles[s===1?3:4],glass,bx+s*.051,.901,bz);
    }
    const number=panel(new T.PlaneGeometry(.423,.423),172*n,850,166,166);
    // Hang the lane number above the feed belt so a pole never
    // obscures the cashier on approach, especially on portrait screens.
    for(const s of sides)cyl(x+s*.15,5.058,z-.94,.012,.012,4.09,steel,6);
    box(x,2.789,z-.94,.45,.45,.209,metal);
    for(const s of sides)mesh(number,backlit,x,2.789,z-.94+.106*s,s===1?0:Math.PI);
  }
}
