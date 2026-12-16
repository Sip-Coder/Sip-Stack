import {paintContext,paintedTexture} from './surface-texture.js';
import {spots} from './world.js';

const guildColor = {
  Source:'#205453', Cask:'#712537', Steep:'#385629', Energy:'#264773', Culture:'#522c56'
};
const equipment = {
  water:'Sample gauge', juice:'Fruit press', milk:'Milk cooler',
  wine:'Oak barrel', beer:'Brew kettle', spirits:'Botanical still',
  coffee:'Drum roaster', tea:'Leaf tray', kombucha:'Fermentation jar',
  health:'Ingredient label', protein:'Shaker', energy:'Energy meter',
  carbonated:'Soda tap', fermented:'Pickling crock', regional:'Regional atlas',
  lab:'Compare the labels', service:'Sunset service'
};

// Pack the gilded nameplates into one texture and draw them in a single pass.
function nameplates(k) {
  if(typeof document==='undefined') return null;
  const T=k.THREE, canvas=document.createElement('canvas');
  canvas.width=2048; canvas.height=960;
  const c=paintContext(canvas);
  const positions=[], uv=[], indices=[];
  let i=0;
  function plaque(s, h){
    const color=guildColor[s.guild] || (s.id==='lab'?guildColor.Energy:guildColor.Culture);
    const title=s.name+(s.guild?' Academy':'');
    const x=i%4*512, y=Math.floor(i/4)*192;
    c.save(); c.translate(x,y);
    c.fillStyle=color; c.fillRect(0,0,512,192);
    c.strokeStyle='#d9af64'; c.lineWidth=3;
    c.strokeRect(10,10,492,172);
    c.fillStyle='#e5b972';
    for(const u of [22,490])for(const v of [22,170]){
      c.beginPath(); c.arc(u,v,3,0,2*Math.PI); c.fill();
    }
    c.textAlign='center';
    c.font='bold 49px Georgia,serif';
    c.fillStyle='#fff1c7';
    c.fillText(title,256,84,460);
    c.fillStyle='#ffda8a';
    c.font='bold 26px sans-serif';
    c.fillText(equipment[s.id].toUpperCase(),256,140,435);
    c.fillRect(194,103,124,2); c.restore();
    for(const f of [1,-1]){
      const a=positions.length/3;
      for(const [side,high] of [[-1,0],[1,0],[1,1],[-1,1]]){
        positions.push(s.x+f*.567*side,h-.554+high*.423,s.z+f*.407);
        uv.push((x+256+side*253)/2048,1-(y+189-high*186)/960);
      }
      indices.push(a,a+1,a+2,a,a+2,a+3);
    }
    i++;
  }
  function finish(){
    const tex=paintedTexture(canvas,4);
    tex.colorSpace=T.SRGBColorSpace;
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setIndex(indices);
    const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex}));
    mesh.castShadow=false;
    k.scene.add(mesh);
  }
  return {plaque,finish};
}

const pi=Math.PI, {sin,cos}=Math;
const oak=0x985328, wood=0x60361f, rich=0x492819, walnut=0x753b1c, maple=0xc48143;
const iron=0x344440, dark=0x162929, steel=0xaebfba, white=0xfff6dc, linen=0xf3db9c;
const brass=0xd29332, gold=0xf0bb50, copper=0xc35d23, bronze=0x9a4419;
const blue=0x429bab, sage=0x607c30, green=0x395d38, teal=0x277069;
const berry=0x833048, amber=0xef9c29, red=0xc73721, straw=0xe2b978;

function bench(k,s,plates) {
  const {id,x:X,z:Z,angle} = s;
  const Y=k.ground(X,Z)+(s.guild==='Steep'?.06:0)+.94;
  const f=angle? -1:1;
  const point=([x,y,z])=>[X+x*f,Y+y,Z+z*f];
  const box=(x,y,z,w,h,d,c,yaw=0,rx=0,rz=0)=>k.box(...point([x,y,z]),w,h,d,c,angle+yaw,rx,rz);
  const ball=(x,y,z,w,h,d,c,n=8)=>k.ball(...point([x,y,z]),w,h,d,c,n);
  const tube=(x,y,z,r,h,c)=>k.cyl(...point([x,y,z]),r,r,h,c,12,0,angle);
  const disc=(x,y,z,r,h,c)=>k.cyl(...point([x,y,z]),r,r,h,c,12,pi*.5,angle);
  const rod=(a,b,r,c)=>k.rod(point(a),point(b),r,c);
  function profile(x,z,y,r,rings) {
    for(const [h,rt,color] of rings){
      k.cyl(...point([x,y+h/2,z]),rt,r,h,color);
      y+=h; r=rt;
    }
    return y;
  }
  function dial(x,y,z,r,needle) {
    disc(x,y,z,r,.037,brass);
    disc(x,y,z+.022,.88*r,.016,white);
    for(let i=0;i<9;i++){
      const a=i*pi/8;
      const p=k=>[x+r*k*cos(a),y+r*k*sin(a),z+.034];
      rod(p(.63),p(.78),r*.035,i===0?red:dark);
    }
    rod([x,y,z+.034],[x+r*.63*cos(needle),y+r*.63*sin(needle),z+.034],r*.042,red);
    disc(x,y,z+.034,.12*r,.011,dark);
  }
  function grip(x,y,z,w,c=brass){
    for (const dx of [-1,1]) rod([x,y,z+dx*w*.5],[x+.125,y,z+dx*w*.5],.018,c);
    rod([x+.125,y,z-w*.5],[x+.125,y,z+w*.5],.027,c);
  }
  function cup(x,z,layer,base=0){
    profile(x,z,base,.07,[[.024,.07,steel],[.14,.09,white],[.012,.091,brass]]);
    tube(x,base+.177,z,.078,.009,layer);
    for(const p of [0,1]) rod([x+.072,base+.063+.078*p,z],[x+.129,base+.072+.059*p,z],.011,white);
    rod([x+.129,base+.072,z],[x+.129,base+.131,z],.011,white);
  }
  function jar(x,z,c,height=.39,base=0){
    profile(x,z,base,.079,[[.026,.088,steel],[height*.54,.088,c],[.019,.087,white],
      [height*.14,.088,0x96cccc],[.05,.041,steel],[.032,.041,wood],[.018,.055,brass]]);
    box(x,base+.121,z+.083,.088,.107,.013,linen);
    box(x,base+.131,z+.091,.041,.013,.005,c);
  }
  function paddle(x,z,h){
    rod([x-.075,.04,z],[x+.075,h,z],.014,maple);
    ball(x+.075,h,z,.057,.085,.029,walnut);
  }
  // Carved oak counter with a low brass rail and a case on both faces.
  k.block(X,Z,1.54,.9);
  for(const u of [-.648,.648]){
    for(const v of [-.307,.307]){
      box(u,-.56,v,.115,.77,.115,wood);
      box(u,-.876,v,.145,.128,.145,rich);
      box(u,-.788,v,.122,.029,.122,brass);
    }
    box(u,-.648,0,.085,.073,.69,walnut);
  }
  box(0,-.505,0,1.29,.081,.09,rich);
  box(0,-.341,0,1.404,.433,.787,walnut);
  box(0,-.342,0,1.162,.452,.81,brass);
  for(const u of [-.636,.636])for(const v of [-.39,.39]){
    box(u,-.341,v,.069,.439,.072,oak);
    ball(u,-.359,v*1.085,.035,.035,.025,gold,6);
  }
  box(0,-.109,0,1.44,.07,.822,rich);
  box(0,-.077,0,1.53,.023,.884,brass);
  box(0,-.033,0,1.54,.066,.90,oak);
  for(const u of [-.733,.733]) {
    for(const v of [-.397,.397])tube(u,.053,v,.021,.104,brass);
    rod([u,.106,-.41],[u,.106,.41],.016,brass);
  }
  plates?.plaque(s,Y);

  if(id==='water'){
    box(0,.245,0,.52,.49,.388,teal);
    for (const y of [.04,.469]) box(0,y,0,.55,.056,.416,brass);
    dial(0,.255,.213,.157,2.42);
    for(let j=-1;j<=1;j++)disc(j*.09,.079,.21,.022,.037,j===-1?red:dark);
    profile(0,0,.49,.17,[[.045,.17,dark],[.24,.141,blue],[.02,.15,steel],[.053,.15,dark]]);
    for(let j=0;j<5;j++)box(.084,.56+j*.034,.128,.053,.006,.013,white);
    jar(-.478,.07,blue);jar(.464,.09,amber);
  } else if(id==='juice'){
    for(const u of [-.405,.405]) {
      box(u,.452,0,.086,.90,.119,walnut);
      box(u,.065,0,.133,.13,.68,wood);
      disc(u,.847,.072,.036,.032,gold);
    }
    box(0,.854,0,.98,.107,.147,oak);
    box(0,.083,0,.741,.072,.437,wood);
    profile(0,0,.11,.363,[[.059,.363,iron]]);
    tube(0,.359,0,.307,.38,wood);
    for(let i=0;i<16;i++) {
      const a=pi*i/8;
      box(.326*sin(a),.353,.326*cos(a),.109,.381,.028,i%2?maple:oak,a);
    }
    for (const y of [.233,.478])tube(0,y,0,.355,.036,iron);
    tube(0,.574,0,.308,.061,wood);
    tube(0,.801,0,.043,.43,dark);
    for(let j=0;j<7;j++)tube(0,.625+.026*j,0,.058,.011,brass);
    rod([-.27,1.003,0],[.27,1.003,0],.025,wood);
    for(const u of [-.27,.27])ball(u,1.003,0,.044,.044,.044,brass);
    rod([.28,.135,.065],[.563,.115,.065],.022,iron);
    cup(.564,.065,amber);
  } else if(id==='milk'){
    for(const u of [-.21,.21]) for(const v of [-.115,.115]) tube(u,.093,v,.037,.18,iron);
    profile(0,0,.138,.266,[[.041,.31,teal],[.52,.31,steel],[.047,.312,teal],
      [.118,.168,steel],[.044,.169,white],[.051,.184,teal]]);
    grip(.307,.584,0,.185);
    dial(0,.488,.312,.127,1.88);
    rod([0,.251,.295],[0,.251,.427],.031,dark);
    tube(0,.218,.422,.036,.104,brass);
    jar(-.532,0,white,.469);cup(.516,.163,white);
  } else if(id==='wine'){
    profile(0,0,0,.291,[[.065,.305,wood],[.307,.361,oak],[.16,.361,walnut],[.299,.301,oak],[.067,.289,wood]]);
    for (const y of [.074,.193,.71,.828]) tube(0,y,0,y>.15&&y<.78?.347:.326,.04,iron);
    for (let j=0;j<12;j++){
      const a=j*pi/6;
      const p=(r,h)=>[r*sin(a),h,r*cos(a)];
      rod(p(.295,.034),p(.372,.426),.009,wood);
      rod(p(.372,.426),p(.295,.87),.009,wood);
    }
    disc(0,.503,.366,.051,.032,brass);
    tube(0,.894,0,.266,.014,maple);
    jar(-.525,0,green,.618);cup(.523,.14,berry);
  } else if(id==='beer'){
    for(const u of [-.204,.204])for(const v of [-.159,.159]) tube(u,.114,v,.032,.228,iron);
    profile(0,0,.162,.269,[[.055,.35,bronze],[.369,.35,copper],[.037,.356,brass],[.13,.27,copper],
      [.09,.138,copper],[.047,.106,brass],[.166,.106,bronze],[.047,.131,brass]]);
    tube(0,.271,0,.356,.025,brass);
    disc(0,.409,.35,.085,.039,dark);disc(0,.409,.376,.069,.016,gold);
    grip(.327,.487,0,.15);
    for(let j=0;j<8;j++) {
      const a=j*.5;
      ball(-.49+.081*sin(a),.058+.012*j,.08+.104*cos(a),.071,.085,.063,j%2?sage:green);
    }
  } else if(id==='spirits'){
    profile(-.207,0,0,.237,[[.059,.258,dark],[.166,.314,copper],[.066,.314,brass],[.188,.159,copper],
      [.079,.084,bronze],[.106,.134,copper],[.171,.072,copper],[.044,.068,brass]]);
    rod([-.207,.838,0],[.429,.711,0],.041,copper);
    rod([.429,.711,0],[.429,.499,0],.037,copper);
    for(const dx of [-.098,.098])tube(.429+dx,.13,0,.021,.256,dark);
    profile(.429,0,.252,.128,[[.03,.128,brass],[.32,.119,teal],[.032,.13,brass]]);
    for(let j=0;j<22;j++){
      const loop=i=>[.429+.133*cos(pi*i/4),.57-i*.012,.133*sin(pi*i/4)];
      rod(loop(j),loop(j+1),.014,copper);
    }
    tube(.429,.215,0,.026,.087,copper);
    cup(.429,0,blue);
    jar(-.549,.123,sage,.242);
  }

  else if(id==='coffee') {
    box(-.086,.284,-.049,.614,.566,.565,teal);
    box(-.091,.075,-.053,.659,.077,.589,iron);
    disc(-.082,.345,.241,.238,.069,copper);
    disc(-.082,.345,.291,.184,.059,dark);
    disc(-.082,.345,.331,.136,.036,bronze);
    disc(-.082,.345,.358,.077,.036,rich);
    for(let j=0;j<10;j++) {
      const a=j*pi/5;
      disc(-.082+.212*sin(a),.345+.212*cos(a),.282,.013,.012,gold);
    }
    rod([-.082,.345,.376],[.219,.345,.376],.013,brass);
    disc(.218,.345,.399,.032,.062,wood);
    profile(-.086,-.052,.567,.081,[[.076,.079,brass],[.242,.316,copper],[.033,.324,brass]]);
    tube(-.086,.918,-.052,.308,.017,rich);
    tube(.465,0,.013,.177,.106,brass);
    for(let i=0;i<21;i++) {
      const t=i*2.4,r=.032*Math.sqrt(i);
      ball(.465+r*cos(t),.096+(.158-r)*.4,.013+r*sin(t),.034,.022,.019,i%3?rich:wood,6);
    }
  } else if(id==='tea') {
    for(let i=0;i<3;i++){
      const y=.067+.163*i;
      box(-.135,y,0,.93,.057,.574,maple);
      for(const sign of [-1,1]){
        box(-.135,y+.032,sign*.269,.93,.078,.05,wood);
        box(-.135+sign*.439,y+.032,0,.045,.076,.556,wood);
        box(-.135+sign*.349,.204,0,.048,.413,.34,oak);
      }
      for(let j=0;j<24;j++){
        const u=-.479+(j%6)*.138, z=-.162+Math.floor(j/6)*.112;
        ball(u,y+.074,z,.083,.034,.051,j%3?sage:green,6);
      }
    }
    jar(.515,-.126,teal,.432); cup(.535,.146,bronze);
    for(const s of [-1,1]) rod([.37,0,.19*s],[.37,.09,.19*s],.02,brass);
  } else if(id==='kombucha') {
    profile(0,0,0,.259,[[.046,.27,steel],[.427,.27,amber],[.047,.27,straw],[.112,.27,0xa5d5d0],
      [.072,.213,steel],[.12,.213,0xbbd6d6]]);
    profile(0,0,.685,.307,[[.124,.217,white],[.053,.199,linen]]);
    tube(0,.776,0,.257,.023,berry);
    for(let j=0;j<8;j++) {
      const a=(j-3)*.224;
      ball(.267*sin(a),.178+.196*(.5+.5*sin(j*4.61)),.267*cos(a),.016,.013,.016,linen,6);
    }
    jar(-.489,.043,berry,.371); cup(.508,.125,amber);
  } else if(id==='health') {
    box(0,.027,-.082,.512,.054,.436,walnut);
    box(0,.354,-.186,.079,.672,.083,wood);
    box(0,.528,-.089,.62,.783,.082,oak);
    box(0,.525,-.035,.562,.719,.025,white);
    box(0,.855,-.002,.259,.11,.042,brass);
    disc(0,.897,-.03,.062,.052,iron);
    box(0,.721,-.012,.412,.069,.013,teal);
    for(let j=0;j<6;j++){
      const y=.621-.067*j;
      box(-.182,y,-.011,.041,.041,.013,j%2?red:teal);
      box(-.015+.025*(j%3),y,-.011,.206+.05*(j%3),.015,.014,iron);
    }
    jar(-.473,.112,berry,.45);jar(.486,.056,sage,.574);
  } else if(id==='protein') {
    profile(0,0,0,.16,[[.047,.166,iron],[.58,.215,0x7bb4b3],[.087,.227,teal],
      [.031,.23,brass],[.076,.213,teal]]);
    box(-.077,.839,0,.165,.074,.123,brass);
    for(let j=0;j<7;j++){
      const y=.129+.066*j;
      box(.088,y,.142+.006*j,j%2?.068:.105,.012,.022,white,.451);
    }
    tube(-.473,.115,.035,.142,.23,wood);
    profile(-.473,.035,.226,.135,[[.087,.004,linen]]);
    rod([-.439,.28,.06],[-.338,.424,.121],.024,brass);
    jar(.464,.036,0xefd095,.471);
  } else if(id==='energy') {
    box(0,.385,0,.582,.77,.245,teal);
    box(0,.391,.115,.528,.69,.048,steel);
    box(0,.504,.147,.475,.382,.041,dark);
    dial(0,.514,.165,.168,1.07);
    for(const u of [-1,1]) {
      disc(u*.133,.198,.154,.069,.056,dark);
      disc(u*.133,.198,.18,.049,.039,u===1?green:red);
      jar(u*.494,-.012,u===1?amber:berry,.311);
    }
    rod([-.192,.749,0],[-.192,.861,0],.025,brass);
    rod([.192,.749,0],[.192,.861,0],.025,brass);
    rod([-.192,.844,0],[.192,.844,0],.031,iron);
  } else if(id==='carbonated'||id==='service') {
    const tap=id==='service' ? steel : brass;
    profile(-.203,0,0,.211,[[.064,.189,iron],[.033,.12,tap],[.057,.083,iron],
      [.514,.083,tap],[.084,.093,tap],[.035,.094,tap]]);
    rod([-.202,.692,0],[.232,.692,0],.067,tap);
    tube(.195,.673,0,.083,.141,iron);
    tube(.195,.578,0,.046,.088,tap);
    tube(.195,.826,0,.028,.216,tap);
    ball(.195,.962,0,.071,.123,.071,id==='service'?teal:berry);
    dial(-.203,.693,.078,.133,1.108);
    box(.19,.016,0,.432,.031,.318,iron);
    for(let j=0;j<8;j++) box(.019+j*.049,.037,0,.017,.012,.313,steel);
    profile(.195,0,.047,.081,[[.019,.092,steel],[.303,.119,blue],[.019,.125,white]]);
    for(let j=0;j<5;j++) ball(.195+.039*sin(j*5),.122+j*.043,.096,.012,.012,.012,white,6);
    if(id==='service'){
      for(const v of [-1,1]){
        ball(.475,.076,v*.152,.097,.078,.071,gold);
        ball(.559,.148,v*.154,.069,.021,.043,sage,6);
      }
      jar(-.521,.021,bronze,.53);
    } else jar(.516,.074,blue,.315);
  } else if(id==='fermented') {
    profile(-.056,0,0,.202,[[.071,.24,wood],[.167,.324,oak],[.187,.324,copper],
      [.155,.264,oak],[.035,.263,green],[.07,.31,teal],[.058,.308,green],
      [.086,.081,teal],[.059,.09,green]]);
    for(const y of [.259,.317,.387])tube(-.056,y,0,.326,.016,y===.317?linen:teal);
    grip(.264,.449,0,.163);
    jar(-.543,.082,green,.292);
    cup(.543,.014,amber);paddle(.47,.013,.612);
  } else if(id==='regional') {
    box(0,.107,-.041,1.17,.081,.609,rich);
    box(0,.062,-.047,1.09,.113,.471,oak);
    for(const side of [-1,1]){
      const u=.274*side;
      box(u,.191,0,.549,.081,.576,berry,0,0,side*.157);
      box(u,.236,0,.511,.064,.56,linen,0,0,side*.157);
      for(let j=0;j<7;j++) {
        const x=u+.083*sin(j*.971);
        ball(x,.281+side*.151*(x-u),j*.062-.197,.093+.037*sin(j*7),.013,.063,side===1?sage:teal,6);
      }
      for (let j=0;j<3;j++) box(u,.285,.185+j*.026,.284,.011,.008,wood,0,0,side*.157);
    }
    tube(0,.479,-.259,.044,.42,brass);
    ball(0,.683,-.232,.215,.215,.215,teal,12);
    for(let j=0;j<8;j++){
      const a=j*.71;
      const y=.09*sin(j*4);
      ball(.178*cos(a),.681+y,-.232+.178*sin(a),.065,.073,.061,sage);
    }
    tube(0,.683,-.232,.223,.014,brass);
    tube(0,.898,-.232,.036,.072,gold);
  } else if(id==='lab') {
    for(const sign of [-1,1]){
      const x=sign*.337, brew=sign===1 ? copper : rich;
      box(x,.021,0,.575,.042,.754,wood);
      profile(x,-.114,.047,.154,[[.039,.159,steel],[.194,.173,brew],[.067,.173,0xaccfcd],[.051,.143,steel],
        [.067,.152,teal],[.041,.152,brass]]);
      tube(x,.522,-.114,.041,.074,teal);
      grip(x+.151,.273,-.114,.143);
      rod([x-.14,.201,-.114],[x-.256,.342,-.114],.031,teal);
      cup(x,.185,brew,.051);
      box(x-.147,.137,.276,.085,.144,.027,linen);
      box(x-.147,.168,.29,.054,.017,.013,brew);
    }
  }
}

export function exhibits(k) {
  const plates=nameplates(k);
  for(const s of spots) if(Object.hasOwn(equipment,s.id)) bench(k,s,plates);
  plates?.finish();
}
