'use strict';
// Paul Manship, Diana (1921). Hand-modeled study for Macknight, west wall 18.
// Proportions are in a front-elevation sketch grid. +z is toward the visitor.
// The console and the inspection view share one indexed bronze and one plinth.
function manshipDiana(T){
 const {sin,cos,PI,abs,sqrt,exp}=Math, tau=PI*2;
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const bronze=0x826141,light=0x987553,shade=0x654d35,deep=0x392d22,edge=0xab895d;
 const library=new Map(),meshes=[];
 let transform=new T.Matrix4(),pos=[],col=[],index=[];
 function local(x,y,z,roll,yaw,pitch,fn){
  const parent=transform;
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'ZYX'));
  transform=parent.clone().multiply(m.setPosition(x,y,z));fn();transform=parent
 }
 function vertex(p,c,tone){
  p.applyMatrix4(transform);
  pos.push((p.x-450)*.002,(1200-p.y)*.002,p.z*.002);
  if(!library.has(c))library.set(c,new T.Color(c));
  const rgb=library.get(c);
  col.push(rgb.r*tone,rgb.g*tone,rgb.b*tone)
 }
 function finish(metalness,roughness){
  const g=new T.BufferGeometry();
  for(const [key,data] of [['position',pos],['color',col]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness});
  m.defines={...m.defines,MANSHIP:1};
  meshes.push([g,m]);pos=[];col=[];index=[]
 }
 // Interpolate each contour value independently so the two axes can taper differently.
 function sample(rows,t){
  const last=rows.length-1,u=t*last,i=Math.min(last-1,Math.floor(u)),q=u-i;
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(last,i+2)];
  return b.map((v,j)=>v+.5*q*(c[j]-a[j]+q*(2*a[j]-5*v+4*c[j]-d[j]+q*(3*(v-c[j])+d[j]-a[j]))))
 }
 function skin(steps,n,at,c){
  const first=pos.length/3;
  for(let j=0;j<=steps;j++){
   const row=at(j/steps);
   for(let i=0;i<n;i++){
    const a=first+j*n+i,b=first+j*n+(i+1)%n;
    const [p,tone=1]=row(i*tau/n);
    vertex(p,c,tone);
    if(j<steps)index.push(a,a+n,b,b,a+n,b+n);
    if(i>0&&i+1<n){
     if(!j)index.push(first,a,b);
     if(j===steps)index.push(first+steps*n,b,a)
    }
   }
  }
 }
 const sizes=rows=>rows.map(([x,y,z,r,d=r])=>[x,y,z,r,d]);
 // Horizontal slices for continuous anatomical surfaces. Optional relief edits the slice.
 function loft(rows,c=bronze,steps=32,n=32,relief){
  const path=sizes(rows);
  skin(steps,n,t=>{
   const [x,y,z,w,d]=sample(path,t);
   return a=>{
    const p=V(x+w*sin(a),y,z+d*cos(a));
    const tone=relief?.(p,a,t);return [p,tone]
   }
  },c)
 }
 // Sweep a closed profile in a parallel-transport frame, avoiding flips in tight turns.
 function sweep(rows,c=bronze,steps=20,n=14,relief){
  const path=sizes(rows);
  let u;
  skin(steps,n,t=>{
   const row=sample(path,t),p=V(...row);
   const d=V(...sample(path,Math.min(1,t+.0005))).sub(V(...sample(path,Math.max(0,t-.0005)))).normalize();
   if(!u)u=abs(d.z)<.98?V(d.y,-d.x,0):V(1,0,0);
   const v=u.clone().cross(d).normalize();u=d.clone().cross(v).normalize();
   return a=>{
    const q=p.clone().addScaledVector(u,sin(a)*row[3]).addScaledVector(v,cos(a)*row[4]);
    const tone=relief?.(q,a,t,u,v);return [q,tone]
   }
  },c)
 }
 function oval(x,y,z,w,h,d,c=bronze,n=16){
  skin(Math.max(7,n>>1),n,t=>{
   const b=(.002+.996*t)*PI;
   return a=>[V(x+w*sin(a)*sin(b),y-h*cos(b),z+d*cos(a)*sin(b))]
  },c)
 }
 const line=(rows,c=light,r=1,steps=14)=>sweep(rows.map(([x,y,z,k=1])=>[x,y,z,k*r]),c,steps,7);
 const bell=x=>exp(-x*x);
 // Low chamfered stone foot below a sequence of successively narrower bronze fillets.
 function course(y1,y2,w,d,lip,c){
  const first=pos.length/3;
  for(const [y,off,k] of [[y1,-lip,.9],[y1+lip,0,1.15],[y2-1,0,.93],[y2,-1,.62]]){
   const a=w+off,b=d+off,l=6;
   const corners=[[-a+l,b],[a-l,b],[a,b-l],[a,-b+l],[a-l,-b],[-a+l,-b],[-a,-b+l],[-a,b-l]];
   corners.forEach(([x,z])=>vertex(V(450+x,y,z),c,k))
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const a=first+j*8+i,b=first+j*8+(i+1)%8;
   if(j<3)index.push(a,a+8,b,b,a+8,b+8);
   if(i>0&&i<7){if(!j)index.push(first,a,b);if(j===3)index.push(first+24,b,a)}
  }
 }
 course(1157,1200,246,118,12,0x4a342a);finish(.12,.49);
 course(1142,1158,210,96,3,shade);course(1138,1143,203,90,1,deep);
 course(1126,1139,190,84,4,bronze);course(1112,1127,172,72,3,shade);
 // Flared acanthus support. A second stem curls back up behind the airborne feet.
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const y=1112-i*57;
  const leaf=[[450,y+4,0,16,42],[450+s*14,y-23,0,9,42],[450+s*45,y-39,0,8,41],
   [450+s*77,y-33,0,8,39],[450+s*(107-i*20),y-4,0,5,36],[450+s*(128-i*30),y-6,0,.6,32]];
  if(i)leaf.splice(4,2,[450+s*94,y,0,.3,24]);
  sweep(leaf,shade,30,22,(p,a)=>.9+.11*cos(4*a));
  for(const k of [-1,1])line(leaf.map(([x,y,z,r,d])=>[x,y,z+k*d,.3+r*.14]),bronze,1.3,22)
 }
 sweep([[450,1114,0,25,45],[455,1066,0,26,33],[484,1005,0,27],[503,944,0,19],[502,886,-1,18],
  [471,843,1,18],[431,839,2,13],[398,861,2,10],[399,896,2,8],[424,907,3,6],[444,897,3,4],[440,887,3,.2]],shade,74,22);
 for(let s of [-1,1]){
  line([[450,1114,44*s],[456,1065,33*s],[487,997,26*s],[503,940,19*s],[501,887,18*s],[466,843,18*s],[428,839,13*s],[400,861,10*s],[399,895,8*s],[422,907,6*s],[443,897,4*s],[441,888,3*s,.1]],bronze,2,56);
  sweep([[506,940,0,10],[510+s*12,919,0,9],[515+s*18,911,0,.1]],bronze,10)
 }
 // Hound in full extension, head turned back against the direction of travel.
 sweep([[232,965,0,10],[256,977,0,41,30],[291,988,0,56,44],[341,997,0,52,43],
  [397,987,0,44,35],[449,976,0,36,25],[486,969,0,38,36],[525,970,0,30,33],[551,980,0,2]],bronze,60,32);
 const ruff=[[273,847,0,7,7],[267,866,0,27,27],[263,897,0,33,32],[264,925,0,40,36],
  [277,950,0,56,40],[290,975,0,58,41],[289,996,0,37,36],[285,1008,0,8,8]];
 loft(ruff,shade,42,54,(p,a,t)=>{
  const ripple=sin(20*a+sin(44*t)*.6);
  const k=1.3*ripple*bell((t-.43)/.36);
  p.x+=k*sin(a);p.z+=k*cos(a);return .97+.13*ripple
 });
 // Overlapping pointed locks, with a low chased ridge along the spine.
 for(let i=0;i<7;i++)for(let k=0;k<22;k++){
  const a=(k+(i%2)*.5)*tau/22,t=.229+i*.069;
  const path=[0,.034,.074,.124].map((dt,j)=>{
   const [x,y,z,w,d]=sample(ruff,t+dt),h=[-2,1,2,-1][j];
   return [x+(w+h)*sin(a)-j*.9,y,z+(d+h)*cos(a),[1,4.9,3.8,.2][j]]
  });
  sweep(path,i%3?shade:0x71583b,6,6)
 }
 sweep([[284,927,0,17],[334,943,0,9,20],[388,947,0,6,14],[450,939,0,2]],shade,22,12);
 local(276,876,0,-.055,-.25,0,()=>{
  // Pointed ears, brow, muzzle, open lower jaw and teeth.
  sweep([[-36,-1,0,3],[-25,-3,0,22,26],[0,-3,0,28,31],[25,-5,0,22,23],[46,-2,0,12,17],[73,2,0,9,13],[83,0,0,2,9]],bronze,36,26);
  sweep([[0,7,0,15,23],[21,16,0,12,19],[47,20,0,6,13],[66,21,0,5,11],[75,18,0,1]],bronze);
  oval(45,13,0,24,4,10,deep);oval(79,0,0,6,7.4,12,deep);
  for(const k of [-1,1]){
   const s=k*24;
   sweep([[-15,-14,k*15,11,9],[-20,-26,s,11,5],[-25,-37,k*28,6,3],[-29,-48,k*30,.1]],bronze);
   sweep([[-12,-19,k*23,2],[-19,-25,k*28,6,2],[-26,-43,k*32,.3]],deep,12,9);
   line([[-10,-20,k*23],[-20,-20,k*29],[-26,-32,k*32],[-29,-46,k*30,.2]],light,1.6);
   oval(24,-10,s,6.6,3.8,2.3,deep);oval(25,-10,s*1.04,2.8,2.7,1.5,edge);
   line([[13,-11,k*29,.1],[23,-15,k*25],[35,-10,k*21,.2]],light,2.3);
   line([[14,7,k*26,.1],[36,7,k*20],[59,10,k*14],[77,9,k*9,.2]],deep,1.5);
   for(const x of [59,68])sweep([[x,8,k*10,2.8],[x+1,14,k*10,.24]],light,3,8)
  }
 });
 for(const s of [-1,1]){
  const near=s>0,z=39*s;
  const fx=near?146:58,fy=near?1038:1028,hx=near?719:724,hy=near?1076:1048;
  sweep([[310,952,z*.53,4],[299,983,z*.78,29,21],[near?283:243,near?1046:985,z,20,15],
   [near?264:201,near?1047:1001,z,14,12],[fx+62,fy,z,8,9],[fx+34,fy-1,z,9],[fx+9,fy+2,z,6,9],[fx,fy-1,z,1]],bronze,42,20);
  sweep([[474,949,z*.35,6],[505,972,z*.72,31,21],[542,near?1003:985,z,35,20],
   [near?580:596,hy-45,z,22,15],[hx-92,hy-41,z,11,9],[hx-67,hy-40,z,12,9],
   [hx-39,hy-24,z,9],[hx-18,hy-9,z,8,10],[hx,hy,z,2]],bronze,40,22);
  for(const o of [-1,0,1]){
   oval(fx+10,fy+2,z+o*5,10,4.2,3.2,bronze,10);
   line([[hx-17,hy-6,z+o*5],[hx-9,hy-1,z+o*5],[hx-2,hy,z+o*4,.5]],bronze,3.4,6)
  }
 }
 const plume=[[501,953,0,8],[536,931,0,10],[576,926,0,8],[623,934,0,6.7],[668,951,0,5],[697,967,0,1.1]];
 sweep(plume,shade,50,20,(p,a,t)=>.92+.17*sin(110*t+4*cos(a)));
 for(let k=0;k<19;k++){
  const t=.082+k*.044;
  for(const s of [-1,1]){
   const path=[0,.019,.043,.062].map((dt,j)=>{
    const [x,y,z,r]=sample(plume,t+dt);
    return [x,y+r*[-.95,-.5,.18,.9][j],s*r*[.28,.83,1,.29][j],[.3,1,1,.2][j]]
   });
   line(path,bronze,1.3,6)
  }
 }
 // The two legs lie in different planes, leaving the arabesque of the stem visible between them.
 sweep([[432,696,-38,13],[462,738,-49,49,42],[494,791,-55,45,37],[539,845,-56,34,31],
  [560,865,-55,25,24],[579,867,-54,20,23],[615,870,-54,23,23],[664,884,-52,18,16],
  [715,903,-49,12,12],[731,909,-46,16,13],[752,927,-44,8,13],[773,939,-43,8,13],[784,950,-42,2,10]],bronze,86,32);
 sweep([[480,726,26,5],[457,740,43,36,34],[398,755,62,41,37],[339,772,73,35,32],
  [313,785,78,28,26],[304,796,79,19,23],[313,806,79,14,20],[348,820,74,21,20],
  [388,844,62,22,21],[427,865,47,15,15],[453,875,36,12,12],[469,877,31,15,13],[482,893,25,10,15],
  [499,905,19,9,14],[512,917,14,2,9]],bronze,94,34);
 for(let k=0;k<5;k++){
  const dz=(k-2)*4.65;
  line([[770,938,-43+dz],[778-k,944-k,-43+dz],[785-k*1.5,950-k*1.6,-43+dz,.5]],bronze,2.7,7);
  line([[497,904,19+dz],[506-k,911-k,16+dz],[513-k*1.4,917-k*1.45,14+dz,.5]],bronze,2.9,7)
 }
 // A continuous waist, shoulders and twisted thorax. The relief is modeled into the surface.
 const torso=[[353,466,-12,9,14],[354,489,-6,23,21],[352,515,-6,25,24],[357,533,-5,46,34],
  [364,548,-3,73,42],[365,567,-1,68,48],[371,596,0,61,51],[381,624,1,57,48],
  [393,649,2,48,42],[411,675,1,41,36],[427,696,0,42,41],[444,724,-2,50,49],
  [457,746,-9,48,51],[465,758,-11,36,39],[466,769,-11,11,12]];
 loft(torso,bronze,80,72,(p,a,t)=>{
  const front=Math.max(0,cos(a)),back=Math.max(0,-cos(a)),s=sin(a);
  const b=bell((p.y-598+s*5)/21)*bell((abs(s)-.505)/.319);
  const scapula=bell((p.y-574)/45)*bell((abs(s)-.51)/.33);
  const hip=bell((p.y-730)/25);
  p.z+=front*(b*17+5*bell((p.y-670)/35))-back*(8*scapula+hip*(7-10*bell(s/.14)));
  p.y-=s*12*bell((p.y-562)/76);p.z+=s*18*bell((p.y-560)/74);
  p.x-=front*7*bell((p.y-581)/90);
  return 1-.15*back*bell(s/.14)-.13*front*bell((p.y-617)/11)-.28*bell((p.y-509)/20)
 });
 // Bent arm and lifted open hand.
 sweep([[326,561,-25,8],[302,571,-32,23],[274,585,-42,22,20],[228,606,-48,17,16],
  [210,610,-46,14],[214,593,-38,16,15],[226,569,-26,15,13],[245,541,-12,10,11],
  [257,530,-7,10,14],[266,524,-5,8,15],[273,521,-4,2,12]],bronze,59,24);
 for(let k=0;k<4;k++){
  const z=-15+k*7,end=[295,304,306,297][k],y=[502,506,512,520][k];
  sweep([[260,523+k*2,z,3.7],[274,514+k*3,z+1,3.6],[end-10,y+2,z+1,3.3],[end-2,y,z,2.6],[end,y,z,.5]],light,18,10)
 }
 sweep([[248,543,-17,6],[265,539,-22,5],[279,532,-22,4],[291,527,-20,2.5],[292,527,-20,.3]],bronze,14,11);
 // Outstretched arm, wrist and fingers. The slender cast curve extends well above the head.
 sweep([[376,546,7,6],[407,547,15,27,24],[447,544,19,22,21],[491,544,25,19,18],
  [526,543,24,17,16],[562,540,23,20,17],[606,536,21,17,15],[650,531,20,12.4,11],
  [667,525,21,15,12],[680,518,19,21,13],[693,518,19,12,9],[697,517,18,1]],bronze,67,26);
 sweep([[632,84,15,.9],[632,90,15,3.6],[632,160,16,4.3],[651,303,19,5.5],[672,418,20,6.5],
  [684,520,23,7.5],[683,602,25,5.5],[677,729,26,4.4],[679,806,25,3.6],[688,893,22,2.9],[689,904,22,.3]],shade,114,16);
 sweep([[658,531,23,8],[664,511,26,7],[669,493,27,4.9],[671,477,26,3.5],[672,470,26,1]],bronze,21,12);
 for(let k=0;k<4;k++){
  const y=503+8*k;
  sweep([[689,y,13,5],[696+k*.3,y-1,19,4.7],[696+k*.3,y+1,30,4.4],[689,y+4,34,4.1],[682,y+5,32,3.4],[680,y+4,31,.5]],bronze,20,11)
 }
 // The shoulder bands return behind the torso in two separate windswept folds.
 // The ridges follow the bends rather than floating as individual cords.
 function mantle(rows,folds,w){
  sweep(rows,bronze,76,48,(p,a,t,u,v)=>{
   const wave=cos((sin(a)*.5+.5)*tau*folds);
   const h=(.65+.55*wave)*sin(t*PI)**.24;
   p.addScaledVector(v,cos(a)*h*w);
   return .96+.175*wave
  })
 }
 mantle([[327,597,-23,3],[306,573,-16,15,17],[304,558,-23,16,11],[315,548,-50,14,9],
  [349,562,-62,20,8],[426,576,-75,15,9],[516,588,-74,12,11],[582,621,-51,11,18],
  [619,661,-19,10,22],[617,692,2,8,14],[599,699,14,.25,1]],4,1.9);
 mantle([[401,551,38,1],[411,569,29,18,19],[424,570,2,18,11],[397,574,-58,25,12],
  [396,616,-81,18,15],[440,663,-92,15,12],[513,704,-100,12,17],[570,756,-106,11,18],
  [616,819,-96,8,12],[653,848,-87,.35,.5]],3,1.6);
 for(let k=0;k<4;k++){
  const x=395+k*11,y=536-k*3;
  sweep([[x+20,y+35,-12,5],[x+3,y+22,30,7],[x,y+3,38,7],[x+10,y-7,20,6],[x+15,y-7,0,5],[x+13,y+24,-39,4]],bronze,35,14);
  sweep([[311-k*8,547+k*3,-31,5],[316-k*8,560+k*3,1,5],[321-k*9,591+k*3,13-k*5,5],
   [330-k*6,620+k*2,4-k*6,4],[352-k*3,651,-21,2]],bronze,22,12)
 }
 // Center part, smooth occiput and low fall of hair down the nape.
 sweep([[351,465,-19,14],[339,485,-23,21,26],[329,514,-33,18,26],[309,534,-42,16,27],[330,558,-52,7,20]],shade);
 for(let k=-4;k<=4;k++){
  const z=k*5;
  line([[349,469,z-20],[323,495,z-23],[315,511,z-34],[298,535,z-41],[326,558,z-51]],bronze,2.4,22)
 }
 local(368,475,-2,.365,.55,.08,()=>{
  const head=[[0,-37,-4,1,1],[0,-32,-4,18,21],[0,-23,-3,28,28],[0,-10,-1,32,33],[0,2,0,31,32],
   [0,10,2,29,31],[0,22,6,24,27],[0,32,11,18,22],[0,39,17,11,14],[0,41,20,.6,.8]];
  loft(head,bronze,58,64,(p,a)=>{
   const f=Math.max(cos(a),0),x=abs(p.x),y=p.y;
   const socket=bell((x-13)/8)*bell((y-2)/5);
   p.z+=f*(2.9*bell((x-15)/10)*bell((y-10)/8)-2.7*socket+2.8*bell(x/10)*bell((y-30)/6)+1.9*bell((x-13)/9)*bell((y+4)/4));
   return 1-f*(.35*socket+.12*bell((y-19)/2))-.1*bell((y-38)/5)
  });
  // Shallow almond eyelids, unpainted eyes and sharply modeled brows.
  for(const s of [-1,1]){
   local(s*13.8,1.8,28.1,-s*.023,-s*.48,0,()=>{
    oval(0,0,0,8.1,3.65,2.8,shade,24);
    line([[-s*8,1.7,.4,.3],[-s*4,-2,1.9],[s*2,-3.4,2.5],[s*7,-1.5,1.8],[s*9,.4,.2,.18]],light,1.26,24);
    line([[-s*8,1.8,0,.1],[-s*3,3.7,2.5],[s*3,3.55,2.6],[s*9,.5,.5,.17]],bronze,1,18);
    line([[-s*8,1.4,.6,.4],[-s*4,-1.1,2.45],[s*2,-2.1,2.5],[s*9,.52,.4,.2]],deep,.58,16);
    line([[-s*12,-2,2,.12],[-s*5,-7.1,2.9],[s*2,-8.2,3.7],[s*9,-6,2.5],[s*12,-4,.7,.1]],bronze,1.12,18)
   });
   oval(s*30,7,-2,5,10,6.3,bronze,20);
   oval(s*34.1,6.2,-1.8,1.38,6.8,4.6,deep,16);
   line([[s*32,15,0,.3],[s*34,6,3],[s*34,0,-1],[s*33,4,-6],[s*33,10,-3,.3]],light,1.1);
   line([[s*35,10,.1,.1],[s*35,6,-2],[s*35,5,1,.2]],bronze,1.3)
  }
  loft([[0,-8,29,4,2],[0,-1,30,3.7,4],[0,11,34,3.5,5],[0,15,36,4,5],[0,17,35,4,3],[0,18,32,3,1]],bronze,22,14);
  for(const s of [-1,1]){
   oval(s*3.9,15.9,34.2,3.2,1.8,3,bronze);
   oval(s*3.8,17.33,35.4,1.6,.52,1.1,deep);
   sweep([[0,23,33,1.14],[s*3.2,22.2,33.1,1.53,2],[s*7,23.2,32,1.2],[s*10.7,24.6,30.7,.2]],light,12,10)
  }
  line([[-11,24.7,30.9,.1],[-5,24,33.8],[0,24.4,34.2],[5,24,33.8],[11,24.7,30.9,.1]],deep,.85,20);
  sweep([[-9,24.8,31,.14],[0,26,32.8,1.55,2.13],[9,24.8,31,.14]],bronze,17,10);
  // Radiating hair striations on a cap with the hairline cut back over each ear.
  skin(36,144,t=>a=>{
   const f=cos(a),arc=(.003+.994*t)*(1.705-.843*f+.092*abs(sin(a)));
   const rib=cos(46*a+2.1*sin(a)*t),radius=sin(arc)*(1+.009*rib);
   return [V(35*sin(a)*radius,-.8-39.5*cos(arc),-3.7+38*f*radius),.9+.122*rib]
  },shade);
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const h=i*3.45;
   line([[0,-26-h*.66,24-h*1.37,.7],[s*14,-21-h*.75,23-h*1.08],[s*27,-10-h,14-h*.8],
    [s*33,2-h,3-h*.7],[s*30,9-h,-16-h*.3],[s*25,20-h,-24],[s*11,32-h,-28,.25]],bronze,1.36,32)
  }
 });
 finish(.76,.345);
 return meshes
}
