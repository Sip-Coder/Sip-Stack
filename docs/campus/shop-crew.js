import {stageCases} from './shop-staging.js';
import {makeKit} from './kit.js';
import {people} from './students.js?v=staging1';
import {identity} from './identity.js';

const {PI,sin,cos}=Math;
const navy=0x273449,teal=0x12605e,cream=0xf1e3bf,denim=0x486780,wine=0x892e44;
const vertical={axis:[0,1,0]};
const inspector=['bottle'];
const uniform={apron:teal,shirt:cream,pattern:1,grips:inspector};

// The moving label, seal and glass are one draw. The origin is the
// cylindrical part of the bottle where the worker's fingers wrap around it.
function bottle(T,actor,glass,label,foil){
  const rows=[[0,-.111,glass],[.039,-.111,glass],[.042,-.104,glass],[.042,-.077,glass],
    [.042,-.076,foil],[.042,-.068,foil],[.042,-.068,label],[.042,.026,label],
    [.042,.026,foil],[.042,.032,foil],[.042,.032,glass],[.042,.075,glass],
    [.039,.087,glass],[.019,.112,glass],[.014,.128,glass],[.014,.142,glass],
    [.015,.142,foil],[.015,.18,foil],[.017,.18,foil],[.017,.194,foil],[0,.194,foil]];
  const geo=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),16);
  const colors=[],ink=new T.Color();
  for(let i=0;i<geo.attributes.position.count;i++){
    const [r,y,tint]=rows[i%rows.length];
    ink.setHex(r&&y===.026&&i/rows.length%4<1?foil:tint);
    colors.push(ink.r,ink.g,ink.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const item=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:47,specular:0x797361}));
  actor.obj.add(item);
  return item;
}

// Model each prop around the centre of the grip, in actor coordinates.
function purchase(k,shopper,paying){
  const prop=new k.THREE.Group();
  shopper.obj.add(prop);
  const {box,rod,flush}=makeKit(prop,k.camera,k.state,{});
  if(paying){
    // Phone held upright with the screen facing the shopper.
    box(0,.035,0,.078,.153,.013,navy);
    box(0,.035,-.007,.07,.14,.002,0x9acbca);
    box(0,.061,-.009,.063,.04,.002,teal);
    box(.016,.089,.008,.031,.028,.004,0x485567);
    for(const x of [.01,.022])box(x,.089,.011,.009,.009,.002,0x171f27);
  }else{
    const red=0xad3744;
    box(0,-.41,0,.265,.02,.416,red);
    for(const s of [-1,1]){
      for(const y of [-.221,-.311]){
        box(.127*s,y,0,.019,.023,.416,red);
        box(0,y,.199*s,.265,.023,.019,red);
      }
      for(let i=-5;i<=5;i++)box(.127*s,-.31,i*.038,.012,.19,.014,red);
      for(let i=-3;i<=3;i++)box(i*.04,-.31,.199*s,.014,.19,.012,red);
      for(const t of [-1,1])rod([.127*s,-.221,.084*t],[0,0,.084*t],.009,navy);
    }
    rod([0,0,-.093],[0,0,.093],.015,navy);
  }
  flush();
  return prop;
}

// Keep replenishment trolleys beside the racks, clear of the central path.
function trolley(k,x,z,glass,foil){
  const {box,cyl}=k,frame=0x3a4850,board=0xc09260;
  k.block(x,z,.62,.79);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      cyl(x+s*.24,.073,z+t*.32,.071,.071,.045,frame,10,0,0,PI/2);
      cyl(x+s*.24,.073,z+t*.32,.033,.033,.051,0xa0afae,10,0,0,PI/2);
      box(x+s*.28,.48,z+t*.37,.032,.73,.032,frame);
    }
    box(x,.19,z+s*.367,.58,.085,.025,teal);
    box(x,.84,z+s*.36,.58,.063,.025,teal);
  }
  for(const y of [.16,.813])box(x,y,z,.61,.036,.77,frame);
  box(x,.35,z,.37,.34,.49,board);
  box(x,.523,z,.052,.005,.49,0xd9b583);
  box(x,.971,z,.37,.28,.48,board);
  for(const s of [-1,1]){
    box(x+s*.185,.975,z,.006,.048,.46,teal);
    box(x+s*.19,1.037,z,.008,.067,.135,cream);
    for(let j=0;j<8;j++)box(x+s*.195,1.037,z-.05+.014*j,.003,.05,j%2?.005:.009,frame);
    box(x+s*.23,1.09,z,.101,.006,.477,board,0,0,-s*.39);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const u=x+i*.106,v=z+.05+.107*j;
    cyl(u,1.111,v,.016,.04,.062,glass);
    cyl(u,1.157,v,.016,.016,.06,foil);
  }
}

export function crew(k,cast,load){
  const T=k.THREE;
  // Each actor has a distinct face from the campus portrait library.
  // Work poses use local metres with +Z towards the counter or shelf.
  function meet(name,role,x,z,yaw,face,man,skin,hair,clothes,detail){
    const a=cast(name,x,z,yaw,{identity:identity(face),man,skin,hair,role:'hall',style:2,
      shirt:denim,pants:navy,leather:0x55362a,thread:0xeabc68,...clothes});
    k.discover({name,role,get x(){return a.obj.position.x},get z(){return a.obj.position.z},y:.94,w:.52,h:1.88,d:.52,focusY:1.24,
      kind:role==='Receiver'?'Store receiver · Dock 01':role+' · '+(z< -21?'Dock 01':'Bottle shop'),action:'Talk to '+name,detail});
    return a;
  }
  for(const [i,x] of [7,11].entries()){
    // The door is west of both registers. The operator faces it, with
    // the feed belt to their right and the receipt printer to their left.
    const a=meet(i?'Ben':'Mina','Cashier',x+.82,12.2,-PI/2,i?'Bridge walk':'Orchard student',!!i,
      i?0xd69361:0x854627,i?0x582e1e:0x301b19,{...uniform,glasses:!!i},
      i?'See the prompt on my screen? I check identification under our store policy before I finish an alcohol sale. A successful scan only identifies the product.':
        'I scan the barcode on the package you’re buying. A sealed six-pack has its own code. Scanning one bottle from it would ring up the wrong quantity.');
    const item=bottle(T,a,i?0x674123:0x263e28,cream,i?teal:wine);
    a.action=t=>{
      const slide=sin(t*1.39),right=[-.117+.176*slide,1.081+.028*cos(t*2.78),.585];
      item.position.fromArray(right);
      return {right,grip:{right:vertical},bend:.21,sway:.021*slide,
        left:[.219,1.064+.033*slide,.412],look:[.16+.17*slide,1.16+.49*Math.max(0,slide),.71]};
    };
    const shopper=meet(i?'Tess':'Leon','Customer',x-.87,12.16,PI/2,i?'Compass walk':'Southwest crossing',!i,
      i?0xe1a778:0x985231,i?0x9f552b:0x251715,{shirt:i?0xce8045:denim,pattern:i?5:3,pants:i?0x463043:navy,grips:i?inspector:[null,'crate']},
      i?'I found the same style in two places. I chose a chilled bottle from the cooler and left the room-temperature one on the wine shelf.':
        'I check the size and number of bottles on the receipt. A single bottle and a case can have almost identical labels.');
    const prop=purchase(k,shopper,i);
    shopper.action=t=>{
      const sway=.012*sin(t);
      if(i){
        const reach=.5+.5*sin(t),right=[-.23-.107*reach,1.193+.035*reach,.272+.117*reach];
        prop.position.fromArray(right);
        return {right,grip:{right:vertical},left:[.257,.89,.129],look:[-.35,1.19,.55],bend:.077,sway};
      }
      const left=[.398+sway,.873,.051];
      prop.position.fromArray(left);
      return {left,grip:{left:{axis:[0,0,1]}},right:[-.26,1.03+sway,.253],
        look:[-.18,1.37+.27*sin(t),.85],bend:.048,sway};
    };
  }

  for(const [i,x] of [1.23,-8.77].entries()){
    const z=6.12,glass=i?0x839fa0:0x223929,foil=i?0x21546e:wine;
    trolley(k,x,7.06,glass,foil);
    const a=meet(i?'Ada':'Rafi','Stocker',x,z,-PI/2,i?'Green coffee grader':'Harvest picker',!i,
      i?0xc98561:0x804322,i?0x492925:0x281915,{...uniform,shirt:0x99c1c0,hat:'cap'},
      i?'We call stocking a case “throwing”. I set each bottle down carefully. I match the shelf tag to the bottle size and style. A flavored vodka can look almost identical to the plain one. Then I turn the labels forward.':
        'We call this “throwing” a case. I place the bottles by hand, flatten the empty carton and clear the path. These reds came from bay B2 in receiving. I check the variety and bottle size against the shelf tag, bring older stock forward and put new bottles behind it.');
    const item=bottle(T,a,glass,cream,foil);
    const aisle=i?'02':'04';
    const runner=meet(i?'Jo':'Kai','Runner',x+.59,-11.244,0,i?'Welcome guide':'Riverside guide',!i,
      i?0x965738:0xd58f58,i?0x291810:0x583021,{mobile:true,shirt:teal,hat:'cap',vest:0xe8a044,grips:['crank','crank']},
      'Staging means getting the right cases to the right shelf before stocking starts. I bring four cases of '+(i?'grain vodka':'Cabernet Sauvignon')+
      ' to aisle '+aisle+', park beside the shelf and take the flattened cartons back. The center stays clear for shoppers.');
    stageCases(k,runner,a,item,x,aisle,glass,foil);
  }

  const shopper=meet('Noor','Customer',-11.29,-2.96,PI/2,'Reading a map',false,0xbc764f,0x292018,
    {shirt:0x995165,pattern:5,pants:0x574238,grips:inspector},
    'I’m comparing countries of origin. The style on a whisky label can mean something different depending on where the whisky comes from.');
  const sample=bottle(T,shopper,0x6f3818,cream,0xb58838);
  shopper.action=t=>{
    const right=[-.107,1.252+.033*sin(t),.32];
    sample.position.fromArray(right);
    sample.rotation.y=.38*sin(t);
    return {right,grip:{right:vertical},left:[.128,1.102,.293],look:right};
  };
  // An unencumbered shopper can pass a learner along the beer aisle.
  cast('Owen',12.9,-6.6,0,{museum:true,id:18,style:3,man:true,shirt:0xc18236,scarf:wine,shoe:0x502926,
    pants:navy,skin:0xac673e,hair:0x352115,leather:0x583128,pack:true,identity:identity('Campus walk')},1,[12.9,6.65]);

  const receiver=meet('Rosa','Receiver',11.71,-28.66,PI,'Quality analyst',false,0xac6945,0x291c16,
    {shirt:cream,apron:teal,glasses:true,pattern:1},
    'I compare the purchase order with the packing slip and count the cases before I sign. This pallet has 36 cases of red wine. Once I’ve checked their condition, they go to rack B2.');
  receiver.action=t=>({right:[-.132+.056*sin(t*1.5),1.063,.526],left:[.148,1.067,.391],
    bend:.19,sway:.012*sin(t),look:[-.146,1.1+.51*Math.max(0,sin(t*.81)),.85]});
  const vendor=meet('Drew','Vendor',11.9,-30.04,0,'Shipping clerk',true,0xd69969,0x4a2c19,
    {shirt:denim,pattern:2,hat:'cap'},
    'I brought the packing slip for order 2048. We check the item, case count and bottle size together. If anything is missing, we record it on both copies.');
  vendor.action=t=>({right:[-.173,1.063+.034*sin(t*1.6),.47],left:[.214,1.11+.084*sin(t),.33],
    bend:.136,sway:.014*sin(t),look:[-.13,1.36+.29*cos(t),1]});
  const driver=meet('Eli','Vendor',15.5,-28.16,PI,'Crush pad operator',true,0x82472a,0x201814,
    {shirt:0x345278,hat:'cap',vest:0xe99235,grips:['crank','crank']},
    'The truck is at dock 01. I brought this pallet to the marked receiving area with a pallet jack. The receiver checks the delivery here before it moves into storage.');
  // Pull the jack clear of the trailer once as a visitor enters. Its
  // labels, grip, walking cycle and both study targets travel together.
  // A resumed warehouse visit and reduced motion use the parked pose.
  let arrived=k.state.room?.id==='shop'&&k.state.player.z<= -21;
  let start;
  k.tick(time=>{
    if(arrived)return;
    if(k.state.reduced)arrived=true;
    if(start===undefined&&k.state.player.z<= -21.3)start=time;
    const fraction=arrived?1:start===undefined?0:Math.min(1,(time-start)/5.8);
    const z=3.03*(fraction*fraction*(3-2*fraction)-1);
    load.position.set(0,Math.min(.048,Math.max(0,(-14.3+12.51-z)*.048)),z);
    driver.obj.position.z=-28.16+z;
    driver.walk=3.4*fraction*(1-fraction);
    driver.cycle=-z/.952;
    if(fraction===1)arrived=true;
  });
  driver.action=t=>({left:[.137,1.05,.48],right:[-.137,1.05,.48],
    grip:{left:{axis:[-1,0,0]},right:{axis:[1,0,0]}},bend:.16,sway:.01*sin(t),look:[.26*sin(t*.7),1.14,.8]});
}

export function shopCrew(k,load){
  return people(k,()=>0,(k,cast)=>crew(k,cast,load));
}
