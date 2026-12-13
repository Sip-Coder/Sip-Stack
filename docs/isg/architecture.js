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
place(40,0,-87,26,45,84,0x637852,"Evans Way Park","Boston’s Fenway. Cross the tree-lined approach to Renzo Piano’s glass entrance. The historic Palace rises to the right.");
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
place(3,0,-11.4,-8,11.4,7.9,0xddaf92,null,"Look up through four storeys of Venetian windows to a glass roof. In April, hanging nasturtiums cascade from the balconies.");
place(50,0,11.4,-8,15.5,12,0xd0b98e,"North Cloister","Look between the carved capitals towards the double stairs. Stone fragments and sarcophagi line the walk.",-Math.PI/2);
place(51,0,-11.4,-12.6,11.4,-8,0xb9a17f,"West Cloister","Stone benches under the vaults offer a view of the opposite balconies. The Palace stairs rise from this side.",Math.PI);
place(52,0,-15.6,-8,-11.4,7.9,0xd8b583,"South arcade","A shaded turn below the grand return stairs.",Math.PI/2);
place(24,0,-24.4,-12.6,-11.4,-8,0x998468,null,"The old Worthington Street entrance faced today’s Palace Road. Wood carvings recall Isabella’s travels in Asia.");
place(53,0,-24.4,-8,-15.6,7.9,0xc8ac8b,"Rear Hall","A transition between the historic domestic entrance and the cloister.");
place(11,0,11.4,-12.6,24.4,-8,0xd6c29e,"Main Entrance Passage","The Palace originally welcomed visitors from the Fenway side. Today the public arrives through the New Wing.",Math.PI/2);
place(10,0,15.5,-8,24.4,-2.8,0xb89667,null,"Dodge Macknight’s watercolors share the room with works by Gardner’s circle. Find Paul Manship’s Diana on the west wall.");
place(22,0,15.5,-2.8,24.4,.6,0xb59a70,null,"A compact room tucked next to the Macknight Room. Its arrangement here is interpretive.",Math.PI/2);
place(0,0,15.5,.6,24.4,12,0x49677b,null,"A low ceiling, blue fabric and intimate alcoves set off the work of Gardner’s friends.");
place(54,0,15.5,12,24.4,16.8,0xbcb49f,"Fenway Gallery","A space for changing exhibitions. The display here is illustrative.");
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
place(4,1,-24.4,-12.6,-11.4,3.8,0x4b624d,null,"Rembrandt’s early self-portrait remains here. Empty frames mark works taken in 1990.",Math.PI/2);
place(20,2,-11.4,-12.6,11.4,-8,0x406794,"Third Floor Stairhall","Carved fragments and sculpture punctuate another deep blue landing.",Math.PI/2);
place(23,2,11.4,-12.6,24.4,-5,0x885432,null,"Look up at The Coronation of Hebe within a gilded coffered ceiling. Stamped leather and Venetian views line the room.");
place(21,2,11.4,-5,24.4,7.9,0x824336,null,"Titian’s Europa hangs among elaborate textiles and Rococo furniture.",Math.PI);
place(9,2,-17.4,7.9,24.4,12.8,0x846747,null,"Art, books, letters and keepsakes stretch along the east side of the Palace towards the Chapel.",-Math.PI/2);
place(1,2,-24.4,7.9,-17.4,12.8,0x675446,null,"A Gothic window from Soissons Cathedral rises over the consecrated altar at the south end of the Long Gallery.",-Math.PI/2);
place(19,2,-24.4,3.8,-11.4,7.9,0x724334,null,"Painted screens and lacquer make this passage a gallery in its own right.");
place(7,2,-24.4,-12.6,-11.4,3.8,0x615440,null,"Closed to the public in Gardner’s lifetime, the Gothic Room holds Sargent’s portrait of Isabella.");
place(56,-1,-65,4,-55,22,0xe3e4de,"New Wing · Upper Landing","The contemporary galleries and performance space are reached from the New Wing.",Math.PI/2);
place(57,-1,-55,10,-39,22,0xd8d7d1,"Hostetter Gallery","A flexible gallery for changing exhibitions. The freestanding panels show a study of the building’s colors.");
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
 function pattern(type){
  const c=document.createElement('canvas'),size=512;c.width=c.height=size;const g=c.getContext('2d');
  g.fillStyle='#fbf7f2';g.fillRect(0,0,size,size);
  for(let i=0;i<4500;i++){
   g.fillStyle='rgba(53,31,18,'+(rng()*.085)+')';
   g.fillRect(rng()*512,rng()*512,type==='wood'?rng()*175:rng()*8,1+rng()*3)
  }
  if(type==='stone'||type==='brick'||type==='wood'){
   const brick=type==='brick',wood=type==='wood',n=brick?14:wood?6:4,a=512/n,b=brick?128:wood?512:128;
   for(let i=0;i<n;i++)for(let j=-1;j<512/b;j++){
    const x=b*(j+(brick&&i%2?.5:0));
    g.fillStyle='rgba(68,40,17,'+(.035+rng()*.14)+')';g.fillRect(x,i*a,b,a);
    g.lineWidth=brick?4:1.6;g.strokeStyle=brick?'#ffe7c9':'#826c55';g.strokeRect(x,i*a,b,a);
    g.lineWidth=1.2;g.strokeStyle='#fffbf8';g.strokeRect(x+2,i*a+2,b-4,a-4)
   }
  }
  if(type==='silk'){
   g.lineWidth=2;g.strokeStyle='#c4a88b';g.fillStyle='rgba(100,65,27,.13)';
   for(let x=0;x<=512;x+=64)for(let y=(x/64%2)*80;y<=600;y+=160){
    for(const dir of [-1,1]){
     g.beginPath();g.moveTo(x,y-50);g.bezierCurveTo(x+dir*8,y-21,x+dir*49,y-14,x,y+31);g.quadraticCurveTo(x+dir*5,y+6,x,y-30);g.stroke();g.fill();
     for(let i=0;i<4;i++){g.beginPath();g.ellipse(x+dir*(15+i*5),y-5+i*11,5,13,.66*dir,0,tau);g.fill()}
    }
   }
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const stone=pattern('stone'),timber=pattern('wood'),linen=pattern('silk'),brick=pattern('brick'),plaster=pattern('plaster');
 const ivory=mat(0xf0d9b0),sand=mat(0xcda779),rose=mat(0xe8b29b,{map:plaster}),umber=mat(0x43271c),wood=mat(0x995930,{map:timber}),oak=mat(0x67412a,{map:timber}),
  gilt=mat(0xdba44d,{metalness:.43,roughness:.38}),brass=mat(0xa87030,{metalness:.35}),iron=mat(0x302c29),bronze=mat(0x78543b,{roughness:.33,metalness:.32}),
  white=mat(0xffefd2),dark=mat(0x1b2122),lamp=basic(0xffe1a3),sky=basic(0xcadfe5),glass=mat(0x8ec7d5,{transparent:true,opacity:.16,roughness:.12,depthWrite:false,side:T.DoubleSide}),
  green=mat(0x315d43),leaf=mat(0x699345),grass=mat(0x77954d),moss=mat(0x40652e),pot=mat(0xab5530),red=mat(0x8b2424),royal=mat(0x26535f),ochre=mat(0xdf8b2d),clay=mat(0xb66546,{map:brick}),
  amber=mat(0xfbbc30),orange=mat(0xee581f),mist=mat(0x7daca9),drape=mat(0x762c3a,{map:linen});
 const C=new Map(),solid=v=>{if(typeof v!=='number')return v;if(!C.has(v))C.set(v,mat(v));return C.get(v)};
 const cube=new T.BoxGeometry(1,1,1),pillar=new T.CylinderGeometry(1,1,1,9),ball=new T.SphereGeometry(1,12,8),low=new T.IcosahedronGeometry(1,0),orbGeo=new T.IcosahedronGeometry(1,1),cone=new T.CylinderGeometry(.07,1,1,10),ring=new T.TorusGeometry(1,.105,6,24),round=new T.TorusGeometry(1,.063,6,24,PI),disc=new T.CircleGeometry(1,24);
 const cache=new Map(),batches=new Map(),temp=new T.Object3D(),axis=V(0,1,0),frame=new T.Object3D(),exhibits=[],nodes=[],sections=new Map();
 const worldXf=new T.Matrix4(),I=new T.Matrix4();let xf=I,layer='outside',direct=null;
 function section(id){layer=id;if(!sections.has(id)){const group=new T.Group();group.name=String(id);sections.set(id,group);world.add(group)}}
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
  const id=layer+'/'+geo.id+'/'+m.id;
  if(!batches.has(id))batches.set(id,{geo,m,layer,transforms:[]});
  batches.get(id).transforms.push(worldXf.clone())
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
  const t=map.clone();t.repeat.set(w/s,(h>.14?h:d)/s);t.needsUpdate=true;
  box(x,y,z,w,h,d,mat(color,{map:t}))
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
  for(let j=0;j<6;j++){let v=tau*j/6,x=.4*cos(v),z=.4*sin(v);rod([0,b-.1,0],[x,b,z],.015,brass);cyl(x,b+.095,z,.032,.19,ivory);sphere(x,b+.212,z,.041,.082,.041,lamp)}
 }
 function easelLight(x,y,z,color,power,range){const l=new T.PointLight(color,power,range,1.5);l.position.set(x,y,z);world.add(l);nodes.push(l)}

// Historic court. Keep the mosaic at grade and the planted beds out of the visitor circulation.
const courtWall=(id,j)=>({6:3,50:2,51:1,52:0,4:0,13:0,14:1,5:2,12:2,18:3,7:0,19:0,20:1,9:3,23:2,21:2,0:2}[id]===j&&id!==0);
const vineLeaf=mat(0x397346,{side:T.DoubleSide}),lime=mat(0x85ab4c,{side:T.DoubleSide});
function frond(x,y,z,angle,len,lift,m){
 const points=[];
 for(let j=0;j<=6;j++){
  let f=j/6;points.push([x+len*f*cos(angle),y+lift*sin(f*PI*.82)-.36*f*f,z+len*f*sin(angle)])
 }
 line(points,.012,m);
 for(let j=1;j<=13;j++){
  const t=j/14,k=Math.floor(t*6),p=V(...points[k]).lerp(V(...points[k+1]),t*6-k),r=len*.13*pow(sin(PI*t),.6);
  for(let side of [-1,1]){
   const a=angle+side*1.1;
   put(low,m,p.x+r*.78*cos(a),p.y,p.z+r*.78*sin(a),.055,.025,r,-.13,PI/2-a,0)
  }
 }
}
function fern(x,z,h){
 cyl(x,h/2,z,.092,h,oak);for(let j=0;j<15;j++)cyl(x,.08+j*h/15,z,.108,.039,wood);
 for(let j=0;j<14;j++)frond(x,h,z,j*2.4,1.35+rng()*.85,.36+rng()*.67,pick([leaf,green,moss]))
}
function bloom(x,y,z,r,m){
 for(let j=0;j<5;j++){const a=j*tau/5;put(low,m,x+r*.61*cos(a),y+.017,z+r*.61*sin(a),.72*r,.66*r,.7*r)}
 put(low,amber,x,y+.061,z,.49*r,.43*r,.49*r)
}
function cluster(x,z,h,m,y=0){
 for(let j=0;j<11;j++){
  const a=j*2.39,v=h*(.48+rng()*.48);
  put(orbGeo,pick([leaf,green,moss]),x+.34*v*cos(a),y+.37*v,z+.34*v*sin(a),.11*v,.58*v,.047*v,0,-a,-.76)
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
   put(orbGeo,m,q[0]+.059*sin(j),q[1],q[2],.134,.092,.123);
   if(rng()>.45)bloom(q[0]+.11*cos(j),q[1],q[2]+.093*sin(j),.069,pick([orange,orange,amber]))
  }
 }
}
function lancet(x,b,w,h,rail=true){
 const r=w*.5,sy=b+h-.94*r;
 box(x,(b+sy)/2,0,w,sy-b,.12,dark);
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
  if(i)for(let s of [-1,1]){column(x-r,.18*s,cornice,.123,i%2?ivory:sand);cyl(x-r,3.59,.275,.231,.13,ivory,PI/2);donut(x-r,3.59,.35,.14,sand)}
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
   if(k===1&&count===3&&!end)fall(x,.83,base+.46);
  }
 }
 box(0,21.52,-.07,len,.27,.81,ivory);
 for(let i=0;i<len-.5;i++)shape([[-.53,0],[0,.8],[.53,0]],sand,-len/2+i+.48,21.55,-.05,.15)
}
const matTrim=mat(0xe2bd9f,{map:plaster});
function statue(x,y,z,s,m=ivory){
 local(x,y,z,0,()=>{
  box(0,.04,0,.53,.08,.46,m);put(cone,m,.02,.64,0,.32,1.26,.24);
  sphere(.02,1.12,0,.195,.34,.137,m,.1);sphere(0,1.55,.02,.116,.154,.13,m);cyl(.01,1.41,0,.076,.15,m);
  for(let k of [-1,1]){rod([.165*k,1.28,0],[.236*k,1.04,.04],.072,m);rod([.236*k,1.04,.04],[.076*k,1.15,.173],.054,m);
   for(let j=0;j<5;j++)rod([.025*k*j,.94,.099],[k*j*.05,.14,.19-j*.02],.027,m)}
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
   put(orbGeo,pick([moss,green,leaf]),s*x,h*.54,t*z,.61,h,.64);
   if(i%2)cluster(x*s,z*t,.51+rng()*.5,pick([orange,orange,amber,white,0x8b66af]),.28)
  }
  fern(3.72*s,3.37*t,3.8+rng()*1.4);
  for(let i=0;i<10;i++)frond(8.63*s,.78,5.41*t,i*2.4,1.14,1.46,green);
  vase(s*8.63,.07,5.41*t,.44,pot);
  for(let i=0;i<18;i++)put(orbGeo,moss,s*(3.5+i*.375),.26,t*1.31,.26,.28,.21);
  for(let i=0;i<8;i++)cluster((1.26+i*1.27)*s,t*6.7,.59,pick([white,amber,orange]));
  vase(s*3.02,0,t*1.7,.35,ivory);cluster(s*3.02,t*1.7,.58,orange,.69)
 }
 pedestal(.23,4.4*s,1.03,.45);if(s===1)statue(.23,1.03,4.4,1.08);else{bench(.23,1.06,-4.4,1,ivory);box(.23,1.84,-4.67,1.06,.9,.1,ivory)}
 column(2.95,s*2.61,2.65,.109,white);
 for(let j=0;j<21;j++)sphere(2.95+.095*cos(j*.75),.235+.109*j,s*2.61+.095*sin(j*.75),.061,.083,.061,sand);
 for(let i=0;i<14;i++)box(10.21,.149*(i+1),s*(6.55-i*.348),2.23,.298*(i+1),.356,ivory);
 rod([9.08,.91,s*6.55],[9.08,4.97,s*1.94],.075,ivory);
 for(let i=0;i<14;i++)cyl(9.08,.55+i*.297,s*(6.55-i*.347),.049,.84,ivory);
 vase(8.68,.05,s*1.45,.32);put(orbGeo,green,8.68,.89,s*1.45,.6,.58,.62)
}
box(10.21,2.08,0,2.23,4.16,3.98,0xb59174);box(9,1.75,0,.23,2.83,2.37,sand);
box(9.1,4.85,0,.16,.15,4,ivory);for(let i=-6;i<=6;i++)cyl(9.1,4.49,i*.302,.06,.73,ivory);
box(8.68,.3,0,1.12,.48,3.6,ivory);box(8.68,.55,0,.95,.037,3.42,mist);
tiled(0,.068,0,5.65,.2,5.65,0xe4d8bd,stone,.48);
const ink=0x353632;
for(let j=0;j<4;j++)local(0,0,0,j*PI/2,()=>{
 box(0,.173,2.58,5.25,.012,.052,ink);box(0,.173,1.86,3.78,.012,.049,ink);
 for(let i=-5;i<=5;i++)donut(i*.42,.184,2.22,.154,ink,PI/2);
});
for(let i=0;i<12;i++){let a=i*PI/6;donut(1.22*cos(a),.182,1.22*sin(a),.43,ink,PI/2)}
cyl(0,.185,0,.965,.021,0x9a603f);cyl(0,.204,0,.76,.02,0xdfb585);
for(let k of [-1,1]){sphere(.265*k,.225,-.13,.164,.012,.079,ink);box(.225*k,.218,.31,.26,.011,.05,ink,k*.22)}
for(let i=0;i<14;i++){let a=i*tau/14;donut(.85*cos(a),.222,.85*sin(a),.182,ink,PI/2)}
box(-3.24,.39,0,.72,.77,2.27,ivory);for(let i=-1;i<=1;i++)local(-3.62,.55,i*.63,-PI/2,()=>arc(0,0,0,.28,.23,PI,tau,sand,.044,9));

// April bedding around the four ferns.
for(const s of [-1,1])for(let k of [-1,1]){
 for(let i=0;i<25;i++){
  const x=s*(1.27+i*.366),z=k*(6.684+.32*sin(17*i)),h=.596+.252*rng();
  rod([x,.13,z],[x,h,z],.009,moss);
  for(let j=0;j<5;j++){
   const a=j*tau/5;
   put(low,i%4?orange:amber,x+.036*cos(a),h+.046,z+.036*sin(a),.043,.081,.033,.22*sin(a),0,-.22*cos(a))
  }
  put(low,leaf,x+.074,h*.614,z,.049,.197,.038,0,0,-.474)
 }
 for(let i=0;i<5;i++)cluster(s*(5.12+i*.91),k*1.995,.71,i%2?0x7f62b3:0xf9e7c8,.312)
}


// Macknight Room, west wall 18. A sculptural study, not a scan of the casting.
// Sweep smoothly interpolated elliptical cross sections along a 3-D spine.
function cast(rows,m,steps=36,n=18){
 const path=new T.CatmullRomCurve3(rows.map(p=>V(p[0],p[1],p[2])));
 const widths=new T.CatmullRomCurve3(rows.map(p=>V(p[3],p[4]||p[3],0)));
 const pos=[],indices=[];
 let d=path.getTangent(0),u=V(0,0,1).cross(d).normalize();
 if(!u.length())u=V(1,0,0);
 for(let j=0;j<=steps;j++){
  const t=j/steps,p=path.getPoint(t),r=widths.getPoint(t);d=path.getTangent(t);
  const v=d.clone().cross(u).normalize();u=v.clone().cross(d).normalize();
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=j*n+i,c=j*n+(i+1)%n;
   pos.push(...p.clone().addScaledVector(u,r.x*cos(a)).addScaledVector(v,r.y*sin(a)).toArray());
   if(j<steps)indices.push(b,c,b+n,b+n,c,c+n)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
 put(g,m,0,0,0,1,1,1)
}
const patina=mat(0x71533c,{roughness:.36,metalness:.61}),polish=mat(0xb38446,{roughness:.29,metalness:.52}),umberCast=mat(0x453e30,{roughness:.49,metalness:.48});
function diana(){
 const b=patina;
 cyl(0,.047,0,.315,.094,0x2e302c);cyl(0,.104,0,.28,.022,polish);
 cyl(0,.136,0,.257,.046,umberCast);
 // Feet, pointed trailing leg and the lifted knee
 cast([[-.04,.135,.04,.008],[.012,.19,.05,.045,.04],[.103,.27,.036,.043,.035],[.136,.32,.03,.037],[.09,.49,.025,.059],[.051,.602,.018,.077,.07],[.031,.72,.01,.062],[.02,.77,0,.067],[-.001,.91,-.01,.098],[-.039,1.099,-.042,.126,.1],[-.06,1.15,-.052,.04]],b);
 cast([[.031,1.13,-.037,.024],[-.12,1.087,-.115,.133,.105],[-.259,1.05,-.142,.103],[-.444,1.036,-.169,.071],[-.497,1.017,-.175,.069],[-.465,.946,-.176,.056],[-.345,.801,-.18,.071,.066],[-.19,.65,-.19,.036],[-.198,.57,-.176,.039],[-.255,.471,-.156,.031],[-.29,.444,-.143,.004]],b);
 cast([[-.04,1.015,-.043,.03],[-.054,1.11,-.047,.157,.113],[.008,1.253,-.03,.103,.082],[.029,1.346,0,.12,.083],[.025,1.452,.005,.163,.107],[.024,1.533,.006,.176,.09],[.032,1.591,.001,.089,.059],[.042,1.66,.006,.051],[.059,1.71,.006,.031]],b,48,26);
 // Windblown tunic folds
 for(let i=0;i<9;i++){
  const f=i/8;
  cast([[-.38+f*.21,.978,-.225,.006],[-.186+f*.3,1.059,-.14+.18*f,.063,.031],[-.125+f*.26,1.159,.019+.055*sin(f*PI),.05,.023],[.012+f*.11,1.27,.04,.006]],i%3?b:polish,16,10)
 }
 cast([[-.147,1.536,.003,.017],[-.147,1.498,.07,.043,.018],[.023,1.327,.094,.071,.034],[.121,1.242,.023,.053,.032],[.33,1.187,-.104,.063,.031],[.564,1.205,-.139,.072,.022],[.79,1.339,-.134,.006]],b);
 for(let f of [-1,1])cast([[.07,1.21,-.064,.026],[.215,1.10,-.131,.104,.044],[.454,.956+f*.047,-.136,.08,.036],[.672,1.009+f*.104,-.117,.054,.02],[.85,1.143+f*.14,-.09,.002]],b);
 // Shoulders, raised hand, and returning arm
 cast([[.087,1.517,-.03,.012],[.176,1.536,.02,.075],[.336,1.647,.076,.057],[.447,1.718,.098,.046],[.558,1.811,.145,.051],[.698,1.933,.195,.029],[.723,1.986,.216,.041,.029],[.743,2.021,.223,.004]],b);
 cast([[-.061,1.52,-.014,.024],[-.164,1.521,-.029,.074],[-.3,1.5,-.025,.062],[-.475,1.498,.024,.051],[-.43,1.564,.062,.043],[-.31,1.63,.113,.044],[-.163,1.682,.135,.029],[-.079,1.701,.146,.034,.021],[-.001,1.712,.145,.004]],b);
 cast([[.62,1.279,.215,.002],[.825,1.511,.213,.012],[.83,1.76,.212,.013],[.738,1.975,.214,.021],[.561,2.16,.213,.013],[.368,2.241,.215,.011],[.122,2.212,.216,.001]],polish,56,8);
 local(.064,1.728,.009,1.19,()=>{
  cast([[0,-.098,.045,.003],[0,-.076,.057,.046,.047],[0,-.036,.033,.083,.082],[0,.029,.021,.091,.105],[0,.101,-.008,.09,.094],[0,.151,-.021,.009]],b);
  sphere(0,.068,-.038,.107,.122,.112,umberCast);sphere(-.012,.126,-.148,.083,.081,.079,umberCast);
  cast([[0,.052,.1,.001],[0,.007,.119,.012,.014],[0,-.008,.139,.014,.012],[0,-.016,.113,.015]],b,12,10);
  for(let s of [-1,1]){
   sphere(s*.087,-.004,0,.011,.031,.018,b);sphere(s*.039,.017,.112,.023,.005,.009,umberCast,s*.15);
   sphere(s*.041,.037,.111,.029,.007,.008,b,s*.13);
   sphere(s*.007,-.041,.112,.016,.006,.008,umberCast,s*.1);
   for(let i=0;i<6;i++)cast([[.009*s,.13-i*.009,.083,.002],[.069*s,.127-i*.014,.058,.011],[s*(.088+i*.003),.104-i*.016,-.017,.012],[s*.078,.112-i*.017,-.088,.011],[s*.017,.133,-.179,.003]],i===2?polish:umberCast,20,7)
  }
  arc(0,.144,.034,.097,.098,PI*1.1,PI*1.9,polish,.008)
 },1,-.09,.22)
}
const mirror=basic(0xffefd9);
function consoleGroup(){
 const w=1.82;
 for(const s of [-1,1])for(const t of [-1,1]){
  const z=.5+t*.277;
  cast([[s*.73,.038,z,.039],[s*.695,.201,z,.029],[s*.684,.495,z,.043],[s*.785,.722,z,.059],[s*.781,.891,z,.074]],gilt,18,10);
  sphere(s*.73,.062,z,.059,.071,.059,gilt)
 }
 box(0,.857,.51,w-.15,.154,.59,gilt);
 box(0,.94,.51,w,.06,.697,ivory);
 for(let i=-6;i<=6;i++)sphere(i*.113,.863,.822,.04,.047,.012,brass);
 edge(0,2.014,.235,1.63,1.756,.09,.1,gilt);
 put(plane,mirror,0,2.013,.244,1.605,1.724,1);
 arc(0,2.881,.231,.534,.189,0,PI,gilt,.043);
 for(let k of [-1,1]){
  for(let i=0;i<7;i++)sphere(k*.813,1.301+i*.229,.273,.077,.119,.045,brass,k*.51);
  vase(k*.737,.974,.358,.06,gilt);cyl(k*.737,1.201,.358,.018,.237,ivory);
 }
 cyl(.528,1.019,.637,.073,.093,brass);sphere(.528,1.141,.637,.069,.099,.069,ivory,-.17);
 shadow(-.498,.58,.78,.49,.975);local(-.498,.977,.57,0,diana,.431);
 shadow(0,.48,2.24,1.15)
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
function picture(k,w,h,absent=false,cloth=false){
 const a=min(.112,.067*min(w,h)),f=cloth?oak:gilt;
 if(!absent){
  let m;
  if(PLATES[k]){
   m=mat(0xece1cf,{roughness:1});paintings.push([k,m]);
  }else m=cloth?pick([royal,drape,wood]):pick([0x6e4632,0x3e5656,0x75513f,0x4c4340,0x475442,0x624040]);
  box(0,0,0,w,h,.044,m);
  if(!PLATES[k]){
   // Graphic lozenge keys an illustration without inventing an artist's image.
   edge(0,0,.026,w*.89,h*.88,.008,.006,sand);
   const s=min(w,h)*.135;
   box(0,0,.029,s,s,.009,brass,0,PI/4);
   donut(0,0,.034,s*.39,ivory);
   if(cloth)for(const sign of [-1,1]){
    for(let i=-4;i<=4;i++)box(w*i*.086,h*.412*sign,.041,s*.28,s*.28,.016,sand,0,PI/4);
    for(let i=-2;i<=2;i++)donut(w*.208*sign,h*i*.133,.043,min(w,h)*.04,brass)
   }
  }
 }
 edge(0,0,.024,w,h,a,.088,f);
 edge(0,0,.072,w-a*.55,h-a*.55,a*.27,.028,absent?umber:brass);
 if(w+h>2.3){
  edge(0,0,.079,w+a*.63,h+a*.63,a*.22,.04,gilt);
  for(let s of [-1,1])for(let t of [-1,1])sphere(s*w*.5,t*h*.5,.083,a*.68,a*.66,a*.38,f)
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
function fireplace(w,h){
 const r=w/2;
 box(0,h*.45,-.21,w*.88,h*.87,.26,umber);box(0,h*.396,-.056,w*.64,h*.74,.06,dark);
 box(0,h-.068,.039,w+.11,.145,.632,ivory);box(0,h-.25,.039,w,.247,.533,sand);
 for(const k of [-1,1])column((r-.16)*k,.019,h-.291,.122,sand);
 for(let i=-3;i<=3;i++)donut(i*w*.104,h-.246,.327,.063,ivory);
 box(0,.067,.19,w+.09,.114,.768,ivory);for(let i=-4;i<=4;i++)cyl(i*w*.066,.311,.195,.012,.363,iron);
 box(0,.448,.192,.65*w,.038,.049,iron)
}
function glassPanel(x,y,w,h){
 const a=w/5,d=h/14;
 box(x,y,0,w+.087,h+.086,.098,iron);
 for(let j=-2;j<=2;j++)for(let i=0;i<14;i++){
  const c=pick([0x6b9ac5,0x244594,0xac3851,0x406da8,0xe3b949]);
  box(x+j*a,y+(i-6.5)*d,.06,a*.93,d*.95,.028,basicColor(c));
 }
 for(let i=-1;i<=1;i++){
  const t=y+i*h*.293;put(disc,basicColor(0x8b2230),x,t,.081,w*.381,w*.381,1);donut(x,t,.092,w*.397,lamp);
  for(let j=0;j<4;j++)put(disc,basicColor(0xfad682),x+cos(j*PI/2)*w*.14,t+sin(j*PI/2)*w*.14,.102,w*.079,w*.079,1);
  donut(x,t,.106,w*.24,basicColor(0x4874ad))
 }
 edge(x,y,.117,w,h,.063,.125,ivory)
}
const bright=new Map();function basicColor(c){if(!bright.has(c))bright.set(c,basic(c));return bright.get(c)}
function objectType(k,[n,t,status,medium]){
 if(PLATES[k]||status==='absent')return 'picture';
 if(/fireplace/i.test(t))return 'hearth';
 if(/(armchair|chair|stool|settee|sofa|throne|bench|seat|choir stall)/i.test(t))return 'seat';
 if(/(commode|cabinet|chest|shelf|bookcase|cupboard|desk|cassone|sideboard)/i.test(t))return 'case';
 if(/(table|stand\b|altar$)/i.test(t))return 'table';
 if(/tapestr|hanging|carpet|rug\b|textile|velvet|wall cov|embroider/i.test(t))return 'hanging';
 if(/(vase|jug|cup\b|basket|candl|urn\b|bowl|pitcher|ewer|pots?\b|tankard|flask|decanter|jar\b|lamp|burner|basin|vessel|\bbox\b|bottle|dish\b)/i.test(t))return 'vessel';
 if(/(bust|figure|angel$|statue|stele|sarcophagus|torso|relief|column|sculpture|figurine)/i.test(t)||/bronze|stone$|marble|terracotta/i.test(medium))return 'sculpture';
 return 'picture'
}
function display(k,e,type,w,h){
 const t=e[1],m=/bronze/i.test(e[3])?bronze:/wood/i.test(e[3])?oak:ivory;
 if(type==='hearth'){fireplace(w,h);return}
 if(type==='case'){bookcase(w,h,/book|shelf/i.test(t));return}
 if(type==='seat'){chair(w,!/bench|stool/i.test(t),/gild/i.test(e[3])?brass:oak,pick([red,royal,drape,sand]),/arm|sofa|settee/i.test(t));return}
 if(type==='table'){
  bench(0,0,0,w,wood,.805);edge(0,.768,.286,w-.042,.074,.023,.039,gilt);
  return
 }
 if(type==='vessel'){
  pedestal(0,0,.826,min(.29,w*.424),wood);
  if(/box/i.test(t)){box(0,.957,0,w*.76,.25,.31,oak);box(0,1.041,0,w*.787,.02,.315,gilt)}
  else if(/candl|lamp/i.test(t)){vase(0,.82,0,.104,brass);cyl(0,1.179,0,.027,.386,brass);cyl(0,1.461,0,.036,.218,ivory)}
  else{const r=min(w*.33,.211);vase(0,.826,0,r,/porcelain/i.test(e[3])?white:pick([bronze,m,mist,royal]));
   for(let i=0;i<3;i++)cyl(0,.826+r*(1+i*.17),0,r*1.015,.012,gilt)}
  return
 }
 if(type==='sculpture'){
  const r=min(.334,w*.416);pedestal(0,0,.739,r);
  if(/bust|torso/i.test(t)){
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
   const k=r.id+'.'+wi+'.'+e[0],type=objectType(k,e);
   let j=sides[Math.floor(i*sides.length/rows.length)];
   if(k==='17.0.1')j=2;
   if(k==='1.0.22')j=2;
   if(k==='16.0.1')j=1;
   lists[j].push({k,e,type,x:LABELS[k]?.[0],v:LABELS[k]?.[1]})
  })
 });
 return lists
}
function split(spans,u,w){
 const a=u-w*.5,b=u+w*.5;
 return spans.flatMap(([l,h])=>[[l,min(a,h)],[max(b,l),h]]).filter(([l,h])=>h-l>.421)
}
function hang(r,j,wall,items,H){
 const {span,cuts}=wall,ground=[],pictures=[];
 let available=[[-span*.5+.51,span*.5-.51]];
 for(const [u,w] of cuts)available=split(available,u,w+.51);
 const displayAt=(o,u,y,z,w,h,kind=o.type)=>{
  record(r,o.k,o.e,j,u,y,z,w,h,kind);
  local(u,kind==='picture'||kind==='hanging'?y:0,z,0,()=>display(o.k,o.e,kind,w,h))
 };
 function claim(w,x=0){
  const [l,h]=available.slice().sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]||[-span*.5,span*.5];
  w=min(w,h-l-.086);
  const u=max(l+w/2,min(h-w/2,x));
  available=split(available,u,w+.235);return [u,w]
 }
 if(r.id===10&&j===3){
  const [u]=claim(2.55,-.118*span);local(u,0,0,0,consoleGroup);
  r.solids.push([r.x+u,r.z1+.52,1,.42]);
  const table=[[0,1.32,.37,1.65,.39],[0,2.084,.228,1.7,1.79],[0,.508,.537,1.91,.946],[-.498,1.48,.57,.938,1.053],[.528,1.101,.637,.17,.27]];
  for(const o of items.filter(o=>o.e[0]>=15&&o.e[0]<=19)){
   const [dx,y,d,w,h]=table[o.e[0]-15];record(r,o.k,o.e,j,u+dx,y,d,w,h,o.e[0]===18?'bronze':'console')
  }
  items=items.filter(o=>o.e[0]<15||o.e[0]>19)
 }
 if(r.id===1&&j===2||r.id===16&&j===1){
  const chapel=r.id===1;
  box(0,.528,.61,2.01,1.055,.842,ivory);box(0,.59,1.043,1.83,.957,.033,drape);box(0,1.078,.636,2.2,.104,.922,white);
  for(let s of [-1,1])for(let k=0;k<3;k++){const x=(.57+.16*k)*s;vase(x,1.14,.544,.082,brass);cyl(x,1.535,.544,.034,.465,ivory);sphere(x,1.788,.544,.028,.061,.027,lamp)}
  if(chapel){
   glassPanel(0,3.422,1.818,3.44);
   for(const s of [-1,1])glassPanel(s*1.331,3.053,.627,2.658);
   arc(0,4.97,.19,1.107,.51,0,PI,ivory,.089)
  }else{
   local(0,2.34,.209,0,()=>picture('16.0.1',1.72,1.946,false,true));
   for(let i=-7;i<=7;i++)if(abs(i)>2){
    cyl(i*.258,1.59,1.36,.017,3.18,iron);donut(i*.258,2.51,1.36,.129,gilt)
   }
  }
  box(0,1.663,.658,.05,.983,.056,gilt);box(0,1.849,.663,.517,.05,.061,gilt);
  if(items.length)record(r,items[0].k,items[0].e,j,0,chapel?3.422:2.34,.21,2,chapel?3.44:2,'altar');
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
    const h=min(H-.54,o.k==='21.1.1'?1.822:w*PLATES[o.k].h/PLATES[o.k].w);
    displayAt(o,u,max(.295+h*.5,min(H-h*.5-.38,2.144)),.235,w,h)
   }else{
    displayAt(o,u,1.025,.419,w,2.05);
    if(r.id===18){pedestal(u,.358,2.06,.193);statue(u,2.064,.419,1.02,gilt)}
   }
  }else if(o.type==='picture'||o.type==='hanging')pictures.push(o);
  else ground.push(o)
 }
 function distribute(list,floor){
  if(!list.length)return;
  let slots=available.filter(([l,h])=>h-l>(floor?.66:.625));
  if(!slots.length)slots=available;
  if(!slots.length){slots=[[-span*.44,span*.44]];floor=false}
  let total=slots.reduce((n,[l,h])=>n+h-l,0);
  // Soft horizontal hints from the wall keys, with a stable order for unlabelled pieces
  let n=0;const rows=floor?1:min(4,max(1,Math.ceil(list.length/(total/(H>5?1.21:.91)))));
  const Y0=floor?0:(ground.length?1.547:.71),rowH=min((H-.467-Y0)/rows,rows===1?2.41:1.65);
  const size=(o)=>PLATES[o.k]?1.67:o.type==='hanging'||o.e[2]==='absent'?1.58:o.type==='vessel'?.592:1;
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
      const w=min(unit*.862,({case:1.37,seat:/settee|sofa|bench/i.test(o.e[1])?1.38:.656,vessel:.57,table:1.643,sculpture:1.024})[o.type]||1);
      const height=({case:1.342,seat:1.23,vessel:1.282,table:.85,sculpture:1.843})[o.type]||1;
      const f=min(1,w/(o.type==='seat'?.55:.524));
      record(r,o.k,o.e,j,x,height*f*.5,.493,w,height*f,o.type);
      local(x,0,.493,0,()=>display(o.k,o.e,o.type,w/f,height),f)
     }else{
      const ratio=PLATES[o.k]?PLATES[o.k].w/PLATES[o.k].h:(o.type==='hanging'?1.394:pick([.74,.945,1.256]));
      const height=min(rowH*.851,unit*.842/ratio),w=height*ratio;
      const y=Y0+rowH*(index+.5);
      displayAt(o,x,y,.211,w,height,o.type==='hanging'?'hanging':'picture')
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
  const hue=r.id===17?0x926343:r.color;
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
  local(0,H-.344,0,0,()=>picture('23.ceiling',a,b),1,PI/2);
  const item=record(r,'23.ceiling',[0,'The Coronation of Hebe','','Paolo Veronese · painted ceiling'],3,0,H-.34,r.d*.5,a,b,'ceiling');
  item.angle=0
 }
 if(r.id!==17&&r.id!==1&&r.id!==16){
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
   foldingScreen(3.69*s,-r.d*.5+.362,0);
   foldingScreen(3.61*s,r.d*.5-.362,PI)
  }
  for(let s of [-1,1])local(s*(r.w/2-.314),0,0,-s*PI/2,()=>{
   for(let t of [-1,1]){
    box(.668*t,1.776,0,1.328,3.542,.164,red);edge(.665*t,1.772,.092,1.211,3.389,.079,.09,umber);
    for(let i=0;i<3;i++)edge(.664*t,.731+i*1.046,.102,.861,.831,.032,.072,gilt);
    donut(.245*t,1.619,.189,.091,brass)
   }
  })
 }
 if([6,50,51,52,14,20,24,11,49,53,22].includes(id)){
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
      local(0,2.832,-.351,0,()=>picture('',2.624,3.843,false,true));bench(0,0,0,1.974,oak)
     }else if(i%3===1){bench(0,0,0,1.97,ivory);edge(0,1.84,-.436,1.72,1.14,.069,.118,sand);
      for(let k=-2;k<=2;k++)donut(.31*k,1.825,-.352,.153,ivory)
     }else{
      pedestal(0,0,.859,.312);if(i%3===2)statue(0,.867,0,.99);else{vase(0,.874,0,.413,ivory);donut(0,1.39,.336,.167,brass)}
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
 if(id===57||id===54){
  for(let s of [-1,1])for(let i=-2;i<3;i++){
   const t=r.w*.181*i;
   local(t,1.986,s*(r.d/2-.296),s===1?PI:0,()=>{box(0,0,0,r.w*.126,2.66,.085,pick([red,green,royal,brass,rose]));put(disc,sand,0,.44,.053,.456,.456,1);donut(0,.439,.095,.31,royal)})
  }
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
  tiled(0,-.065,0,r.w,.13,r.d,modern?0xd9d6c6:r.l?0xa56d43:id===17?0xb75e39:0xd2b995,r.l&&r.l>0?timber:stone,r.l?2.18:2.05);
  ceiling(r,H,modern);furnishings(r,H)
 });
 for(let j=0;j<4;j++){
  const wall=side(r,j),[x,z]=wall.point(0);
  local(x,r.y,z,wall.yaw,()=>{
   paneled(r,j,wall,H,modern);
   if(!modern)hang(r,j,wall,lists[j],H)
  })
 }
}


// Evans Way and the museum approach. The street trees and massing are interpretive.
section('outside');
const granite=mat(0xc0b6a4,{map:stone}),windowPane=mat(0x365060,{metalness:.17,roughness:.29}),concrete=mat(0xd8d6c8);
box(-13,-.209,31,248,.31,187,grass);
tiled(-48,-.076,29,78,.142,6,0xddd5c4,stone,5);
box(-15,-.077,36,177,.114,7.998,0x747476);
for(let i=0;i<24;i++)box(-97+i*7,.009,36,2.806,.011,.074,0xeadfaa);
for(let i of [32,40])box(-15,.029,i,177,.118,.206,concrete);
tiled(-15,-.076,41.5,168,.145,3,0xcab8a1,stone,4);
for(let i=-2;i<=2;i++)box(-52+i*.849,.002,36,.494,.01,7.744,pearl);
for(let i=0;i<26;i++){
 const t=i/25;box(-52+32*t*t,-.046,43+41*t,3.71,.113,2.414,granite,.88*t);
 box(-72+4.34*i,-.053,58+8*sin(4*t),5.08,.106,2.41,granite,-.31*cos(4*t))
}
function tree(x,z,h,spread=1,evergreen=false){
 const a=h*.464;
 rod([x,-.02,z],[x+.117,a,z-.085],h*.023,oak);
 shadow(x,z,h*.82,h*.61,.029);
 for(let i=0;i<8;i++){
  const t=i*2.4,r=(.095+.172*rng())*h*spread,p=[x+r*cos(t),a+h*(.193+.213*rng()),z+r*sin(t)];
  rod([x,h*(.25+.17*rng()),z],p,.083,oak,cone);
  const m=evergreen?green:pick([green,moss,leaf,0x88a655,0x547b41,0x709d48]);
  put(orbGeo,m,...p,h*.186*spread,h*(.181+rng()*.053),h*.175*spread);
  for(let n=0;n<6;n++)put(low,m,p[0]+cos(n)*h*.116,p[1]+(rng()-.5)*h*.24,p[2]+sin(n)*h*.116,h*.101,h*.134,h*.11)
 }
}
for(let x of [-83,-73,-63,-43,-33,-23,-12,-2,8,18,28,38]){
 tree(x,31.13,6.9+rng()*2.2,.815);tree(x+1.41,41.76,6.68+rng()*2.8,.864)
}
for(let i=0;i<54;i++){
 const x=-72+152*rng(),z=45+rng()*49;
 if(abs(x+52-32*pow((z-43)/41,2))<4)continue;
 tree(x,z,7.8+rng()*5.1)
}
for(let x=-84;x<50;x+=13){
 cyl(x,2.32,40.601,.074,4.67,iron);cyl(x,.301,40.601,.153,.62,iron);sphere(x,4.742,40.601,.215,.363,.215,lamp);put(cone,iron,x,5.144,40.601,.26,.231,.26);
 local(x+2,0,43.541,PI,()=>{bench(0,0,0,2);for(let j=0;j<3;j++)box(0,.703+.115*j,-.193,1.987,.089,.047,wood)})
}
function sign(str,x,y,z,w,h,fg,bg){
 const c=document.createElement('canvas');c.width=1536;c.height=192;
 const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.font='80px Georgia, serif';g.fillText(str,c.width/2,c.height*.493,c.width*.945);
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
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
for(let s of [-1,1]){box(-52+s*3.04,1.741,26.409,1.873,3.43,.119,windowPane);
 box(-52+s*5.294,1.969,26.533,.931,3.911,.189,0x8e3727)}

tiled(-52,-.016,27.48,9,.031,3.044,0xe9e2d4,stone,3);
for(let k=0;k<3;k++)local(-63.161+10.338*k,0,28.909,0,()=>{if(k===1)return;vase(0,.024,0,.47,pot);cluster(0,0,.927,orange,.906)});
for(let j=0;j<21;j++){
 const x=-38+j*1.109,z=17.876+3.97*sin(j*.34);
 box(x,.022,z,1.685,.095,1.532,granite,.24*cos(j));
 if(j%3===0)tree(x,z-2.137,4.584+rng(),.824);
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
cyl(0,-.461,0,.409,.921,0x202e2e);
cyl(0,-.028,0,.417,.024,gilt);
cyl(0,-.963,0,9,.106,0x25403d);
const people=[];
function visitor(id,p,q,phase){
 const r=at(id),actor=new T.Group(),coat=pick([0x154858,0x933b2a,0xc89643,0x385e4a,0x4d506e,0xa86350,0xc3b79d]),pants=pick([0x29313e,0x57463c,0x545666,0x977453]);
 const hair=pick([0x372419,0xbb9b6c,0x2e2423,0x774427,0x948476]),skin=pick([0xc78557,0x995934,0xe7b384,0x81523e,0xe5ac7c]);
 const pack=rng()>.53,tall=.919+rng()*.153;
 sections.get([40,48,55].includes(id)?'outside':id).add(actor);
 const pivot=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 actor.scale.setScalar(tall);
 const body=pivot(actor,0,.89,0),head=pivot(body,0,.553,.017),limbs=[];
 direct=actor;shadow(0,0,.83,.58,.045);
 direct=body;sphere(0,.229,0,.215,.324,.145,coat);sphere(0,.406,0,.237,.109,.131,coat);
 cyl(0,.519,0,.065,.131,skin);cyl(0,.475,0,.109,.061,coat);
 if(pack){sphere(0,.235,-.149,.175,.231,.096,wood);box(0,.212,-.214,.231,.153,.088,oak);
  for(const s of [-1,1])rod([.128*s,.246,.103],[.151*s,.496,.04],.023,wood)}
 else{cyl(0,.491,0,.116,.081,sand);box(.093,.369,.124,.101,.266,.04,sand,0,-.1)}
 direct=head;sphere(0,.127,0,.106,.139,.112,skin);sphere(0,.186,-.027,.121,.114,.123,hair);
 sphere(0,.107,.107,.016,.024,.014,skin);
 if(rng()<.44){sphere(0,.092,-.098,.114,.159,.066,hair);sphere(0,.237,-.118,.073,.071,.063,hair)}
 for(const s of [-1,1]){
  direct=head;sphere(s*.041,.132,.101,.009,.009,.006,umber);
  sphere(s*.106,.111,.013,.017,.026,.015,skin);
  const leg=pivot(actor,s*.099,.894,0),shin=pivot(leg,0,-.399,0),arm=pivot(body,.205*s,.385,0);
  direct=leg;sphere(0,-.195,0,.1,.259,.099,pants);
  direct=shin;sphere(0,-.191,0,.078,.244,.083,pants);
  sphere(0,-.428,.054,.083,.062,.153,dark);sphere(0,-.471,.054,.083,.019,.151,ivory);
  direct=arm;sphere(.019*s,-.124,0,.071,.195,.082,coat);
  sphere(.026*s,-.364,.048,.057,.156,.064,coat,0,-.329);
  sphere(.025*s,-.518,.106,.046,.079,.052,skin);
  limbs.push({s,arm,leg,shin})
 }
 direct=null;
 people.push({r,actor,head,body,p,q,phase,limbs,len:Math.hypot(q[0]-p[0],q[1]-p[1]),yaw:Math.atan2(q[0]-p[0],q[1]-p[1])})
}
[
 [40,[-52.91,38.1],[-52.91,27.37]],[40,[-61,30.25],[-49,30.25]],[40,[-45,29.5],[-38.71,29.5]],[40,[-65,42.5],[-39.5,42.5]],[40,[-55,45.4],[-62,47.1]],
 [55,[-.14,22.488],[-.14,24.817]],[48,[-35,17.444],[-23.54,17.444]],
 [41,[-52.39,24.933],[-52.39,18.25]],[41,[-62,23.61],[-56,23.61]],[44,[-49.2,9],[-49.2,15]],
 [47,[-37.04,9.42],[-26.75,9.42]],[6,[-10.04,8.84],[-3.55,8.84]],[6,[3.11,9.06],[9.72,9.06]],
 [50,[12.97,-6.015],[12.97,7.88]],[51,[-9,-9.33],[7,-9.33]],[10,[16.89,-4.332],[22.784,-4.332]],[0,[17.36,2.37],[17.36,10.32]],
 [17,[-7.372,16.67],[13.86,16.67]],[2,[-9.1,19.558],[9.14,19.558]],[25,[16.847,19.8],[22.57,19.8]],
 [14,[7,-9.47],[-7,-9.47]],[5,[13.5,-10.474],[22.668,-10.474]],[12,[17.37,-2.796],[17.37,6.336]],[12,[22.381,5.656],[13.41,5.656]],
 [8,[13.23,19.611],[21.363,19.611]],[18,[-21.15,11.48],[9.1,11.48]],[18,[6.245,18.473],[-20.168,18.473]],
 [4,[-21.914,-9.13],[-14.38,-9.13]],[4,[-17.27,1.433],[-17.27,-8.785]],[20,[-5.88,-9.488],[8.04,-9.488]],
 [23,[13.822,-10.702],[21.452,-10.702]],[21,[16.901,-3.231],[16.901,5.929]],[9,[21.41,9.858],[-13.61,9.858]],
 [9,[-11.94,11.232],[12.079,11.232]],[7,[-15.21,1.828],[-21.944,1.828]],[57,[-52.112,11.977],[-42.25,11.977]]
].forEach(([id,p,q],i)=>visitor(id,p,q,i*3.15+.81));
function animate(t,eye){
 for(const {r,actor,head,body,p,q,phase,limbs,len,yaw} of people){
  if(!actor.parent.visible)continue;
  const walk=len/(.762+.081*cos(phase)),half=walk+3.33,s=(t+phase)%(half*2),back=s>=half,f=s%half;
  const moved=min(1,f/walk),k=back?1-moved:moved,swing=min(1,max(0,(walk-f)*3.63),f*3.63),step=f*5.417;
  const turn=max(0,min(1,(f-walk-1.7)/1.54)),a=turn*turn*(3-2*turn);
  actor.position.set(p[0]+(q[0]-p[0])*k,r.y+.012,p[1]+(q[1]-p[1])*k);
  actor.visible=Math.hypot(eye.x-actor.position.x,eye.z-actor.position.z)>.894;
  actor.rotation.y=yaw+PI*((back?1:0)+a);
  head.rotation.y=.126*sin(t+phase)+(1-swing)*.633*sin(f*1.762);
  head.rotation.x=-.139+.052*cos(.659*t+phase);body.position.y=.895+.021*swing*abs(cos(step))+.0035*sin(t*2);
  body.rotation.y=.082*sin(step)*swing;
  for(const {s,arm,leg,shin} of limbs){
   const v=s*sin(step)*swing;arm.rotation.x=.315*v-.056;leg.rotation.x=-.371*v-.063;
   shin.rotation.x=.099+.36*max(0,s*cos(step))*swing;arm.rotation.z=s*.089
  }
 }
}

flush();
return {sections,exhibits,markers,animate,people,mirror}
}

return {at,stops,places,build,titles}
}
