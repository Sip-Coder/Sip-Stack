import {makeKit} from './kit.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const {PI}=Math,sides=[-1,1];
const steel=0x869199,edge=0xc0cbd0,iron=0x343e46,rubber=0x1c2126,
  yellow=0xf9ac18,orange=0xc75c18,pine=0xb38453,teal=0x165354;

// One print sheet for the dock signs, case labels and the receiver's copy.
// The count is for the load on the jack. Other stock stays on the truck.
function dockPrint(k){
  const T=k.THREE,points=[],uv=[],tone=[];
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const c=paintContext(sheet);
  const cream='#fff4dd',ink='#17323b',gold='#ffbc30',red='#83233e';
  c.textAlign='center';
  function rect(x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  }
  function text(copy,x,y,width,font,color){
    c.font=font;c.fillStyle=color;c.fillText(copy,x,y,width);
  }
  function barcode(x,y,scale){
    rect(x,y,92*scale,38*scale,'#fff');
    for(let i=0;i<29;i++)rect(x+(3+i*3)*scale,y+3*scale,scale*(1+i*17%3*.47),31*scale,ink);
  }
  rect(0,0,1024,1024,cream);
  rect(4,4,1016,164,ink);
  rect(12,12,198,148,gold);
  text('01',111,132,175,'900 127px sans-serif',ink);
  text('RECEIVING',610,126,738,'900 115px sans-serif',cream);

  for(const [i,name] of ['RED WINE','DRY CIDER','PILSNER'].entries()){
    const color=[red,'#246852','#145486'][i];
    c.save();c.translate(i*342,180);
    rect(0,0,338,236,'#d3a571');
    rect(0,0,338,30,color);
    rect(0,196,338,40,color);
    text('↑   THIS SIDE UP   ↑',169,23,262,'bold 21px sans-serif',cream);
    text(name,169,114,313,'bold 59px Georgia,serif',color);
    rect(14,54,310,2,color);rect(14,130,310,2,color);
    text(i?'24 × 355 mL':'12 × 750 mL',106,176,183,'bold 30px sans-serif',ink);
    barcode(229,144,1);
    text(i?'CANS   ·   KEEP DRY':'GLASS   ·   HANDLE WITH CARE',169,223,318,'bold 19px sans-serif',cream);
    for(const x of [0,334])rect(x,0,4,236,'#2e170b44');
    for(let j=0;j<1180;j++)rect((j*197)%337,(j*13)%235,2,2,j%2?'#fffdf014':'#2b170e13');
    c.restore();
  }
  rect(0,428,1024,98,'#12544f');
  text('DELIVERY CHECK-IN',512,503,933,'bold 73px sans-serif',cream);

  // A packing slip and the matching purchase order sit side by side.
  for(const i of [0,1]){
    c.save();c.translate(i*331,536);
    rect(0,0,324,476,'#fffdf2');
    rect(12,14,300,56,i?ink:'#12544f');
    text(i?'PURCHASE ORDER':'PACKING SLIP',162,54,276,'bold 33px sans-serif',cream);
    text('PO  2048',78,113,120,'bold 26px sans-serif',ink);
    barcode(180,79,1.34);
    rect(14,146,296,34,'#dbe3e2');
    for(const [x,title,value] of [[74,'PRODUCT','Red wine'],[188,'PACK','12 × 750 mL'],[274,'CASES','36']]){
      text(title,x,170,76,'bold 17px sans-serif',ink);
      text(value,x,207,95,'bold 19px sans-serif',ink);
    }
    for(let j=0;j<6;j++)rect(15,217+j*28,294,1,j?'#b2c1bd':ink);
    text('TOTAL     36 CASES',211,388,190,'bold 21px sans-serif',ink);
    rect(15,436,294,1,ink);
    text(i?'ORDER REFERENCE':'RECEIVED BY',76,458,120,'bold 13px sans-serif',ink);
    c.restore();
  }
  rect(670,536,354,346,'#626d74');
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    c.save();c.translate(681+i*22,547+j*21);c.rotate((i+j)%2?PI/4:-PI/4);
    rect(-8,-2,16,4,'#40484f');rect(-8,-2,16,2,'#a9b3bb');c.restore();
  }
  rect(670,896,354,128,gold);
  for(let i=0;i<6;i++){
    c.save();c.translate(702+65*i,959);c.rotate(.43);
    rect(-15,-80,30,160,'#1a1b1f');c.restore();
  }

  function panel(x,y,z,w,h,u,v,sw,sh,yaw=0,pitch=0,light=1){
    const co=Math.cos(yaw),si=Math.sin(yaw);
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const dx=(a-.5)*w,dy=(b-.5)*h,dz=dy*Math.sin(pitch);
      points.push(x+co*dx+si*dz,y+dy*Math.cos(pitch),z-si*dx+co*dz);
      uv.push((u+2+a*(sw-4))/1024,1-(v+2+(1-b)*(sh-4))/1024);
      tone.push(light,light,light);
    }
  }
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map,vertexColors:true});
  function finish(parent){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
    parent.add(new T.Mesh(g,material));
    points.length=uv.length=tone.length=0;
  }
  return {panel,finish};
}

function checkIn(k,panel){
  const {box,cyl}=k,x=21.9,z=-11.35;
  k.block(x,z,1.74,.70);
  // Steel desk with a maple top, file shelf and steel aprons.
  box(x,.944,z,1.74,.062,.7,0xbc8554);
  box(x,.9,z,1.68,.03,.66,iron);
  for(const d of sides){
    box(x,.926,z+d*.351,1.736,.011,.004,0x8b5c37);
    box(x+d*.758,.761,z,.053,.24,.565,teal);
  }
  box(x,.226,z,1.6,.043,.58,teal);
  for(const s of sides){
    box(x,.762,z+s*.305,1.61,.244,.04,teal);
    panel(x,.766,z+s*.327,1.43,.135,0,428,1024,98,s===1?0:PI);
    for(const d of sides){
      box(x+s*.76,.467,z+d*.277,.061,.9,.066,iron);
      box(x+s*.76,.025,z+d*.277,.091,.05,.094,rubber);
    }
  }
  for(let i=0;i<3;i++){
    box(x+.33,.272+.064*i,z,.4,.059,.33,[iron,0x7b3541,teal][i]);
    box(x+.33,.272+.064*i,z+.17,.31,.042,.013,0xe6dbbe);
  }
  // Packing slip on a clipboard. The desk scanner rests in its cradle.
  const slip=x-.10;
  box(slip,.983,z,.269,.016,.381,0x643e2c);
  box(slip,.993,z,.224,.005,.325,0xe1d5b1);
  panel(slip,.996,z,.223,.324,0,536,324,476,0,-PI/2);
  box(slip,1.002,z-.17,.107,.012,.036,steel);
  box(slip,1.009,z-.17,.089,.003,.018,edge);
  box(x+.233,.979,z,.224,.008,.325,0xd0bd9f);
  panel(x+.233,.984,z,.224,.324,331,536,324,476,0,-PI/2);
  cyl(x-.30,.984,z,.008,.008,.16,0x275887,8,PI/2);
  cyl(x-.30,.984,z+.09,.002,.008,.02,edge,8,PI/2);
  box(x-.3,.993,z-.047,.009,.006,.052,edge);
  box(x-.589,.994,z,.195,.038,.17,iron);
  box(x-.589,1.054,z,.065,.125,.07,rubber,0,-.24);
  box(x-.589,1.136,z-.022,.102,.071,.134,iron,0,-.18);
  box(x-.589,1.134,z+.047,.085,.046,.009,rubber,0,-.18);
  box(x-.589,1.139,z+.052,.076,.008,.006,0xaf2837);
}

// Stringer pallet with clear channels between the stringers for both forks.
// On each tier the front row has three cases and there are four rows deep.
function load(k,panel,x,y,z,type,tiers){
  const {box}=k;
  for(const d of [-1,0,1]){
    box(x,y+.012,z+d*.51,1.016,.024,.169,pine);
    box(x+.46*d,y+.07,z,.057,.092,1.208,0x8b5a37);
  }
  for(let i=-3;i<=3;i++)box(x,y+.128,z+i*.175,1.016,.024,.15,i%2?pine:0xc29460);
  const step=type?.246:.316,paper=[342*type,180,338,236];
  for(let j=0;j<tiers;j++){
    const h=y+.14+(j+.5)*step;
    for(let col=-1;col<=1;col++)for(let row=0;row<4;row++){
      const a=x+col*.329,b=z+.414-row*.276;
      box(a,h,b,.324,step-.004,.271,type?0x90643c:0xbd895a);
      if(j===tiers-1)box(a,h+step/2-.001,b,.047,.002,.266,0xd2a680);
      if(!row)panel(a,h,b+.136,.322,step-.007,...paper,0,0,type?.62:1);
      if(row===3&&!type)panel(a,h,b-.136,.322,step-.007,...paper,PI);
      if(Math.abs(col)===1)panel(a+col*.163,h,b,.269,step-.007,...paper,col*PI/2,0,type?.55:.83);
    }
  }
  // Band the cases across the pallet deck.
  const total=tiers*step;
  for(const s of sides){
    const u=x+.32*s;
    box(u,y+.14+total,z,.018,.004,1.108,0x264445);
    for(const d of sides)box(u,y+.14+total/2,z+d*.554,.018,total,.004,0x264445);
  }
}

function palletJack(k,panel){
  const {box,cyl,rod}=k,x=25.5,z=-12.51;
  load(k,panel,x,.012,z,0,3);
  // Load rollers and steel forks slide under the deck. The steering
  // wheels and hydraulic ram belong to the head, outside the pallet.
  const wheel=(u,v,r,w)=>cyl(u,r,v,r,r,w,rubber,12,0,0,PI/2);
  for(const s of sides){
    const u=x+s*.254;
    box(u,.097,z+.042,.154,.062,1.228,yellow);
    box(u,.097,z-.549,.156,.017,.03,iron);
    wheel(u,z-.322,.039,.103);
    wheel(x+s*.079,z+.923,.09,.075);
    cyl(x+s*.12,.09,z+.923,.049,.049,.014,steel,12,0,0,PI/2);
    box(x+s*.251,.224,z+.714,.067,.31,.193,yellow,0,.28);
    cyl(x+s*.291,.271,z+.738,.023,.023,.024,steel,12,0,0,PI/2);
    cyl(x+s*.131,.09,z+.923,.022,.022,.01,iron,12,0,0,PI/2);
  }
  box(x,.166,z+.69,.69,.17,.177,yellow);
  for(const s of sides){
    box(x+s*.251,.198,z+.783,.084,.034,.015,rubber);
    box(x+s*.251,.198,z+.794,.07,.023,.008,0xffc245);
  }
  box(x,.366,z+.771,.609,.056,.184,yellow);
  cyl(x,.205,z+.921,.084,.084,.169,iron);
  cyl(x,.335,z+.921,.041,.041,.102,edge);
  box(x,.381,z+.868,.224,.079,.205,steel);
  const pivot=[x,.221,z+1.005],joint=[x,.866,-10.83];
  cyl(...pivot,.045,.045,.217,iron,10,0,0,PI/2);
  rod(pivot,joint,.034,iron);
  for(const s of sides){
    const end=[x+s*.203,1.05,-10.64],corner=[x+s*.159,.881,-10.819];
    rod(joint,corner,.023,rubber);
    rod(corner,end,.028,rubber);
  }
  cyl(x,1.05,-10.64,.027,.027,.448,rubber,12,0,0,PI/2);
  rod(joint,[x,.992,-10.726],.012,iron);
  cyl(x,.992,-10.726,.016,.016,.102,orange,12,0,0,PI/2);
}

function dockDoor(k,panel){
  const {box,cyl}=k,x=25.5,light=new k.THREE.MeshBasicMaterial({color:0xfff3d8});
  const beam=(u,y,z,...args)=>box(x+u,y,z,...args);
  // Recessed truck bed. Bellows close off the gap to the exterior.
  beam(0,1.372,-21.28,2.52,2.77,.12,iron);
  beam(0,2.705,-18.32,2.54,.098,6,steel);
  beam(0,.012,-18.32,2.54,.082,6,0x795536);
  for(let j=-5;j<=5;j++)beam(j*.222,.055,-18.32,.008,.004,5.9,0x483527);
  for(const s of sides){
    beam(s*1.236,1.36,-18.32,.08,2.72,6,0x777f83);
    for(let j=0;j<9;j++)beam(s*1.186,1.35,-15.739-j*.63,.034,2.6,.061,steel);
    for(const y of [.39,1.29,1.97])beam(s*1.164,y,-18.32,.03,.085,5.8,0x4f5a61);
    for(const z of [-16.38,-18.49,-20.47])beam(s*.68,2.637,z,.052,.041,1.4,light);
    load(k,panel,x+s*.548,.056,-17.64+s*.67,s<0?1:2,s<0?6:5);
    load(k,panel,x+s*.548,.056,-20.19,s<0?2:1,7);
  }
  // Trailer door frame and reflectors in front of the rubber dock shelter.
  beam(0,3.107,-15.102,3.96,.718,.144,rubber);
  beam(0,2.747,-15.24,2.585,.158,.191,edge);
  for(let j=-2;j<=2;j++){
    beam(j*.541,2.755,-15.141,.113,.06,.019,0x701d28);
    beam(j*.541,2.759,-15.129,.079,.037,.008,0xed462a);
  }
  for(const s of sides){
    beam(s*1.629,1.379,-15.113,.738,2.76,.175,rubber);
    for(let i=0;i<6;i++)beam(s*(1.375+i*.098),1.371,-15.01,.047,2.728,.075,iron);
    beam(s*1.25,1.351,-15.248,.13,2.69,.205,edge);
    for(let i=0;i<8;i++)beam(s*1.25,.19+i*.332,-15.14,.085,.154,.019,0xc32b2a);
    for(const y of [.36,1.34,2.33])beam(s*1.247,y,-15.102,.182,.098,.069,steel);
    beam(s*1.591,1.499,-14.961,.064,2.541,.03,yellow);
  }
  // Raised shutter housing, guide channels, dock plate and guards.
  beam(0,3.643,-14.78,4.332,.428,.473,iron);
  for(let i=0;i<5;i++)beam(0,3.471+i*.074,-14.537,4.144,.065,.034,steel);
  beam(0,4.37,-14.945,3.717,.695,.114,iron);
  panel(x,4.37,-14.88,3.659,.621,0,0,1024,172);
  beam(0,-.052,-15.16,2.71,.102,.344,rubber);
  beam(0,.015,-14.844,2.138,.03,1.104,steel,0,.05);
  panel(x,.032,-14.844,2.01,1.092,670,536,354,346,0,-PI/2+.05);
  for(const s of sides){
    beam(s*2.034,1.715,-14.899,.182,3.43,.212,iron);
    beam(s*2.034,1.715,-14.78,.118,3.43,.035,steel);
    const post=x+s*1.8;
    k.block(post,-14.52,.23,.23);
    box(post,.028,-14.52,.314,.056,.314,iron);
    cyl(post,.616,-14.52,.087,.087,1.146,yellow,12);
    for(const y of [.88,1.065])cyl(post,y,-14.52,.088,.088,.074,iron,12);
    cyl(post,1.19,-14.52,.068,.087,.028,yellow,12);
    beam(s*1.038,.031,-14.844,.062,.006,1.098,yellow,0,.05);
    beam(s*1.164,.004,-12.592,.067,.008,4.21,yellow);
    beam(s*1.054,.004,-10.489,.294,.008,.067,yellow);
    panel(x+s*1.534,.009,-14.007,.58,.177,670,896,354,128,0,-PI/2);
  }
}

export function receivingDock(k){
  const {panel,finish}=dockPrint(k);
  dockDoor(k,panel);
  checkIn(k,panel);
  finish(k.scene);
  // Keep the marked unloading strip clear for the driver and the load.
  // The moving case labels use the same print sheet as the truck.
  k.block(25.5,-12.5,1.15,4.86);
  const load=new k.THREE.Group();
  const trolley=makeKit(load,k.camera,k.state,{});
  palletJack(trolley,panel);
  finish(load);
  trolley.flush();
  // Move the soft contact patch with the forks, including the short
  // stretch over the dock plate. No extra shadow map on mobile.
  const shade=document.createElement('canvas');
  shade.width=128;shade.height=192;
  const c=paintContext(shade);
  c.fillStyle='#17172414';
  for(let i=0;i<=12;i++){
    c.fillRect(16+i,15+i,96-2*i,116-2*i);
    c.fillRect(30+i,118+i,68-2*i,59-2*i);
  }
  const shadow=new k.THREE.Mesh(new k.THREE.PlaneGeometry(1.65,2.56),
    new k.THREE.MeshBasicMaterial({map:paintedTexture(shade),transparent:true,depthWrite:false}));
  shadow.rotation.x=-PI/2;
  shadow.position.set(25.5,.006,-12.12);
  load.add(shadow);
  k.scene.add(load);
  return load;
}
