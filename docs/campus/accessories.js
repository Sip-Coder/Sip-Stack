import {vessels} from './chef-service.js';
import {paintContext,paintedTexture} from './surface-texture.js';

export function accessories({THREE:T,box,block,scene,discover}){
  const x=16.5,z=14.5,green=0x123e39,gold=0xe8bd73;
  block(x,z,7,.8);
  box(x,1.2,z+.31,7,2.4,.12,green);
  const crystal=new T.MeshPhongMaterial({color:0xb8e7e6,transparent:true,opacity:.48,
    side:T.DoubleSide,depthWrite:false,specular:0xffffff,shininess:60});
  const trim=new T.MeshBasicMaterial({color:0xffedc1});
  function sign(text,u,y,w,h){
    const sheet=document.createElement('canvas');
    sheet.width=w>1?2048:512;sheet.height=128;
    const c=paintContext(sheet);
    c.fillStyle='#113e38';c.fillRect(0,0,sheet.width,128);
    c.fillStyle='#ffe5ac';c.textAlign='center';c.font='bold 76px Georgia';
    c.fillText(text,sheet.width/2,90,sheet.width-32);
    const map=paintedTexture(sheet,4);map.colorSpace=T.SRGBColorSpace;
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    panel.rotation.y=Math.PI;panel.position.set(u,y,z-.41);scene.add(panel);
  }
  sign('08   /   ACCESSORIES     ·     GLASSWARE',x,2.28,7,.43);
  for(const y of [.44,.98,1.52,2.04]){
    box(x,y,z,7,.06,.8,green);
    box(x,y,z-.4,7,.014,.015,gold);
  }
  for(let i=0;i<=7;i++)box(x-3.5+i,1.03,z,.038,2.06,.77,green);
  // Revolve each bowl from its base to its lip. Stemmed pieces share a foot.
  const profiles={
    rocks:[[.094,0],[.1,.18]],tall:[[.07,0],[.07,.32]],
    coupe:[[.008,.18],[.074,.19],[.11,.23],[.12,.28]],
    cocktail:[[.008,.16],[.12,.31]],flute:[[.008,.18],[.044,.22],[.05,.4]],
    wine:[[.008,.15],[.07,.17],[.098,.23],[.099,.29],[.08,.38]],mug:[[.08,0],[.08,.22]]
  };
  Object.entries(vessels).forEach(([key,[name,detail]],i)=>{
    const u=x+3-i,points=profiles[key],stem=points[0][1];
    const [radius,height]=points.at(-1);
    const bowl=new T.LatheGeometry((stem?[[0,0],[.07,.004],[.008,.018]]:[[0,0]]).concat(points).map(a=>new T.Vector2(...a)),24);
    const rim=new T.TorusGeometry(radius,.003,5,24);
    sign(name,u,1.51,.95,.15);
    discover({glassware:true,x:u,y:1.25,z,w:.96,h:1.7,d:.8,name,kind:'08 · Accessories',action:'Study glass',detail});
    for(const y of [.47,1.01,1.55])for(const dx of [-.3,0,.3]){
      const glass=new T.Mesh(bowl,crystal),lip=new T.Mesh(rim,trim);
      glass.position.set(u+dx,y,z-.16);lip.position.set(u+dx,y+height,z-.16);
      lip.rotation.x=Math.PI/2;scene.add(glass,lip);
      if(key==='mug'){
        const handle=new T.Mesh(new T.TorusGeometry(.055,.012,6,16),crystal);
        handle.position.set(u+dx+.077,y+.12,z-.16);scene.add(handle);
      }
    }
  });
}
