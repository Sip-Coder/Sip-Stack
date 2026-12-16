import {paintContext,paintedTexture} from './surface-texture.js';
import {products} from './products.js';

// The same consignment travels to four addresses. Keep the order visible
// on the actual counters, even while the student has the lesson closed.
const liquid={
  water:0x96d7ee,juice:0xffa32d,milk:0xfff7dc,wine:0x921538,beer:0xd7911b,spirits:0xb35c1c,
  coffee:0x4a210f,tea:0xb45117,kombucha:0xf5ae34,health:0xec9631,protein:0xe3d7a6,
  energy:0xf0c54f,carbonated:0xbfec9f,fermented:0xddab42,regional:0xb91341
};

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
  const counter=new T.Group();
  counter.position.set(serviceX-.31,.907,serviceZ);
  counter.rotation.y=-Math.PI/2;
  scene.add(counter);
  const finish=(color,alpha=1)=>new T.MeshLambertMaterial({color,transparent:alpha<1,opacity:alpha,side:T.DoubleSide,depthWrite:alpha===1});
  const clear=finish(0xbfe2ed,.34),white=finish(0xfff1cd),gold=finish(0xd1a146);
  const drink=finish(liquid.wine);
  function piece(parent,geom,mat,y,x=0){
    const m=new T.Mesh(geom,mat);m.position.set(x,y,0);parent.add(m);
    return m;
  }
  const forms=['stem','cup','tall','low'].map(type=>{
    const group=new T.Group();
    const cup=type==='cup',stem=type==='stem',top=cup?.15:stem?.243:type==='low'?.134:.213;
    const radius=cup?.093:stem?.062:.057,bottom=stem?.093:.009;
    piece(group,new T.CylinderGeometry(cup?.146:.065,cup?.126:.062,.012,24),cup?white:clear,.007);
    if(stem)piece(group,new T.CylinderGeometry(.011,.012,.093,12),clear,.049);
    const profile=stem?[[0,.083],[.053,.104],[.078,.13],[.084,.17],[.08,.21],[radius,top]]:
      [[0,bottom],[radius*.78,bottom],[radius,top]];
    const outer=profile.map(([r,h])=>new T.Vector2(r,h));
    piece(group,new T.LatheGeometry(outer,24),cup?white:clear,0);
    piece(group,new T.TorusGeometry(radius,.0035,6,26),cup?gold:white,top).rotation.x=Math.PI*.5;
    const inside=outer.map(v=>new T.Vector2(v.x*.95,v.y*.92));
    inside.push(new T.Vector2(0,top*.92));
    piece(group,new T.LatheGeometry(inside,24),drink,0);
    if(cup)piece(group,new T.TorusGeometry(.043,.011,7,18),white,.086,.1);
    counter.add(group);return group;
  });
  let last;
  k.tick(()=>{
    const id=k.state.study?.current||'wine';
    if(id===last)return;
    last=id;
    const selection=products[id]??products.wine;
    const n=Object.keys(products).indexOf(id)+1;
    const colour=liquid[id]??liquid.wine;
    const kind=id==='wine'?0:id==='coffee'||id==='tea'?1:id==='spirits'?3:2;
    forms.forEach((form,i)=>form.visible=kind===i);
    k.serving=colour;drink.color.set(colour);
    for(const {c,stage,map} of labels){
      c.fillStyle='#143d34';c.fillRect(0,0,768,192);
      c.lineWidth=3;c.strokeStyle='#e2b769';c.strokeRect(8,8,752,176);
      c.textAlign='center';c.fillStyle='#ffd48b';c.font='bold 31px system-ui';
      c.fillText('LOT  '+String(n).padStart(2,'0')+'     /     '+stage,384,62);
      c.fillStyle='#fff6de';c.font='bold 61px Georgia, serif';
      c.fillText(selection.product,384,145,701);
      const pixels=c.getImageData(0,0,768,192);
      map.image.data.set(pixels.data);map.needsUpdate=true;
    }
  });
}
