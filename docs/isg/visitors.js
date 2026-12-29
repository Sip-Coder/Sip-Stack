'use strict';

// Reproduce the original visitor wardrobe independently of the architecture
// generator so later changes to a room cannot shuffle the cast.
function museumWardrobe(){
 let seed=818520299;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choose=palette=>palette[Math.floor(random()*palette.length)];
 return (id,originalReader)=>{
  const style=id%6;
  const shirt=choose([0x154858,0x933b2a,0xc89643,0x385e4a,0x4d506e,0xa86350,0xc3b79d]);
  const pants=choose([0x29313e,0x57463c,0x545666,0x977453]);
  const hair=choose([0x372419,0xbb9b6c,0x2e2423,0x774427,0x948476]);
  const skin=choose([0xc78557,0x995934,0xe7b384,0x81523e,0xe5ac7c]);
  const pack=random()>.53,tall=.919+random()*.153;
  if(originalReader)return {museum:true,role:'visitor',id,style,man:false,reader:true,pack:false,longHair:true,
   hat:null,glasses:false,skin:0xad694c,hair:0x2d1c20,shirt:0x226765,pants:0xb87748,
   leather:0x652b28,shoe:0xeee6d5,scarf:0x376552,scale:1};
  const longHair=random()<.44||style===4;
  const man=!longHair&&![13,18,29].includes(id);
  const scarf=[0x894138,0xc4a460,0x2c3a42,0xe0dec9,0xca7748,0x739c99][style];
  const shoe=[0x331f1a,0xe5dbbf,0x25303b,0xbd814f,0x363431,0x842c20][style];
  return {museum:true,role:'visitor',id,style,man,reader:style%3===0,pack,longHair,scarf,shoe,
   glasses:style===3,hat:style===1||style===5?'cap':null,skin,hair,shirt,pants,
   leather:[0x563326,0x6d4034,0x403535,0x734323][id%4],scale:tall*(man?.97:1.01)}
 }
}

// Follow the centre of the winding granite path, parameterised by metres.
function gardenPoint(x){
 return [x,17.876+3.396*Math.sin((x+38)*.34/.592)]
}
const visitorRoutes=[
 [40,[-51.15,27.37],[-51.15,41.44],true],[40,[-61,30.25],[-49,30.25]],[40,[-45,30.03],[-38.71,30.03]],[40,[-65,42.5],[-39.5,42.5]],[40,[-55,45.4],[-62,47.1]],
 [55,[-.14,22.488],[-.14,24.33]],[48,gardenPoint(-35),gardenPoint(-26.16)],
 [41,[-52.39,24.933],[-52.39,18.25]],[41,[-62,23.61],[-56,23.61]],[44,[-49.2,9],[-49.2,15]],
 [47,[-37.04,9.42],[-26.75,9.42]],[6,[-10.04,9.34],[-3.55,9.34]],[6,[3.11,9.06],[9.72,9.06]],
 [50,[12.97,-6.015],[12.97,7.88]],[51,[-9,-9.33],[7,-9.33]],[10,[16.89,-4.332],[22.784,-4.332],true],[0,[17.36,2.37],[17.36,10.32]],
 [17,[-7.372,16.67],[13.86,16.67]],[2,[-9.1,19.558],[9.14,19.558]],[25,[16.847,19.8],[22.57,19.8]],
 [14,[7,-9.47],[-7,-9.47]],[5,[13.5,-10.474],[22.668,-10.474]],[12,[17.37,-2.796],[17.37,6.336]],[12,[22.381,5.656],[13.41,5.656]],
 [8,[13.23,19.85],[21.363,19.85]],[18,[-21.15,11.48],[9.1,11.48]],[18,[6.245,18.70],[-20.168,18.70]],
 [4,[-21.914,-9.13],[-14.38,-9.13]],[4,[-17.27,1.433],[-17.27,-8.785]],[20,[-5.88,-9.488],[8.04,-9.488]],
 [23,[13.822,-10.702],[21.452,-10.702]],[21,[16.901,-3.231],[16.901,5.929]],[9,[21.41,9.858],[-13.61,9.858]],
 [9,[-11.94,11.232],[12.079,11.232]],[7,[-15.21,1.828],[-21.944,1.828]],[57,[-49.112,11.977],[-42.25,11.977]]
];

function gardenWalk(start,end){
 const samples=[0],steps=128,dx=(end-start)/steps;
 let last=gardenPoint(start)[1];
 for(let i=1;i<=steps;i++){
  const z=gardenPoint(start+dx*i)[1];
  samples.push(samples[i-1]+Math.hypot(dx,z-last));last=z
 }
 const length=samples[steps];
 function point(progress){
  const distance=progress*length;
  let i=1;
  while(i<steps&&samples[i]<distance)i++;
  const x=start+dx*(i-1+(distance-samples[i-1])/(samples[i]-samples[i-1]));
  const yaw=Math.atan2(.592,3.396*.34*Math.cos((x+38)*.34/.592));
  return [...gardenPoint(x),yaw]
 }
 return {length,point}
}

// Heights of the paved paths, lawn, crossing and gallery rugs in architecture.js.
function visitorFloor(r,x,z){
 if(r.id===55)return .082;
 if(r.id===48)return .0695;
 if(r.id===40){
  if(z>43)return -.054;
  if(z>=40)return Math.abs(x+52)<1.855&&z>41.793?.0105:-.0035;
  if(z>=32)return Math.abs(z-36)<3.872?.007:-.02;
  return z<29.002?-.0005:-.005
 }
 const rug=r.rug;
 if(!rug)return r.y;
 const inset=Math.min(rug.w/2-Math.abs(x-r.x),rug.d/2-Math.abs(z-r.z));
 if(inset<0)return r.y;
 // Three narrow bands of trim are raised just above the carpet.
 const line=Math.round((inset-.068)/.069);
 const onTrim=line>=0&&line<=2&&Math.abs(inset-.068-.069*line)<=.0135;
 return r.y+(onTrim?.03+.002*line:rug.top)
}

// The People viewer uses the gallery's full resolution and the exact
// wardrobe draw order without building a museum or the other 35 rigs.
function visitorPortrait(T,id,upgraded=false){
 const wardrobe=museumWardrobe();
 let spec;
 for(let i=0;i<=id;i++)spec=wardrobe(i,visitorRoutes[i][3]);
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});
 if(upgraded)spec.studioFace=true;
 const figure=visitorFigure(T,spec,2,cloth);
 if(upgraded)figure.mesh.userData.wardrobe=spec;
 return {spec,...figure}
}

// One indexed draw per person, with just position and normal streams
// updated during a stride. Delay building a visitor until their section opens.
function visitorFigure(T,spec,level,cloth){
 const rig=TourPeople.createVisitor(level===0?{...spec,distant:true}:spec,level<2);
 const geo=new T.BufferGeometry();
 geo.setIndex(new T.BufferAttribute(rig.indices,1));
 geo.setAttribute('position',new T.BufferAttribute(rig.positions,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('normal',new T.BufferAttribute(rig.normals,3).setUsage(T.DynamicDrawUsage));
 const source=new T.BufferAttribute(rig.colors,3,true),color=new T.Color();
 const linear=new Float32Array(rig.colors.length);
 for(let i=0;i<source.count;i++)color.fromBufferAttribute(source,i).convertSRGBToLinear().toArray(linear,3*i);
 geo.setAttribute('color',new T.BufferAttribute(linear,3));
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.12);
 const mesh=new T.Mesh(geo,cloth);
 mesh.receiveShadow=true;
 return {rig,mesh,level,soles:rig.groups.filter(g=>g.shoe),last:-Infinity}
}

function museumVisitors(T,sections,at,plane,shade){
 const {PI,min,max,sin,cos}=Math,wardrobe=museumWardrobe();
 const small=innerWidth<750||matchMedia('(pointer: coarse)').matches;
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});
 const garden=gardenWalk(visitorRoutes[6][1][0],visitorRoutes[6][2][0]);
 // Give intersecting walks the same period so that two visitors going
 // through the crossing or an arch retain their separation on every lap.
 const durations=new Map([[0,17],[1,17],[22,12],[23,12],[27,12],[28,12]]);
 const people=visitorRoutes.map(([room,p,q,originalReader],id)=>{
  const r=at(room),spec=wardrobe(id,originalReader);
  const actor=new T.Group();
  actor.name='Visitor '+(id+1);
  actor.scale.setScalar(spec.scale);
  sections.get([40,48,55].includes(room)?'outside':room).add(actor);
  function shadow(){
   const patch=new T.Mesh(plane,shade);
   patch.rotation.x=-PI/2;actor.add(patch);return patch
  }
  const ambient=shadow();
  ambient.position.set(0,.005,.04);ambient.scale.set(.76,.67,1);
  const phase=id*3.15+.81,dx=q[0]-p[0],dz=q[1]-p[1];
  const len=room===48?garden.length:Math.hypot(dx,dz);
  const walk=durations.get(id)??len/(.762+.081*cos(phase));
  const offset=id===0?walk-.68:phase-(id===23||id===28?1.5:0);
  return {r,actor,spec,p,q,phase,len,walk,offset,yaw:Math.atan2(dx,dz),contacts:[shadow(),shadow()]}
 });

 const figure=(spec,level)=>visitorFigure(T,spec,level,cloth);
 function pose(v,t,swing,cycle,studyArt,distance){
  // Separate approach and retreat thresholds avoid rebuilding each time
  // a camera or visitor passes back and forth across a detail boundary.
  const near=!small&&distance<(v.level===2?7:5.5);
  const level=near?2:distance<(v.level>0?17:13)?1:0;
  if(v.level!==level){
   if(v.mesh){v.actor.remove(v.mesh);v.mesh.geometry.dispose()}
   Object.assign(v,figure(v.spec,level));v.actor.add(v.mesh)
  }
  if(v.floor===v.actor.position.y&&t>=v.last&&t-v.last<(distance<6?1/30:distance<15?1/16:1/8))return;
  v.rig.pose(t+v.phase,swing,cycle,{studyArt});
  const {position,normal}=v.mesh.geometry.attributes;
  position.needsUpdate=normal.needsUpdate=true;v.last=t;
  v.floor=v.actor.position.y;
  groundContact(v)
 }
 // Convert world-space tread heights to local units. Let the supporting
 // heel or toe determine the lift while preserving the rig's swing height.
 function groundContact(v) {
   const {r,actor,rig,soles,contacts,spec:{scale}}=v;
   const a=actor.rotation.y,c=Math.cos(a)*scale,s=Math.sin(a)*scale;
   const {x,y,z}=actor.position,V=rig.positions;
   const uneven=r.rug||r.id===40;
   const height=(u,w)=>(visitorFloor(r,x+c*u+s*w,z+c*w-s*u)-y)/scale;
   soles.forEach(({from,to,side},index)=>{
     let X=0,Z=0,weight=0,low=Infinity,rise=-Infinity;
     for(let i=from;i<to;i+=3){
       const h=V[i+1],w=Math.max(0,.075-h);
       low=Math.min(low,h);
       if(w>0){
         X+=V[i]*w;Z+=V[i+2]*w;weight+=w;
         if(uneven)rise=Math.max(rise,height(V[i],V[i+2])-h);
       }
     }
     if(uneven&&weight&&Math.abs(rise+low)>.00001){
       const dy=rise+low;
       for(let i=from+1;i<to;i+=3)V[i]+=dy;
       const leg=rig.groups.find(g=>g.trouser&&g.side===side);
       if(leg)for(let i=leg.from+1;i<leg.to;i+=3){
         const f=Math.max(0,Math.min(1,(.52-V[i])/.34));
         V[i]+=dy*f*f*(3-2*f);
       }
     }
     X/=weight||1;Z/=weight||1;
     const patch=contacts[index],k=Math.max(0,1-13*low);
     patch.position.set(X,.003+(uneven?height(X,Z):0),Z);
     patch.scale.set(.23*k,.39*k,1);
   });
 }
 function animate(t,eye,detail){
  for(const v of people){
   const {actor,r,p,q,walk,offset,len,spec}=v;
   if(!actor.parent.visible)continue;
   const half=walk+3.33,clock=(t+offset)%(2*half),back=clock>=half,f=clock%half;
   // Ease in and out over a fraction of a stride. Integrating this ramp
   // keeps the foot anchored as the walker slows to look at a painting.
   const ramp=.28,speed=len/(walk-ramp),rest=max(0,walk-f);
   const distance=f<ramp?speed*f*f/(2*ramp):rest<ramp?len-speed*rest*rest/(2*ramp):speed*(f-ramp/2);
   const progress=back?1-distance/len:distance/len;
   const [x,z,yaw]=r.id===48?garden.point(progress):
    [p[0]+(q[0]-p[0])*progress,p[1]+(q[1]-p[1])*progress,v.yaw];
   const turn=min(1,max(0,(f-walk-1.7)/1.54));
   actor.position.set(x,visitorFloor(r,x,z),z);
   actor.rotation.y=yaw+PI*((back?1:0)+turn*turn*(3-2*turn));
   const range=Math.hypot(eye.x-x,eye.z-z);
   actor.visible=detail?.r!==r&&range>.894;
   if(!actor.visible)continue;
   const swing=min(1,rest/ramp,f/ramp),cycle=f*speed/(.952*spec.scale);
   const studyArt=sin(PI*max(0,f-walk)/3.33);
   pose(v,t,swing,cycle,studyArt,range)
  }
 }
 return {people,animate,portrait:id=>figure(people[id].spec,2)}
}

// The settings dialog suspends the walk. Reuse its renderer and display
// one full-detail portrait without moving any visitor out of their room.
function visitorGallery(T,site,renderer,room,onReturn){
 const $=id=>document.getElementById(id);
 const dialog=$('portraits'),list=$('visitor-list'),views=[...$('visitor-tools').children];
 const studio=new T.Scene(),lens=new T.PerspectiveCamera(23,1,.02,16);
 studio.background=new T.Color(0x36605b);
 const key=new T.DirectionalLight(0xffe4bd,2.1),rim=new T.DirectionalLight(0xffdaab,2.4);
 key.position.set(-3,4,4);rim.position.set(2,2,-2);
 studio.add(key,rim,new T.HemisphereLight(0xfff6ee,0xe1c6ac,1.72));
 const shadow=site.people[0].contacts[0].clone();
 shadow.scale.set(.97,.5,1);shadow.position.set(0,.001,.03);studio.add(shadow);
 let figure,id,focus,yaw,pitch,drag,last,dirty;
 const total=site.people.length;
 for(const v of site.people)list.add(new Option((v.spec.id+1)+' · '+v.r.name,v.spec.id));
 function frame(index){
  focus=index;dirty=true;
  views.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
  yaw=index===4?-.85:index===5?.95:-.22;
  pitch=index===3?.17:.025
 }
 function release(){
  if(!figure)return;
  studio.remove(figure.mesh);figure.mesh.geometry.dispose();figure=null
 }
 function select(n){
  id=(n+total)%total;list.value=String(id);
  $('visitor-number').textContent='Visitor '+(id+1)+' of '+total;
  $('visitor-room').textContent=site.people[id].r.name;
  release();figure=site.portrait(id);studio.add(figure.mesh);
  frame(focus??0)
 }
 $('meet').hidden=false;
 $('meet').onclick=()=>{
  focus=0;last=0;
  select(Math.max(0,site.people.findIndex(v=>v.r.id===room())));
  dialog.showModal()
 };
 $('return-settings').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  drag=null;release();onReturn();$('meet').focus()
 };
 $('previous-visitor').onclick=()=>select(id-1);
 $('next-visitor').onclick=()=>select(id+1);
 list.onchange=()=>select(+list.value);
 views.forEach((button,i)=>button.onclick=()=>frame(i));
 function rotate(dx,dy){
  yaw+=dx;pitch=Math.max(-.48,Math.min(.56,pitch+dy));dirty=true
 }
 dialog.onkeydown=e=>{
  if(e.target===list)return;
  const key=e.key;
  if(key==='ArrowLeft'||key==='ArrowRight')rotate(key==='ArrowLeft'?-.14:.14,0);
  else if(key==='ArrowUp'||key==='ArrowDown')rotate(0,key==='ArrowUp'?.08:-.08);
  else return;
  e.preventDefault()
 };
 dialog.onpointerdown=e=>{
  if(e.target!==dialog||drag)return;
  dialog.setPointerCapture(e.pointerId);drag=e
 };
 dialog.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return;
  rotate((e.clientX-drag.clientX)*.012,(e.clientY-drag.clientY)*.008);drag=e
 };
 dialog.onlostpointercapture=e=>{if(e.pointerId===drag?.pointerId)drag=null};
 window.addEventListener('resize',()=>{dirty=true});
 function draw(now,paused){
  if(!dirty&&(paused||now-last<32))return;
  last=now;dirty=false;
  const {rig,mesh}=figure;
  rig.pose(paused?0:now*.001,0,0,{studyArt:0});
  const {position,normal}=mesh.geometry.attributes;
  position.needsUpdate=normal.needsUpdate=true;
  const ar=innerWidth/innerHeight,wide=innerWidth>840&&ar>1.1&&innerHeight>470;
  const h=site.people[id].spec.man?1.81:1.735;
  const narrow=innerWidth<=620;
  const fit=Math.max(1,innerHeight/Math.max(140,innerHeight-(narrow?228:177)));
  const [y,height,width]=[[h/2,h*Math.max(1.4,fit),.9],[h-.164,.54,.48],[h*(ar<.72?.7:.61),.96,.79],[.16,.55,.76],[0,.45,.35],[0,.45,.35]][focus];
  const target=new T.Vector3(0,y,0);
  if(focus>=4){
   // Follow the actual hand, including the higher one holding a guide.
   const group=rig.groups.find(g=>g.name===(focus===4?'Hand L':'Hand R'));
   const box=new T.Box3().setFromArray(rig.positions.subarray(group.from,group.to));
   box.getCenter(target)
  }
  const span=Math.max(width/ar,height*(focus?Math.max(1,fit*.71):1));
  const distance=span/(2*Math.tan(lens.fov*Math.PI/360));
  mesh.rotation.y=yaw;shadow.rotation.z=yaw;
  target.applyAxisAngle(new T.Vector3(0,1,0),yaw);
  if(wide)target.x-=span*Math.min(.16*ar,.35);
  if(narrow)target.y-=span*.033;
  lens.position.set(target.x,target.y+distance*Math.sin(pitch),target.z+distance*Math.cos(pitch));
  lens.lookAt(target);lens.aspect=ar;lens.updateProjectionMatrix();
  renderer.render(studio,lens)
 }
 return {get open(){return dialog.open},draw}
}
