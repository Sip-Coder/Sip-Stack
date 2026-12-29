import * as T from 'three';
import {makeKit} from '../campus/kit.js';

export const goods={
  36:{action:'Bring fruit to the crush pad',period:8.84,offset:.33,lead:1,distance:.321,height:.934,rake:.004,
    width:.314,pull:.078,lift:.084,track:.427,marks:[[-.1395,.103,.0335],[.0705,.103,.0335]],away:[-.43,1.46],voice:.25},
  42:{action:'Check the dairy delivery',period:9.32,offset:1.19,lead:-1,distance:.273,height:.895,rake:.014,
    width:.309,pull:.074,lift:.086,track:.406,marks:[[.138,.1425,0],[0,.1425,0],[-.138,.1425,0]],away:[.246,1.52],voice:.56},
  46:{action:'Inspect malt before milling',period:8.38,offset:.87,lead:-1,distance:.344,height:.931,rake:.013,
    width:.318,pull:.074,lift:.087,track:.462,marks:[[.092,.076,.03],[-.1215,.055,.03]],away:[.517,1.36],voice:.17},
  66:{action:'Set the case down for scanning',period:7.97,offset:1.45,lead:1,distance:.352,height:.933,rake:.018,
    width:.314,pull:.069,lift:.087,track:.446,marks:[[-.1545,.1345,.054],[.209,.021,.271]],away:[-.55,1.6],voice:.52}
};

const {PI,cos,sin}=Math;
const brass=0xdca864,slate=0x264744,ivory=0xffebc7;
const labels={
  36:['Crush pad','Whole grapes',0x63313e],
  42:['Dairy intake','Keep chilled',0x277075],
  46:['Malt house','Barley',0x99562e],
  66:['Dispatch','',0x23455a]
};
function enamel(color,roughness=.45,metalness=.17) {
  return new T.MeshStandardMaterial({color,roughness,metalness});
}
function label(box,id){
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=480;c.height=220;
  const [title,caption,color]=labels[id];
  g.fillStyle='#ffefcc';g.fillRect(0,0,480,220);
  g.fillStyle=g.strokeStyle='#'+color.toString(16);
  g.lineWidth=6;g.strokeRect(10,10,460,200);
  g.textAlign='center';g.font='bold 63px Georgia,serif';g.fillText(title,240,95);
  g.font='bold 40px Georgia,serif';g.fillText(caption,240,166);
  if(id===66) for(let i=0;i<36;i++)g.fillRect(77+i*9,119,2+(i*7%5),63);
  for(const x of [30,450])for(const y of [30,190]){
    g.beginPath();g.arc(x,y,6,0,2*PI);g.fill();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const tag=new T.Mesh(new T.PlaneGeometry(.154,.071),new T.MeshStandardMaterial({map,roughness:.68}));
  tag.name=title+' tag';
  tag.position.set(0,-.01,.151);box.add(tag);
}

function rack(stand,height,id) {
  const k=makeKit(stand);
  const top=id===36||id===46?0xa97141:0xb8c7c7;
  k.box(0,-.022,0,.544,.043,.342,0x5f4431);
  k.box(0,-.009,0,.549,.01,.346,top);
  k.box(0,-.002,0,.526,.004,.318,0x395851);
  for(const s of [-1,1]) {
    const x=s*.215;
    k.box(x,-height+.168,0,.025,.038,.254,slate);
    k.box(0,-.078,s*.127,.432,.071,.029,slate);
    for(const edge of [-1,1]) {
      const z=edge*.129;
      k.box(x,-height/2,z,.042,height-.064,.042,slate);
      k.cyl(x,.017-height,z,.032,.037,.034,0x212d30,24);
      k.box(x,-.096,z,.048,.072,.048,0x997046);
      k.cyl(x,-.094,z+edge*.025,.007,.007,.006,brass,12,PI/2);
    }
  }
  k.box(0,.169-height,0,.427,.023,.023,slate);
  let scan=()=>{};
  if(id===66) {
    k.box(.209,-.063,.203,.043,.049,.181,slate);
    k.box(.209,.027,.271,.037,.156,.037,slate);
    // Aim the scanner at the printed stripes. The indicator only goes
    // green once the case has rested on the stand for the full sweep.
    const angle=Math.atan2(.209,.12);
    k.box(.209,.099,.271,.096,.056,.083,0x2c343a,angle);
    k.box(.17,.095,.249,.073,.031,.009,0x131517,angle);
    const led=new T.Mesh(new T.SphereGeometry(.008,16,9),new T.MeshBasicMaterial());
    led.name='Dispatch indicator';led.position.set(.209,.128,.27);
    const line=new T.Mesh(new T.PlaneGeometry(.11,.0018),new T.MeshBasicMaterial({color:0xff3e29}));
    line.name='Scan line';stand.add(line,led);
    scan=u=>{
      line.visible=u>.433&&u<.546;
      line.position.set(0,.087-.017*T.MathUtils.smoothstep(u,.433,.546),.1515);
      led.material.color.setHex(u>.546&&u<.598?0x34eb95:line.visible?0xff3b22:0x4c4c45);
    };
  }
  k.flush();
  return scan;
}

function boards(board,id) {
  const wood=id===36||id===46;
  const base=id===36?0x9d6339:id===46?0xba814d:labels[id][2];
  const casework=enamel(base,wood?.71:.49);
  if(wood) {
    const c=document.createElement('canvas');
    c.width=512;c.height=128;
    const g=c.getContext('2d');
    g.fillStyle='white';g.fillRect(0,0,512,128);
    for(let i=0;i<298;i++){
      g.beginPath();g.moveTo(0,i*.453);
      g.bezierCurveTo(140,i*.44+6*sin(.13*i),404,i*.39-2*sin(.28*i),512,i*.438);
      g.strokeStyle='rgba(95,49,22,'+(.184+.156*cos(71.89*i))+')';g.stroke();
    }
    casework.map=new T.CanvasTexture(c);casework.map.colorSpace=T.SRGBColorSpace;
  }
  const k=makeKit(board),{width,rake}=goods[id];
  const plate=enamel(id===42?0x9eb8bb:brass,.36,.52);
  const uprights=wood?0x77502e:id===42?0x1b4c52:0x233343;
  k.box(0,-.096,0,.484,.022,.269,uprights);
  for(const s of [-1,1]){
    for(const end of [-1,1]){
      k.box(s*.218,-.009,end*.112,.026,.174,.026,uprights);
      for(const y of [-.07,.048])k.cyl(s*.218,y,end*.147,.005,.005,.004,plate,12,PI/2);
    }
    for(let i=0;i<3;i++) {
      const y=-.067+i*.056;
      k.box(0,y,s*.138,.507,.048,.018,casework);
      k.box(.244*s,y,0,.022,.048,.258,casework);
    }
    k.box(0,.071,s*.138,.509,.009,.02,uprights);
    k.box(s*.244,.071,0,.027,.009,.258,uprights);
    k.cyl(s*width,0,0,.015,.015,.133,wood?0x683b24:0x223334,32,rake);
    for(const side of [-1,1]){
      k.cyl(s*width,side*.059,side*.059*sin(rake),.017,.017,.009,plate,24,rake);
      k.box(s*(.249+width+.016)/2,side*.072,side*.072*sin(rake),width+.016-.249,.021,.043,uprights);
      k.cyl(s*width,side*.084,side*.072*sin(rake),.008,.008,.004,plate,18);
    }
  }
  k.box(0,-.01,.148,.157,.074,.005,uprights);
  label(board,id);
  k.flush();
}

function grapes(k) {
  const leaf=new T.SphereGeometry(1,16,7);
  const pos=leaf.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i);
    pos.setXYZ(i,.022*x,.0012*pos.getY(i)+.004*Math.abs(z)+.006*x*x,.016*z*(1-.34*x));
  }
  leaf.computeVertexNormals();
  const colors=[0x7c3954,0x6d3051,0x522949,0x604061,0x462849,0x502a52];
  k.box(0,-.035,0,.428,.1,.22,0x47203e);
  // Offset the layers in a bunch so the berries nest under each other.
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=(i-1.5)*.105,z=(j-.5)*.103,phase=i+4*j;
    for(let layer=0;layer<3;layer++) {
      const count=layer===2?5:9;
      const r=layer===2?.024:.039;
      for(let b=0;b<count;b++) {
        const a=phase+layer*.37+b*PI*2/count;
        const y=.025+layer*.024+.004*sin(3*a);
        k.ball(x+r*cos(a),y,z+r*sin(a),.014,.016,.014,colors[(i+3*j+layer+b)%6],10);
      }
      k.ball(x,.018+.027*layer,z,.018,.018,.018,colors[phase%6],10);
    }
    k.rod([x,.082,z],[x+.018,.103,z-.018],.0026,0x755628);
    if((i+j)%2){
      k.mesh(leaf,0x679046,x+.036,.097,z-.015,.52,-.27,-.36);
      k.rod([x+.018,.102,z-.008],[x+.048,.093,z-.021],.0013,0x9eab57);
    }
  }
}
function dairy(k) {
  const metal=enamel(0xbbd0cf,.29,.52);
  const body=new T.LatheGeometry([[0,-.085],[.051,-.085],[.058,-.077],[.058,.058],
    [.055,.072],[.038,.095],[.038,.113],[.043,.114],[.043,.119],[0,.119]]
    .map(v=>new T.Vector2(...v)),36);
  for(const x of [-.138,0,.138]) {
    k.mesh(body,metal,x,0,0);
    k.cyl(x,.123,0,.047,.047,.012,ivory,32);
    k.cyl(x,.131,0,.033,.033,.005,0x25667a,32);
    k.box(x,.138,0,.039,.009,.014,slate);
    for(const dir of [-1,1]){
      k.box(x,.059,dir*.058,.031,.017,.009,slate);
      k.rod([x-.013,.059,dir*.06],[x-.013,.059,dir*.078],.003,metal);
      k.rod([x+.013,.059,dir*.06],[x+.013,.059,dir*.078],.003,metal);
      k.rod([x-.014,.059,dir*.078],[x+.014,.059,dir*.078],.003,metal);
    }
    k.cyl(x,.024,0,.059,.059,.008,slate,32);
  }
}
function barley(k) {
  // Folded paper liner and a granular top surface with the long husk
  // seam turning with each grain. Barley heads lie across the top.
  const kernel=new T.SphereGeometry(1,8,4).scale(.0084,.0054,.0054);
  k.box(0,-.015,0,.436,.14,.226,0xab773c);
  for(let i=0;i<30;i++)for(let j=0;j<21;j++){
    const seed=31*j+i,x=.0143*(i-14.5)+.0021*sin(seed*47.55),z=.01*(j-10)+.0021*cos(seed*13.821);
    const y=.055+.003*cos(seed*73.97)+.002*sin(j*.74);
    const c=[0xe2b668,0xc4944d,0xf1ce85,0xcf9a54][Math.floor(2+1.99*sin(seed*41.14))];
    const a=.77*sin(seed*21.51);
    k.mesh(kernel,c,x,y,z,a,.13*sin(seed*5.1),.12*cos(seed*1.86));
    if(i%2===j%2)k.rod([x-.005*cos(a),y+.004,z+.005*sin(a)],
      [x+.004*cos(a),y+.005,z-.004*sin(a)],.00077,0xa9652d,5);
  }
  for(let j=0;j<4;j++) {
    const z=-.075+.048*j,y=.063+.0024*j,dx=.042*cos(2*j);
    k.rod([-.16+dx,.061,z-.012],[.13+dx,y,z+.027],.002,0x8e6137);
    for(let i=0;i<16;i++) {
      const x=-.017+dx+i*.009,w=z+.01+.00125*i+.007*(i%2?1:-1);
      k.ball(x,y+.004,w,.011,.0053,.005,ivory,10);
      k.rod([x,y+.006,w],[x+.047,y+.009,w+.008*(i%2?1:-1)],.00096,0xe8bf7c,5);
    }
  }
}
function bottles(k) {
  const glass=enamel(0x313929,.215,.14);
  const body=new T.LatheGeometry([[0,-.085],[.039,-.085],[.043,-.081],
    [.043,.046],[.039,.056],[.02,.072],[.016,.08],[.016,.121],[0,.121]]
    .map(v=>new T.Vector2(...v)),26);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.103,z=s*.054;
      k.mesh(body,glass,x,0,z);
      k.cyl(x,.126,z,.02,.02,.017,brass,24);
      k.cyl(x,.094,z,.0168,.0168,.021,0x722e3b,24);
      k.cyl(x,.027,z,.0437,.0437,.036,ivory,24);
      k.cyl(x,.031,z,.044,.044,.009,0x722e3b,24);
    }
    k.box(.103*s,-.017,0,.003,.136,.21,0xbe9250);
  }
  k.box(0,-.017,0,.003,.136,.21,0xbe9250);
  k.box(0,-.017,0,.416,.136,.003,0xbe9250);
}

export function loadCase(actor,id) {
  const stand=new T.Group();
  stand.name='Receiving stand';
  actor.obj.parent.add(stand);
  stand.position.set(0,goods[id].height,.566);
  const examine=rack(stand,goods[id].height,id);
  const box=actor.tool;
  box.name='Delivery case';
  box.geometry.setDrawRange(0,0);
  boards(box,id);
  const kit=makeKit(box);
  ({36:grapes,42:dairy,46:barley,66:bottles})[id](kit);
  kit.flush();
  return examine;
}
