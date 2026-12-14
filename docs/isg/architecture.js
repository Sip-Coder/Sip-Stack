'use strict';
function gardnerSite(){
// The axes follow the Gardner visitor map. +x is towards the Fenway, +z towards Evans Way.
// Plan outlines use the published map proportions. The conversion to metres and heights are estimates.
const floors=[0,4.5,10.55], titles=['First floor','Second floor','Third floor'];
const places=[],rooms=new Map(),connections=[];
function place(id,l,x1,z1,x2,z2,color,name,note,heading=0){
 const guide=GUIDES[id];
 const r={id,l,x1,z1,x2,z2,x:(x1+x2)/2,z:(z1+z2)/2,y:l<0?5.4:floors[l],w:x2-x1,d:z2-z1,color,
  name:name||guide.name,note,heading,guide,doors:[[],[],[],[]],items:[],solids:[],next:[]};
 places.push(r);rooms.set(id,r);return r
}
const at=id=>rooms.get(id);
place(40,0,-87,26,45,84,0x637852,"Evans Way Park","The Fenway as it might look in early October. Cross Evans Way to Renzo Piano’s glass entrance or turn back toward the willow.");
place(41,0,-65,17,-39,26,0xded9c8,"New Wing · Lobby","The museum moved its public entrance to 25 Evans Way in 2012. Look up at the meeting of copper, glass and steel.");
place(42,0,-65,6,-55,17,0xe3dccc,"Museum Store","Books and decorative objects recall the collections inside the Palace.");
place(43,0,-47,6,-39,17,0xe1dfd3,"Living Room","A pause before the galleries, with books and seats facing the gardens.");
place(44,0,-55,6,-47,17,0xe8e5d9,"Main Stair","The New Wing’s glass circulation space connects the visitor amenities and upper galleries.");
place(45,0,-65,-10,-55,6,0xdcdbcd,"Studio","A work space for making art, with broad tables and natural light.");
place(46,0,-55,-10,-39,6,0xd7d8c9,"Café G","The café looks out over the gardens. Continue east to the passage through the trees.");
place(47,0,-39,8,-24.4,12,0xc9d8ce,"Glass Walkway","Two buildings, more than a century apart. Follow the glazed link into the Palace.",Math.PI/2);
place(48,0,-39,12,-13,24.5,0x697e4b,"Jordan Garden","The modern link runs between garden spaces. Look back at the copper-clad pavilions.",-Math.PI/2);
place(49,0,-24.4,7.9,-11.4,12,0xcaba94,"Palace Entrance","The low passage opens onto an indoor garden. Notice the change from glass and steel to brick and carved stone.",Math.PI/2);
place(6,0,-11.4,7.9,11.4,12,0xc2a378,"East Cloister","A Roman mosaic lies between four tree ferns. The brick arcades frame a different garden as the seasons change.");
place(3,0,-11.4,-8,11.4,7.9,0xddaf92,null,"Walk between the arches to the mosaic and look up at the hanging nasturtiums. This virtual walk includes the planted court.");
place(50,0,11.4,-8,15.5,12,0xd0b98e,"North Cloister","Look between the carved capitals towards the double stairs. Stone fragments and sarcophagi line the walk.",-Math.PI/2);
place(51,0,-11.4,-12.6,11.4,-8,0xb9a17f,"West Cloister","Stone benches under the vaults offer a view of the opposite balconies. The Palace stairs rise from this side.",Math.PI);
place(52,0,-15.6,-8,-11.4,7.9,0xd8b583,"South arcade","A shaded turn below the grand return stairs.",Math.PI/2);
place(24,0,-24.4,-12.6,-11.4,-8,0x998468,null,"The old Worthington Street entrance faced today’s Palace Road. Wood carvings recall Isabella’s travels in Asia.");
place(53,0,-24.4,-8,-15.6,7.9,0xc8ac8b,"Rear Hall","A transition between the historic domestic entrance and the cloister.");
place(11,0,11.4,-12.6,24.4,-8,0xd6c29e,"Main Entrance Passage","The Palace originally welcomed visitors from the Fenway side. Today the public arrives through the New Wing.",Math.PI/2);
place(10,0,15.5,-8,24.4,-2.8,0xb89667,null,"Dodge Macknight’s watercolors share the room with works by Gardner’s circle. Find Paul Manship’s Diana on the west wall.");
place(22,0,15.5,-2.8,24.4,.6,0xb59a70,null,"A compact room tucked next to the Macknight Room. Its arrangement here is interpretive.",Math.PI/2);
place(0,0,15.5,.6,24.4,12,0x49677b,null,"A low ceiling, blue fabric and intimate alcoves set off the work of Gardner’s friends.");
place(54,0,15.5,12,24.4,16.8,0xbcb49f,"Fenway Gallery","A space for changing exhibitions. This virtual selection pairs artists in Gardner’s circle with views of her home and garden.");
place(25,0,15.5,16.8,24.4,21.6,0xc9963c,null,"Marigold walls set a warm background for portraits, pastels and watercolors.");
place(17,0,-11.4,12,15.5,18.1,0x785338,null,"John Singer Sargent’s El Jaleo fills the far end of a procession of tiles and carved stone.",-Math.PI/2);
place(16,0,11.4,18.1,15.5,21.6,0x90673d,null,"A wrought-iron screen frames a small commemorative altar at the end of the Spanish Cloister.",Math.PI);
place(2,0,-11.4,18.1,11.4,21.6,0xb1a07c,null,"Windows facing the Monk’s Garden bring daylight to the Buddhist sculpture.",Math.PI/2);
place(55,0,-13,21.6,16.5,38,0x687747,"Monk’s Garden","A winding garden walk beneath a mixed canopy, beside the Chinese Loggia.",Math.PI);
place(14,1,-11.4,-12.6,11.4,-8,0x40678b,"Second Floor Stairhall","Bardini blue walls and Flemish tapestries announce the second floor.",Math.PI/2);
place(5,1,11.4,-12.6,24.4,-4.8,0x817851,null,"Gold grounds, early Italian panels and fragments of fresco draw the eye across the walls.");
place(12,1,11.4,-4.8,24.4,7.9,0x862f33,null,"Red damask fragments form a patchwork behind Renaissance painting and ancient sculpture.");
place(15,1,11.4,7.9,24.4,12.8,0x82624a,null,"Drawings, books and family portraits bring a more intimate scale to this passage.",Math.PI/2);
place(8,1,11.4,12.8,24.4,21.6,0x80704b,null,"Look for gilt curves and garden scenes woven into the wall hangings.");
place(18,1,-24.4,7.9,11.4,21.6,0x665642,null,"The former concert hall has timber beams, broad tapestries, red hangings and a fireplace below Saint Michael.",-Math.PI/2);
place(13,1,-24.4,3.8,-11.4,7.9,0x664734,null,"Lacquer, painted screens and East Asian architectural fragments lead towards the Dutch Room.");
place(4,1,-24.4,-12.6,-11.4,3.8,0x46746c,null,"Rembrandt’s early self-portrait remains here. Empty frames mark works taken in 1990.",Math.PI/2);
place(20,2,-11.4,-12.6,11.4,-8,0x406794,"Third Floor Stairhall","Carved fragments and sculpture punctuate another deep blue landing.",Math.PI/2);
place(23,2,11.4,-12.6,24.4,-5,0x885432,null,"Look up at The Coronation of Hebe within a gilded coffered ceiling. Stamped leather and Venetian views line the room.");
place(21,2,11.4,-5,24.4,7.9,0x824336,null,"Titian’s Europa hangs among elaborate textiles and Rococo furniture.",Math.PI);
place(9,2,-17.4,7.9,24.4,12.8,0x846747,null,"Art, books, letters and keepsakes stretch along the east side of the Palace towards the Chapel.",-Math.PI/2);
place(1,2,-24.4,7.9,-17.4,12.8,0x675446,null,"A Gothic window from Soissons Cathedral rises over the consecrated altar at the south end of the Long Gallery.",-Math.PI/2);
place(19,2,-24.4,3.8,-11.4,7.9,0x724334,null,"Painted screens and lacquer make this passage a gallery in its own right.");
place(7,2,-24.4,-12.6,-11.4,3.8,0x615440,null,"Closed to the public in Gardner’s lifetime, the Gothic Room holds Sargent’s portrait of Isabella.");
place(56,-1,-65,4,-55,22,0xe3e4de,"New Wing · Upper Landing","The contemporary galleries and performance space are reached from the New Wing.",Math.PI/2);
place(57,-1,-55,10,-39,22,0xd8d7d1,"Hostetter Gallery","Birds, plants and changing seasons in East Asian art. This selection from the Gardner collection is curated for the virtual tour.");
place(58,-1,-55,-10,-39,6,0x996643,"Calderwood Hall","Balconies rise around a central performance floor in the intimate, vertically arranged concert hall.",Math.PI);
function connect(a,b,c,w=2.05){
 const r=at(a),s=at(b);let j;
 if(Math.abs(r.x2-s.x1)<.01)j=0;else if(Math.abs(r.z2-s.z1)<.01)j=1;
 else if(Math.abs(s.x2-r.x1)<.01)j=2;else if(Math.abs(s.z2-r.z1)<.01)j=3;else throw Error('Missing edge '+a+' '+b);
 const x=j%2?c:j===0?r.x2:r.x1,z=j%2?(j===1?r.z2:r.z1):c;
 const p={a,b,x,z,w,c};r.doors[j].push(p);s.doors[(j+2)%4].push(p);connections.push(p);r.next.push(b);s.next.push(a)
}
// Openings, in north / east / south / west order. Garden and landing views have their own camera stops.
[
 [40,41,-52,4],[41,42,-59,3.5],[41,44,-51,5],[41,43,-43,3.4],[42,44,11,3],[43,44,10,3.2],[42,45,-59],[44,46,-51,3],[45,46,-1,3],[43,46,-43,3],[43,47,10,3.4],[47,49,10,3.1],[47,48,-33,2],[46,45,3,1.6],
 [49,6,10,2.8],[49,53,-20],[53,24,-20],[53,52,4],[52,24,-13.5,2.7],[24,51,-10,3.2],[52,49,-13.5,3],[51,11,-10,3.1],[11,50,13.4,3],[50,10,-5.5],[50,22,-1],[50,0,4],[10,22,19.8,1.4],[22,0,19.8,1.5],[50,6,10,3.4],[50,17,13.5,3],[0,54,21],[54,25,20.2],[25,17,17.48,1.08],[17,16,13.5,1.8],[17,2,0,2],[2,55,0],[6,17,0,2.6],
 [14,5,-10.1],[5,12,18.5],[12,15,18.6],[15,8,18.6],[8,18,19],[15,18,10.2],[18,13,-19],[13,4,-17.8],[4,14,-10.1],
 [20,23,-10.1],[23,21,18.6],[21,9,18.5],[9,1,10.2],[9,19,-14.6],[19,7,-17.6],[7,20,-10.1],
 [56,57,14,3],[56,58,5,1.7]
].forEach(a=>connect(...a));
const stops=[40,41,42,44,56,57,58,45,46,43,48,47,49,6,3,50,10,22,0,54,25,17,16,2,55,52,53,24,11,51,14,5,12,15,8,18,13,4,20,23,21,9,1,19,7];
const wallNames=['North','East','South','West'];
function side(r,j){
 const center=[r.x2,r.z2,r.x1,r.z1][j],along=j%2?r.x:r.z;
 const span=j%2?r.w:r.d,yaw=[-Math.PI/2,Math.PI,Math.PI/2,0][j];
 const dx=Math.sin(yaw),dz=Math.cos(yaw);
 return {span,yaw,point:(u,inset=0)=>[(j%2?along:center)+u*dz+inset*dx,(j%2?center:along)-u*dx+inset*dz],
 cuts:r.doors[j].map(p=>((p.c-along)*(j===1||j===2?-1:1))).map((x,i)=>[x,r.doors[j][i].w]).sort((a,b)=>a[0]-b[0])}
}

// Reusable, instanced architectural details. All coordinates are metres.
function build(T,world,paintings){
 const {PI,sin,cos,max,min,abs,pow}=Math,tau=PI*2;
 let seed=37825;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=list=>list[Math.floor(rng()*list.length)];
 const V=(...a)=>new T.Vector3(...a);
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.82,...props});
 const basic=(color,props={})=>new T.MeshBasicMaterial({color,...props});
 // Baked tile textures. The same canvas is reused by all rooms with that finish.
 function pattern(type){
  const c=document.createElement('canvas'),size=512;c.width=c.height=size;const g=c.getContext('2d');
  const rand=()=>rng(),warm=(a)=>'rgba(66,34,12,'+a+')';
  g.fillStyle='#fffaf3';g.fillRect(0,0,size,size);
  function stroke(x,y,w,h,a,l=1){
   g.strokeStyle=a;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+.26*w,y+.33*h+rand()*2,x+.77*w,y+.85*h-1,x+w,y+h);g.stroke()
  }
  if(type==='wood'){
   for(let i=0;i<11;i++){
    const y=i*512/11,d=512/11;
    for(let j=-1;j<2;j++){
     const x=j*334+i*191%334;
     const wash=g.createLinearGradient(0,y,0,y+d),v=rand()*.177;
     wash.addColorStop(0,warm(.08+v));wash.addColorStop(.09,warm(.013+v));wash.addColorStop(.76,warm(.02+v));wash.addColorStop(1,warm(.095+v));
     g.fillStyle=wash;g.fillRect(x,y,334,d);
     g.strokeStyle='#372415';g.lineWidth=1.44;g.strokeRect(x,y,334,d);
     g.strokeStyle='#fff2d6';g.lineWidth=1;g.strokeRect(x+1.35,y+1.35,331,d-2.7);
     const knots=x+rand()*272,mid=y+rand()*22+10;
     for(let k=0;k<72;k++){
      const v=y+d*rand(),a=rand()*.204;
      g.beginPath();g.moveTo(x+2,v);g.bezierCurveTo(knots-50,v,(knots+30),v+6*Math.sin((v-mid)*.16),x+331,v);
      g.strokeStyle=warm(a);g.lineWidth=.3+rand()*1.3;g.stroke()
     }
     if(i%2===0)for(let k=0;k<6;k++){
      g.beginPath();g.ellipse(knots,mid,3+k*4,1+k*.76,.02,0,tau);g.strokeStyle=warm(.3-k*.043);g.stroke()
     }
    }
   }
  }
  if(type==='stone'||type==='brick'){
   const isBrick=type==='brick',n=isBrick?30:5,H=size/n,W=size/(isBrick?10:5);
   g.fillStyle=isBrick?'#e3d5b8':'#81705b';g.fillRect(0,0,size,size);
   for(let i=0;i<n;i++)for(let j=-1;j<size/W;j++){
    const x=W*(j+(i%2&&isBrick?.5:0)),y=i*H;
    const m=g.createLinearGradient(x,y,x+W*.85,y+H),d=rand()*.14;
    m.addColorStop(0,'hsl(32,40%,'+(99-d*100)+'%)');m.addColorStop(1,'hsl(32,27%,'+(93-d*96)+'%)');g.fillStyle=m;g.fillRect(x+1,y+1,W-2,H-2);
    g.strokeStyle=warm(.39);g.lineWidth=1.1;g.strokeRect(x+1,y+1,W-2,H-2);
    stroke(x+1,y+1,W-2,0,'#fff8e7');
    if(!isBrick)for(let k=0;k<19;k++)stroke(x+rand()*40,y+rand()*66,23+rand()*38,rand()*20-7,warm(rand()*.079),rand()*1.45)
   }
  }
  if(type==='silk'){
   g.save();g.translate(0,0);
   for(let x=0;x<=512;x+=64)for(let y=(x/64%2)*64;y<580;y+=128){
    g.save();g.translate(x,y);
    g.fillStyle=warm(.29);g.strokeStyle='#a47b45';g.lineWidth=1.4;
    for(const dir of [-1,1]){
     g.scale(dir,1);
     g.beginPath();g.moveTo(0,-54);g.bezierCurveTo(1,-29,36,-35,36,-7);g.bezierCurveTo(37,15,11,10,20,-3);g.bezierCurveTo(30,-12,35,2,25,2);g.stroke();
     for(let i=0;i<5;i++){
      g.beginPath();g.ellipse(8+16*sin(i*.62),i*10-26,4.6,9,.87-i*.41,0,tau);g.fill()
     }
     g.beginPath();g.moveTo(0,52);g.bezierCurveTo(4,19,44,15,46,25);g.quadraticCurveTo(41,39,25,33);g.quadraticCurveTo(8,39,0,56);g.fill();g.stroke();
     g.scale(dir,1)
    }
    for(let i=0;i<8;i++){g.rotate(PI/4);g.beginPath();g.ellipse(0,9,2.7,6.1,0,0,tau);g.fill()}
    g.beginPath();g.ellipse(0,0,2,3,0,0,tau);g.fill();g.restore()
   }g.restore()
  }
  for(let i=0;i<1720;i++){
   const x=rand()*512,y=rand()*512,b=type==='plaster'?26:9;
   g.fillStyle=warm(rand()*(type==='plaster'?.046:.032));
   g.beginPath();g.ellipse(x,y,1+rand()*b,1+rand()*b,.81,0,tau);g.fill()
  }
  const px=g.getImageData(0,0,size,size);
  for(let i=0;i<px.data.length;i+=4){
   const n=(rand()-.49)*(type==='plaster'?33:27)-(type==='silk'&&i%8===0?9:0);
   for(let j=0;j<3;j++)px.data[i+j]+=n
  }g.putImageData(px,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const stone=pattern('stone'),timber=pattern('wood'),linen=pattern('silk'),brick=pattern('brick'),plaster=pattern('plaster');
 const ivory=mat(0xf0d9b0),sand=mat(0xcda779),rose=mat(0xe8b29b,{map:plaster}),umber=mat(0x43271c),wood=mat(0x995930,{map:timber}),oak=mat(0x67412a,{map:timber}),
  gilt=mat(0xf0b659,{metalness:.59,roughness:.32}),brass=mat(0xb5742b,{metalness:.46,roughness:.43}),iron=mat(0x302c29),bronze=mat(0x78543b,{roughness:.33,metalness:.32}),
  white=mat(0xffefd2),dark=mat(0x1b2122),lamp=basic(0xffe1a3),sky=basic(0xcadfe5),glass=mat(0x8ec7d5,{transparent:true,opacity:.16,roughness:.12,depthWrite:false,side:T.DoubleSide}),
  green=mat(0x315d43),leaf=mat(0x699345),grass=mat(0x77954d),moss=mat(0x40652e),pot=mat(0xab5530),red=mat(0x8b2424),royal=mat(0x26535f),ochre=mat(0xdf8b2d),clay=mat(0xb66546,{map:brick}),
  amber=mat(0xfbbc30),orange=mat(0xee581f),mist=mat(0x7daca9),drape=mat(0x762c3a,{map:linen});
 const C=new Map(),solid=v=>{if(typeof v!=='number')return v;if(!C.has(v))C.set(v,mat(v));return C.get(v)};
 const cube=new T.BoxGeometry(1,1,1),pillar=new T.CylinderGeometry(1,1,1,9),ball=new T.SphereGeometry(1,12,8),low=new T.IcosahedronGeometry(1,0),orbGeo=new T.IcosahedronGeometry(1,1),cone=new T.CylinderGeometry(.07,1,1,10),ring=new T.TorusGeometry(1,.105,6,24),round=new T.TorusGeometry(1,.063,6,24,PI),disc=new T.CircleGeometry(1,24);
 const cache=new Map(),batches=new Map(),temp=new T.Object3D(),axis=V(0,1,0),frame=new T.Object3D(),exhibits=[],nodes=[],sections=new Map();
 const worldXf=new T.Matrix4(),I=new T.Matrix4();let xf=I,layer='outside',direct=null;
 function section(id){layer=id;if(!sections.has(id)){const group=new T.Group();group.name=String(id);sections.set(id,group);world.add(group)}}
 let recording=null;
 section('outside');
 function local(x,y,z,a,fn,scale=1,rx=0,rz=0){
  const old=xf;frame.position.set(x,y,z);frame.rotation.set(rx,a,rz,'YXZ');frame.scale.setScalar(scale);frame.updateMatrix();
  xf=old.clone().multiply(frame.matrix);fn();xf=old
 }
 function put(geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,q){
  m=solid(m);
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');if(q)temp.quaternion.copy(q);
  temp.scale.set(sx,sy,sz);temp.updateMatrix();
  worldXf.multiplyMatrices(xf,temp.matrix);
  if(direct){const mesh=new T.Mesh(geo,m);mesh.matrix.copy(worldXf);mesh.matrixAutoUpdate=false;direct.add(mesh);return}
  if(recording?.studioOnly){recording.push([geo,m,worldXf.clone()]);return}
  const id=layer+'/'+geo.id+'/'+m.id;
  if(!batches.has(id))batches.set(id,{geo,m,layer,transforms:[]});
  const transform=worldXf.clone();
  if(recording&&m!==shade)recording.push([geo,m,transform]);
  batches.get(id).transforms.push(transform)
 }
 function flush(){
  batches.forEach(({geo,m,layer,transforms})=>{
   const mesh=transforms.length===1?new T.Mesh(geo,m):new T.InstancedMesh(geo,m,transforms.length);
   if(mesh.isInstancedMesh)transforms.forEach((a,i)=>mesh.setMatrixAt(i,a));else{mesh.matrix.copy(transforms[0]);mesh.matrixAutoUpdate=false}
   mesh.castShadow=(layer==='outside'||layer==='court')&&!m.transparent&&transforms.length<1250;
   mesh.receiveShadow=layer==='outside'||layer==='court'||typeof layer==='number';sections.get(layer).add(mesh)
  });batches.clear()
 }
 const box=(x,y,z,w,h,d,m,ry=0,rz=0,rx=0)=>put(cube,m,x,y,z,w,h,d,rx,ry,rz);
 const sphere=(x,y,z,a,b,c,m,rz=0,rx=0,ry=0)=>put(ball,m,x,y,z,a,b,c,rx,ry,rz);
 const cyl=(x,y,z,r,h,m,rx=0,rz=0)=>put(pillar,m,x,y,z,r,h,r,rx,0,rz);
 const donut=(x,y,z,r,m,rx=0,ry=0)=>put(ring,m,x,y,z,r,r,r,rx,ry);
 const rod=(p,q,r,m,g=pillar,endScale=1)=>{
  const u=V(...p),v=V(...q),d=v.clone().sub(u),h=d.length();if(h<.00001)return;
  u.lerp(v,.5);put(g,m,u.x,u.y,u.z,r,h,r*endScale,0,0,0,new T.Quaternion().setFromUnitVectors(axis,d.normalize()))
 };
 const line=(points,r,m)=>{for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m)};
 const arc=(x,y,z,rx,ry,a,b,m,r=.04,n=15)=>{const pts=[];for(let i=0;i<=n;i++){let t=a+(b-a)*i/n;pts.push([x+rx*cos(t),y+ry*sin(t),z])}line(pts,r,m)};
 function shape(vertices,m,x,y,z,d=0){
  const s=new T.Shape();s.moveTo(...vertices[0]);vertices.slice(1).forEach(p=>s.lineTo(...p));s.closePath();
  const key=JSON.stringify([vertices,d]);
  if(!cache.has(key))cache.set(key,d?new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}):new T.ShapeGeometry(s));
  put(cache.get(key),m,x,y,z,1,1,1)
 }
 const shadowTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),v=g.createRadialGradient(48,48,0,48,48,48);v.addColorStop(0,'rgba(31,18,8,0.55)');v.addColorStop(.58,'rgba(32,18,10,.26)');v.addColorStop(1,'rgba(24,10,9,0)');g.fillStyle=v;g.fillRect(0,0,96,96);return new T.CanvasTexture(c)})();
 const shade=basic(0xffffff,{map:shadowTexture,transparent:true,depthWrite:false}),plane=new T.PlaneGeometry();
 function shadow(x,z,w,d,y=.018){put(plane,shade,x,y,z,w,d,1,-PI/2)}
 function tiled(x,y,z,w,h,d,color,map=stone,s=2){
  const t=map.clone();t.repeat.set(w/s,(h>d?h:d)/s);t.needsUpdate=true;
  box(x,y,z,w,h,d,mat(color,{map:t,bumpMap:t,bumpScale:map===timber?.0022:map===linen?.0014:.004,roughness:h<.17&&map===timber?.39:map===stone?.58:.86}))
 }
 function vase(x,y,z,r,m=ivory){
  cyl(x,y+.11*r,z,.75*r,.22*r,m);cyl(x,y+.45*r,z,.39*r,.62*r,m);
  sphere(x,y+1.25*r,z,r,.9*r,r,m);cyl(x,y+2*r,z,.73*r,.36*r,m);cyl(x,y+2.18*r,z,.86*r,.13*r,m)
 }
 function column(x,z,h,r=.145,m=ivory){
  cyl(x,h/2,z,r,h-.12,m);
  for(const [y,k] of [[.13,1.42],[.23,1.21],[h-.42,1.13],[h-.15,1.56]])cyl(x,y,z,r*k,.094,m);
  box(x,.06,z,r*3.4,.12,r*3.4,m);box(x,h-.06,z,r*3.4,.12,r*3.4,m);
  for(let j=0;j<7;j++){let a=tau*j/7;put(orbGeo,m,x+r*cos(a),h-.25,z+r*sin(a),r*.5,.16,r*.51,-.45*sin(a),0,.45*cos(a))}
 }
 function pedestal(x,z,h=.96,r=.31,m=ivory){
  box(x,h*.5,z,r*1.53,h,r*1.53,m);
  for(const y of [.06,h-.075])box(x,y,z,r*2,.12,r*2,m);shadow(x,z,2.9*r,2.9*r)
 }
 function edge(x,y,z,w,h,thick,d,m){
  for(const sign of [-1,1]){
   box(x,y+sign*h/2,z,w+thick,thick,d,m);
   box(x+sign*w/2,y,z,thick,h,d,m)
  }
 }
 function bench(x,y,z,w,m=wood,high=.46){
  box(x,y+high,z,w,.09,.56,m);shadow(x,z,w+.25,1,y+.015);
  for(const t of [-1,1])for(const a of [-1,1]){
   cyl(x+t*w*.39,y+high/2,z+a*.2,.045,high,m);sphere(x+t*w*.39,y+high*.56,z+a*.2,.074,.09,.074,m)
  }
 }
 function fixture(h){
  const b=h-.95;cyl(0,h-.36,0,.016,.72,brass);
  sphere(0,b+.11,0,.115,.23,.115,brass);donut(0,b,0,.39,brass,PI/2);
  for(let j=0;j<8;j++){
   const v=tau*j/8,x=.446*cos(v),z=.446*sin(v);
   line([[0,b-.108,0],[.53*x,b-.141,.53*z],[x,b-.06,z],[x,b+.01,z]],.017,brass);
   cyl(x,b+.02,z,.072,.018,gilt);cyl(x,b+.123,z,.029,.204,ivory);
   sphere(x,b+.251,z,.033,.067,.033,lamp);
   for(let i=0;i<4;i++)put(orbGeo,gilt,.87*x,b-.037-i*.04,.87*z,.014,.024,.015);
   put(orbGeo,white,.87*x,b-.21,.87*z,.029,.059,.029)
  }
  put(orbGeo,gilt,0,b-.222,0,.061,.114,.061)
 }
 function easelLight(x,y,z,color,power,range){const l=new T.PointLight(color,power,range,1.5);l.position.set(x,y,z);world.add(l);nodes.push(l)}

// Historic court and central mosaic at ground level.
const courtWall=(id,j)=>({6:3,50:2,51:1,52:0,4:0,13:0,14:1,5:2,12:2,18:3,7:0,19:0,20:1,9:3,23:2,21:2,0:2}[id]===j&&id!==0);
const vineLeaf=mat(0x397346,{side:T.DoubleSide}),lime=mat(0x85ab4c,{side:T.DoubleSide});
// A botanical leaf with a raised central fold and a curling tip.
function bladeShape(round=false){
 const verts=[],uv=[],faces=[];
 for(let i=0;i<9;i++)for(let j=-1;j<=1;j++){
  const t=i/8,s=Math.pow(Math.sin(PI*t),round?.53:.82),k=i*3+j+1;
  verts.push(j*s,Math.sin(PI*t)*.55-.85*t*t-.41*Math.abs(j)*s,t*2-1);uv.push((j+1)*.5,t);
  if(i<8&&j<1)faces.push(k,k+3,k+1,k+1,k+3,k+4)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();return g
}
const blades=bladeShape(),petals=bladeShape(true);
const arum=[0x274b23,0x4e812a,0x749438,0x305634,0x718c26].map(c=>mat(c,{side:T.DoubleSide,roughness:.57}));
const corollas=[0xf45a13,0xff9f1f,0xe94116,0xffffec,0x9a78d7].map(c=>mat(c,{side:T.DoubleSide,roughness:.64}));
function foliage(x,y,z,size,count){
 for(let j=0;j<count;j++){
  const t=j*2.4,u=.54+.46*sin(j*4.98+x),h=size*(.25+u*.38),d=size*(.48-u*.13);
  put(blades,arum[j%5],x+d*sin(t),y+h*.65,z+d*cos(t),size*.117,size*.21,size*.518,-.18-u,t,.21*sin(j))
 }
}
function peltate(){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.beginPath();g.arc(64,64,62,0,tau);g.fillStyle='#5c8534';g.fill();
 for(let i=0;i<11;i++){
  const t=i*.571;
  g.fillStyle=i%2?'#89a84b':'#719b49';g.beginPath();g.moveTo(62,78);g.arc(64,64,62,t,t+.564);g.closePath();g.fill();
  g.strokeStyle='#d5d68b';g.lineWidth=1.38;g.beginPath();g.moveTo(62,78);g.lineTo(64+cos(t)*60,64+sin(t)*60);g.stroke()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return mat(0xd0df9e,{map,side:T.DoubleSide,alphaTest:.42})
}
const roundLeaf=peltate();
function frond(x,y,z,angle,len,lift,m){
 const points=[];
 for(let j=0;j<=6;j++){
  let f=j/6;points.push([x+len*f*cos(angle),y+lift*sin(f*PI*.82)-.36*f*f,z+len*f*sin(angle)])
 }
 line(points,.012,m);
 for(let j=1;j<=22;j++){
  const t=j/23,k=Math.floor(t*6),p=V(...points[k]).lerp(V(...points[k+1]),t*6-k),r=len*.13*pow(sin(PI*t),.6);
  for(let side of [-1,1]){
   const a=angle+side*1.1;
   put(blades,arum[(j+side+1)%4],p.x+r*.78*cos(a),p.y,p.z+r*.78*sin(a),.043,.066,r,-.12,PI/2-a,.24*side)
  }
 }
}
function fern(x,z,h){
 cyl(x,h/2,z,.092,h,oak);for(let j=0;j<15;j++)cyl(x,.08+j*h/15,z,.108,.039,wood);
 for(let j=0;j<14;j++)frond(x,h,z,j*2.4,1.35+rng()*.85,.36+rng()*.67,pick([leaf,green,moss]))
}
function bloom(x,y,z,r,m){
 const t=y>3?.941:.27,face=m===white?3:m===amber?1:m===orange?(sin(x*41+z)<-.5?2:0):4;
 local(x,y,z,sin(x+y*11)*.48,()=>{
  for(let j=0;j<5;j++){const a=j*tau/5;put(petals,corollas[face],r*.54*cos(a),.013,r*.54*sin(a),.56*r,.47*r,.776*r,-.6,PI/2-a,.15)}
  put(low,amber,0,.031,0,.34*r,.414*r,.318*r)
 },1,t)
}
function cluster(x,z,h,m,y=0){
 for(let j=0;j<11;j++){
  const a=j*2.39,v=h*(.48+rng()*.48);
  put(blades,arum[j%5],x+.34*v*cos(a),y+.37*v,z+.34*v*sin(a),.131*v,.126*v,.55*v,-.75,PI/2-a,.32)
 }
 for(let i=0;i<5;i++){
  let a=i*2.4,dx=x+h*.21*cos(a),dz=z+h*.21*sin(a),H=y+h*(.75+.28*rng());
  rod([x,y,z],[dx,H,dz],.009,moss);bloom(dx,H,dz,.076,m)
 }
}
function fall(x,z,h){
 for(let i=0;i<10;i++){
  const len=2.35+rng()*3.45;
  let p=[x-.56+i*.125,h,z];const m=pick([green,leaf,moss]);
  for(let j=0;j<26;j++){
   const q=[x-.56+i*.125+.08*sin(j*.48+i),h-(j+1)*len/26,z+.11*cos(i+j*.42)];
   rod(p,q,.013,m);p=q;
   put(plane,roundLeaf,q[0]+.08*sin(j),q[1],q[2],.194,.198,1,-.55+.37*sin(j*2),.88*sin(i+2*j),j*2.82);
   if(rng()>.45)bloom(q[0]+.11*cos(j),q[1],q[2]+.093*sin(j),.069,pick([orange,orange,amber]))
  }
 }
}
const patioPane=mat(0x2a2421,{metalness:.16,roughness:.34});
function quatrefoil(x,y,z,r){
 cyl(x,y,z,r,.06,ivory,PI/2);cyl(x,y,z+.03,r*.74,.03,iron,PI/2);
 for(let i=0;i<4;i++)donut(x+cos(i*PI/2)*r*.327,y+sin(i*PI/2)*r*.327,z+.051,r*.327,ivory);
 donut(x,y,z+.035,r*.811,sand)
}
function lancet(x,b,w,h,rail=true){
 const r=w*.5,sy=b+h-.94*r;
 box(x,(b+sy)/2,0,w,sy-b,.12,patioPane);
 for(let i=-1;i<=1;i++)box(x+i*w*.25,(b+sy)/2,.07,.021,sy-b,.027,iron);
 for(let i=1;i<=5;i++)box(x,b+(sy-b)*i/5,.072,w,.026,.027,iron);
 box(x,b+.21,.084,w,.126,.06,umber);
 const path=[[-r,0]];
 for(let i=0;i<=24;i++){const t=i/24;path.push([r*(2*t-1),r*(.7*sin(PI*t)+.24*(1-abs(2*t-1))+.105*sin(5*t*PI))])}
 shape(path,dark,x,sy,-.04,.096);
 for(const s of [-1,1]){
  column(x+s*r,.105,sy-b,.059,ivory); // translated by the opening’s sill
 }
 const curve=path.slice(1).map(([a,d])=>[x+a,sy+d,.105]);
 line(curve,.061,ivory);line(curve.map(p=>[p[0],p[1]+.12,.087]),.04,sand);
 box(x,b,.1,w+.24,.13,.31,ivory);
 if(rail){
  box(x,b+.69,.16,w,.09,.16,ivory);
  for(let j=0;j<6;j++){let u=x+r*(j-2.5)/3;cyl(u,b+.36,.16,.033,.65,ivory);sphere(u,b+.42,.16,.056,.135,.056,ivory)}
 }
}
function arcade(len,end,side){
 const n=end?5:7,w=len/n;
 for(let i=0;i<n;i++){
  let x=-len/2+(i+.5)*w,r=w*.5;
  const cornice=2.37;
  for(let j=0;j<11;j++){
   const a=j/11*PI,b=(j+1)/11*PI;
   shape([[r*cos(a),r*sin(a)],[r*cos(b),r*sin(b)],[r*cos(b),2.18],[r*cos(a),2.18]],rose,x,cornice,-.23,.46);
   for(let s of [-1,1])box(x+(r+.085)*cos((a+b)/2),cornice+(r+.085)*sin((a+b)/2),s*.238,.19,(r+.125)*.287,.078,clay,0,(a+b)/2)
  }
  if(i)for(let s of [-1,1]){if(!end&&side===1&&i===5&&s===-1)continue;column(x-r,.18*s,cornice,.123,i%2?ivory:sand);cyl(x-r,3.59,.275,.231,.13,ivory,PI/2);donut(x-r,3.59,.35,.14,sand)}
 }
 for(let k=0;k<3;k++){
  const b=[4.5,10.55,16.45][k],h=[6.05,5.9,5.06][k];
  box(0,b+h/2,-.36,len+.32,h,.44,rose);box(0,b+.08,.01,len,.22,.45,sand);
  const units=end?[[-.357*len,1],[0,k===1?2:3],[.357*len,1]]:[[-.392*len,1],[-.157*len,3],[.157*len,3],[.392*len,1]];
  for(const [x,count] of units){
   const width=count>1?1.4:1.47,base=b+.41,depth=.12;
   box(x,base+2.12,-.085,width*count+.42,4.53,.1,matTrim);
   for(let j=0;j<count;j++)local(x+(j-(count-1)/2)*width,base,depth,0,()=>lancet(0,0,width,3.81,k!==2));
   if(k<2){box(x,base-.12,.35,width*count+.49,.2,.88,ivory);for(let s of [-1,1])box(x+s*width*count*.38,base-.41,.18,.28,.51,.51,sand,0,0,-.4)}
   for(let j=1;j<count;j++)quatrefoil(x+(j-count*.5)*width,base+3.69,.176,.33);
   if(k===1&&(count===3||end))fall(x,.83,base+.46);
  }
 }
 for(let x=-len/2+.17;x<len/2;x+=.37)box(x,21.21,.1,.18,.21,.38,sand);
 box(0,21.52,-.07,len,.27,.81,ivory);
 for(let i=0;i<len-.5;i++)shape([[-.53,0],[0,.8],[.53,0]],sand,-len/2+i+.48,21.55,-.05,.15)
}
const matTrim=mat(0xe2bd9f,{map:plaster});
function statue(x,y,z,s,m=ivory){
 local(x,y,z,0,()=>{
  box(0,.04,0,.53,.08,.46,m);put(cone,m,.02,.64,0,.32,1.26,.24);
  sphere(.02,1.12,0,.195,.34,.137,m,.1);sphere(0,1.55,.02,.116,.154,.13,m);cyl(.01,1.41,0,.076,.15,m);
  sphere(.011,1.546,.141,.021,.044,.027,m);
  sphere(.021,1.477,.122,.033,.009,.008,sand);
  for(let k of [-1,1]){
   sphere(.044*k,1.572,.132,.023,.008,.013,sand);
   sphere(.046*k,1.589,.129,.036,.012,.012,m,-.19*k);
   sphere(.121*k,1.539,.027,.02,.033,.023,m);
   sphere(.082*k,1.156,.185,.047,.069,.049,m,-.67*k);
   for(let j=0;j<7;j++){let a=j*1.117;put(orbGeo,m,.094*k*cos(a),1.654+.028*sin(2*a),.032+.092*sin(a),.052,.055,.052)}
   rod([.165*k,1.28,0],[.236*k,1.04,.04],.072,m);rod([.236*k,1.04,.04],[.076*k,1.15,.173],.054,m);
   for(let j=0;j<5;j++){
    rod([.034*k*j,1.074,.115],[k*j*.054,.112,.214-j*.022],.033,m);
    rod([.159*k,1.34-j*.045,.091],[.04*k,1.21-j*.043,.162],.016,m)
   }}
 },s)
}
section('court');
tiled(0,-.076,0,22.8,.14,15.9,0x95846e,plaster);
for(const s of [-1,1]){
 local(0,0,s*7.96,s<0?0:PI,()=>arcade(22.8,false,s));
 local(s*11.4,0,0,-s*PI/2,()=>arcade(16,true,s));
 for(let i=0;i<6;i++)box(0,22.03+.42*i,s*(7.34-1.34*i),23.4,.056,1.41,glass,0,0,s*.304);
 for(let i=0;i<=24;i++)rod([-11.5+i*.96,21.8,s*8.26],[-11.5+i*.96,24.34,0],i%4?.025:.11,iron);
 for(let i=0;i<=7;i++)box(0,24.34-i*.36,s*1.17*i,23.35,.042,.051,iron);
}
box(0,24.38,0,23.7,.149,.17,iron);
for(const s of [-1,1]){
 for(const t of [-1,1]){
  box(s*5.78,.056,t*4.2,9.6,.16,5.71,grass);
  for(let i=0;i<31;i++){
   const z=1.57+5*rng(),x=1.18+9.17*rng();if(x<3.62&&z<3.58)continue;
   const h=rng()*.53+.31;
   foliage(s*x,.142,t*z,h*1.72,28);
   if(i%2)cluster(x*s,z*t,.51+rng()*.5,pick([orange,orange,amber,white,0x8b66af]),.28)
  }
  fern(3.72*s,3.37*t,3.8+rng()*1.4);
  for(let i=0;i<10;i++)frond(8.63*s,.78,5.41*t,i*2.4,1.14,1.46,green);
  vase(s*8.63,.07,5.41*t,.44,pot);
  for(let i=0;i<18;i++)foliage(s*(3.5+i*.375),.108,t*1.31,.414,9);
  for(let i=0;i<8;i++)cluster((1.26+i*1.27)*s,t*6.7,.59,pick([white,amber,orange]));
  vase(s*3.02,0,t*1.7,.35,ivory);cluster(s*3.02,t*1.7,.58,orange,.69)
 }
 if(s===1)pedestal(.23,4.4,1.03,.45);
 column(2.95,s*2.61,2.65,.109,white);
 for(let j=0;j<21;j++)sphere(2.95+.095*cos(j*.75),.235+.109*j,s*2.61+.095*sin(j*.75),.061,.083,.061,sand);
 for(let i=0;i<14;i++)box(10.21,.149*(i+1),s*(6.55-i*.348),2.23,.298*(i+1),.356,ivory);
 rod([9.08,.91,s*6.55],[9.08,4.97,s*1.94],.075,ivory);
 for(let i=0;i<14;i++)cyl(9.08,.55+i*.297,s*(6.55-i*.347),.049,.84,ivory);
 vase(8.68,.05,s*1.45,.32);foliage(8.68,.671,s*1.45,.874,24)
}
box(10.21,2.08,0,2.23,4.16,3.98,0xb59174);box(9,1.75,0,.23,2.83,2.37,sand);
box(9.1,4.85,0,.16,.15,4,ivory);for(let i=-6;i<=6;i++)cyl(9.1,4.49,i*.302,.06,.73,ivory);
box(8.68,.3,0,1.12,.48,3.6,ivory);box(8.68,.55,0,.95,.037,3.42,mist);
// A tessellated Gorgon head and guilloche border for the balcony view.
function gorgon(){
 const c=document.createElement('canvas');c.width=c.height=1024;
 const g=c.getContext('2d'),slate='#2c2a28',shell='#e4d3aa',umber='#7a5139',red='#9b462e';
 g.fillStyle=shell;g.fillRect(0,0,1024,1024);g.translate(512,512);
 function ellipse(x,y,w,h,m,r=0){g.fillStyle=m;g.beginPath();g.ellipse(x,y,w,h,r,0,tau);g.fill()}
 function path(m,l,...a){g.lineWidth=l;g.beginPath();g.strokeStyle=m;for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
 function circle(r,m,l){g.strokeStyle=m;g.lineWidth=l;g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
 for(let i=0;i<4;i++){
  for(let z of [360,371,476,492,501])path(slate,6,-z,z,z,z);
  for(let k=-5;k<=5;k++){
   const x=k*80;
   g.save();g.translate(x,423);circle(39,slate,12);circle(29,red,8);ellipse(0,0,11,11,slate);g.restore()
  }
  for(let j=-3;j<=3;j++){
   let y=j*81;path(slate,6,-339,y,-294,y+29,-339,y+58,-339,y)
  }
  g.rotate(PI/2)
 }
 for(let j=0;j<16;j++){
  g.rotate(tau/16);g.save();g.translate(0,224);
  circle(87,slate,21);circle(87,shell,12);circle(87,red,5);circle(73,slate,4);
  ellipse(0,0,10,21,umber);g.restore()
 }
 ellipse(0,0,165,165,shell);circle(169,slate,6);circle(158,red,8);
 for(let j=0;j<24;j++){
  g.rotate(tau/24);ellipse(0,99,34,41,slate,.71);ellipse(0,105,26,34,umber,.71);
  ellipse(5,115,16,20,red,.71);ellipse(11,117,10,9,slate)
 }
 g.save();g.rotate(-.12);ellipse(0,-3,79,104,slate);ellipse(0,4,71,96,'#b87248');
 ellipse(-5,7,64,85,'#d39d68');ellipse(-13,4,50,78,'#dbaf7f');
 for(const s of [-1,1]){
  path(slate,7,11*s,-14,25*s,-24,46*s,-22,58*s,-16);
  ellipse(32*s,-3,22,12,slate,-s*.17);ellipse(32*s,-2,18,8,shell,-s*.17);
  ellipse(30*s,-4,9,10,slate);ellipse(27*s,-7,2,3,shell);
  ellipse(46*s,27,16,12,'#b16a4e');path(umber,5,14*s,23,8*s,28,2*s,27);
  for(let i=0;i<5;i++)ellipse(s*(51-i*8),-42-i*9,39,12,i%2?slate:umber,-s*.77)
 }
 path(umber,6,6,-18,3,15,11,26);path(slate,6,-22,52,-6,46,1,49,8,46,22,52);
 ellipse(0,56,17,6,red);path(slate,8,-54,73,-19,104,19,104,49,78);g.restore();
 const px=g.getImageData(0,0,1024,1024);
 for(let y=0;y<1024;y+=5)for(let x=0;x<1024;x+=5){
  const i=(y*1024+x)*4,b=.81+.29*rng();
  g.fillStyle='rgb('+[px.data[i]*b,px.data[i+1]*b,px.data[i+2]*b].map(Math.round).join(',')+')';
  g.fillRect(x-512,y-512,4.42,4.49)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return mat(0xfff6e5,{map,bumpMap:map,bumpScale:.002})
}
tiled(0,.068,0,5.65,.2,5.65,0xe4d8bd,stone,.48);
const mosaicTile=gorgon();put(plane,mosaicTile,0,.171,0,5.61,5.61,1,-PI/2);


// April bedding around the four ferns.
for(const s of [-1,1])for(let k of [-1,1]){
 for(let i=0;i<25;i++){
  const x=s*(1.27+i*.366),z=k*(6.684+.32*sin(17*i)),h=.596+.252*rng();
  rod([x,.13,z],[x,h,z],.009,moss);
  for(let j=0;j<5;j++){
   const a=j*tau/5;
   put(low,i%4?orange:amber,x+.036*cos(a),h+.046,z+.036*sin(a),.043,.081,.033,.22*sin(a),0,-.22*cos(a))
  }
  put(blades,arum[i%4],x+.074,h*.614,z,.049,.033,.26,-1.13,1.57,-.474)
 }
 for(let i=0;i<5;i++)cluster(s*(5.12+i*.91),k*1.995,.71,i%2?0x7f62b3:0xf9e7c8,.312)
}


// Macknight Room, west wall 18. A sculptural study, not a scan of the casting.
const manship=manshipDiana(T);
function diana(){
 for(const [g,m] of manship)put(g,m,0,0,0,1,1,1)
}
const furnishing=macknightFurnishings(T);
function roomPiece(name){
 for(const [g,m] of furnishing(name))put(g,m,0,0,0,1,1,1)
}
// The live plane is slightly proud of the aged silver backing. The backing
// remains visible on the turntable and at the Light quality setting.
const mirror={panel:basic(0xecf2e0,{transparent:true,opacity:.84}),y:2.125,z:.17,w:1.156,h:1.656};
function consoleGroup(){
 // The top of the console and the bottom of the bronze share a datum.
 const top=.971;
 local(0,0,.55,0,()=>{
  specimen('10.3.17',()=>roomPiece('console'));
  shadow(0,0,1.96,1.07);
  for(const s of [-1,1])for(const t of [-1,1])shadow(s*.627,t*.21,.21,.135,.006)
 },top);
 shadow(0,.575,.81,.49,top+.002);
 local(0,top,.568,0,diana,.53);
 local(0,mirror.y-.95,mirror.z-.011,0,()=>{
  specimen('10.3.16',()=>roomPiece('mirror'));
  specimen('10.3.15',()=>roomPiece('brackets'))
 });
 put(plane,mirror.panel,0,mirror.y,mirror.z,mirror.w,mirror.h,1);
 specimen('10.3.19',()=>{
  const cord=mat(0x453e30,{roughness:.49,metalness:.48});
  arc(1.156,2.637,.18,.061,.067,0,PI,cord,.009,10);
  cyl(1.217,2.58,.18,.004,.131,cord);
  sphere(1.217,2.445,.18,.066,.085,.066,ivory,-.11)
 })
}
// Museum guide keys are room, wall index, and the actual printed object number.
const markers=new Map();
function record(r,k,e,j,u,y,d,w,h,kind){
 const [x,z]=side(r,j).point(u,d);
 const item={r,k,e,j,x,z,y:y+r.y,w,h,kind,angle:side(r,j).yaw};
 exhibits.push(item);r.items.push(item);markers.set(k,item);
 if(d>=.39&&y-h*.5<.24)r.solids.push([x,z,j%2?w*.5:.29,j%2?.29:w*.5]);
 return item
}
// Original schematic illustrations in place of unavailable images.
// These have a lozenge in the lower rail and are labelled in the collection browser.
const motifs=new Map();
function miniature(type,version){
 const id=type+version;if(motifs.has(id))return motifs.get(id);
 let random=1194+version*19+type.length*13;
 const roll=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[Math.floor(roll()*a.length)];
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d'),color=(a)=>g.fillStyle=a;
 const oval=(x,y,a,b,m,r=0)=>{color(m);g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()};
 const poly=(m,...p)=>{g.fillStyle=m;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
 const path=(m,w,...p)=>{g.beginPath();g.strokeStyle=m;g.lineWidth=w;for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
 const grad=(a,b)=>{const p=g.createLinearGradient(0,0,0,229);p.addColorStop(0,a);p.addColorStop(.68,b);p.addColorStop(1,'#372e1d');g.fillStyle=p;g.fillRect(0,0,256,256)};
 const border=(x,m,w)=>{g.lineWidth=w;g.strokeStyle=m;g.strokeRect(x,x,256-x*2,256-x*2)};
 function tree(x,y,h){
  path('#433725',h*.051,x,y,x-2,y-h);
  for(let j=0;j<120;j++){
   const a=j*2.4,d=roll()*.29*h;
   oval(x+cos(a)*d,y-h*.82+sin(a)*d*1.39,h*.085*roll()+2,1+roll()*h*.089,choice(['#435039','#70703b','#283728','#777437','#213a34','#38554a99','#968157aa']),a)
  }
 }
 function bust(x,y,scale,saint){
  g.save();g.translate(x,y);g.scale(scale*(version%2?1:-1),scale);
  if(saint){oval(0,-5,57,60,'#e1b554');oval(0,-5,54,57,'#8e5a27');oval(0,-5,53,56,'#cea353')}
  const coat=choice(['#612821','#252424','#243c46','#86412f','#31252b']);
  oval(-2,117,85,64,'#211916');oval(-7,116,78,63,coat);
  poly('#421f16',-31,25,18,12,22,66,-16,99,-38,61);
  poly('#b46c48',-20,28,15,18,13,63,-13,85,-25,53);
  oval(-5,-2,39,51,'#3a261b');oval(-20,-14,31,42,'#382218');
  for(let i=0;i<48;i++)oval(-22+26*cos(i),-8+42*sin(i),3+roll()*9,5+roll()*8,choice(['#453224','#221911','#392316']));
  oval(8,2,28,42,'#a45c38',.1);oval(15,4,20,36,'#dc9562',.1);
  poly('#f2b87a',31,-2,42,10,30,12);poly('#71391f',23,12,40,10,28,15);
  oval(-17,11,5,10,'#b77648');oval(13,-4,10,4,'#79412a',-.1);oval(17,-3,6,1.5,'#271915');
  oval(15,14,11,6,'#d77746',-.07);oval(25,23,8,1.8,'#843225',.06);
  poly('#d3b893',-27,51,-11,81,22,60,51,67,2,122,-46,61);
  poly('#372828',-46,62,-15,88,6,126,-43,96);
  for(let i=0;i<9;i++)oval(-1+i*.84,121+6*i,2.4,2.4,'#c59c65');
  g.restore()
 }
 function windowArt(){
  g.fillStyle='#141627';g.fillRect(0,0,256,256);
  for(let i=0;i<32;i++)for(let j=0;j<20;j++){
   const x=j*14-7*(i%2),y=i*8;
   poly(choice(['#1c3d7b','#294399','#3a6da1','#82282a','#a29055']),x,y-6,x+6,y,x,y+6,x-6,y)
  }
  for(let a=0;a<3;a++){
   const y=49+a*79;
   for(let j=0;j<4;j++){
    let x=128+cos(j*PI*.5)*37,v=y+sin(j*PI*.5)*17;
    oval(x,v,33,17,'#cab377');oval(x,v,30,15,'#1e2036');oval(x,v,26,13,'#922735')
   }
   oval(128,y,47,34,'#191729');oval(128,y,43,32,'#e0aa60');oval(128,y,41,30,'#2a5589');
   g.save();g.translate(128,y-10);g.scale(1,.59);bust(0,0,.34,true);g.restore()
  }
  for(let j=0;j<2;j++)for(let i=0;i<23;i++){
   const x=j?232:24;oval(x,i*12,11,6,'#121d35');oval(x,i*12,8,4,i%2?'#eeba6a':'#bc3825')
  }
  border(5,'#d1aa55',3);border(10,'#131729',4)
 }
 const cloth=type==='cloth';
 if(type==='glass')windowArt();
 else if(type==='brocade'){
  // Alternating warp and weft, with a pomegranate and leaf repeat.
  const shade=choice(['#65242a','#213b34','#60353d','#2c3a52','#916033','#452b2d']);
  const thread=choice(['#d6a85d','#dfc381','#baa768','#c4824a','#cfb783']);
  color(shade);g.fillRect(0,0,256,256);
  const d=choice([32,47,57,68]),floral=roll()>.4;
  for(let j=-1;j*d<299;j++)for(let i=-1;i*d<270;i++){
   g.save();g.translate(i*d+(j%2)*d*.5,j*d);g.scale(d/51,d/51);
   for(let s of [-1,1]){
    oval(12*s,3,12,3,thread,-.85*s);oval(13*s,4,9,1,shade,-.85*s);
    path(thread,1.2,0,24,s*3,12,s*10,-3,0,-17)
   }
   if(floral){oval(0,-6,7,10,thread);oval(0,-7,4,6,shade);oval(0,-7,1.8,3,thread)}
   else poly(thread,0,-19,6,-4,0,7,-6,-4);
   g.restore()
  }
  for(let y=0;y<256;y+=2)path('#13070844',.85,0,y,256,y);
  border(8,shade,12);border(3,thread,2);border(10,thread,1)
 }else{
  grad(choice(['#577685','#94a7aa','#7e8586','#ba8c75']),choice(['#f2ce97','#b7ba96','#dcbe9c']));
  for(let i=0;i<112;i++)oval(roll()*260,roll()*120,roll()*46,roll()*4,'#ffe2ac33');
  for(let j=0;j<3;j++){
   const a=[0,186];for(let i=0;i<=32;i++)a.push(i*8,93+j*24+17*sin(i*.31+j+version)+roll()*14);
   poly(['#808285','#716e5e','#525d46'][j],...a,256,181)
  }
  color('#5d797c');g.fillRect(0,166,256,64);
  for(let j=0;j<280;j++)oval(roll()*256,168+roll()*61,21*roll(),1,choice(['#ddbd8388','#f3efc880','#6863518a','#223f4c82']));
  for(let j=0;j<8;j++)tree((j%2?0:201)+roll()*55,169+roll()*42,roll()*106+24);
  poly('#404531',0,189,70,214,144,237,226,199,256,187,256,256,0,256);
  for(let j=0;j<68;j++)oval(roll()*256,222+roll()*33,16*roll(),4,choice(['#6b6234','#868341','#272c22']));
  if(cloth){
   for(const [d,m,w] of [[12,'#675238',23],[11,'#334d48',16],[21,'#d4af67',3],[25,'#ad7e42',2]])border(d,m,w);
   for(let i=0;i<4;i++){
    for(let j=0;j<19;j++){oval(15+12*j,12,7,3,'#b1894a',.53);oval(12+12*j,9,4,2,'#d4b47d',-.62)}
    g.translate(256,0);g.rotate(PI/2)
   }
  }
 }
 // Crosshatching distinguishes study plates at inspection distance.
 for(let i=0;i<3300;i++){
  let x=roll()*256,y=roll()*256;
  path(i%2?'#f6dec227':'#20161030',roll()*1.9,x,y,x+roll()*6,y-4)
 }
  if(type==='cloth'){
  // A scenic woven border and figures in relief, keyed to the room's muted palette.
  const flat=choice(['#25403e','#5d3423','#3b5142','#524025','#4e2d28']);
  for(let n=0;n<5;n++){
   const x=53+n*36+roll()*10,y=91+roll()*50,s=.67+roll()*.48;
   const robe=choice(['#7a3728','#46565b','#39514a','#866348','#533922']);
   g.save();g.translate(x,y);g.scale(s,s);
   oval(0,3,10,15,'#4a3524');oval(2,3,7,10,'#c28858');oval(0,-5,12,4,robe);
   poly(robe,-9,14,7,13,23,100,-22,98);poly('#d1a365',-10,15,8,12,3,23);
   for(let i=-3;i<=3;i++)path('#d6b77777',1,i*2,28,i*6,94);
   path(robe,7,-9,20,-18,43,-3,42);path('#f1b773',2,6,22,19,34,25,24);
   g.restore()
  }
  border(14,flat,20);
  for(let j=0;j<4;j++){
   for(let i=0;i<11;i++){oval(i*22+17,14,11,5,'#957846',.59);oval(i*22+22,12,5,3,'#b48a58',-1)}
   g.translate(256,0);g.rotate(PI*.5)
  }
  for(let i=0;i<256;i+=2)path('#e6b85e4b',1,0,i,256,i)
 }
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const m=type==='glass'?basic(0xffffff,{map:t}):mat(0xfff4df,{map:t});
 motifs.set(id,m);return m
}
function studyType(k,cloth){
 const [i,j,n]=k.split('.'),row=Object.values(GUIDES[i]?.walls||{})[+j]?.find(o=>o[0]===+n),t=row?.[1]||'';
 if(/stained.glass|window:|wheel window/i.test(t))return 'glass';
 if(cloth&&(/tapestry|abimelech|hunt/i.test(t)||k.startsWith('landing')))return 'cloth';
 return 'brocade'
}
// An image is drawn once, on the front. Its backing, margin, support
// and rails are separate solids, so the reverse never repeats the picture.
// Keep the linen support separate from the floral silk on the walls.
// Use deterministic warp, weft and growth lines without consuming room RNG.
function workshopTexture(weave){
 const n=512,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const offset=(n*y+x)*4,noise=sin(x*133.461+y*19.484)*4738.453;
  const grain=(noise-Math.floor(noise))-.5;
  let value;
  if(weave){
   const warp=cos(tau*x/4+.12*sin(tau*y/32)),weft=cos(tau*y/4+.12*cos(tau*x/128));
   const high=sin((x+.5)*PI/4)*sin((y+.5)*PI/4)>0;
   value=229+grain*16+(high?warp:weft)*14-(high?weft:warp)*4+3*cos(tau*(x+y)/256)
  }else{
   const u=x/n,v=y/n;
   const lines=tau*35*u+2.57*sin(v*6.28+u*9)+.526*sin(14*v+2.3*u);
   value=225+grain*15+9*sin(lines)+6*cos(2.46*lines)+3*sin(lines*5.04)+4*cos(7*u)
  }
  const byte=min(255,Math.round(value));
  data[offset]=byte;data[offset+1]=byte;data[offset+2]=byte;data[offset+3]=255
 }
 const tex=new T.DataTexture(data,n,n);
 tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;tex.needsUpdate=true;
 return tex
}
const groundWeave=workshopTexture(true),boardGrain=workshopTexture(false);
const backTimber=mat(0xa47448,{map:boardGrain,roughness:.736});
const oakFrame=mat(0x583620,{map:plaster,roughness:.548}),ebony=mat(0x221a18,{roughness:.414}),
 bole=mat(0x702f1f,{map:plaster,roughness:.543}),leafGold=mat(0xd9a658,{metalness:.621,roughness:.427}),
 oldGold=mat(0x997340,{metalness:.469,roughness:.594}),chalk=mat(0xe7d6b0,{map:plaster,roughness:.882}),
 paperWhite=mat(0xf4efdd,{roughness:.961}),flaxCloth=mat(0xb3a38a,{map:groundWeave,bumpMap:groundWeave,bumpScale:.00064,roughness:.966}),
 pineRail=mat(0xba8a5b,{map:boardGrain,roughness:.76}),blueSilk=mat(0x53614e,{map:groundWeave,roughness:.734}),
 redCopper=mat(0x9b5737,{metalness:.684,roughness:.433});
function imageSupport(k,entry){
 const medium=entry?.e[3]||'';
 if(k==='23.ceiling')return 'ceiling';
 if(/hanging scroll/i.test(medium))return 'scroll';
 if(/fresco/i.test(medium))return 'plaster';
 if(/copper/i.test(medium))return 'copper';
 if(/soapstone/i.test(medium))return 'stone';
 if(/reproduction|photograph/i.test(medium))return 'print';
 if(/paper|card\b|pastel|watercolou?r/i.test(medium))return 'paper';
 if(/canvas/i.test(medium))return 'canvas';
 if(/(panel|wood)/i.test(medium))return /gold|gilded/i.test(medium)?'gold':'panel';
 return 'mount'
}
// Preview and detail files sometimes have slightly different dimensions.
// The room and the turntable share this face. Resize it within the opening
// when the detail image arrives, keeping the entire photograph visible.
function artFace(m,w,h,geometry=plane.clone()){
 const p=geometry.attributes.position,source=p.array.slice();
 m.fitArtwork=(image)=>{
  if(!(image?.width>0&&image?.height>0))return;
  const ratio=image.width*h/(image.height*w);
  const sx=min(1,ratio),sy=min(1,1/ratio);
  for(let i=0;i<p.count;i++){
   p.setX(i,source[i*3]*sx);
   p.setY(i,source[i*3+1]*sy)
  }
  p.needsUpdate=true;
  geometry.computeBoundingBox();geometry.computeBoundingSphere()
 };
 return geometry
}
function mountedPicture(k,width,height){
 const entry=markers.get(k),support=imageSupport(k,entry);
 if(entry)entry.support=support;
 const paper=support==='paper'||support==='print',canvas=support==='canvas',gold=support==='gold',
 panel=gold||support==='panel',mineral=support==='plaster'||support==='stone',copper=support==='copper';
 const dutch=entry?.r.id===4,scroll=support==='scroll',ceiling=support==='ceiling';
 const image=PLATES[k],ratio=image.w/image.h;
 const short=min(width,height);
 const a=min(.163,short*(scroll?.084:paper?.047:mineral?.033:dutch?.077:gold?.076:.069));
 const matHeight=paper?.786:scroll?.734:1;
 const w=min(width*(paper?.786:scroll?.873:1),height*matHeight*ratio),h=w/ratio;
 const lip=paper||scroll?0:.971*a,W=(paper||scroll?width:w)+lip,H=(paper||scroll?height:h)+lip;
 const edgeMat=paper?paperWhite:mineral?chalk:scroll?blueSilk:canvas?flaxCloth:copper?redCopper:oakFrame;
 // The Macknight installation includes ebonized, ivory, and gold fillets.
 const darkMat=k==='10.1.1'||k==='10.0.11',offWhite=k==='10.1.2'||k==='10.1.9';
 const frameMat=paper?(darkMat?ebony:offWhite?paperWhite:oakFrame):mineral?chalk:dutch?ebony:gold?bole:oakFrame;
 const depth=min(.054,a*.54);
 box(0,0,-depth*.55,W,H,depth,darkMat?ebony:edgeMat);
 if(!paper&&!scroll&&!mineral)edge(0,0,-.036*a,W-.85*a,H-.85*a,a*.096,a*.049,gold?oldGold:umber);
 const paint=mat(0xffffff,{roughness:paper||mineral?.982:canvas?.874:.769});
 paintings.push([k,paint]);
 put(artFace(paint,w,h),paint,0,0,0,w,h,1);
 if(scroll){
  for(const s of [-1,1]){
   const R=a*(s>0?.123:.201);
   cyl(0,s*H*.5,0,R,W+.472*a,ebony,0,PI/2);
   cyl(s*(W*.5+.213*a),-H*.5,0,R*1.174,a*.242,ivory,0,PI/2);
   box(0,s*(h*.5+a*.132),a*.037,W*.988,a*.13,a*.054,oldGold);
   for(let i=1;i<=4;i++)box(s*(w*.5+i*a*.122),0,a*.011,a*.021,h,a*.029,i%2?oldGold:flaxCloth)
  }
  for(let j=0;j<2;j++)for(let i=-4;i<=4;i++){
   const x=i*W*.099;
   put(orbGeo,oldGold,x,H*(.409+.044*j),.029*a,.04*a,.041*a,.019*a);
   for(let v of [-1,1])put(orbGeo,oldGold,x+.064*a*v,H*(.406+.044*j),.013*a,.079*a,.032*a,.014*a,0,0,v*.534)
  }
  return
 }
 if(paper){
  // Small clearances around the sheet keep the ruled lines outside the picture.
  edge(0,0,.038*a,w+.387*a,h+.387*a,a*.043,.029*a,darkMat?oldGold:umber);
  edge(0,0,.039*a,w+.53*a,h+.53*a,a*.022,.027*a,oldGold);
  edge(0,0,.026*a,w+.086*a,h+.086*a,a*.072,.034*a,darkMat?paperWhite:chalk);
 }
 const rear=-depth*1.107;
 if(canvas){
  const bar=min(short*.073,.094);
  edge(0,0,rear*.996,W-bar,H-bar,bar,.524*depth,pineRail);
  if(W>1.53||W>H*1.55)box(0,0,rear,W*.041,H-2*bar,depth*.396,pineRail);
  if(H>1.53||H>W*1.55)box(0,0,rear,W-2*bar,H*.036,depth*.414,pineRail);
  for(const s of [-1,1])for(let t of [-1,1]){
   box(s*(W*.5-bar*.68),t*(H*.5-bar*1.296),rear-.311*depth,.48*bar,1.053*bar,depth*.148,oakFrame,0,s*t*.531);
   put(low,iron,s*(W*.5-bar*.39),t*(H*.5-bar*.504),rear-.267*depth,bar*.081,bar*.081,bar*.031)
  }
 }else if(panel){
  const boards=Math.max(2,Math.min(6,Math.ceil(W/(short*.438))));
  for(let i=0;i<boards;i++)box(W*((i+.5)/boards-.5),0,rear,W/boards-a*.026,H,.181*depth,i%2?pineRail:backTimber);
  for(const s of [-1,1])box(0,s*H*.316,rear-.194*depth,W-a*.293,.564*a,.27*depth,oakFrame)
 }else if(!mineral&&!ceiling){
  box(0,0,rear,W*.996,H*.996,.148*depth,copper?redCopper:flaxCloth);
  for(let s of [-1,1])for(let t of [-1,1]){
   box(s*W*.236,t*(H*.5-a*.274),rear-.143*depth,.281*a,.571*a,.15*depth,iron);
   put(low,brass,s*W*.236,t*(H*.5-a*.35),rear-.229*depth,.067*a,.067*a,.029*a)
  }
 }
 // Outside-to-inside mouldings share the same rectangular opening.
 const trim=(offset,thick,z,d,material)=>edge(0,0,a*z,W+offset*a,H+offset*a,thick*a,a*d,material);
 trim(.084,1.009,-.22,.797,frameMat);
 trim(-.614,.202,.199,.197,dutch?oldGold:gold?leafGold:mineral?oakFrame:brass);
 trim(.642,.401,.222,.395,frameMat);
 if(paper||mineral){
  trim(.211,.093,.233,.132,mineral?chalk:darkMat?ebony:leafGold);
  trim(.802,.098,.318,.242,frameMat);
  return
 }
 trim(-.303,.369,.213,.133,dutch?ebony:oldGold);
 trim(-.449,.112,.303,.162,leafGold);
 trim(.138,.53,.277,.217,dutch?ebony:gold?bole:oldGold);
 trim(.43,.114,.418,.154,dutch?ebony:leafGold);
 trim(.802,.158,.434,.203,dutch?oakFrame:brass);
 if(dutch){
  for(let i=-2;i<=2;i++)trim(.119*i+.036,.063,.399,.077,i%2?ebony:oakFrame)
 }else if(gold||canvas||copper||ceiling){
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const x=sx*(W*.5+.068*a),y=sy*(H*.5+.068*a);
   if(gold){
    for(let q=0;q<6;q++){
     const u=q*PI/3;
     put(orbGeo,leafGold,x+.179*a*cos(u),y+.179*a*sin(u),.452*a,.158*a,.074*a,.058*a,0,0,u)
    }
    put(orbGeo,oldGold,x,y,.469*a,.092*a,.092*a,.11*a)
   }else{
    for(let i=0;i<3;i++){
     const v=(.388+i*.413)*a;
     put(orbGeo,leafGold,x-sx*v,y,.438*a,.327*a,.105*a,.104*a,0,0,sx*sy*.451);
     put(orbGeo,leafGold,x,y-sy*v,.438*a,.105*a,.327*a,.104*a,0,0,-sx*sy*.451)
    }
    put(orbGeo,brass,x,y,.441*a,.241*a,.241*a,.122*a)
   }
  }
  if(gold)for(const side of [-1,1])for(let vertical=0;vertical<2;vertical++){
   const length=vertical?H:W,n=Math.min(36,Math.floor(length/(a*.499)));
   for(let i=1;i<n;i++){
    const d=(i/n-.5)*length;
    put(low,leafGold,vertical?side*(W*.5+.026*a):d,vertical?d:side*(H*.5+.026*a),.414*a,.069*a,.069*a,.058*a)
   }
  }
 }else{
  trim(.092,.064,.409,.078,brass);
  trim(-.104,.056,.389,.059,brass)
 }
}
function picture(k,w,h,absent=false,cloth=false){
 if(PLATES[k]&&!cloth&&!absent)return mountedPicture(k,w,h);
 const a=min(.137,(absent?.114:.082)*min(w,h)),f=cloth?oak:gilt;
 const version=k.split('').reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 const matted=!cloth&&(k.startsWith('10.')||k.startsWith('25.')||k.startsWith('0.'));
 const mtl=matted?oak:f;
 if(!absent){
  let m;
  if(PLATES[k]){
   m=mat(0xece1cf,{roughness:.97});paintings.push([k,m]);
  }else m=miniature(studyType(k,cloth),version);
  if(matted){
   box(0,0,-.011,w,h,.047,ivory);edge(0,0,.014,w*.819,h*.798,.01,.007,umber);
   box(0,0,.018,w*.803,h*.782,.012,m)
  }else if(cloth){
   const mesh=new T.PlaneGeometry(w,h,32,6),v=mesh.attributes.position;
   for(let i=0;i<v.count;i++)v.setZ(i,.028+.024*sin(17*v.getX(i))+.014*cos(5*v.getX(i)-v.getY(i)));
   mesh.computeVertexNormals();
   if(PLATES[k])artFace(m,w,h,mesh);
   put(mesh,m,0,0,0,1,1,1);
   rod([-w*.51,h*.5+.024,.04],[w*.51,h*.5+.024,.04],.039,brass);
   for(let i=0;i<28;i++)cyl(w*((i+.5)/28-.5),-h*.5-.052,.024,.009,.093,gilt)
  }else box(0,0,0,w,h,.044,m);
  if(!PLATES[k]){
   const s=min(.062,w*.067);
   box(0,-h*.5,.12,s*2.8,s*.82,.015,umber);
   box(0,-h*.5,.131,s*.61,s*.61,.008,amber,0,PI/4)
  }
 }else box(0,-h*.41,.013,min(w*.33,.28),.082,.023,ivory);
 if(cloth)return;
 // Stepped inner fillet, sight edge, fluted bead, moulded corner leaves.
 edge(0,0,-.035,w+.014,h+.014,a*1.05,.06,umber);
 edge(0,0,.023,w,h,a,.088,mtl);
 edge(0,0,.062,w-a*.727,h-a*.727,a*.19,.041,umber);
 edge(0,0,.079,w-a*.51,h-a*.51,a*.196,.032,gilt);
 edge(0,0,.072,w+a*.54,h+a*.54,a*.27,.045,brass);
 if(w+h>1.66||absent){
  edge(0,0,.09,w+a*.81,h+a*.81,a*.183,.04,gilt);
  for(let s of [-1,1])for(let t of [-1,1]){
   let x=w*.5*s,y=h*.5*t;
   sphere(x,y,.09,a*.58,a*.59,a*.29,mtl);
   for(let d=0;d<3;d++){
    const z=a*(.65+d*.398);
    sphere(x-s*z,y,.095,a*.405,a*.157,a*.201,gilt,s*t*.37);
    sphere(x,y-t*z,.095,a*.157,a*.405,a*.201,gilt,-s*t*.37)
   }
  }
  if(w+h>3||absent){
   for(let i=0;i<2;i++){
    const len=i?w:h,n=Math.ceil(len/.098);
    for(let j=2;j<n-1;j++)for(let s of [-1,1]){
     const d=(j/n-.5)*len;
     put(low,gilt,i?d:s*w*.5,i?s*h*.5:d,.083,.023,.023,.017)
    }
   }
  }
 }
}
function chair(w,back,m=oak,pad=red,arms=false){
 bench(0,0,0,w,m,.423);box(0,.489,0,w*.942,.093,.52,pad);
 if(!back)return;
 for(let sign of [-1,1]){
  const x=sign*(w/2-.045);cyl(x,.826,-.217,.032,.792,m,-.12);
  sphere(x,1.219,-.265,.052,.068,.052,gilt);
  if(arms){cyl(x,.612,.19,.028,.24,m);box(x,.73,0,.069,.066,.539,m)}
 }
 box(0,.91,-.205,w-.075,.436,.057,pad,0,0,-.122);
 for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)put(low,brass,i*(w-.13)*.224,.824+j*.094,-.161-j*.011,.014,.014,.012);
 edge(0,.493,.271,w*.857,.063,.009,.015,gilt);
 for(let s of [-1,1]){cyl(w*.383*s,.217,.191,.024,.396,m);sphere(w*.383*s,.071,.191,.049,.069,.049,m)}
 for(let sign of [-1,1])box(0,.908+.25*sign,-.228,w,.071,.086,m)
}
function bookcase(w,h,books=true){
 box(0,h*.5,-.04,w,h,.37,oak);
 for(const t of [0,1])box(0,.06+(h-.12)*t,-.015,w+.067,.084,.48,wood);
 const n=Math.max(1,Math.round(h/.42));
 for(let j=0;j<n;j++){
  let y=j*h/n;
  if(books){
   for(let i=0;i<Math.floor(w/.071)-2;i++){
    let b=.51*h/n+rng()*.19*h/n;
    const x=.11-w/2+i*.071;
    box(x,y+b/2+.068,.181,.069,b,.156,pick([red,royal,green,wood,umber,brass]));
    box(x,y+b*.8,.262,.059,.012,.006,gilt)
   }
  }else{
   box(0,y+.48*h/n,.158,w-.075,h/n-.052,.094,wood);
   for(let sign of [-1,1])sphere(sign*w*.31,y+h/n*.44,.221,.027,.027,.022,gilt)
  }
  box(0,y+.056,.101,w,.041,.366,oak)
 }
}
function glassPanel(x,y,w,h){
 // Lead cames and three lancet medallions, placed in front of the wall.
 box(x,y,.145,w+.087,h+.086,.098,iron);
 put(plane,miniature('glass',x===0?0:2),x,y,.202,w,h,1);
 for(let i=-2;i<=2;i++)box(x+w*i/5,y,.212,.014,h,.028,iron);
 for(let i=-6;i<=6;i++)box(x,y+i*h/13,.214,w,.016,.028,iron);
 edge(x,y,.227,w,h,.085,.125,ivory);
 edge(x,y,.286,w+.12,h+.12,.028,.048,brass)
}
const bright=new Map();function basicColor(c){if(!bright.has(c))bright.set(c,basic(c));return bright.get(c)}
function objectType(k,[n,t,status,medium]){
 if(k==='0.3.7'||k==='0.3.8')return 'label';
 if(['9.1.25','9.2.6','9.2.7','9.2.8','9.2.9'].includes(k))return 'relief';
 if(ROOM_PAPERS[k])return 'relief';
 if(COMPARISONS[k])return 'label';
 if(['4.1.7','4.1.13','10.1.12'].includes(k))return 'relief';
 if(PLATES[k]&&/^tapestry/i.test(t))return 'hanging';
 if(PLATES[k]||status==='absent')return 'picture';
 if(/^tapestry|tapestry:|^textile|table cover|^pair of mamluk shutters/i.test(t))return 'hanging';
 if(/^(hanging (flower basket|lamp)|chandelier|ostrich egg|candle stand|cinerary urn|cinerarium|fisherman.s float)/i.test(t))return 'vessel';
 if(/^sarcophagus|^grave altar|^lions supporting|^columns with animal/i.test(t))return 'sculpture';
 if(/^(?:clock$|window$|glass panels|.*stained.glass|wheel window|altar frontal.*glass)/i.test(t))return 'picture';
 if(/^(?:carved panel|cassone front|inscription panel|overdoor|paneling|concave door|frieze|pair of dragon brackets)/i.test(t))return 'relief';
 if(/oil on canvas|watercolou?r on|tempera on|oil on panel/i.test(medium)&&!/cabinet|chair|chest|frame|fan design/i.test(t))return 'label';
 if(/^(0\.0\.15|0\.2\.8|2\.0\.7|7\.0\.12|7\.1\.16|8\.0\.14|12\.2\.12)$/.test(k))return 'sculpture';
 // Distinguish freestanding objects, fabric and furnishings from painted surfaces.
 if(/^(?:stall|stalls)$/i.test(t))return 'seat';
 if(/^(?:helmet|virgin’s crown|fisherman’s float|gong |food molds|standing bishop|saints$|saint michael$|st\. margaret|pair of cupids|wood carving|plaque|wall bracket)/i.test(t))return 'sculpture';
 if(/^(?:garment fabric|cope|dalmatic|canopy and dossal|leather panel|frame$|standard |pair of mamluk shutters)/i.test(t))return 'hanging';
 if(/spinet|monocorde/i.test(t))return 'case';
 if(/frieze|decorative molding|doorway|^doors?$|door and frame|\btile\b/i.test(t))return 'relief';

 if(/mirror|looking glass|wall clock|pendulum clock|pedal harp|aeolian harp|crucifix|cross$|stained.glass|wheel window|^window:/i.test(t))return 'picture';
 if(/fireplace/i.test(t))return 'hearth';
 if(/(day ?bed|armchair|chair|stool|settee|sofa|throne|bench|seat|choir stall)/i.test(t))return 'seat';
 if(/(strongbox|dresser|credence|vitrine|\bcase(s)?\b|credenza|bureau|shelves|linen press|lectern|commode|cabinet|chest|shelf|bookcase|cupboard|desk|cassone|sideboard)/i.test(t))return 'case';
 if(/(table|stand\b|altar$)/i.test(t))return 'table';
 if(/tapestr|hanging|carpet|rug\b|textile|velvet|wall cov|embroider|altar frontal|cope\b|chasuble|wall panel|banner|shield|coat of arms|ball gown|satin|screen|fan\b|fan design|vestment/i.test(t)||/wool|brocade|satin|silk/i.test(medium))return 'hanging';
 if(/(chalice|stoup|lantern|torchère|candelab|tray|plate(s)?\b|casket|brazier|vase|jug|cup\b|basket|candl|urn\b|bowl|pitcher|ewer|pots?\b|tankard|flask|decanter|jar\b|lamp|burner|basin|vessel|\bbox\b|bottle|dish\b)/i.test(t))return 'vessel';
 if(/(medallion|pedestal|architectural|bracket|corbel|pulpit|cast of|canopy support|bust|figure|angel$|statue|stele|sarcophagus|torso|relief|column|sculpture|figurine)/i.test(t)||/bronze|stone$|marble|terracotta|painted (and gilded )?(linden ?wood|wood|oak)|carved wood|linden ?wood/i.test(medium)&&!/oil|tempera/i.test(medium))return 'sculpture';
 return 'label'
}
// For works with no verified image, display the guide titles together on a
// small reading panel. Each title can still be selected and searched separately.
function register(r,j,u,z,w,entries,y){
 const n=entries.length,unit=w*.196,h=w*.302+n*unit;
 const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*h/w);
 const g=c.getContext('2d');
 g.fillStyle='#f2e7cb';g.fillRect(0,0,640,c.height);
 g.fillStyle='#27433a';g.fillRect(0,0,640,126);
 g.fillStyle='#efd29c';g.font='bold 21px sans-serif';g.fillText(r.name.toUpperCase(),32,40,564);
 g.fillStyle='#fff8dc';g.font='42px Georgia,serif';g.fillText('From the catalogue',32,95,566);
 entries.forEach((o,i)=>{
  const v=143+125.44*i;
  g.fillStyle='#937039';g.font='bold 19px sans-serif';
  const label=Object.keys(r.guide.walls)[+o.k.split('.')[1]];
  g.fillText(label.toUpperCase()+'   /   '+o.e[0],32,v+32,565);
  g.fillStyle='#2a211d';g.font='31px Georgia,serif';g.fillText(o.e[1],32,v+78,576);
  if(i+1<n){g.fillStyle='#b9a779';g.fillRect(32,v+103,576,1.7)}
  const mark=record(r,o.k,o.e,j,u,y+h/2-(v+54)*w/640,z+.046,w,unit,'label');
  mark.panel={y:y+r.y,w,h}
 });
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 box(u,y,z,w+.026,h+.026,.058,oak);
 put(plane,mat(0xffffff,{map:t}),u,y,z+.033,w,h,1);
 edge(u,y,z+.033,w+.007,h+.007,.014,.023,brass)
}
// Reuse the actual batched museum geometry and materials for the turntable.
// Retain references into the room batches only for the selected object, not
// the plinth, cast shadow or architectural backdrop.

const turntable=new T.Group();
section('object');sections.get('object').add(turntable);
function specimen(k,draw,studioOnly=false){
 const item=markers.get(k);
 if(!item||item.e[2]==='absent'){draw();return}
 const previous=recording,inv=xf.clone().invert(),parts=[];
 recording=parts;parts.studioOnly=studioOnly;
 try{draw()}finally{recording=previous}
 if(!parts.length)return;
 item.inspect=()=>{
  for(const child of turntable.children)if(child.isInstancedMesh)child.dispose();
  turntable.clear();
  const b=new T.Box3(),bounds=new T.Box3(),groups=new Map();
  for(const [geo,m,transform] of parts){
   const key=geo.id+'/'+m.id;
   if(!groups.has(key))groups.set(key,{geo,m,poses:[]});
   const pose=new T.Matrix4().multiplyMatrices(inv,transform);
   groups.get(key).poses.push(pose);
   if(!geo.boundingBox)geo.computeBoundingBox();
   b.union(bounds.copy(geo.boundingBox).applyMatrix4(pose))
  }
  for(const {geo,m,poses} of groups.values()){
   const child=poses.length===1?new T.Mesh(geo,m):new T.InstancedMesh(geo,m,poses.length);
   if(poses.length===1)child.matrix.copy(poses[0]);
   else poses.forEach((pose,i)=>child.setMatrixAt(i,pose));
   child.matrixAutoUpdate=false;
   turntable.add(child)
  }
  const c=b.getCenter(V()),s=b.getSize(V());
  const scale=1.94/max(s.x,s.y,s.z,.001);
  turntable.scale.setScalar(scale);
  turntable.position.copy(c).multiplyScalar(-scale);turntable.position.y+=1.1;
  const flat=item.kind==='mosaic'||item.kind==='picture'||item.kind==='hanging'||item.kind==='relief'||item.kind==='altar'||item.kind==='ceiling'||item.kind==='mosaic'||k==='10.3.16';
  const span=Math.hypot(s.z,s.x)*scale;
  return {width:span*1.23,height:max(1.04,s.y*scale*1.6,span*.83),wide:s.x*scale,tall:s.y*scale,flat:flat||!!item.paper||!!item.comparison}
 }
}
function plinth(...args){
 const tmp=recording;recording=null;pedestal(...args);recording=tmp
}

const arts=collectionWorkshop({T,mat,local,put,box,sphere,cyl,rod,arc,line,edge,donut,shape,plinth,shadow,cone,ring,ball,disc,plane,stone:plaster,linen,timber,ivory,white,oak,wood,iron,brass,bronze,green,gilt,umber,sand,dark,red,royal,drape,amber,glass,lamp});
function display(k,e,type,w,h){
 if(arts.draw(k,e,type,w,h))return;
 const t=e[1],m=/bronze/i.test(e[3])?bronze:/wood/i.test(e[3])?oak:ivory;
 if(type==='relief'){
  const tile=/tile/i.test(t),rows=tile?4:2,cols=tile?4:6;
  box(0,0,0,w,h,.079,tile?royal:oak);
  for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
   const x=w*((a+.5)/cols-.5),y=h*((b+.5)/rows-.5),v=min(w/cols,h/rows);
   box(x,y,.051,w/cols*.91,h/rows*.93,.038,tile?ivory:wood);
   for(let j=0;j<4;j++)sphere(x+.15*v*cos(j*PI/2),y+.15*v*sin(j*PI/2),.081,.187*v,.098*v,.022,tile?(j%2?green:royal):brass,j*PI/2)
  }
  return
 }
 if(type==='case'&&/vitrine|\bcase(s)?\b/i.test(t)){
  bench(0,0,0,w,oak,.764);
  box(0,.851,0,w*.956,.07,.456,drape);
  for(let s of [-1,1])for(let k of [-1,1])cyl(s*w*.465,1.02,k*.216,.014,.42,brass);
  box(0,1.021,0,w*.945,.386,.442,glass);box(0,1.226,0,w,.021,.46,brass);
  for(let i=-1;i<=1;i++){const x=i*w*.272;box(x,.909,0,w*.19,.05,.2,ivory,.22);box(x,.941,0,w*.166,.015,.171,i===1?red:wood,.22)}
  return
 }
 if(type==='case'){bookcase(w,h,/book|shelf/i.test(t));return}
 if(type==='seat'){chair(w,!/bench|stool/i.test(t),/gild/i.test(e[3])?brass:oak,(k.startsWith('4.')?0xbb5331:pick([red,royal,drape,sand])),/arm|sofa|settee/i.test(t));return}
 if(type==='table'){
  bench(0,0,0,w,wood,.805);edge(0,.768,.286,w-.042,.074,.023,.039,gilt);
  return
 }
 if(type==='vessel'){
  plinth(0,0,.826,min(.29,w*.424),wood);
  if(/box/i.test(t)){box(0,.957,0,w*.76,.25,.31,oak);box(0,1.041,0,w*.787,.02,.315,gilt)}
  else if(/candl|candel|lantern|torchère|lamp/i.test(t)){vase(0,.82,0,.104,brass);cyl(0,1.179,0,.027,.386,brass);cyl(0,1.461,0,.036,.218,ivory)}
  else{const r=min(w*.33,.211);vase(0,.826,0,r,/porcelain/i.test(e[3])?white:pick([bronze,m,mist,royal]));
   for(let i=0;i<3;i++)cyl(0,.826+r*(1+i*.17),0,r*1.015,.012,gilt)}
  return
 }
 if(type==='sculpture'){
  const r=min(.334,w*.416);plinth(0,0,.739,r);
  if(/helmet/i.test(t)){
   cyl(0,.963,0,.027,.45,iron);sphere(0,1.204,0,r*.82,r*.89,r*.87,steel);
   cyl(0,1.187,0,r*.954,.033,brass);put(cone,brass,0,1.504,0,.053,.174,.054)
  }else if(/crown/i.test(t)){
   cyl(0,.885,0,r*.73,.222,brass);for(let i=0;i<11;i++)put(cone,gilt,r*.664*cos(i*tau/11),1.068,r*.664*sin(i*tau/11),.055,.207,.052)
  }else if(/medallion|relief/i.test(t)){cyl(0,1.124,0,r,.079,m,PI/2);donut(0,1.124,.047,r,gilt);sphere(0,1.148,.036,r*.44,r*.64,.074,m);box(0,.819,0,r,.17,.092,bronze)}
  else if(/bust|torso/i.test(t)){
   cyl(0,.889,0,.082,.31,m);sphere(0,1.09,0,.265,.176,.152,m);if(!/torso/i.test(t)){cyl(0,1.28,0,.077,.165,m);sphere(0,1.448,0,.13,.173,.147,m);sphere(0,1.432,.14,.025,.044,.031,m)}
  }else if(/sarcophagus|stele/i.test(t)){box(0,1.134,0,w,.801,.346,ivory);edge(0,1.134,.196,w*.86,.66,.036,.068,sand);donut(0,1.13,.218,w*.204,sand)}
  else statue(0,.75,0,min(.848,w*.99),m);
  return
 }

 picture(k,w,h,e[2]==='absent',type==='hanging')
}


// Fit the catalogue to the usable portions of each elevation. Never fill the doorway with art.
// Published label coordinates guide sequencing only. They do not specify measured dimensions.
function stock(r){
 const lists=[[],[],[],[]];
 Object.entries(r.guide?.walls||{}).forEach(([label,rows],wi)=>{
  const sides=({1:[[3,1]],2:[[3]],8:[[3,0],[1,2]],9:[[1,0,3],[1],[1],[3],[3]],15:[[0,3],[2,1]],16:[[2,0]],17:[[1,3]],25:[[0,1],[2,3]]})[r.id]?.[wi]||[wi];
  rows.forEach((e,i)=>{
   const k=r.id+'.'+wi+'.'+e[0];
   if(SAME_WORK[k]||k==='7.3.18')return;
   const type=objectType(k,e);
   let j=sides[Math.floor(i*sides.length/rows.length)];
   if(k==='17.0.1')j=2;
   if(k==='1.0.22')j=2;
   if(k==='16.0.1')j=1;
   lists[j].push({k,e:PANELS[k]||e,type,x:LABELS[k]?.[0],v:LABELS[k]?.[1]});
   if(k==='12.2.4')lists[j].push({k:'12.hero2',e:PANELS['12.hero2'],type:'picture',x:(LABELS[k]?.[0]??500)+32});
   if(PANELS[k])for(const key of Object.keys(PANELS).filter(a=>a.startsWith(k+'.'))){
    lists[j].push({k:key,e:PANELS[key],type:'picture'})
   }
  })
 });
 // The temporary exhibitions have no numbered permanent wall guides.
 if([54,57].includes(r.id))for(const [k,e] of Object.entries(PANELS)){
  const [id,j]=k.split('.');
  if(+id===r.id)lists[j].push({k,e,type:'picture'})
 }
 // Highlights with no printed wall number. Keep placement estimates separate
 // from the historical numbering and keep the atrium arcades clear.
 for(const k of ISG_EXTRAS[r.id]||[]){
  const [id,title,notes]=HIGHLIGHTS[k];
  if(k===LION_KEY)continue;
  const special={
   11431:'relief',13386:'sculpture',13434:'relief',11363:'sculpture',
   13077:'vessel',11701:'table',15370:'sculpture',12888:'case',
   12995:'seat',13419:'vessel',11506:'vessel',14908:'seat',11789:'case',
   11835:'hanging',12252:'vessel',12155:'sculpture',11315:'picture',
   11327:'relief',11360:'relief',11359:'relief',12002:'sculpture',
   17445:'hanging',13483:'sculpture',12188:'relief',14857:'relief',14877:'case',11005:'case',13304:'vessel'
  };
  const type=PLATES[k]?'picture':special[id];
  if(!type)continue;
  const j=({2:3,4:3,5:3,6:1,7:1,8:1,10:2,11:3,12:0,13:1,14:3,15:1,16:0,17:3,18:1,19:1,20:3,22:1,23:2,24:3,25:0})[r.id];
  lists[j].push({k,e:[0,title,'highlight',notes],type})
 }
 return lists
}
function split(spans,u,w){
 const a=u-w*.5,b=u+w*.5;
 return spans.flatMap(([l,h])=>[[l,min(a,h)],[max(b,l),h]]).filter(([l,h])=>h-l>.421)
}
// The two numbered series total 30 Crema and 38 Cassano Magnago panels.
// Split each series between opposite walls. The order within each half
// follows inventory numbers and is not a surveyed mounting sequence.
function frieze(r,j,H,span){
 const start=j===3?0:j===0?30:j===1?15:49,n=j%2?15:19;
 const y=H-.872,unit=(span-.686)/n;
 box(0,y,.163,span-.646,.892,.138,oak);
 for(const side of [-1,1]){
  box(0,y+side*.449,.209,span-.502,.065,.159,wood);
  box(0,y+side*.42,.268,span-.524,.016,.035,brass);
  box(0,y+side*.475,.24,span-.52,.031,.104,umber)
 }
 if(j===3){
  const main=record(r,'7.3.18',Object.values(r.guide.walls)[3].find(v=>v[0]===18),j,0,y,.217,span-.85,.99,'frieze');
  main.series=true
 }
 for(let i=0;i<n;i++){
  const k=FRIEZE[start+i];
  const x=(i-(n-1)/2)*unit;
  if(!PLATES[k]){
   // Keep the accession searchable without supplying a different portrait.
   const missing=record(r,k,PANELS[k],j,x,y,.271,unit,.78,'source');
   missing.frieze=true;
   continue
  }
  const interval=unit*.918,ratio=PLATES[k].w/PLATES[k].h;
  const w=min(interval,.789*ratio),h=w/ratio;
  const item=record(r,k,PANELS[k],j,x,y,.271,w,h,'picture');
  item.frieze=true;
  local(x,y,.27,0,()=>specimen(k,()=>{
   const paint=mat(0xece1cf,{roughness:.83});
   paintings.push([k,paint]);
   box(0,0,-.023,w+.044,h+.038,.066,wood);
   put(artFace(paint,w,h),paint,0,0,.011,w,h,1);
   edge(0,0,.018,w+.014,h+.014,.012,.025,brass);
   edge(0,0,.009,w+.029,h+.025,.017,.038,umber);
   for(let s of [-1,1])for(let t of [-1,1])sphere(s*(w/2+.012),t*(h/2+.012),.032,.006,.006,.004,brass)
  }))
 }
}

function hang(r,j,wall,items,H){
 if(r.id===7)frieze(r,j,H,wall.span);
 const {span,cuts}=wall,ground=[],pictures=[];
 const labels=items.filter(o=>o.type==='label');
 items=items.filter(o=>o.type!=='label');
 for(let n=0;n<labels.length;n+=7)pictures.push({k:'index',type:'register',entries:labels.slice(n,n+7),e:[]});
 let available=[[-span*.5+.51,span*.5-.51]];
 for(const [u,w] of cuts)available=split(available,u,w+.51);
 const displayAt=(o,u,y,z,w,h,kind=o.type)=>{
  record(r,o.k,o.e,j,u,y,z,w,h,kind);
  local(u,kind==='picture'||kind==='hanging'||kind==='relief'?y:0,z,0,()=>specimen(o.k,()=>display(o.k,o.e,kind,w,h)))
 };
 function claim(w,x=0){
  const [l,h]=available.slice().sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]||[-span*.5,span*.5];
  w=min(w,h-l-.086);
  const u=max(l+w/2,min(h-w/2,x));
  available=split(available,u,w+.235);return [u,w]
 }
 if(r.id===10&&j===2){
  // Fit the two furniture groups either side of the walkable opening.
  // Distances, fabrics and the placement of the guide entries are estimates.
  const [u,w]=cuts[0];
  const textile=mat(0x6b393c,{map:linen,roughness:.92});
  for(const sign of [-1,1]){
   const x=u+sign*w*.5;
   box(x,1.47,.197,.174,2.94,.061,oak);
   for(let i=0;i<4;i++){
    const fold=x-sign*(.064+.026*i);
    box(fold,1.453,.238+.012*cos(i*2.8),.031,2.806,.067,textile)
   }
   box(x-sign*.104,1.23,.287,.124,.041,.018,brass)
  }
  box(u,2.846,.16,w,.194,.074,textile);
  box(u,2.746,.17,w,.018,.08,brass);
  box(u,2.969,.237,w+.26,.121,.082,oak);
  const displayPiece=(n,name,x,z,scale,width,height,angle)=>{
   const o=items.find(o=>o.e[0]===n);
   record(r,o.k,o.e,j,x,height*scale/2,z,width*scale,height*scale,o.type);
   local(x,0,z,angle,()=>{
    specimen(o.k,()=>roomPiece(name));
    shadow(0,0,1.24*width,.95);
    if(name==='chest')for(const s of [-1,1])for(const t of [-1,1])shadow(s*.595,t*.248,.19,.16,.006)
   },scale)
  };
  displayPiece(15,'chest',-1.594,.437,.644,1.578,1.38,0);
  displayPiece(22,'floral',1.696,.393,.964,.822,1,-.12);
  // Pin the dancer and parrot left of the doorway, and the blue portrait
  // above the corner table. Unillustrated works stay on the reading cards.
  const mounting=new Map([
   [1,[-1.847,3.498,.765,.535]],[3,[-1.244,3.498,.316,.452]],
   [9,[-2.061,1.936,.472,.475]],[12,[-1.681,2.692,1.036,.726]],
   [13,[-1.59,1.93,.363,.515]],[16,[-1.208,1.945,.287,.364]],
   [18,[u,3.568,1.057,.743]],[23,[1.801,3.234,.642,.932]],
   [24,[1.801,2.33,.926,.649]],[25,[1.801,1.554,.832,.576]]
  ]);
  for(const o of items){
   const mount=mounting.get(o.e[0]);if(!mount)continue;
   const [x,y,width,height]=mount;
   displayAt(o,x,y,.211,width,height)
  }
  items=items.filter(o=>!mounting.has(o.e[0])&&![15,22].includes(o.e[0]));
  for(const [i,card] of pictures.entries()){
   register(r,j,i?-1.273:-2.046,.206,i?.339:.396,card.entries,i?1.42:1.295)
  }
  pictures.length=0
 }
 if(r.id===10&&j===3){
  const [u]=claim(2.74,-.118*span);
  const table=[[0,1.81,.291,2.50,1.05],[0,2.39,.17,1.99,2.76],[0,.486,.55,1.397,.971],[0,1.56,.568,.862,1.207],[1.217,2.445,.18,.18,.27]];
  for(const o of items.filter(o=>o.e[0]>=15&&o.e[0]<=19)){
   const [dx,y,d,w,h]=table[o.e[0]-15];record(r,o.k,o.e,j,u+dx,y,d,w,h,o.e[0]===18?'bronze':'console')
  }
  local(u,0,0,0,consoleGroup);
  items=items.filter(o=>o.e[0]<15||o.e[0]>19);
  // The incense burner and corner desk should be visible from both walls.
  const burner=items.find(o=>o.k==='10.3.9');
  if(burner)burner.x=120
 }
 if(r.id===1&&j===2||r.id===16&&j===1){
  const chapel=r.id===1;
  box(0,.528,.61,2.01,1.055,.842,ivory);box(0,.59,1.043,1.83,.957,.033,drape);box(0,1.078,.636,2.2,.104,.922,white);
  for(let s of [-1,1])for(let k=0;k<3;k++){const x=(.57+.16*k)*s;vase(x,1.14,.544,.082,brass);cyl(x,1.535,.544,.034,.465,ivory);sphere(x,1.788,.544,.028,.061,.027,lamp)}
  if(items.length)record(r,items[0].k,items[0].e,j,0,chapel?3.422:2.34,.21,2,chapel?3.44:2,'altar');
  if(chapel){
   specimen('1.0.22',()=>{
   glassPanel(0,3.422,1.818,3.44);
   for(const s of [-1,1])glassPanel(s*1.331,3.053,.627,2.658);
   });
   arc(0,4.97,.19,1.107,.51,0,PI,ivory,.089)
  }else{
   local(0,2.34,.209,0,()=>specimen('16.0.1',()=>picture('16.0.1',1.72,1.946)));
   for(let i=-7;i<=7;i++)if(abs(i)>2){
    cyl(i*.258,1.59,1.36,.017,3.18,iron);donut(i*.258,2.51,1.36,.129,gilt)
   }
  }
  box(0,1.663,.658,.05,.983,.056,gilt);box(0,1.849,.663,.517,.05,.061,gilt);
  
  return
 }
 if(r.id===2&&j===1){
  for(let k=-4;k<=4;k++){const x=k*2.396;if(!k)continue;
   box(x,2,.131,2.064,3.081,.06,sky);
   edge(x,2,.221,2.103,3.141,.085,.144,oak);for(let i=-2;i<=2;i++)box(x+.36*i,2,.241,.038,3.046,.049,oak);
   for(let i=-3;i<=3;i++)box(x,2+i*.413,.244,2.03,.034,.057,oak)
  }
 }
 for(const o of items){
  const key={'17.0.1':4.46,'21.1.1':2.045,'7.3.1':1.02,'4.0.4':1.09,'12.1.14':1.73}[o.k];
  if(key||o.type==='hearth'){
   const [u,w]=claim(key||2.58,o.x==null?0:(o.x*.001-.5)*span);
   if(key){
    const h=min(H-.54,w*PLATES[o.k].h/PLATES[o.k].w);
    displayAt(o,u,max(.295+h*.5,min(H-h*.5-.38,o.k==='17.0.1'?1.887:2.144)),.235,w,h)
   }else{
    displayAt(o,u,1.025,.419,w,2.05);
    if(r.id===18){pedestal(u,.358,2.06,.193);statue(u,2.064,.419,1.02,gilt)}
   }
  }else if(o.type==='picture'||o.type==='hanging'||o.type==='relief')pictures.push(o);
  else ground.push(o)
 }
 function distribute(list,floor){
  if(!list.length)return;
  let slots=available.filter(([l,h])=>h-l>(floor?.66:.625));
  if(floor&&r.id===10){
   // Keep the remaining small displays at either end of the South wall.
   if(j===2)slots=[[-2.42,-2.13],[2.143,2.415]];
   if(j===1)slots=slots.map(([l,h])=>[l,min(h,span*.5-.864)]);
   if(j===3)slots=slots.map(([l,h])=>[max(l,-span*.5+1.039),h])
  }
  if(!slots.length)slots=available;
  if(!slots.length){slots=[[-span*.44,span*.44]];floor=false}
  let total=slots.reduce((n,[l,h])=>n+h-l,0);
  // Soft horizontal hints from the wall keys, with a stable order for unlabelled pieces
  let n=0;const rows=floor||r.id===18?1:min(4,max(1,Math.ceil(list.length/(total/(H>5?1.21:.91)))));
  const Y0=floor?0:([54,57].includes(r.id)?.6:ground.length?1.547:.71),rowH=min((H-(r.id===7?1.436:.467)-Y0)/rows,rows===1?2.41:1.65);
  const size=(o)=>CARVINGS[o.k]?CARVINGS[o.k][0]*1.158:o.k==='10.3.25'||o.k==='7.1.4'?2.75:o.type==='table'&&/tip-top table/i.test(o.e[1])?1.39:o.type==='hanging'&&r.id===18?4.45:PLATES[o.k]?1.75:o.type==='hanging'||o.e[2]==='absent'?1.58:o.type==='vessel'?.592:o.k==='6.h.13386'?2.9:1;
  const rowList=Array.from({length:rows},()=>[]);
  for(const o of list)rowList[n++%rows].push(o);
  rowList.forEach((row,index)=>{
   const order=row.map((o,i)=>({...o,rank:o.x==null?(i+.5)/row.length:o.x*.001})).sort((a,b)=>a.rank-b.rank);
   let from=0,sum=0;
   for(const [l,h] of slots){
    sum+=h-l;const end=Math.round(sum*order.length/total),chunk=order.slice(from,end);from=end;
    let u=l;const weight=chunk.reduce((a,o)=>a+size(o),0);if(!weight)continue;
    for(const o of chunk){
     const unit=(h-l)*size(o)/weight,x=u+unit/2;u+=unit;
     if(floor){
      const w=min(unit*.862,({case:1.37,seat:/settee|sofa|bench/i.test(o.e[1])?1.38:.656,vessel:.57,table:1.643,sculpture:CARVINGS[o.k]?CARVINGS[o.k][0]:o.k==='6.h.13386'?3.39:1.024})[o.type]||1);
      const height=CARVINGS[o.k]?CARVINGS[o.k][1]:['10.0.13','0.1.9','23.0.13','23.1.4'].includes(o.k)?1.152:/^Tall Case/i.test(o.e[1])?1.677:o.type==='case'&&/vitrine|\bcases?\b/i.test(o.e[1])?1.189:o.type==='table'&&/tip-top table/i.test(o.e[1])?1.05:({case:1.342,seat:1.23,vessel:1.282,table:.85,sculpture:1.843})[o.type]||1;
      const f=min(1,w/(CARVINGS[o.k]?CARVINGS[o.k][0]:o.k==='10.3.25'||o.k==='7.1.4'?1.28:['10.0.13','0.1.9','23.0.13','23.1.4'].includes(o.k)?1.105:o.type==='case'&&/vitrine|\bcases?\b/i.test(o.e[1])?.912:o.type==='table'&&/tip-top table/i.test(o.e[1])?.753:o.type==='seat'?.55:.524));
      record(r,o.k,o.e,j,x,height*f*.5,.493,w,height*f,o.type);
      local(x,0,.493,0,()=>specimen(o.k,()=>display(o.k,o.e,o.type,w/f,height)),f)
     }else{
      if(o.type==='register'){register(r,j,x,.206,min(.837,unit*.83,rowH*.873/(.302+.196*o.entries.length)),o.entries,Y0+rowH*(index+.5));continue}
      const format={'1.0.9':.71,'1.0.10':.71,'7.2.6':.71,'7.2.7':1,'16.h.11315':.71,'18.2.10':.662,'16.0.7':.88,'10.0.19':1.753,'10.1.23':1.753,'23.2.13':1.753,'5.2.9':2,'7.1.2':.807,'8.0.10':.595,'17.0.3':.872,'23.2.12':.807,'10.3.7':2.72,'10.3.20':.363,'8.0.8':.82,'4.1.7':.665,'4.1.13':.665,'10.1.12':.668,'8.1.3':.683,'8.0.22':.683}[o.k];
      const ratio=format||arts.fabricAspect(o.k,o.e[1])||(/^(?:processional cross|crucifix|cross)$/i.test(o.e[1])?.672:0)||(PLATES[o.k]?PLATES[o.k].w/PLATES[o.k].h:(o.type==='hanging'?1.394:o.type==='relief'?1.48:pick([.74,.945,1.256])));
      const tapestry=r.id===18&&o.type==='hanging'&&/tapestry/i.test(o.e[1])&&rows===1;
      const height=tapestry?min(H-.96,unit*.911/ratio):min(rowH*.864,unit*.846/ratio);
      const w=height*ratio;
      const y=tapestry?min(H-.48-height/2,max(1.97,height/2+.65)):Y0+rowH*(index+.5);
      displayAt(o,x,y,.211,w,height,o.type)
     }
    }
   }
  })
 }
 distribute(ground,true);distribute(pictures,false)
}


function vault(r,H){
 const cross=r.w<r.d,run=max(r.w,r.d),breadth=min(r.w,r.d),n=Math.round(run/3.23);
 local(0,0,0,cross?0:PI/2,()=>{
  const R=breadth*.5,base=H-.108-R*.665;
  for(let k=0;k<14;k++){
   const a=PI*k/14,b=PI*(k+1)/14;
   const x1=R*cos(a),x2=R*cos(b),y1=base+R*.665*sin(a),y2=base+R*.665*sin(b);
   box((x1+x2)*.5,(y1+y2)*.5,0,Math.hypot(x2-x1,y2-y1)+.018,.122,run,rose,0,Math.atan2(y2-y1,x2-x1));
  }
  for(let j=0;j<=n;j++){
   const z=run*(j/n-.5);arc(0,base-.052,z,R,.665*R,0,PI,clay,.116,18);
   for(let t of [-1,1])box(t*(R-.109),base-.14,z,.252,.305,.364,sand)
  }
 })
}
function foldingScreen(x,z,yaw){
 local(x,0,z,yaw,()=>{
  for(let j=0;j<4;j++)local((j-1.5)*.675,0,0,j%2?.228:-.228,()=>{
   box(0,1.062,0,.692,2.101,.063,umber);
   box(0,1.115,.04,.611,1.786,.034,brass);edge(0,1.119,.068,.553,1.722,.025,.027,gilt);
   for(let k=0;k<4;k++){
    const x=.23*sin(j*4+k),b=.38+.2*k;
    rod([x-.05,b,.078],[x+.036,b+.72,.078],.012,green);
    for(let a=0;a<6;a++)put(low,moss,x+.086*a/6-.03,b+.226+a*.089,.086,.088,.018,.012,0,0,a%2?-.51:.45)
   }
   put(disc,red,0,1.774,.08,.102,.102,1)
  })
 })
}

// Details of the modern wing, gallery envelopes and ceilings.
const steel=mat(0x516867,{metalness:.24}),zinc=mat(0x50877e,{metalness:.19}),pearl=mat(0xeae7de);
function paneled(r,j,W,H,modern){
 const {cuts,span}=W;
 const isCourt=courtWall(r.id,j),arcadeBase=isCourt&&!r.l;
 if(arcadeBase)return;
 const glaze=r.id===47||r.id===41&&j===1;
 const doorH=modern?3.743:r.l?3.339:2.95;
 const thick=isCourt?.21:.131;
 function wall(l,h){
  const u=(h+l)*.5,w=h-l;if(w<.001)return;
  if(glaze){
   box(u,H*.5,0,w,H,.032,glass);
   const k=Math.ceil(w/1.527);
   for(let i=0;i<=k;i++)box(l+i*w/k,H*.5,0,.061,H,.084,steel);
   box(u,doorH,0,w,.071,.111,steel);box(u,.127,0,w,.249,.109,steel);
   return
  }
  const hue=r.id===17&&j===2?0x342520:r.id===17?0x926343:r.color;
  tiled(u,H*.5,.039,w,H,thick,hue,modern||[6,50,51,52,14,20].includes(r.id)?plaster:r.l||r.id===0?linen:r.id===17?brick:plaster,modern?3.07:2.67);
  box(u,.137,.107,w,.238,.122,modern?steel:oak);
  if(!modern){
   box(u,H-.161,.136,w,.21,.233,r.l?wood:ivory);box(u,H-.306,.138,w,.062,.197,r.l?brass:sand);
   if(r.id===17){
    for(let k=0;k<Math.floor(w/.247);k++)for(let i=0;i<4;i++){
     let x=l+.124+k*.247;
     box(x,.277+i*.243,.119,.239,.239,.03,ivory);box(x,.277+i*.243,.146,.141,.141,.013,(i+k)%2?royal:mist,0,PI*.25)
    }
   }else{
    box(u,.742,.136,w,.063,.092,r.l?wood:sand);
    for(let k=0;k<Math.floor(w/1.1);k++)edge(l+k*1.1+.55,.46,.118,.934,.401,.028,.041,r.l?oak:sand)
   }
  }
 }
 let prev=-span/2;
 for(const [u,w] of cuts){
  wall(prev,u-w/2);prev=u+w/2;
  box(u,(H+doorH)*.5,.03,w,H-doorH,.124,glaze?glass:modern?pearl:r.color);
  for(let s of [-1,1]){
   box(u+s*w/2,doorH*.5,.07,modern?.086:.148,doorH,.248,modern?steel:ivory);
   if(!modern)for(let a of [.154,doorH-.14])box(u+s*w/2,a,.108,.26,.23,.304,sand)
  }
  box(u,doorH,.071,w+.296,modern?.131:.241,.282,modern?steel:ivory);
  if(!modern)box(u,doorH+.14,.097,w+.412,.086,.382,sand)
 }
 wall(prev,span*.5)
}
function ceiling(r,H,modern){
 const w=r.w,d=r.d;
 if([6,50,51,52].includes(r.id)){vault(r,H);return}
 if(r.id===47){box(0,H,0,w,.09,d,glass);for(let i=-7;i<=7;i++)box(i,H-.028,0,.067,.123,d,steel);return}
 tiled(0,H+.041,0,w,.149,d,modern?0xecece6:r.id===7||r.id===18?0x775032:0xd7bd97,modern?plaster:timber,2.9);
 if(modern){
  for(let i=-Math.floor(w*.304);i<=Math.floor(w*.304);i++){
   box(1.5*i,H-.049,0,.078,.04,d,steel);if(i%2===0)box(1.5*i,H-.071,0,.071,.044,d*.82,lamp)
  }
  return
 }
 const gilded=r.id===23||r.id===21||r.id===8;
 const end=r.id===23,step=gilded?1.11:1.63,rows=Math.round(w/step);
 for(let i=0;i<=rows;i++){
  let x=w*(i/rows-.5);
  box(x,H-.128,0,.148,.184,d,oak);
  if(gilded)box(x,H-.228,0,.047,.032,d,gilt);
  for(let s of [-1,1])box(x,H-.307,s*(d/2-.23),.219,.221,.416,wood,0,0,.41*s)
 }
 if(gilded||r.id===7||r.id===12){
  const n=Math.round(d/step);
  for(let i=0;i<=n;i++){
   const z=d*(i/n-.5);box(0,H-.132,z,w,.18,.16,wood);
   if(gilded){box(0,H-.227,z,w,.034,.045,gilt);if(i<n)for(let k=0;k<rows;k++)cyl(w*((k+.5)/rows-.5),H-.134,z+d/(2*n),.094,.163,gilt)}
  }
 }
 if(end){
  const q=PLATES['23.ceiling'],a=3.282,b=a*q.h/q.w;
  
  const item=record(r,'23.ceiling',[0,'The Coronation of Hebe','','Paolo Veronese · painted ceiling'],3,0,H-.34,r.d*.5,a,b,'ceiling');
  item.angle=0;
  local(0,H-.344,0,0,()=>specimen('23.ceiling',()=>picture('23.ceiling',a,b)),1,PI/2);
 }
 if(r.id===10){
  // Suspension from the first beam inside the south opening.
  local(w*(1/rows-.5),H-.218,r.doors[2][0].c-r.z,0,()=>{
   cyl(0,-.019,0,.067,.042,brass);
   cyl(0,-.165,0,.008,.294,iron);
   local(0,-.301,0,.212,()=>roomPiece('lantern'),1.154)
  })
 }else if(r.id!==17&&r.id!==1&&r.id!==16){
  let count=max(1,Math.floor(max(w,d)/6));
  for(let j=0;j<count;j++){
   const k=(j+.5)/count-.5;
   if(end&&abs(k)<.192)continue;
   local(w>d?k*w:0,0,w>d?0:k*d,0,()=>fixture(H-.19))
  }
 }
}
function furnishings(r,H){
 const id=r.id;
 if(id===13||id===19){
  for(let s of [-1,1]){
   if(id===13){
    const k=s<0?'13.0.1':'13.0.2',u=3.54*s,w=3.73,h=w*PLATES[k].h/PLATES[k].w;
    record(r,k,PANELS[k],3,u,1.882,.293,w,h,'picture');
    local(u,1.882,-r.d*.5+.293,0,()=>specimen(k,()=>picture(k,w,h)))
   }else foldingScreen(3.69*s,-r.d*.5+.362,0);
   if(!ISG_EXTRAS[id])foldingScreen(3.61*s,r.d*.5-.362,PI)
  }
  for(let s of [-1,1])local(s*(r.w/2-.314),0,0,-s*PI/2,()=>{
   for(let t of [-1,1]){
    box(.668*t,1.776,0,1.328,3.542,.164,red);edge(.665*t,1.772,.092,1.211,3.389,.079,.09,umber);
    for(let i=0;i<3;i++)edge(.664*t,.731+i*1.046,.102,.861,.831,.032,.072,gilt);
    donut(.245*t,1.619,.189,.091,brass)
   }
  })
 }
 if([6,50,51,52,14,20,24,11,49,53,22].includes(id)&&!ISG_EXTRAS[id]){
  for(let j=0;j<4;j++){
   const sideInfo=side(r,j);if(courtWall(id,j))continue;
   const {span,cuts,yaw}=sideInfo;
   const n=Math.floor(span/3.25);
   for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*span;
    if(cuts.some(([k,w])=>abs(k-u)<w/2+1.14))continue;
    const [x,z]=sideInfo.point(u,.62);
    local(x-r.x,0,z-r.z,yaw,()=>{
     if(id===14||id===20){
      if(id===14&&i%2===0)local(0,2.832,-.351,0,()=>picture('landing'+j+i,2.624,3.843,false,true));
      bench(0,0,0,1.974,oak)
     }else if(i%3===1){bench(0,0,0,1.97,ivory)
     }else{
      pedestal(0,0,.859,.312);if(i%3===2)statue(0,.867,0,.99);else{vase(0,.874,0,.413,ivory)}
     }
    })
   }
  }
 }
 if([4,5,7,8,12,18,21,23].includes(id)){
  const w=r.w*.57,d=r.d*.54;
  box(0,.016,0,w,.019,d,drape);
  for(let i=0;i<3;i++)local(0,.028+i*.002,0,0,()=>edge(0,0,0,w-.136-i*.138,d-.136-i*.138,.027,.004,i===1?brass:sand),1,-PI/2);
  for(let s of [-1,1]){
   bench(s*w*.354,0,0,1.528,oak);box(s*w*.354,.533,0,1.571,.092,.594,red);
   r.solids.push([r.x+s*w*.354,r.z,.827,.352])
  }
 }
 if(id===18){
  for(let s of [-1,1])for(let i=-3;i<4;i++){const x=i*4.24;
   box(x,H-.609,s*4.82,.571,1.11,3.58,oak,0,0,s*.44);
   box(x,H-.373,0,.442,.472,r.d,wood)
  }
 }
 if(id===42||id===43||id===45||id===46){
  if(id!==46)for(let i=-1;i<=1;i++)local(-r.w/2+.312,0,i*2.39,PI/2,()=>bookcase(2.244,2.42));
  for(let k of [-1,1])for(let i of [-1,1]){
   const x=k*r.w*.226,z=i*r.d*.213;
   if(id===43){local(x,0,z,-k*1.24,()=>chair(1.429,true,oak,royal,true));continue}
   bench(x,0,z,id===45?2.266:1.721,wood,.744);
   for(let t of [-1,1])local(x,0,z+.818*t,t>0?PI:0,()=>chair(.54,true,oak,royal))
  }
 }
 if(id===41){
  for(let s of [-1,1]){const x=s*6.4;
   box(x,.511,0,4.49,1.022,1.115,oak);box(x,1.065,0,4.721,.092,1.291,white);
   for(let k=-1;k<=1;k++){box(x+k*1.341,1.316,.007,.441,.306,.063,steel);cyl(x+k*1.341,1.193,0,.035,.213,steel)}
  }
 }
 if([44,56].includes(id)){
  for(let i=0;i<18;i++)box(-r.w*.5+1.28,(i+1)*.145,r.d*.291-i*.297,1.99,(i+1)*.29,.31,wood);
  rod([-r.w*.5+2.24,1,r.d*.291],[-r.w*.5+2.24,6.01,r.d*.291-5.048],.047,steel)
 }
 if(id===58){
  for(let j=0;j<3;j++)for(let s=0;s<4;s++)local(0,3.27+j*3.28,0,s*PI/2,()=>{
   box(0,0,6.75,15.56,.32,2.281,wood);box(0,.586,5.64,15.54,.984,.181,oak);
   box(0,1.12,5.64,15.54,.078,.158,brass);
   for(let i=-8;i<=8;i++){box(.694*i,.659,6.863,.633,1.06,.514,red);box(.694*i,.676,6.473,.591,.134,.548,red)}
  });
  cyl(0,.11,0,3,.192,wood);box(0,1.157,0,1.677,.312,2.244,dark);box(0,1.629,0,1.681,.085,2.24,dark,0,.443);
  for(let a of [-1,1])for(let b of [-1,1])cyl(.669*a,.666,.838*b,.062,.911,dark);
  box(0,1.111,1.209,1.616,.062,.311,white);for(let i=-12;i<=12;i++)box(i*.064,1.159,1.134,.029,.04,.209,dark)
 }
}
for(const r of places){
 const id=r.id;if([3,40,48,55].includes(id))continue;
 section(id);
 const modern=id>=41&&id<=47||id>=56;
 const H=modern?(id===58?13.7:id===47?4.31:5.266):[4.365,5.911,5.78][r.l];
 const lists=stock(r);
 local(r.x,r.y,r.z,0,()=>{
  tiled(0,-.065,0,r.w,.13,r.d,modern?0xd9d6c6:r.l?0xa56d43:id===17?0x8c8177:0xd2b995,r.l&&r.l>0?timber:stone,r.l?2.18:2.05);
  ceiling(r,H,modern);furnishings(r,H)
 });
 for(let j=0;j<4;j++){
  const wall=side(r,j),[x,z]=wall.point(0);
  local(x,r.y,z,wall.yaw,()=>{
   paneled(r,j,wall,H,modern);
   if(!modern||id===57)hang(r,j,wall,lists[j],H)
  })
 }
}


// Keep the lion in the cloister, facing the garden-side walk at the base of
// a shaft. Only the carved base and collars go on the inspection turntable.
function entry(k){
 const [,title,notes]=HIGHLIGHTS[k];return [0,title,'highlight',notes]
}
section(6);
{
 // Centre the ring mouldings under the missing outer shaft of the fifth pier.
 // Offset towards the walk to clear the paired column behind the carved back.
 const {shaftX}=gardnerGrounds;
 const r=at(6),u=-22.8*1.5/7-shaftX;
 const m=record(r,LION_KEY,entry(LION_KEY),3,u,.522,.426,1.89,.98,'sculpture');
 m.lion=true;
 local(m.x,0,m.z,0,()=>{
  shadow(0,0,2.56,1.239,.009);
  box(0,.016,0,2,.032,.86,arts.marble);
  shadow(-.716,0,.83,.99,.036);shadow(.384,0,1.25,1.126,.036);
  local(0,.032,0,0,()=>specimen(m.k,arts.lion));
  cyl(shaftX,1.645,0,.171,1.28,arts.marble);
  for(let i=0;i<3;i++)cyl(shaftX,2.197+i*.075,0,.212+.041*i,.079,arts.marble);
  box(shaftX,2.409,-.038,.662,.108,.62,arts.marble)
 })
}
section('court');
{
 const r=at(3);
 function placeArt(id,x,y,z,w,h,angle,draw){
  const k='3.h.'+id,mark=record(r,k,entry(k),3,x,y,0,w,h,'sculpture');
  mark.angle=angle;mark.z=z;
  local(x,0,z,angle,()=>specimen(k,draw))
 }
 const mosaic='3.h.11270';
 const floor=record(r,mosaic,entry(mosaic),3,0,.171,0,5.61,5.61,'mosaic');
 floor.z=0;
 local(0,0,0,0,()=>specimen(mosaic,()=>put(plane,mosaicTile,0,0,0,5.61,5.61,1),true));
 if(arts.court){
  placeArt(11261,-3.24,.419,0,2.27,.838,-PI/2,()=>arts.court(11261));
  placeArt(11258,.23,1.66,4.4,1.05,1.58,PI,()=>arts.court(11258));
  placeArt(11234,8.504,1.781,0,1.21,1.825,-PI/2,()=>arts.court(11234))
 }
}
// Exact records with no confirmed display image or position still belong in
// Collection. These have no 3D hit target or invented catalogue number.
for(const keys of Object.values(ISG_EXTRAS))for(const k of keys){
 if(markers.has(k))continue;
 if(k.startsWith('3.h.29')){
  const r=at(3),m={r,k,e:entry(k),kind:'plant',j:0,x:r.x,y:r.y+1.6,z:r.z,w:0,h:0,angle:0};
  markers.set(k,m);exhibits.push(m);
  specimen(k,()=>arts.botany(HIGHLIGHTS[k][0]),true);continue
 }
 const r=at(+k.split('.')[0]),m={r,k,e:entry(k),kind:'source',j:0,x:r.x,y:r.y+1.6,z:r.z,w:0,h:0,angle:0};
 r.references=true;markers.set(k,m);exhibits.push(m)
 const id=HIGHLIGHTS[k][0];
 if([11833,11655,11862,13425,13426].includes(id)){
  m.kind='paper';m.paper=true;m.screen=id===11833?2:id===11655?8:0;
  specimen(k,()=>arts.onPaper(id,m.screen),true)
 }
}
// A related print or painting can illustrate a reproduction or another
// impression. Keep the actual Gardner label in the room and show the related
// work only on a separate study mount, with the lending collection named.
for(const k of Object.keys(COMPARISONS)){
 const m=markers.get(k);
 if(!m||m.kind!=='label')continue;
 m.comparison=true;
 specimen(k,()=>{
  const art=PLATES[k],s=1.32/max(art.w,art.h),w=art.w*s,h=art.h*s,W=w+.238,H=h+.238;
  const face=mat(0xece1cf,{roughness:.99});
  paintings.push([k,face]);
  box(0,0,-.022,W,H,.044,oak);
  box(0,0,.008,W-.018,H-.018,.014,ivory);
  edge(0,0,.017,w+.025,h+.025,.004,.003,umber);
  edge(0,0,.017,w+.041,h+.041,.002,.002,brass);
  put(artFace(face,w,h),face,0,0,.018,w,h,1);
  edge(0,0,.016,W,H,.039,.078,umber);
  edge(0,0,.051,W-.028,H-.028,.007,.012,brass);
  edge(0,0,.053,W+.014,H+.014,.008,.018,oak);
  // Recessed backing, retainers and suspension wire.
  box(0,0,-.046,W-.029,H-.029,.006,mat(0x796048,{map:linen}));
  for(const sign of [-1,1]){
   for(const at of [-.31,0,.31]){
    box(sign*(W*.5-.031),at*H,-.052,.053,.018,.005,iron);
    box(at*W,sign*(H*.5-.031),-.052,.018,.053,.005,iron)
   }
   sphere(sign*W*.398,H*.18,-.051,.016,.016,.008,brass);
   rod([sign*W*.398,H*.18,-.062],[0,H*.28,-.082],.002,brass)
  }
 },true)
}
// A single physical display can have two published sightlines. Both guide
// numbers remain addressable from the collection and use the same camera.
for(const [key,original] of Object.entries(SAME_WORK)){
 const [id,wall,n]=key.split('.').map(Number),r=at(id);
 const e=Object.values(r.guide.walls)[wall].find(entry=>entry[0]===n);
 const copy={...markers.get(original),k:key,e};
 markers.set(key,copy);exhibits.push(copy)
}
// Evans Way and the museum approach. The street trees and massing are interpretive.
section('outside');
const granite=mat(0xc0b6a4,{map:stone}),windowPane=mat(0x304652,{metalness:.27,roughness:.24}),concrete=mat(0xd8d6c8);
box(-13,-.209,31,248,.31,187,grass);
tiled(-48,-.076,29,78,.142,6,0xddd5c4,stone,5);
box(-15,-.077,36,177,.114,7.998,0x747476);
for(let i=0;i<24;i++)box(-97+i*7,.009,36,2.806,.011,.074,0xeadfaa);
// Keep the curb level with the crossing where the visitor walks.
for(const z of [32,40]){
 box(-78.8,.029,z,49.4,.118,.206,concrete);
 box(11.8,.029,z,123.4,.118,.206,concrete)
}
tiled(-15,-.076,41.5,168,.145,3,0xcab8a1,stone,4);
for(let i=-2;i<=2;i++)box(-52+i*.849,.002,36,.494,.01,7.744,pearl);
for(let i=0;i<26;i++){
 const t=i/25;box(-52+32*t*t,-.046,43+41*t,3.71,.113,2.414,granite,.88*t);
 box(-72+4.34*i,-.053,58+8*sin(4*t),5.08,.106,2.41,granite,-.31*cos(4*t))
}
// Clusters of cutout leaves on intersecting branch planes. No camera-facing sprites.
function leafSpray(style){
 let seed=36448+style*137;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 function leaf(x,y,L,a,light){
  g.save();g.translate(x,y);g.rotate(a);
  const color=g.createLinearGradient(-L*.4,0,L*.4,0);
  const hue=(style?86:99)+r()*33-15,l=light*(style?1.14:1.03);
  color.addColorStop(0,'hsl('+hue+',49%,'+(l*.63)+'%)');color.addColorStop(.54,'hsl('+hue+',43%,'+l+'%)');color.addColorStop(.57,'hsl('+hue+',43%,'+(l*1.21)+'%)');color.addColorStop(1,'hsl('+hue+',45%,'+(l*.79)+'%)');
  g.fillStyle=color;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-L*.54,-L*.083,-L*.37,-L*.7,0,-L);g.bezierCurveTo(L*.13,-L*.72,L*.62,-L*.29,0,0);g.fill();g.restore()
 }
 for(let i=0;i<29;i++){
  const a=i*2.394,d=32+r()*158,x=256+d*cos(a),y=262+d*sin(a),b=28+(1-y/512)*17+r()*12;
  g.strokeStyle='#49391f';g.lineWidth=2.4;g.beginPath();g.moveTo(256,301);g.quadraticCurveTo(238+d*cos(a)*.78,273+d*sin(a)*.29,x,y);g.stroke();
  for(let j=0;j<32;j++){
   const u=r()*tau,k=r()*56,L=7+r()*21;
   leaf(x+cos(u)*k,y+sin(u)*k,L,u+r()*2,b+(r()-.5)*22)
  }
 }
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=3;
 return new T.MeshLambertMaterial({map:m,alphaTest:.365,side:T.DoubleSide})
}
const sprays=[leafSpray(0),leafSpray(1)];
const twig=mat(0x55452e,{map:plaster,roughness:1});
// Keep the distant canopy light. Open-ended branches terminate inside the
// sprays. The three trees beside the entrance path have individually drawn leaves.
const taper=new T.CylinderGeometry(.57,1,1,5,1,true);
const fineTwig=new T.CylinderGeometry(.38,1,1,3,1,true);
function tree(x,z,h,spread=1,evergreen=false){
 const a=h*.464,base=[x+.117,a,z-.085];
 rod([x,-.104,z],base,h*.033,twig,taper);
 shadow(x,z,h*1.14,h*.813,.026);
 for(let i=0;i<7;i++){
  const t=i*2.4,r=(.093+.176*rng())*h*spread,p=[x+r*cos(t),a+h*(.198+.217*rng()),z+r*sin(t)];
  const mid=[x+r*.56*cos(t+.17),a+h*(.022+.15*rng()),z+r*.61*sin(t+.17)];
  rod([x+.06,h*(.26+.138*rng()),z-.05],mid,h*.014,twig,taper);rod(mid,p,h*.011,twig,taper);
  for(let n=0;n<6;n++){
   const v=n*2.4+t;
   const px=p[0]+cos(v)*h*.104*spread,py=p[1]+(rng()-.5)*h*.277,pz=p[2]+sin(v)*h*.101*spread;
   if(!gardnerGrounds.compact||n%2===0)rod(mid,[px,py,pz],.028,twig,fineTwig);
   const w=h*(.305+rng()*.13)*spread;
   const m=sprays[+(py>h*.74&&!evergreen)];
   for(let k=0;k<2;k++){
    const a=.32-rng()*.7;
    if(!gardnerGrounds.compact||k===0)put(plane,m,px,py,pz,w*1.1,w*1.14,1,a,v+1.613*k,.31*cos(v))
   }
  }
 }
}
for(let x of [-83,-73,-63,-43,-33,-23,-12,-2,8,18,28,38]){
 // Continue the tree line into the park where it opens around the crossing.
 const setback=x===-63||x===-43;
 tree(x,setback?54:31.13,6.9+rng()*2.2,.815);tree(x+1.41,41.76,6.68+rng()*2.8,.864)
}
for(let i=0;i<54;i++){
 const x=-72+152*rng(),z=45+rng()*49;
 if(abs(x+52-32*pow((z-43)/41,2))<4)continue;
 tree(x,z,7.8+rng()*5.1)
}
gardnerGrounds.plantings(T,put,shadow,at(40).solids);
for(let x=-84;x<50;x+=13){
 cyl(x,2.32,40.601,.074,4.67,iron);cyl(x,.301,40.601,.153,.62,iron);sphere(x,4.742,40.601,.215,.363,.215,lamp);put(cone,iron,x,5.144,40.601,.26,.231,.26);
 local(x+2,0,43.541,PI,()=>{bench(0,0,0,2);for(let j=0;j<3;j++)box(0,.703+.115*j,-.193,1.987,.089,.047,wood)})
}
function sign(str,x,y,z,w,h,fg,bg){
 const c=document.createElement('canvas');c.width=2048;c.height=156;
 const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.font='104px Georgia, serif';g.fillText(str,c.width/2,c.height*.493,c.width*.945);
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;m.minFilter=T.LinearMipmapLinearFilter;
 put(plane,basic(0xffffff,{map:m}),x,y,z,w,h,1)
}
function band(x,y,z,w,h,material=windowPane){
 box(x,y,z,w,h,.111,material);edge(x,y,z+.084,w,h,.088,.095,sand);
 box(x,y,z+.095,.051,h,.083,iron);box(x,y,z+.092,w,.066,.061,iron);box(x,y-h/2,z+.088,w+.169,.129,.33,ivory)
}
function streetwall(x,z,w,h,c,ang){
 local(x,0,z,ang,()=>{
  box(0,h/2,-6.3,w,h,12.523,c);box(0,h,-6,w+.401,.41,12.71,umber);
  box(0,h-.624,0,w,.29,.42,ivory);box(0,3.558,0,w,.18,.426,sand);
  for(let i=0;i<Math.floor(w/2.96);i++)for(let y=2.117;y<h-1;y+=3.512)band(-w/2+1.65+3*i,y,.021,1.271,2.102);
  box(0,1.527,.19,1.644,3.07,.34,oak);box(w*.23,h+.528,-3,1.11,1.427,.871,clay)
 })
}
for(let j=0;j<9;j++){
 streetwall(-83,14-j*13,12.924,13.68+j%3*3.56,j%2?clay:wood,PI/2);
 streetwall(50,23-j*13,12.94,j%2?17.212:13.785,j%2?sand:clay,-PI/2);
 streetwall(-67+14*j,-35,13.949,j%2?13.75:17.19,clay,0)
}
// Palace envelope, warm brick rustication, tiled cornice and clustered chimney pots
for(const [x,z,w,angle] of [[0,21.835,49.22,0],[24.646,4.55,34.751,PI/2],[0,-12.842,49.22,PI],[-24.642,4.55,34.751,-PI/2]]){
 local(x,0,z,angle,()=>{
  const gaps=angle<0?[[3.271,7.623]]:angle===0?[[-24.61,-11.49],[-1.194,1.194]]:[];
  let k=-w/2;
  for(let [a,b] of [...gaps,[w/2,w/2]]){
   if(a-k>.01)tiled((k+a)/2,2.138,0,a-k,4.356,.174,0xc27b55,brick,3.21);
   k=b
  }
  tiled(0,12.88,0,w,17.32,.174,0xd89976,brick,3.34);
  for(let y of [4.417,10.437,16.536,20.997])box(0,y,.052,w+.24,.186,.428,sand);
  box(0,21.507,.012,w+.67,.37,1.258,pot);box(0,21.182,.198,w+.48,.267,.717,wood);
  const n=Math.round(w/3.776);
  for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5);
   for(let y of [2.441,7.491,13.566,18.866]){
    if(y<4&&gaps.some(([l,h])=>u>l-.83&&u<h+.83))continue;
    band(u,y,.177,1.344,y<4?2.074:2.542);
    if(y>4&&y<16){arc(u,y+1.286,.243,.739,.641,0,PI,ivory,.092,13);
     for(let s of [-1,1])box(u+s*.98,y,.146,.443,2.722,.078,green)}
   }
   for(let v=-2;v<=2;v++)box(u+v*.696,20.937,.331,.266,.41,.594,wood,0,0,-.38)
  }
  for(let s of [-1,1]){const p=s*w*.294;
   box(p,21.924,-.911,1.566,3.729,1.096,clay);box(p,23.846,-.911,1.843,.281,1.306,sand);
   for(let k=-1;k<=1;k++)cyl(p+.478*k,24.207,-.911,.16,.697,pot)
  }
 })
}
// New Wing pavilions, patinated copper folded sheets over a transparent ground floor
function pavilion(x,z,w,d,h){
 box(x,5.21+h/2,z,w,h,d,zinc);
 for(let i=0;i<4;i++){
  const len=i%2?d:w,other=i%2?w:d;
  local(x+sin(PI*i/2)*(other/2+.063),5.21,z+cos(PI*i/2)*(other/2+.063),PI*i/2,()=>{
   for(let u=.229;u<len;u+=.531)box(u-len/2,h/2,0,.049,h,.067,0x689b8f);
   box(0,h-.062,.116,len+.481,.201,.372,steel);
   if(i===0||i===1){
    box(0,h*.47,.072,len*.685,3.479,.163,windowPane);
    for(let k=-2;k<=2;k++)box(k*len*.134,h*.47,.199,.073,3.499,.121,steel);
    edge(0,h*.47,.198,len*.694,3.503,.101,.176,steel);
    for(let j=0;j<4;j++)box(0,h*.47+1.363-j*.256,.32,len*.695,.047,.372,zinc,0,0,-.196);
    box(0,h*.47-1.782,.26,len*.703,.201,.401,steel)
   }
  })
 }
}
pavilion(-60,17,10.42,16.236,8.719);pavilion(-60,-.74,10.267,16.59,10.543);
pavilion(-47,-1.968,15.298,15.88,14.271);pavilion(-44,16.95,10.234,16.212,8.261);
box(-52,5.335,21.37,26.31,.206,10.793,steel);box(-52,4.36,27.23,12.55,.183,3.552,steel);
for(let x of [-63.92,-58,-46,-40.08])cyl(x,2.656,26.45,.106,5.294,steel);
for(let i=-7;i<=7;i++)box(-52+.82*i,4.446,27.151,.086,.221,3.651,steel);
sign('Isabella Stewart Gardner Museum',-52,4.751,29.031,12.721,.874,'#fff7da','#24413e');
for(let s of [-1,1]){
 box(-52+s*3.04,1.741,26.409,1.873,3.43,.119,windowPane);
 edge(-52+s*3.04,1.745,26.514,1.894,3.473,.067,.091,steel);
 for(let y of [1.14,1.248])box(-52+s*3.04,y,26.504,1.91,.034,.057,pearl);
 cyl(-52+s*2.324,1.211,26.642,.031,.967,brass);
 for(let i=0;i<3;i++)cyl(-52+s*(3.49+.86*i),.429,29.674,.083,.894,steel);
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)box(-52+s*(1.58+i*.826),4.227,26.399+j*1.026,.482,.035,.064,lamp);
 
 box(-52+s*5.294,1.969,26.533,.931,3.911,.189,0x8e3727)}

tiled(-52,-.016,27.48,9,.031,3.044,0xe9e2d4,stone,3);
for(let k=0;k<3;k++)local(-63.161+10.338*k,0,28.909,0,()=>{if(k===1)return;vase(0,.024,0,.47,pot);cluster(0,0,.927,orange,.906)});
for(let j=0;j<21;j++){
 const x=-38+j*.592,z=17.876+3.396*sin(j*.34);
 box(x,.022,z,1.685,.095,1.532,granite,.24*cos(j));
 if(j%4===0)tree(x,z-2.137,4.584+rng(),.824);
 for(let k of [-1,1])put(orbGeo,pick([moss,green]),x,.317,z+k*1.26,.74,.51,.58)
}
for(let i=0;i<15;i++){
 let x=-11.668+1.867*i;
 box(x,.061,37.828,.24,.16,.164,iron);if(i%3===0)tree(x,34.413+sin(i),6.85,.77);
 for(let t of [-1,1])put(orbGeo,moss,x,.427,29.43+3.247*t+sin(i),1.075,.739,1.167)
}
for(let j=0;j<44;j++){
 const t=j/43,a=t*PI*2;
 box(-.002+9.144*sin(a),.013,28.013+4.121*cos(a),2.152,.078,1.481,granite,.599*sin(a))
}
for(let i=-4;i<=4;i++)box(0,.029,23.07+.412*i,1.495,.106,.466,granite);


// A second instance of the Macknight sculpture stands clear of the wall for a full orbit.
section('study');diana();
box(0,-3.51,0,1.088,7,.599,0x263531);
box(0,-.006,0,1.102,.012,.612,0x3c443c);
box(0,-.016,0,1.092,.008,.603,0x8b7248);
shadow(0,0,1.52,.79,.001);
// Weld each rigid group once. Clothing, hair and features then cost one draw per joint.
const skinCloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
function weld(actor){
 for(const child of actor.children)if(child.isGroup)weld(child);
 const meshes=actor.children.filter(o=>o.isMesh&&!o.material.transparent);
 if(!meshes.length)return;
 const pos=[],norm=[],colors=[],idx=[],p=V(),matrix=new T.Matrix3();
 for(const o of meshes){
  const {position,normal}=o.geometry.attributes,n=pos.length/3;
  matrix.getNormalMatrix(o.matrix);
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(o.matrix);pos.push(p.x,p.y,p.z);
   p.fromBufferAttribute(normal,i).applyNormalMatrix(matrix);norm.push(p.x,p.y,p.z);
   const col=o.material.color;colors.push(col.r,col.g,col.b)
  }
  if(o.geometry.index)for(const i of o.geometry.index.array)idx.push(i+n);
  else for(let i=0;i<position.count;i++)idx.push(n+i)
 }
 actor.remove(...meshes);
 const g=new T.BufferGeometry();g.setIndex(idx);
 for(const [k,a] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
 actor.add(new T.Mesh(g,skinCloth))
}
const people=[];
// One reader on the approach and one in the Macknight Room. These sections
// never appear together. Use the same mesh and contact shadow on both routes.
const reader=TourPeople.create('visitor',innerWidth<750||matchMedia('(pointer: coarse)').matches);
const readerGeometry=new T.BufferGeometry();
readerGeometry.setIndex(new T.BufferAttribute(reader.indices,1));
readerGeometry.setAttribute('position',new T.BufferAttribute(reader.positions,3).setUsage(T.DynamicDrawUsage));
readerGeometry.setAttribute('normal',new T.BufferAttribute(reader.normals,3).setUsage(T.DynamicDrawUsage));
const readerColors=new T.BufferAttribute(reader.colors,3,true);
const linearColor=new T.Color();
const linearRGB=new Float32Array(reader.colors.length);
for(let i=0;i<readerColors.count;i++){
 linearColor.fromBufferAttribute(readerColors,i).convertSRGBToLinear().toArray(linearRGB,3*i)
}
readerGeometry.setAttribute('color',new T.BufferAttribute(linearRGB,3));
readerGeometry.boundingSphere=new T.Sphere(V(0,.84,0),1.06);
const readerCloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});
const soles=reader.groups.filter(group=>group.shoe);
let lastReaderTime=-1,lastReaderRoom;
function poseReader(contacts,r,t,swing,cycle,distance){
 if(lastReaderRoom===r&&t-lastReaderTime<(distance<5?1/30:distance<12?1/15:1/6))return;
 reader.pose(t,swing,cycle);
 readerGeometry.attributes.position.needsUpdate=readerGeometry.attributes.normal.needsUpdate=true;
 // Follow each sole independently, softening its contact patch as it rises.
 soles.forEach(({from,to},i)=>{
  let x=0,z=0,y=Infinity;
  for(let v=from;v<to;v+=3){
   x+=reader.positions[v];z+=reader.positions[v+2];y=min(y,reader.positions[v+1])
  }
  const patch=contacts[i],weight=max(0,1-9*y);
  patch.position.set(3*x/(to-from),.006,3*z/(to-from));
  patch.scale.set(.23*weight,.39*weight,1)
 });
 lastReaderTime=t;lastReaderRoom=r
}
function visitor(id,p,q,phase,guide=false){
 const r=at(id),actor=new T.Group(),coat=pick([0x154858,0x933b2a,0xc89643,0x385e4a,0x4d506e,0xa86350,0xc3b79d]),pants=pick([0x29313e,0x57463c,0x545666,0x977453]);
 const hair=pick([0x372419,0xbb9b6c,0x2e2423,0x774427,0x948476]),skin=pick([0xc78557,0x995934,0xe7b384,0x81523e,0xe5ac7c]);
 const pack=rng()>.53,tall=.919+rng()*.153;
 sections.get([40,48,55].includes(id)?'outside':id).add(actor);
 const pivot=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 if(guide){
  const mesh=new T.Mesh(readerGeometry,readerCloth);
  mesh.receiveShadow=true;actor.add(mesh);
  direct=actor;shadow(0,.04,.76,.69,.009);direct=null;
  const contacts=soles.map(()=>{
   const patch=new T.Mesh(plane,shade);patch.rotation.x=-PI/2;actor.add(patch);return patch
  });
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
  people.push({r,actor,p,q,phase,len,contacts,yaw:Math.atan2(q[0]-p[0],q[1]-p[1])});
  return
 }
 actor.scale.setScalar(tall);
 const body=pivot(actor,0,.89,0),head=pivot(body,0,.559,.017),limbs=[],style=people.length%6;
 const scarf=[0x894138,0xc4a460,0x2c3a42,0xe0dec9,0xca7748,0x739c99][style];
 const sneaker=[0x331f1a,0xe5dbbf,0x25303b,0xbd814f,0x363431,0x842c20][style];
 direct=actor;shadow(0,0,.83,.58,.045);
 direct=body;sphere(0,.229,0,.215,.324,.145,coat);sphere(0,.406,0,.237,.109,.131,coat);
 cyl(0,.519,0,.065,.131,skin);cyl(0,.475,0,.109,.061,coat);
 cyl(0,.014,0,.162,.085,coat);
 for(const s of [-1,1]){
  rod([.079*s,.46,.113],[.006*s,.298,.149],.023,scarf);
  rod([.161*s,.069,.087],[.096*s,.124,.134],.007,scarf);
 }
 for(let i=0;i<4;i++)sphere(.005,.103+i*.062,.139,.009,.009,.006,brass);
 if(pack){sphere(0,.235,-.149,.175,.231,.096,wood);box(0,.212,-.214,.231,.153,.088,oak);
  box(0,.27,-.263,.21,.06,.015,wood);box(0,.236,-.275,.03,.036,.007,brass);
  for(const s of [-1,1]){rod([.128*s,.199,.109],[.151*s,.496,.04],.023,wood);rod([.151*s,.496,.04],[.113*s,.399,-.163],.02,wood)}}
 else{cyl(0,.491,0,.116,.081,scarf);box(.093,.369,.124,.101,.266,.04,scarf,0,-.1);
  for(let i=0;i<4;i++)box(.058+i*.019,.233,.13,.011,.041,.015,scarf)}
 direct=head;sphere(0,.127,0,.106,.139,.112,skin);sphere(0,.186,-.027,.121,.114,.123,hair);
 sphere(0,.107,.107,.016,.024,.014,skin);
 sphere(0,.061,.055,.072,.069,.052,skin);
 for(let i=0;i<9;i++)sphere(-.094+i*.022,.217+.017*sin(i*.47+style),.047,.031,.048,.055,hair,-.34);
 if(style===1||style===5){cyl(0,.266,0,.117,.089,scarf);cyl(0,.229,0,.124,.03,scarf);sphere(0,.226,.108,.123,.011,.081,scarf)}
 if(style===4){sphere(0,.13,-.119,.059,.112,.056,hair,-.4);sphere(.037,.013,-.162,.054,.093,.046,hair,.24)}
 if(style===3)rod([-.019,.128,.122],[.019,.128,.122],.003,iron);
 if(rng()<.44){sphere(0,.092,-.098,.114,.159,.066,hair);sphere(0,.237,-.118,.073,.071,.063,hair)}
 for(const s of [-1,1]){
  direct=head;
  sphere(s*.041,.128,.105,.018,.009,.006,white);sphere(s*.041,.127,.11,.008,.009,.006,umber);
  sphere(s*.041,.149,.102,.024,.005,.006,hair,-s*.193);
  if(style===3){donut(s*.044,.128,.121,.028,iron);rod([s*.071,.128,.121],[s*.109,.119,.006],.003,iron)}
  rod([0,.076,.105],[s*.025,.081,.101],.003,0x7a3626);
  sphere(s*.106,.111,.013,.017,.026,.015,skin);
  const leg=pivot(actor,s*.099,.894,0),shin=pivot(leg,0,-.399,0),arm=pivot(body,.205*s,.385,0);
  direct=leg;sphere(0,-.195,0,.1,.259,.099,pants);
  direct=shin;sphere(0,-.191,0,.078,.244,.083,pants);
  cyl(0,-.346,0,.072,.043,pants);
  sphere(0,-.424,.049,.078,.057,.147,sneaker);sphere(0,-.468,.049,.079,.019,.15,ivory);
  for(let i=0;i<3;i++)box(0,-.379-.006*i,.098+i*.019,.089,.008,.011,ivory);
  direct=arm;sphere(.019*s,-.124,0,.071,.195,.082,coat);
  const elbow=pivot(arm,.023*s,-.267,0);direct=elbow;
  sphere(0,-.109,0,.057,.153,.063,coat);cyl(0,-.226,0,.052,.047,scarf);
  sphere(0,-.294,.001,.043,.069,.048,skin);sphere(-s*.024,-.279,.039,.016,.037,.021,skin,-s*.38);
  if(style%3===0&&s===1){
   box(.04,-.325,.028,.016,.162,.107,ivory);box(.05,-.325,.028,.003,.142,.086,0x375448);box(.052,-.302,.027,.004,.052,.053,sand)
  }
  limbs.push({s,arm,elbow,leg,shin})
 }
 direct=null;
 weld(actor);people.push({style,r,actor,head,body,p,q,phase,limbs,len:Math.hypot(q[0]-p[0],q[1]-p[1]),yaw:Math.atan2(q[0]-p[0],q[1]-p[1])})
}
[
 [40,[-51.15,27.37],[-51.15,41.44],true],[40,[-61,30.25],[-49,30.25]],[40,[-45,29.5],[-38.71,29.5]],[40,[-65,42.5],[-39.5,42.5]],[40,[-55,45.4],[-62,47.1]],
 [55,[-.14,22.488],[-.14,24.817]],[48,[-35,17.444],[-23.54,17.444]],
 [41,[-52.39,24.933],[-52.39,18.25]],[41,[-62,23.61],[-56,23.61]],[44,[-49.2,9],[-49.2,15]],
 [47,[-37.04,9.42],[-26.75,9.42]],[6,[-10.04,9.34],[-3.55,9.34]],[6,[3.11,9.06],[9.72,9.06]],
 [50,[12.97,-6.015],[12.97,7.88]],[51,[-9,-9.33],[7,-9.33]],[10,[16.89,-4.332],[22.784,-4.332],true],[0,[17.36,2.37],[17.36,10.32]],
 [17,[-7.372,16.67],[13.86,16.67]],[2,[-9.1,19.558],[9.14,19.558]],[25,[16.847,19.8],[22.57,19.8]],
 [14,[7,-9.47],[-7,-9.47]],[5,[13.5,-10.474],[22.668,-10.474]],[12,[17.37,-2.796],[17.37,6.336]],[12,[22.381,5.656],[13.41,5.656]],
 [8,[13.23,19.611],[21.363,19.611]],[18,[-21.15,11.48],[9.1,11.48]],[18,[6.245,18.473],[-20.168,18.473]],
 [4,[-21.914,-9.13],[-14.38,-9.13]],[4,[-17.27,1.433],[-17.27,-8.785]],[20,[-5.88,-9.488],[8.04,-9.488]],
 [23,[13.822,-10.702],[21.452,-10.702]],[21,[16.901,-3.231],[16.901,5.929]],[9,[21.41,9.858],[-13.61,9.858]],
 [9,[-11.94,11.232],[12.079,11.232]],[7,[-15.21,1.828],[-21.944,1.828]],[57,[-52.112,11.977],[-42.25,11.977]]
].forEach(([id,p,q,guide],i)=>visitor(id,p,q,i*3.15+.81,guide));
function animate(t,eye,detail){
 for(const {style,r,actor,head,body,p,q,phase,limbs,len,yaw,contacts} of people){
  if(!actor.parent.visible)continue;
  const walk=len/(.762+.081*cos(phase)),half=walk+3.33;
  // On arrival the reader is taking a last look at the guide by the crossing.
  const s=(t+(contacts&&r.id===40?walk-.68:phase))%(half*2),back=s>=half,f=s%half;
  const moved=min(1,f/walk),k=back?1-moved:moved,swing=min(1,max(0,(walk-f)*3.63),f*3.63),step=f*5.417;
  const turn=max(0,min(1,(f-walk-1.7)/1.54)),a=turn*turn*(3-2*turn);
  actor.position.set(p[0]+(q[0]-p[0])*k,r.y+.012,p[1]+(q[1]-p[1])*k);
  const distance=Math.hypot(eye.x-actor.position.x,eye.z-actor.position.z);
  actor.visible=(!detail||detail.r!==r)&&distance>.894;
  actor.rotation.y=yaw+PI*((back?1:0)+a);
  if(contacts){
   const z=actor.position.z;
   actor.position.y=r.id===40?(abs(z-36)<3.98?.008:-.003):.001;
   if(actor.visible)poseReader(contacts,r,t+phase,swing,moved*len/.952,distance);
   continue
  }
  const studyArt=(1-swing)*sin(PI*min(1,max(0,(f-walk)/3.33)));
  head.rotation.y=.106*sin(t+phase)+studyArt*.851*(style%2?-1:1);
  head.rotation.z=.051*sin(t*.91+phase);
  body.rotation.z=.025*sin(step)*swing;
  head.rotation.x=-.071+.052*cos(.659*t+phase)-.206*studyArt;body.position.y=.895+.021*swing*abs(cos(step))+.0035*sin(t*2);
  body.rotation.y=.082*sin(step)*swing;
  for(const {s,arm,elbow,leg,shin} of limbs){
   const v=s*sin(step)*swing;arm.rotation.x=.31*v+.024;leg.rotation.x=-.374*v-.038;
   elbow.rotation.x=-.289-.16*swing*(1-v)-.26*studyArt;
   shin.rotation.x=.099+.36*max(0,s*cos(step))*swing;arm.rotation.z=s*.089
  }
 }
}

flush();
return {sections,exhibits,markers,animate,people,mirror}
}

return {at,stops,places,build,titles}
}
