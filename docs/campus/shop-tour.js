import {aisles} from './shop-layout.js';
import {products} from './products.js';
import {lotNumber} from './production.js';
import {packedProduct} from './packages.js';
import {paintContext,paintedTexture} from './surface-texture.js';

// A rotating feature takes one rail on an ambient shelf or one row behind
// a cooler door. Keep the rest of the shop available for comparison.
// The index is the style on an open shelf, or the door within a cooler bank.
const orders={
  water:['water',0],juice:['cold-wine',4],milk:['cold-cans',0],
  wine:['red',1],beer:['ale',1],spirits:['world',1],
  coffee:['pantry',0],tea:['pantry',1],kombucha:['cold-packs',2],
  health:['cold-wine',5],protein:['cold-cans',1],energy:['water',2],
  carbonated:['cold-packs',3],fermented:['cold-cider',0],regional:['cold-wine',5]
};

export function shopFeature(key){
  if(!Object.hasOwn(orders,key))return null;
  const [id,slot]=orders[key];
  const aisle=aisles.find(a=>a.faces.some(f=>f.id===id));
  const face=aisle.faces.find(f=>f.id===id),door=face.doors?.[slot];
  const u=door?door.x-face.x:((slot+.5)/face.styles.length-.5)*face.width;
  const x=face.x+u*Math.cos(face.yaw),z=face.z-u*Math.sin(face.yaw);
  const label=door?'Cooler door '+door.number:'Aisle '+aisle.number+' · '+face.name;
  return {key,face,door,u,x,z,aisleX:aisle.x,row:3,label,product:products[key].product};
}

export function displayOrder(k,feature,y){
  const {key,face,door,x,z,product}=feature;
  const {yaw}=face,T=k.THREE;
  const rack=new T.Group();
  rack.rotation.y=yaw;
  rack.position.set(x,y,z);
  rack.name='Shop order · '+key;
  const keg=key==='beer',count=keg?2:door?5:4;
  const {geometry,material}=packedProduct(T,key,512);
  const units=new T.InstancedMesh(geometry,material,count);
  for(let j=0;j<count;j++){
    const size=keg?.76:key==='wine'?.91:1;
    const pose=new T.Matrix4().makeScale(size,size,size);
    pose.setPosition((j-(count-1)/2)*(keg?.29:door?.123:.16),0,keg?-.29:door?-.2:-.09);
    units.setMatrixAt(j,pose);
  }
  rack.add(units);
  const sheet=document.createElement('canvas');
  sheet.width=768;sheet.height=92;
  const c=paintContext(sheet);
  c.fillStyle='#0e413a';c.fillRect(0,0,768,92);
  c.strokeStyle='#efc276';c.lineWidth=4;c.strokeRect(2,2,764,88);
  c.fillStyle='#ffda8b';c.font='bold 35px system-ui';c.fillText('LOT '+lotNumber(key),24,59);
  c.fillStyle='#fff7df';c.font='bold 50px Georgia, serif';c.fillText(product,188,62,556);
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  const tag=new T.Mesh(new T.PlaneGeometry(.66,.079),new T.MeshBasicMaterial({map}));
  tag.position.set(0,-.03,door?-.098:.012);
  rack.add(tag);
  k.scene.add(rack);
}

// Follow the front crossing, then the centre of the aisle. The last metre
// brings the label into reading range. Always take the short turn at corners.
export function shelfTrip(player,feature,arrive){
  const {x,z,aisleX,face,door}=feature;
  const sign=Math.sin(face.yaw);
  const end={x:x+sign*.96,z:z+(door?1.08:0),yaw:door?0:-face.yaw,pitch:-.36};
  const path=[[player.x,player.z],[0,9.7],[aisleX,9.7],
    [aisleX,door?-10.1:z],[end.x,end.z]];
  let leg=1;
  function step(dt){
    const [tx,tz]=path[leg],dx=tx-player.x,dz=tz-player.z;
    const distance=Math.hypot(dx,dz),last=leg===path.length-1;
    const rate=last?2.6:6.9;
    const portion=distance?Math.min(1,rate*dt/distance):1;
    player.x+=dx*portion;
    player.z+=dz*portion;
    const heading=last?end.yaw:Math.atan2(dx,-dz);
    const diff=heading-player.yaw;
    const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
    const ease=1-Math.exp(-dt*8);
    player.yaw+=Math.sign(angle)*Math.min(Math.abs(angle)*ease,dt*3.6);
    player.pitch+=((last?end.pitch:-.04)-player.pitch)*ease;
    if(portion<1)return false;
    if(!last){leg++;return false}
    return Math.abs(angle)<.022&&Math.abs(player.pitch-end.pitch)<.02;
  }
  return {feature,step,finish(){Object.assign(player,end);arrive(feature)}};
}
