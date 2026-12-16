import {shopCrew} from './shop-crew.js';
import {warehouse} from './shop-warehouse.js';
import {receivingDock} from './shop-dock.js';
import {doorNote} from './shop-labels.js';
import {shopGuide} from './shop-guide.js';
import {shopShell} from './shop-shell.js';
import {stockShelves} from './shop-stock.js';
import {shopDisplays} from './shop-displays.js';
import {reserveDisplays} from './shop-reserve.js';
import {aisles,faces} from './shop-layout.js';
import {paintContext,paintedTexture} from './surface-texture.js';

// All overhead signs and shelf headers share one draw. The number and name
// are repeated on the reverse so the entrance and cold wall work equally well.
function signs(k){
  const {THREE:T,box}=k;
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const c=paintContext(sheet),positions=[],uv=[],indices=[];
  const ink=color=>'#'+color.toString(16).padStart(6,'0');
  function card(x,y,z,yaw,w,h,u,v,sw,sh){
    const base=positions.length/3;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(x+(a-.5)*w*Math.cos(yaw),y+(b-.5)*h,z-(a-.5)*w*Math.sin(yaw));
      uv.push((u+2+a*(sw-4))/1024,1-(v+2+(1-b)*(sh-4))/1024);
    }
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  c.textBaseline='middle';c.textAlign='center';
  aisles.forEach(({x,name,color,number},i)=>{
    const u=i%2*512,v=Math.floor(i/2)*128;
    c.save();c.translate(u,v);
    c.fillStyle=ink(color);c.fillRect(0,0,512,128);
    c.fillStyle='#fff3d4';c.fillRect(9,9,116,110);
    c.fillStyle=ink(color);c.font='bold 86px Georgia,serif';c.fillText(number,67,64,104);
    c.fillStyle='#fff6e6';c.font='bold 62px Arial,sans-serif';c.fillText(name.toUpperCase(),318,66,345);
    c.restore();
    for(const z of [-7.9,7.9]){
      box(x,3.35,z,3.25,.84,.074,0x3f3630);
      for(const side of [-1,1]){
        box(x+side*1.23,5.375,z,.019,3.25,.019,0x3b3937);
        card(x,3.35,z+side*.04,side===1?0:Math.PI,3.2,.8,u,v,512,128);
      }
    }
  });
  faces.filter(f=>!f.cold).forEach(({x,z,yaw,name,color},i)=>{
    const u=i%2*512,v=392+Math.floor(i/2)*42;
    const y=2.115;
    c.fillStyle=ink(color);c.fillRect(u,v,512,42);
    c.fillStyle='#fff7de';c.font='bold 31px Arial,sans-serif';
    c.fillText(name.toUpperCase(),u+256,v+22,455);
    box(x-.064*Math.sin(yaw),y,z-.064*Math.cos(yaw),4.31,.37,.115,0x2b3031,yaw);
    card(x,y,z,yaw,4.27,.34,u,v,512,42);
  });
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  k.scene.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map})));
}

export function bottleShop(k){
  // A continuous floor through the warehouse opening. Leave room for the
  // doorway bumpers on either side, including the corners at both jambs.
  k.floor((x,z)=>{
    if(Math.abs(x)<15.65&&z> -13.7&&z<14.68)return 0;
    if(x>15.6&&x<16.6&&z> -12.61&&z< -10.39)return 0;
    if(x>=16.55&&x<29.65&&z> -14.65&&z< -3.35)return 0;
    return null;
  });
  shopShell(k);
  stockShelves(k,faces);
  shopDisplays(k);
  reserveDisplays(k);
  signs(k);
  warehouse(k);
  const load=receivingDock(k);
  const dispose=shopCrew(k,load);
  for(const x of [-15.7,-10,-5,0,5,10,15.7]){
    for(const z of [-4.7,4.7])k.block(x,z,Math.abs(x)>15?.6:1.2,5.4);
  }
  for(const face of faces){
    const {x,z,cold,name,number,styles,detail,width}=face;
    const onVisit=()=>{
      const records=k.state.shelves??=[];
      if(!records.includes(face.id))records.push(face.id);
    };
    if(cold){
      for(const door of face.doors){
        k.discover({x:door.x,y:1.34,z,w:door.width,d:.012,h:2.68,shelf:face,door,
          name:door.style,kind:'Door '+door.number+' · '+name,detail:doorNote(face,door),
          action:'Study door',onVisit});
      }
    }else{
      k.discover({x,z,y:1.14,w:.22,d:width,h:2.28,shelf:face,name,detail,onVisit,
        kind:'Aisle '+number+' · '+styles.join(' / '),action:'Study shelf'});
    }
  }
  // The display at the end of an aisle features a single type. It points
  // back to that type's main shelf in the aisle guide.
  const features=[
    ['american','Bourbon','A case stack brings bourbon into the front cross aisle. Look for the full American whiskey range on the left in aisle 1.'],
    ['gin','Gin','This display features one spirit. Compare it with the gin styles opposite vodka in the front half of aisle 2.'],
    ['cordial','Orange liqueur','Look for the same style among cordials in aisle 3. A second display can highlight one flavor without moving the rest of the range.'],
    ['sparkling','Sparkling wine','A floor display faces the busiest walkway. Compare this selection with the sparkling wines near the back of aisle 4 and the chilled wines beyond.'],
    ['cider','Hard cider','This display sits near the entrance. For other fermented apple drinks, look beside beer in aisle 5 or find the cider cooler at the back.']
  ];
  features.forEach(([id,name,detail],i)=>{
    k.discover({x:5*i-10,y:.72,z:8.02,w:1.45,h:1.44,d:1.16,name,
      kind:'Case display · Aisle '+faces.find(f=>f.id===id).number,action:'Study display',detail});
  });
  for(const x of [7,11])k.discover({x,y:.83,z:12.2,w:1.16,h:1.66,d:2.83,name:'Checkout',action:'Study checkout',
    kind:'Front of store',detail:'A shelf label identifies a product and pack size. At checkout, the scanner reads the package code to find the matching item and price in the store’s records. Compare a single bottle with a case.'});
  k.discover({x:21.9,y:.53,z:-11.35,w:1.74,h:1.06,d:.7,name:'Delivery check',
    focusX:21.967,focusY:.995,focusWidth:.69,focusHeight:.5,viewFrom:[21.967,1.76,-11.28],
    kind:'Receiving · Purchase order 2048',action:'Check delivery',
    detail:'Compare the packing slip on the left with the order on the right. Each calls for 36 cases. On the pallet, count three across, four deep and three layers high. At 12 bottles per case, that’s 432 bottles.'});
  k.discover({x:25.5,y:.59,get z(){return -12.51+load.position.z},w:1.08,h:1.18,d:1.24,name:'Receiving dock',
    kind:'Dock 01 · Red wine',action:'Study load',
    detail:'The vendor brings the pallet off the truck. Look for crushed corners, leaks and broken seals. The receiver sets damaged cases aside and records any difference on the delivery paperwork.'});
  k.discover({x:28.39,y:1.38,z:-9.9,w:.2,h:2.76,d:2.75,name:'Wine backstock',
    kind:'Warehouse · B2',action:'Study backstock',
    detail:'The receiver assigns the accepted wine to bay B2. Each case holds twelve 750 mL bottles. A stocker takes cases to aisle 4 as the red wine shelf sells down.'});
  k.discover({x:0,y:1.4,z:14.86,w:4.4,h:2.8,d:.2,name:'Merchant row',action:'Leave shop',exit:true});
  return {
    guide:shopGuide(k.state),dispose,
    spawn:{x:0,z:13.5,y:0,yaw:k.camera.aspect<.94?.36:0,pitch:-.015},
    level(x,_y,z){
      if(x>=16)return 'Receiving warehouse';
      if(z>11.3&&x> -13.95&&x< -5.05)return 'Fine spirits counter';
      if(z>8.75)return x>5&&z>10.25?'Checkout':'Bottle shop';
      if(z< -9.2)return 'Cooler wall';
      if(Math.abs(z)<1.65)return 'Cross aisle';
      const aisle=aisles.find(a=>Math.abs(x-a.x)<2.5)??aisles[x>0?5:0];
      return aisle.number+' · '+aisle.name;
    }
  };
}
