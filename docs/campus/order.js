import {paintContext,paintedTexture} from './surface-texture.js';
import {packedProduct} from './packages.js';
import {serviceDrink,liquid} from './drinkware.js';
import {makeKit} from './kit.js';
import {products} from './products.js';
import {marketFeature} from './terrace-market.js';
import {lotNumber} from './production.js';

// The same consignment travels to four addresses. Keep the order visible
// on the actual counters, even while the student has the lesson closed.
export function order(k,serviceX,serviceZ){
  const {THREE:T,scene,box}=k;
  const labels=[];
  for(const [x,y,z,stage,yaw=Math.PI] of [
    [-41.6,1.29,31.46,'DISPATCH'],[-36,.59,31.68,'DISTRIBUTION'],
    [serviceX+.46,.51,serviceZ,'SERVICE',Math.PI/2],[-27.08,.50,31.66,'RETAIL']
  ]){
    const c=document.createElement('canvas');c.width=768;c.height=192;
    const map=paintedTexture(c,4);
    map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(1.32,.33),new T.MeshBasicMaterial({map}));
    label.position.set(x,y,z);label.rotation.y=yaw;
    box(x-.019*Math.sin(yaw),y,z-.019*Math.cos(yaw),1.36,.37,.034,0xb5893c,yaw);
    scene.add(label);
    labels.push({map,stage,c:paintContext(c)});
  }
  // The steward aims at the same point on the table for each presentation.
  let last,display,table,shipment;
  function show(id){
    // Keep only one order in GPU memory. The two props share one package
    // texture and one mesh shape, including the lot and actual product name.
    if(display){
      scene.remove(display);
      const release=new Set();
      display.traverse(o=>{
        if(o.isMesh){
          release.add(o.geometry);release.add(o.material);
          if(o.material.map)release.add(o.material.map);
          if(o.isInstancedMesh)release.add(o);
        }
      });
      for(const asset of release)asset.dispose();
    }
    display=new T.Group();
    table=plates(k,id,serviceX,serviceZ);display.add(table);
    const serving=serviceDrink(T,id);
    serving.position.set(serviceX-.31,.907,serviceZ);
    serving.rotation.y=Math.PI/2;
    table.add(serving);
    const {geometry,material}=packedProduct(T,id,512);
    // A sealed unit beside the distributor's ledger and its matching
    // package on the service table, both facing the approaching visitor.
    shipment=new T.Mesh(geometry,material);
    shipment.position.set(-36.256,.901,31.832);
    shipment.rotation.y=Math.PI;display.add(shipment);
    const bottle=new T.Mesh(geometry,material);
    bottle.position.set(serviceX-.202,.898,serviceZ+.79);
    bottle.rotation.y=Math.PI/2;
    bottle.scale.setScalar(id==='beer'?1:1.49);table.add(bottle);
    scene.add(display);
  }
  function select(id){
    const selection=products[id];
    k.serving=liquid[id];show(id);
    for(const {c,stage,map} of labels){
      c.fillStyle='#143d34';c.fillRect(0,0,768,192);
      c.lineWidth=3;c.strokeStyle='#e2b769';c.strokeRect(8,8,752,176);
      c.textAlign='center';c.fillStyle='#ffd48b';c.font='bold 31px system-ui';
      // Viktor’s bottle counter stays independent of the market’s orders.
      const bottleShop=stage==='RETAIL'&&marketFeature(id);
      c.fillText(bottleShop?'BOTTLE SHOP':'LOT  '+lotNumber(id)+'     /     '+stage,384,62);
      c.fillStyle='#fff6de';c.font='bold 61px Georgia, serif';
      c.fillText(bottleShop?'Wine, beer & spirits':selection.product,384,145,701);
      const pixels=c.getImageData(0,0,768,192);
      map.image.data.set(pixels.data);map.needsUpdate=true;
    }
  }
  k.tick(()=>{
    const current=k.state.study?.current;
    const id=products[current]?current:k.state.film?'wine':'juice';
    if(id!==last){select(id);last=id}
    const range=k.state.quality==='light'?25:40;
    const eye=k.camera.position;
    table.visible=(eye.x-serviceX)**2+(eye.z-serviceZ)**2<range*range;
    shipment.visible=eye.distanceToSquared(shipment.position)<range*range;
  });
}

// Small pairing plates flank the pour. The food sits on the same china as
// the cutlery, but changes with the current restaurant order.
function plates(k,id,x,z){
  const T=k.THREE,group=new T.Group();
  const {ball,box,cyl,rod,mesh,flush}=makeKit(group,k.camera,k.state,{});
  const {sin,cos,PI}=Math;
  const board=['wine','fermented','spirits','beer'].includes(id);
  const leaves=[0x528c28,0x7ca423,0x456f1f];
  // The tips of a toasted almond taper, with shallow grooves in its skin.
  let wedge,nut,leaf,greens;
  if(board){
    const curve=new T.Shape();
    curve.moveTo(0,0);
    for(let j=-10;j<=10;j++)curve.lineTo(.118*sin(j*.052),-.118*cos(j*.052));
    curve.closePath();
    wedge=new T.ExtrudeGeometry(curve,{depth:.058,bevelSize:.001,bevelThickness:.001});
    wedge.rotateX(-PI/2);
    nut=new T.SphereGeometry(1,18,10);
    const p=nut.attributes.position;
    for(let i=0;i<p.count;i++){
      const t=p.getY(i),u=p.getX(i),v=p.getZ(i);
      const span=(1-.34*t)*(.95+.054*cos(9*Math.atan2(u,v)));
      p.setXYZ(i,.014*u*span,.011*v*span,-t*.03);
    }
    nut.computeVertexNormals();
  }else if(!['regional','tea','coffee'].includes(id)){
    leaf=new T.PlaneGeometry(1,1,6,12);
    const p=leaf.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i);
      p.setXYZ(i,u*.057*cos(PI*v)*(.89+.13*cos(38*v)),.014*Math.abs(u)+.04*v*v+.005*sin(16*v),-v*.122);
    }
    leaf.computeVertexNormals();
    greens=leaves.map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  }
  for(const side of [-1,1]){
    const a=x+.15,b=z+side*.81,h=.957;
    if(id==='regional'){
      // Gently pinched, folded corn tortilla surrounding a savory filling.
      const shell=new T.SphereGeometry(1,24,12,0,PI);
      const position=shell.attributes.position;
      for(let j=0;j<position.count;j++){
        const u=position.getX(j),v=position.getY(j),w=position.getZ(j);
        position.setXYZ(j,u*.15,(1-w)*.12+sin(u*37)*.002,v*(.074-.031*w));
      }
      shell.computeVertexNormals();
      const tortilla=new T.MeshLambertMaterial({color:0xe1af59,side:T.DoubleSide});
      mesh(shell,tortilla,a,h,b,.71);
      for(let i=0;i<94;i++){
        const u=sin(i*2.4)*.112,v=cos(i*4.71)*.019,y=h+.092+.014*sin(i*2);
        const px=a+u*cos(.71)+v*sin(.71),pz=b-u*sin(.71)+v*cos(.71);
        if(i<44)ball(px,y,pz,.021,.016,.018,i%3?0x853518:0x652715,7);
        else box(px,y+.023,pz,.017,.012,.012,[0xd9411a,0xffefe2,leaves[i%3]][i%3],i,i*.3);
      }
    }else if(id==='tea'||id==='coffee'){
      for(let i=0;i<3;i++){
        const u=a+.059*sin(i*2.12),v=b+.055*cos(i*2.12),y=h+.012+i*.008;
        cyl(u,y,v,.069,.072,.023,0xa55529,28);
        cyl(u,y+.013,v,.064,.068,.009,0xe4a252,28);
        for(let j=0;j<24;j++){
          const f=j*2.4+i,r=.057*Math.sqrt(j/24),s=.003+.002*(1+cos(f*5));
          ball(u+r*sin(f),y+.018,v+r*cos(f),s,.004,s*.84,j%3?0x562916:0xffdfa1,6);
        }
      }
    }else if(board){
      mesh(wedge,0xffcf70,a-.007,h+.001,b+.012,-1.04);
      for(let j=0;j<14;j++){
        const t=-1.54+j*.077;
        ball(a-.007+.118*sin(t),h+.03,b+.012+.118*cos(t),.006,.031,.008,0xfff3ce);
      }
      for(let j=0;j<7;j++){
        const t=-1.41+j*.119,d=.032+((j*3)%7)*.011;
        ball(a-.007+d*sin(t),h+.06,b+.012+d*cos(t),.006,.001,.005,0xd89e47);
      }
      for(let i=0;i<15;i++){
        const r=.067*Math.sqrt((i+.5)/15),t=i*2.4;
        ball(a+.057+r*sin(t),h+.02+.041*(1-r/.067),b+.052+r*cos(t),.024,.026,.024,i%3?0x501735:0x753754,8);
      }
      rod([a+.047,h+.07,b+.053],[a+.116,h+.097,b+.103],.005,0x69632a);
      for(let i=0;i<10;i++){
        const u=a-.089+i*.021,v=b-.079-.021*cos(3*i);
        mesh(nut,i%3?0xc78242:0xad622c,u,h+.012+.006*(i%2),v,i*2.71,.12*sin(i));
      }
    }else{
      for(let i=0;i<22;i++){
        const f=i*2.39,r=.105*Math.sqrt(i/22);
        mesh(leaf,greens[i%3],a+r*sin(f),h+.031-.022*i/22,b+r*cos(f),f+.32,-.32*sin(f*3),.16);
      }
      // Fine pith separates the juicy wedges on the citrus salad.
      for(let j=0;j<3;j++){
        const u=a+.068*sin(j*2.09),v=b+.065*cos(j*2.09),y=h+.057+.005*j;
        cyl(u,y,v,.062,.062,.016,0xf89611,24);
        cyl(u,y+.009,v,.057,.057,.003,0xffefc4,24);
        cyl(u,y+.011,v,.053,.053,.003,j===1?0xf5682d:0xffb21e,24);
        for(let i=0;i<10;i++)rod([u,y+.013,v],[u+.054*sin(i*.628),y+.013,v+.054*cos(i*.628)],.0019,0xffe8be,4);
      }
    }
  }
  flush();
  return group;
}
