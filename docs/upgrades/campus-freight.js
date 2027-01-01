// Scale models of the two shop dollies and the pallet jack at dock 01.
// Positions relative to the worker, with the grip facing down the aisle.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';
const {PI,cos,sin}=Math;
const dark=0x1d2c34, steel=0x9eada9, gold=0xd69b42, enamel=0x1d5d5a;
const colors=['#782538','#185373','#7e3228'];
const names=['Cabernet','Grain vodka','Red wine'];
const aisle=['Aisle 04','Aisle 02','Dock 01'];

function paint(parent,name,geometry,color,roughness=.5,metalness=.01) {
  const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}));
  part.name=name;
  parent.add(part);
  return part;
}
function group(parent,name) {
  const item=new T.Group();item.name=name;
  parent.add(item);
  return item;
}
function texture(w,h,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}
function sticker(g,x,y,w,h,i,caption) {
  g.save();g.translate(x,y);g.scale(w/512,h/240);
  g.fillStyle='#fff2d9';g.fillRect(0,0,512,240);
  g.fillStyle=g.strokeStyle=colors[i];g.lineWidth=9;
  g.strokeRect(9,9,494,222);
  g.fillRect(14,14,484,31);
  g.textAlign='center';g.font='bold 72px Georgia,serif';
  g.fillText(names[i],256,128);
  g.font='bold 38px system-ui';g.fillText(caption,256,194);
  g.restore();
}

function cases(parent,i) {
  const jack=i===2;
  const n=jack?36:4;
  // All sides of the corrugated case get the same printed destination.
  // One atlas for the entire load. The top flaps have separate UVs.
  const map=texture(1024,512,g=>{
    g.fillStyle='#c5925d';g.fillRect(0,0,1024,512);
    for(let j=0;j<1024;j++) {
      g.fillStyle='rgba(89,50,32,'+(.05+.05*cos(j*1.363))+')';
      g.fillRect(j,0,1,512);
    }
    g.fillStyle='#ab7341';g.fillRect(0,0,512,9);g.fillRect(0,503,512,9);
    g.fillStyle='#d9ad76';g.fillRect(208,7,96,59);g.fillRect(208,446,96,59);
    g.fillRect(720,0,96,512);g.fillStyle='#89502f';g.fillRect(766,0,4,512);
    sticker(g,48,111,416,195,i,aisle[i]+'  /  12 × 750 ml');
    g.fillStyle='#463325';
    g.font='bold 70px system-ui';g.fillText('↑↑',58,403);
    for(let j=0;j<42;j++)g.fillRect(245+4.7*j,346,1+(j*31%3),55);
  });
  const geo=new T.BoxGeometry(.258,.306,.343);
  const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+(j>=8&&j<16?1:0))*.5);
  const batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map,roughness:.88}),n);
  batch.name=names[i]+' cases';parent.add(batch);
  // Four cartons on the spring platform. The pallet has three layers of
  // twelve, with the runners in each stack directly over the deck boards.
  for(let j=0;j<n;j++) {
    const x=jack?.262*(j%4-1.5):.262*(j%2-.5);
    const z=jack?1.31+.347*((j>>2)%3-1):.833;
    const y=(jack?.215:.178)+.153+.306*Math.floor(j/(jack?12:2));
    batch.setMatrixAt(j,new T.Matrix4().makeTranslation(x,y,z));
    batch.setColorAt(j,new T.Color().setScalar(.91+.08*sin(j*64.28)));
  }
  batch.computeBoundingBox();
}

function wheels(item,spacing,axles) {
  // At 59 mm radius, 96 sides keep the floor gap below 0.032 mm
  // even when the middle of a tread facet is pointing straight down.
  const hubs=[],radius=.059;
  for(const d of axles)for(const s of [-1,1]) {
    const wheel=group(item,'Caster');
    wheel.position.set(s*spacing,radius,d);
    const kit=makeKit(wheel);
    for(const [r,h,c] of [[radius,.045,dark],[.036,.047,steel],[.014,.05,gold]])
      kit.cyl(0,0,0,r,r,h,c,96,0,0,PI/2);
    kit.box(.024*s,.022,0,.004,.018,.007,dark);
    kit.flush();
    hubs.push(wheel);
  }
  return z=>{for(const wheel of hubs)wheel.rotation.x=z/radius;};
}

export function freight(actor,id) {
  const jack=id===82, i=jack?2:id===77?1:0;
  const frame=group(actor.obj,jack?'Pallet jack':'Case dolly');
  const roll=wheels(frame,jack?.314:.218,jack?[.682,1.712]:[.598,.974]);
  const k=makeKit(frame);
  const handle=paint(frame,'Rubber grip',new T.CylinderGeometry(.023,.023,.544,32),dark,.89);
  handle.rotation.z=PI/2;
  handle.position.set(0,actor.spec.man?1.055:1.018,.466);
  const {x,y,z}=handle.position;
  for(const s of [-1,1]) {
    for(const w of [.08,.231,.261])k.cyl(w*s,y,z,.024,.024,.009,w>.25?steel:gold,24,0,0,PI/2);
    // Seat the push rails in the chassis below the moving deck.
    k.rod([s*.255,y,z],[s*(jack?.061:.255),jack?.202:.133,.595],.016,jack?gold:steel);
    k.box(s*(jack?.314:.218),.092,jack?1.196:.779,.079,.05,jack?1.137:.506,jack?gold:enamel);
    for(const a of jack?[.682,1.712]:[.598,.974])
      k.cyl(s*(jack?.314:.218),.059,a,.021,.021,.069,steel,12,0,0,PI/2);
  }
  k.box(x,.121,.6,jack?.705:.525,.048,.112,jack?gold:enamel);
  if(jack) {
    for(const s of [-1,1])for(const z of [.873,1.69]) {
      k.cyl(.314*s,.128,z,.036,.042,.062,steel,16);
    }
    k.cyl(0,.177,.612,.073,.091,.112,dark,24);
    k.cyl(0,.269,.612,.053,.053,.104,gold,24);
  } else k.box(0,.27,.577,.552,.025,.034,enamel);
  k.flush();
  const bed=group(frame,jack?'Receiving pallet':'Spring platform');
  const kit=makeKit(bed);
  if(jack) {
    for(const s of [-1,1])kit.box(s*.314,.15,1.31,.118,.06,1.03,gold);
    for(const x of [-.488,0,.488])kit.box(x,.09,1.31,.092,.18,1.048,0x915f3e);
    for(let j=0;j<8;j++)kit.box(0,.1975,.855+j*.13,1.077,.035,.124,0xbb8957);
  } else {
    kit.box(0,.146,.785,.576,.064,.517,enamel);
    kit.box(0,.15,1.046,.567,.013,.007,steel);
  }
  kit.flush();
  cases(bed,i);
  return {
    handle:handle.position,
    update(distance,brake,effort){
      roll(distance);
      // Small longitudinal compliance at the support. Move the load
      // as a unit, never separate cartons or integrate across seeks.
      bed.position.z=-(jack?.0012:.0024)*effort;
      if(jack)bed.position.y=.029*(1-brake);
    }
  };
}

function bottle(mesh,i) {
  const map=texture(1024,320,g=>{
    g.fillStyle=colors[i];g.fillRect(0,0,1024,320);
    for(const x of [12,524])sticker(g,x,10,488,300,i,'750 ml');
  });
  const label=paint(mesh,'Bottle label',new T.CylinderGeometry(.04242,.04242,.104,56,1,true),0xffffff,.69);
  label.material.map=map;label.position.y=-.021;
  const band=paint(mesh,'Neck seal',new T.CylinderGeometry(.01535,.01535,.006,36),gold,.28,.61);
  band.position.y=.169;
  const top=paint(mesh,'Crimp',new T.TorusGeometry(.016,.00113,8,36),steel,.34,.61);
  top.rotation.x=PI/2;top.position.y=.186;
  // The archived cardboard sleeve sits flush on the glass. A narrow
  // neck and the punt retain the hue of the source bottle.
  mesh.material.shininess=52;
}

export function shelf(actor,id) {
  const i=id===76?1:0;
  const item=actor.obj.children.find(n=>n.geometry?.type==='LatheGeometry' && n!==actor.hat);
  item.name='Shelf bottle';
  bottle(item,i);
  const row=group(actor.obj,'Stock shelf');
  const k=makeKit(row);
  for(const s of [-1,1]){
    for(const d of [-1,1])k.box(-.289+.201*s,.542,.537+.071*d,.019,1.084,.019,enamel);
    k.box(-.289,.208,.537+.071*s,.422,.043,.019,enamel);
  }
  k.box(-.289,1.101,.537,.444,.038,.184,0x81563d);
  k.box(-.289,1.106,.631,.44,.008,.006,gold);
  for(const side of [-1,1]) {
    const sign=paint(row,'Shelf tag',new T.PlaneGeometry(.101,.047),0xffffff,.72);
    sign.material.map=texture(512,240,g=>sticker(g,0,0,512,240,i,aisle[i]+'  /  750 ml'));
    sign.position.set(-.289+.104*side,1.078,.634);
    const back=sign.clone();back.position.z=.44;back.rotation.y=PI;row.add(back);
  }
  k.flush();
  const display=item.clone();display.name='Facing bottle';display.position.set(-.395,1.231,.539);
  display.rotation.y=PI/2;
  row.add(display);
  const trolley=group(actor.obj,'Stock cart');
  trolley.position.set(.223,0,.544);
  wheels(trolley,.198,[-.138,.138]);
  const kit=makeKit(trolley);
  for(const s of [-1,1])for(const d of [-1,1])
    kit.box(.208*s,.472,.148*d,.022,.721,.024,steel);
  for(const y of [.135,.48,.829])kit.box(0,y,0,.472,.042,.376,enamel);
  for(const x of [-.113,.114]){
    const label=paint(trolley,'Carton tag',new T.PlaneGeometry(.161,.075),0xffffff,.74);
    label.material.map=texture(512,240,g=>sticker(g,0,0,512,240,i,aisle[i]));
    label.position.set(x,.658,.168);
    kit.box(x,.66,.013,.217,.318,.304,0xb68957);
    kit.box(x,.66,.013,.05,.319,.306,0xd8ad79);
  }
  kit.flush();
  const spare=item.clone();spare.name='On deck';spare.position.set(.079,.961,.086);
  trolley.add(spare);
  return item;
}
