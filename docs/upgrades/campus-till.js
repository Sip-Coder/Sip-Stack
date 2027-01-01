// Counter parts are in metres, in the local frame of the cashier or receiver.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';

const {PI}=Math;
const ink=0x18292e, cream=0xfdf0ce, slate=0x335656, copper=0xc98e4c;
const {smoothstep:ease}=T.MathUtils;

function sign(w,h,color,paint) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const g=c.getContext('2d');
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const say=(text,x,y,font,c='#213b36')=>{
    g.fillStyle=c;g.font=font;g.textAlign='center';g.fillText(text,x,y);
  };
  box(0,0,w,h,color);
  paint(box,say,g);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.71});
}
function print(group,name,geo,mat,x,y,z) {
  const mesh=new T.Mesh(geo,mat);
  mesh.name=name;
  mesh.position.set(x,y,z);
  group.add(mesh);
  return mesh;
}
function beacon(group,x,y,z) {
  const light=print(group,'Status light',new T.SphereGeometry(.005,16,10),
    new T.MeshBasicMaterial(),x,y,z);
  return (on,ok)=>light.material.color.setHex(ok?0x5be7a2:on?0xf6bb50:0x667575);
}

function counter(obj,y,center,w,d) {
  const k=makeKit(obj), {box,cyl}=k;
  for(const s of [-1,1]) {
    const x=s*(w/2-.056);
    for(const t of [-1,1]){
      const z=center+t*(d/2-.06);
      box(x,y/2,z,.041,y-.036,.041,slate);
      cyl(x,.012,z,.032,.034,.024,ink,24);
      box(x,y-.09,z,.052,.107,.052,copper);
    }
    box(x,.171,center,.027,.042,d-.112,slate);
  }
  box(0,.172,center,w-.09,.024,.029,slate);
  box(0,y-.047,center,w-.021,.066,d-.017,0x84583c);
  box(0,y-.015,center,w+.003,.011,d+.003,copper);
  box(0,y-.005,center,w,.01,d,0x356563);
  return k;
}

export function dispatch(actor) {
  const k=counter(actor.obj,1.001,.542,.666,.515);
  for(const side of [-1,1]) {
    const vendor=side>0, x=side*.128,z=.542+.076*side;
    const name=vendor?'Packing slip':'Purchase order';
    k.box(x,1.006,z,.218,.01,.298,0x80513b);
    k.box(x,1.012,z,.205,.002,.283,cream);
    const map=sign(512,704,'#f9edd5',(box,say)=>{
      const color=vendor?'#943e24':'#105150';
      box(18,20,476,88,color);
      say(name,256,81,'bold 46px Georgia','#f8ebc4');
      say('Order 2048',256,179,'bold 34px sans-serif');
      say('Red wine',256,283,'bold 48px Georgia');
      say('36 cases',256,361,'bold 44px Georgia');
      say(vendor?'Dock 01':'Route to B2',256,460,'bold 36px sans-serif');
      for(const j of [211,305,392,497,626])box(50,j,412,2,'#c99762');
      for(let j=0;j<43;j++)box(68+j*9,519,2+5*j%6,73,color);
    });
    const paper=print(actor.obj,name,new T.PlaneGeometry(.205,.283),map,x,1.0131,z);
    paper.rotation.set(-PI/2,0,vendor?0:PI);
    k.box(x,1.016,z-side*.127,.084,.007,.022,0xaca187);
    k.box(x,1.021,z-side*.123,.059,.005,.009,slate);
  }
  k.flush();
}

function reader(actor,k) {
  const x=.222,z=.539;
  k.box(x,.993,z,.134,.061,.104,ink);
  k.box(x,1.104,z,.033,.216,.026,slate);
  k.box(x,1.196,z,.108,.159,.034,ink);
  k.box(x,1.178,z+.018,.094,.103,.004,0x37585c);
  const map=sign(280,120,'#16272f',(box,say,g)=>{
    say('TAP',69,78,'bold 51px sans-serif','#e0efdb');
    g.strokeStyle='#d3d9c8';g.lineWidth=8;
    for(const r of [19,39,59]) {
      g.beginPath();g.arc(150,60,r,-.83,.83);g.stroke();
    }
  });
  print(actor.obj,'Contactless reader',new T.PlaneGeometry(.092,.041),map,x,1.248,z+.0172);
  const light=beacon(actor.obj,x+.041,1.277,z+.015);
  // A static terminal. The phone comes to a brief halt over the antenna.
  return u=>light(u>.465&&u<.622,u>=.622&&u<.873);
}

export function register(actor,phone,item) {
  const k=counter(actor.obj,.96,.536,.829,.525);
  const {box}=k;
  box(-.121,.963,.448,.526,.006,.248,0x27373b);
  box(-.121,.967,.448,.155,.002,.119,0x346774);
  for(const s of [-1,1])box(-.121,.969,.448+s*.057,.159,.002,.003,copper);
  // A low optical window faces the printed bars below the fingers.
  box(-.121,1.0315,.588,.156,.143,.049,ink);
  box(-.121,1.055,.562,.118,.049,.006,0x381820);
  const line=print(actor.obj,'Scan window',new T.BoxGeometry(.107,.003,.002),
    new T.MeshBasicMaterial({color:0xff3f4b}),-.121,1.056,.558);
  const bars=print(item,'Barcode reflection',new T.CylinderGeometry(.04228,.04228,.0016,18,1,true,-.69,1.38),
    new T.MeshBasicMaterial({color:0xff545b}),0,-.068,0);
  const light=beacon(actor.obj,-.059,1.091,.563);
  let show;
  if(phone)show=reader(actor,k);
  else {
    box(.221,1.033,.568,.152,.146,.143,ink);
    box(.221,1.095,.568,.155,.039,.149,slate);
    box(.221,1.115,.572,.115,.004,.016,ink);
    const map=sign(320,440,'#fff4db',(box,say)=>{
      say('SIP SHOP',160,76,'bold 47px Georgia');
      say('Red wine',160,173,'bold 42px Georgia');
      say('1 bottle',160,237,'bold 42px sans-serif');
      for(let j=0;j<33;j++)box(27+8*j,292,2+5*j%4,89,'#29433a');
    });
    map.side=T.DoubleSide;
    const paper=print(actor.obj,'Item slip',new T.PlaneGeometry(.085,.116).translate(0,.058,0),map,.221,1.116,.572);
    paper.rotation.x=.19;
    show=u=>paper.scale.y=.01+.99*(ease(u,.365,.524)-ease(u,.823,.955));
  }
  k.flush();
  return u=>{
    const reading=Math.abs(item.position.x+.121)<.034&&u<.43;
    bars.visible=line.visible=reading;
    light(reading||u>.146&&u<.316,u>=.316&&u<.81);
    show(u);
  };
}

function wine(parent,id) {
  const shelf=id===79,read=id===78||shelf,red=id===70;
  const glass=red?0x23422e:shelf?0x744226:0x593425;
  const tint=red?0x8a2639:shelf?0x2a716d:0xab7040;
  const rows=[[0,-.111],[.037,-.111],[.0414,-.107],[.0414,.077],[.039,.086],[.018,.114],
    [.014,.127],[.014,.177],[0,.177]];
  const obj=new T.Group();
  obj.name=shelf?'Shelf bottle':'Bottle';
  parent.add(obj);
  const shape=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),56);
  print(obj,'Glass',shape,new T.MeshStandardMaterial({color:glass,roughness:.21}),0,0,0);
  const map=sign(1024,720,'#f6e1ba',(box,say,g)=>{
    for(const x of [256,768]){
      const color=red?'#752339':shelf?'#19635b':'#79411b';
      box(x-228,12,456,8,color);box(x-228,700,456,8,color);
      say(read?shelf?'IRELAND':'SCOTLAND':red?'VINEYARD':'ORCHARD',x,101,'bold 57px Georgia',color);
      say(read?'WHISKY':red?'RED WINE':'CIDER',x,185,'bold 47px Georgia',color);
      g.strokeStyle=color;g.lineWidth=11;
      g.beginPath();g.arc(x,335,104,0,2*PI);g.stroke();
      for(let j=-2;j<=2;j++){
        g.beginPath();g.moveTo(x-39+j*16,393);g.lineTo(x+39+j*16,282);g.stroke();
      }
      for(let i=0;i<35;i++)box(x-118+i*7,536,2+4*i%5,110,'#2e2821');
    }
  });
  const sleeve=new T.CylinderGeometry(.042,.042,.173,56,1,true,-PI/2);
  print(obj,'Label',sleeve,map,0,-.0125,0);
  const k=makeKit(obj);
  k.cyl(0,.166,0,.015,.015,.047,tint,32);
  k.cyl(0,.188,0,.017,.017,.013,tint,36);
  k.cyl(0,.145,0,.0155,.0155,.004,copper,32);
  k.flush();
  return obj;
}

export function purchase(actor,id) {
  const item=actor.obj.children.find(n=>n.geometry?.type==='LatheGeometry' && n!==actor.hat);
  item.visible=false;
  if(id===78) {
    const k=counter(actor.obj,1.076,.515,.52,.155);
    k.flush();
    const shelf=wine(actor.obj,79);
    shelf.position.set(.145,1.187,.515);
    shelf.rotation.y=.312;
  }
  return wine(actor.obj,id);
}

export function basket(prop) {
  prop.name='Basket';
  const k=makeKit(prop);
  for(const s of [-1,1]){
    const z=s*.055;
    k.cyl(0,-.317,z,.042,.042,.166,s<0?0x71472c:0x174036,30);
    k.cyl(0,-.221,z,.018,.042,.026,slate,30);
    k.cyl(0,-.176,z,.016,.016,.064,copper,26);
    k.cyl(0,-.332,z,.0423,.0423,.064,cream,32);
    k.cyl(0,-.325,z,.0426,.0426,.014,s<0?0x15443f:0x953546,32);
    k.cyl(0,0,.069*s,.018,.018,.008,copper,24,PI/2);
  }
  k.flush();
}

export function phoneCase(prop) {
  prop.name='Mobile';
  for(const n of prop.children)n.visible=false;
  const k=makeKit(prop);
  k.box(0,.045,0,.074,.153,.012,ink);
  k.box(0,.095,.007,.042,.027,.002,slate);
  for(const x of [-.009,.009])k.cyl(x,.095,.008,.006,.006,.003,ink,24,PI/2);
  k.flush();
  const display=ok=>sign(320,660,'#12383d',(box,say,g)=>{
    // Keep the status above the path of the moving thumb.
    say(ok?'Accepted':'Ready',160,79,'bold 43px sans-serif','#c3f4d5');
    box(36,124,248,141,'#d2af78');
    say('SIP Wallet',160,190,'bold 38px Georgia','#133436');
    g.strokeStyle='#ddf6ce';g.lineWidth=12;
    g.beginPath();g.arc(92,219,16,-.78,.78);g.stroke();
  });
  const states=[false,true].map(ok=>{
    const screen=print(prop,'Wallet',new T.PlaneGeometry(.068,.145),display(ok),0,.045,-.0062);
    screen.rotation.y=PI;return screen;
  });
  return u=>{states[1].visible=u>=.622&&u<.873;states[0].visible=!states[1].visible};
}
