import {patioMenu} from './patio-menu.js';
import {spices} from './spice-samples.js';
import {orchard} from './orchard.js';

// Culture and the dining terrace share a sparkling-water font. The
// carbonator is under the counter. Only the dispense hardware is on show.
export function cultureDisplay(d,id,k,s,Y){
  if(id==='regional') atlas(d);
  else if(id==='fermented') crock(d,k,s,Y);
  else fountain(d,id==='service',k,s,Y);
}

const pi=Math.PI,{sin,cos}=Math;
function fountain(d,service,k,s,Y){
  const {metal,glass,wood,lathe,tube,disc,box,ball,rod,ring,shadow,label}=d;
  const steel=metal(0xc4d2d6),trim=metal(0xd59c4c),body=service?steel:metal(0xe4ae58);
  const ink=0x182f33,enamel=service?0x16564f:0x6f2135;
  const x=-.338,z=-.111,spout=.087;
  shadow(x,z,.214,.214);
  // Column on a through-counter flange with an escutcheon and four bolts.
  lathe(x,0,z,[[.175,0],[.175,.021],[.166,.027],[.133,.029],[.124,.034],[.114,.066],
    [.097,.074],[.093,.094],[.093,.62],[.101,.636],[.102,.694],[.092,.726],[.071,.742],[0,.747]],body);
  for(let i=0;i<4;i++){
    const a=i*pi/2+.64;
    tube(x+.148*cos(a),.034,z+.148*sin(a),.013,.016,steel,6);
  }
  for(const y of [.103,.583,.704]) ring(x,y,z,.094,.008,trim,'y',24,5);
  tube(x,.344,z,.094,.446,service?0x145149:0x203d43);
  for(let i=0;i<16;i++) {
    const a=i*pi/8;
    box(x+.094*sin(a),.344,z+.094*cos(a),.009,.412,.005,body,a);
  }
  // Horizontal shank, coupling nut, lever seat and stainless outlet.
  const stem=(a,b,r,c,n=20)=>rod([a,.658,z],[b,.658,z],r,c,n);
  stem(x+.07,-.044,.051,body);
  stem(x+.09,x+.114,.074,body);
  stem(-.099,-.083,.061,trim);
  stem(-.046,-.003,.067,steel,8);
  stem(-.003,.018,.057,ink);
  stem(.018,.116,.056,steel);
  ball(spout,.65,z,.067,.067,.064,steel);
  tube(spout,.705,z,.049,.061,body);
  tube(spout,.742,z,.053,.018,steel);
  lathe(spout,.749,z,[[.027,0],[.018,.036],[.026,.06],[.026,.073]],trim,16);
  lathe(spout,.818,z,[[.029,0],[.04,.008],[.037,.019],[.048,.12],[.06,.145],[.059,.164],[.04,.18],[0,.184]],enamel,20);
  ring(spout,.958,z,.057,.006,trim,'y',20,5);
  lathe(spout,.505,z,[[.028,0],[.028,.042],[.039,.071],[.041,.099]],steel,20);
  tube(spout,.506,z,.022,.003,ink,16);
  // Enamel tower badge with raised trim and star studs.
  disc(x,.469,z+.102,.107,.037,trim);
  disc(x,.469,z+.121,.096,.012,ink);
  for(const h of [.414,.524]){
    disc(x,h,z+.127,.009,.008,trim,8);
    for(const s of [-1,1])disc(x+s*.029,h,z+.127,.004,.008,trim,6);
  }
  label(x,.469,z+.129,.167,.056,['SODA'],'#182f33','#ffdfa2');
  shadow(spout,z,.255,.189);
  box(spout,.018,z,.462,.036,.348,steel);
  box(spout,.037,z,.436,.005,.325,ink);
  for(let i=-8;i<=8;i++) box(spout+i*.025,.043,z,.014,.01,.313,steel);
  // A clear rolled rim above the fill line and points of rising CO₂.
  lathe(spout,.048,z,[[.086,0],[.091,.006],[.091,.029],[.112,.338],[.106,.338],[.086,.03]],glass(0xe4f8fb),24);
  tube(spout,.061,z,.086,.025,0x8da6a2,24);
  lathe(spout,.076,z,[[.085,0],[.103,.257],[0,.257]],glass(0x87c9d0),24);
  ring(spout,.385,z,.109,.004,steel,'y',24,5);
  for(let i=0;i<15;i++){
    const a=i*4.7,r=.003+(i%4)*.0016;
    ball(spout+.067*sin(a),.098+i*.016,z+.064*cos(a),r,r,r,0xe1fbfc,5);
  }
  // A sealed sparkling water bottle at the academy, a rooibos carafe at service.
  const bx=.482,bz=-.143;
  shadow(bx,bz,.159,.16);
  lathe(bx,0,bz,[[.095,0],[.113,.015],[.116,.053],[.116,.367],[.1,.405],[.056,.446],
    [.042,.48],[.042,.557],[.049,.561],[.049,.581],[0,.581]],service?glass(0xe8c693):glass(0x488388),24);
  lathe(bx,.025,bz,[[.112,0],[.112,.326],[0,.326]],service?0x9d4719:0x377f86,18);
  tube(bx,.595,bz,.052,.047,service?wood(0x96552f):steel,18);
  tube(bx,.23,bz,.117,.15,0xf2e4c5);
  for(const h of [.163,.297,.531])ring(bx,h,bz,h>.5?.042:.117,.003,trim,'y',24,5);
  if(!service)for(let i=0;i<20;i++){
    const a=i*pi/10;
    box(bx+.052*sin(a),.596,bz+.052*cos(a),.005,.037,.005,steel,a);
  }
  label(bx,.23,bz+.12,.175,.109,service?['ROOIBOS','Infusion']:['WATER','Sparkling'],'#f2e4c5','#1a4144');
  if(service){
    patioMenu(d,k,s,Y);
    shadow(-.33,.239,.27,.167);
    box(-.33,.016,.239,.513,.032,.311,wood(0xb07845));
    const fruit=orchard(k);
    for(const [x,z,a] of [[-.48,.256,.26],[-.29,.166,-.1]]){
      shadow(x,z,.111,.083,.033);
      k.mesh(...fruit.model('lemon'),s.x+x,Y+.112,s.z+z,a,0,pi/2,.08);
      k.mesh(...fruit.model('leaf'),s.x+x-.037,Y+.19,s.z+z,a,0,.14,.11);
    }
    shadow(-.176,.312,.097,.086,.033);
    k.mesh(...fruit.model('lemonHalf'),s.x-.176,Y+.117,s.z+.312,-.13,1.21,0,.085);
  }
}

function crock(d,k,s,Y){
  const {T,metal,wood,glass,lathe,ring,box,pipe,mesh,shadow}=d;
  // Stoneware, with a turned foot, a recessed water channel and a separate
  // domed lid. The lid skirt nests within the channel.
  const x=-.255,z=-.052,glaze=metal(0x773c32),band=metal(0x512a28);
  shadow(x,z,.343,.343);
  lathe(x,0,z,[[.246,0],[.25,.009],[.251,.022],[.27,.031],[.276,.047],[.276,.543],
    [.281,.556],[.287,.56],[.29,.573],[.289,.584],[.301,.592],[.305,.599],[.305,.698],
    [.3,.706],[.286,.706],[.282,.7],[.282,.635],[.239,.635],[.239,.686],[.217,.686],[.217,.551]],glaze,40);
  ring(x,.069,z,.274,.006,band);
  ring(x,.544,z,.275,.006,band);
  d.tube(x,.663,z,.282,.006,0x47676a,40);
  lathe(x,0,z,[[.26,.644],[.261,.705],[.25,.733],[.215,.756],[.182,.766],
    [.168,.788],[.138,.804],[.081,.82],[.038,.833],[.032,.852],[.047,.868],[.064,.904],[.057,.927],[.036,.943],[0,.946]],glaze,40);
  for(const s of [-1,1]){
    pipe([[x+s*.253,.39,z],[x+s*.309,.419,z],[x+s*.342,.484,z],[x+s*.323,.528,z],[x+s*.26,.537,z]],.029,glaze,14,10);
  }
  // Fitted half weights with a central finger opening. Stand them on a
  // small easel for comparison with the opening under the lid.
  const cx=.369,cz=-.14;
  shadow(cx,cz,.302,.172);
  box(cx,.023,cz,.538,.046,.247,wood(0x825334));
  box(cx,.306,cz-.063,.477,.52,.034,wood(0x503421));
  for(const s of [-1,1]){
    const shape=new T.Shape();
    shape.absarc(0,0,.204,-pi/2,pi/2,false);
    shape.absarc(0,0,.039,pi/2,-pi/2,true);
    shape.closePath();
    const face=new T.ExtrudeGeometry(shape,{depth:.042,curveSegments:10,bevelThickness:.006,bevelSize:.004,bevelSegments:1});
    mesh(face,cx+s*.011,.255,cz-.04,glass(0xc2e3e4),0,0,s<0?pi:0);
    box(cx+s*.113,.058,cz+.028,.072,.025,.062,metal(0xc79752));
  }
  d.label(cx,.514,cz-.041,.403,.073,['GLASS WEIGHTS'],'#503421','#ffe2a2');
  // Small bumpy pickling cucumbers on a rectangular maple board.
  shadow(.352,.222,.308,.177);
  box(.352,.019,.222,.575,.038,.295,wood(0xc88d50));
  for(let i=0;i<4;i++){
    const u=.214+(i%2)*.28,v=.151+Math.floor(i/2)*.141;
    const a=s.angle;
    shadow(u,v,.136,.061,.039);
    spices(k).put('cucumber',s.x+u*cos(a)+v*sin(a),Y+.097,s.z+v*cos(a)-u*sin(a),
      .117+.004*cos(i*4),a+.14*sin(i*2),.5*sin(i),0);
  }
}

// Generalised mainland silhouettes from Natural Earth, public domain.
// Plate coordinates use the mean latitude of each country, north up.
const mexico=[[-100,64],[-84,65],[-85,64],[-60,55],[-41,56],[-41,59],[-30,59],[-20,51],[-16,43],[-8,38],[-3,44],[2,44],[7,41],[16,28],[19,20],[32,16],[29,10],[27,-9],[32,-22],[40,-35],[47,-36],[50,-40],[70,-34],[74,-31],[77,-19],[89,-15],[98,-15],[100,-20],[96,-24],[93,-39],[92,-37],[89,-37],[85,-42],[72,-42],[72,-46],[69,-46],[76,-52],[76,-54],[67,-54],[64,-60],[64,-65],[57,-58],[48,-53],[39,-57],[31,-56],[-10,-38],[-23,-27],[-25,-23],[-23,-22],[-22,-16],[-27,-6],[-42,11],[-48,14],[-48,20],[-56,25],[-57,30],[-61,31],[-68,38],[-74,54],[-84,59],[-86,56],[-84,47],[-64,22],[-57,5],[-54,5],[-49,-2],[-53,-6],[-55,-1],[-67,8],[-68,17],[-86,29],[-81,32],[-80,36],[-92,47]];
const spain=[[-69,-58],[-70,-51],[-62,-37],[-68,-31],[-63,-17],[-70,-5],[-63,-3],[-62,7],[-59,10],[-59,26],[-52,32],[-56,43],[-78,41],[-82,51],[-94,43],[-93,58],[-100,67],[-77,82],[-58,78],[-36,78],[-19,75],[21,75],[27,67],[57,57],[62,62],[80,52],[99,55],[100,43],[85,29],[64,24],[63,17],[53,6],[47,-11],[53,-23],[44,-33],[40,-46],[28,-50],[17,-66],[-19,-66],[-29,-74],[-35,-82],[-43,-80],[-49,-73],[-54,-61]];

function atlas(d){
  const {T,box,metal,wood,shadow,rod,mesh,ball,label}=d;
  const leather=0x762c36,brass=metal(0xd99c46),oak=wood(0x7f4426);
  const pitch=-.51;
  function p(x,y,z){return [x,.475+y*cos(pitch)-z*sin(pitch),y*sin(pitch)+z*cos(pitch)]}
  const panel=(x,y,z,w,h,t,c)=>box(...p(x,y,z),w,h,t,c,0,pitch);
  shadow(0,0,.69,.397);
  // Splayed lectern, lower ledge and two recessed brass hinges.
  box(0,.043,0,1.284,.086,.638,oak);
  box(0,.079,0,1.304,.012,.648,brass);
  for(const s of [-1,1]){
    const x=s*.396;
    rod([x,.078,-.285],p(x,.092,-.111),.034,oak,12);
    rod([x,.078,.172],p(x,-.231,-.119),.034,oak,12);
    box(x,.104,.155,.144,.041,.161,brass);
    ball(...p(x,.092,-.134),.051,.051,.051,brass);
  }
  panel(0,0,-.117,1.261,.828,.043,oak);
  panel(0,-.403,-.026,1.28,.051,.208,oak);
  panel(0,-.401,.079,1.271,.023,.007,brass);
  panel(0,0,-.075,1.226,.773,.04,leather);
  panel(0,0,-.034,.058,.75,.076,leather);
  for(const s of [-1,1]){
    const x=s*.303;
    for(let i=0;i<5;i++)panel(x,0,-.049+i*.012,.56-i*.001,.735-i*.002,.012,i%2?0xe5bd78:0xffedbc);
    panel(x,0,.008,.533,.696,.004,0x865230);
    panel(x,0,.011,.525,.688,.004,0xffedc4);
    panel(x,.051,.014,.485,.444,.003,0xbad5cb);
    for(let i=-2;i<=2;i++){
      panel(x+i*.08,.051,.016,.0017,.438,.001,0x92b5a8);
      panel(x,.051+i*.08,.016,.482,.0017,.001,0x92b5a8);
    }
    const outline=new T.Shape((s<0?mexico:spain).map(([u,v])=>new T.Vector2(.00219*u,.00219*v)));
    mesh(new T.ShapeGeometry(outline),...p(x,.051,.021),s<0?0xa35234:0x60803b,0,pitch);
    label(...p(x,-.254,.018),.488,.134,s<0?['Mexico','Hibiscus · Agua de jamaica']:['Spain','Valencia · Tiger nut horchata'],
      '#ffedc4','#503725',0,pitch);
    for(const sign of [-1,1]){
      panel(x+sign*.129,.311,.018,.205,.003,.005,brass);
      panel(x+sign*.129,.322,.018,.178,.002,.005,brass);
    }
    // Compass rose in the margin. North is the top of each map.
    for(let i=0;i<8;i++){
      const a=i*pi/4,r=i%2?.019:.029;
      const triangle=new T.Shape([new T.Vector2(0,r),new T.Vector2(-.007,0),new T.Vector2(.007,0)]);
      mesh(new T.ShapeGeometry(triangle),...p(x,.311,.018),i%2?0x9b562c:0x234742,0,pitch,a);
    }
    ball(...p(x,.311,.02),.009,.009,.009,brass,8);
  }
  ball(...p(.402,.033,.024),.014,.014,.014,0xce3423,10);
  // A silk marker falls over the ledge at the gutter.
  panel(0,-.058,.019,.027,.648,.011,leather);
  panel(0,-.381,.052,.027,.01,.08,leather);
  panel(0,-.426,.098,.027,.098,.01,leather);
  panel(0,-.47,.099,.032,.013,.014,brass);
}
