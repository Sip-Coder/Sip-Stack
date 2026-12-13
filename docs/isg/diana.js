'use strict';
// Paul Manship, Diana (1921). Hand-modeled study for Macknight, west wall 18.
// Proportions are in a front-elevation sketch grid. +z is toward the visitor.
// The console and the inspection view share one indexed bronze and one plinth.
function manshipDiana(T){
 const {sin,cos,PI,abs,sqrt,exp}=Math, tau=PI*2;
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const bronze=0x594f42,light=0x705e48,shade=0x4d463f,deep=0x2c241b,edge=0x9d8156;
 const library=new Map(),meshes=[];
 let elevation=false,arm=false,transform=new T.Matrix4(),pos=[],col=[],index=[];
 function local(x,y,z,roll,yaw,pitch,fn){
  const parent=transform;
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'ZYX'));
  transform=parent.clone().multiply(m.setPosition(x,y,z));fn();transform=parent
 }
 function vertex(p,c,tone){
  p.applyMatrix4(transform);
  if(elevation){
   // Register the figure with the Gardner front and oblique views. Its raised wrist
   // is forward of the torso and the hound is set in front of the scroll.
   if(arm){
    const reach=Math.max(0,Math.min(1,(p.x-421)/253));
    p.x-=reach*27;p.z+=reach*113;
   }
   p.y-=Math.max(0,Math.min(41,(p.y-78)*.135,(1120-p.y)*.189));
  }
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
 course(1146,1200,256,128,17,0x53362a);finish(.12,.49);
 course(1131,1147,206,103,3,shade);course(1128,1132,202,98,1,deep);
 course(1116,1129,189,91,3,bronze);course(1100,1117,170,82,3,shade);
 // Small inventory mark on the back riser, in the cast's own coordinate system.
 const letters=[
  [[0,2],[2,1],[4,2],[4,4],[1,6],[0,8],[1,9],[4,9]],
  [[7,2],[8,1],[8,9]],[[11,2],[12,1],[12,9]],
  [[15,4],[16,9],[18,6],[20,9],[21,4]],[[23,1],[28,1],[25,9]]
 ];
 for(const l of letters)line(l.map(([x,y])=>[464-x,1104+y,-82.3]),0xf8ce74,.71,15);
 elevation=true;
 // Incised crossing lines and raised lozenges along the tail and the curving stem.
 function chase(p,a,t,count,rows,u,v){
  const x=.5*count*a,y=PI*rows*t;
  const ridge=Math.pow(abs(sin(x+y)*sin(x-y)),.29);
  if(u&&v)p.addScaledVector(u,sin(a)*ridge).addScaledVector(v,cos(a)*ridge);
  return .51+.53*ridge
 }
 // Flared acanthus support. A second stem curls back up behind the airborne feet.
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const y=1101-i*48;
  const leaf=[[450,y+4,0,16,42],[450+s*14,y-23,0,9,42],[450+s*45,y-36,0,8,41],
   [450+s*77,y-29,0,8,39],[450+s*(107-i*20),y-4,0,5,36],[450+s*(132-i*30),y-12,0,.6,32]];
  if(i)leaf.splice(4,2,[450+s*94,y,0,.3,24]);
  sweep(leaf,shade,30,22,(p,a)=>.9+.11*cos(4*a));
  for(const k of [-1,1])line(leaf.map(([x,y,z,r,d])=>[x,y,z+k*d,.3+r*.14]),bronze,1.3,22)
 }
 sweep([[450,1105,0,25,45],[455,1066,-5,26,33],[484,1005,-21,27],[503,944,-22,19],[502,886,-20,18],
  [471,843,-24,18],[431,839,-26,13],[395,862,-27,10],[395,900,-27,8],[422,914,-28,6],[437,904,-27,5],[432,894,-27,.2]],shade,117,36,
  (p,a,t)=>t>.64?chase(p,a,t,14,63):1);
 for(let s of [-1,1]){
  line([[450,1100,44*s],[456,1065,33*s-5],[486,1000,27*s-21],[503,940,19*s-22],[501,887,18*s-20],[466,843,18*s-24],[428,839,13*s-26],[401,856,10*s-27,.1]],bronze,1.7,42);
  sweep([[502,946,-21,10],[505+s*10,925,-21,9],[503+s*22,911,-21,.2]],bronze,12);
  sweep([[456,1062,-5,10],[459+s*21,1028,-6,8],[460+s*50,1015,-6,.15]],bronze,18);
  line([[505,932,16*s-23,.1],[494,895,17*s-18],[475,870,18*s-17],[450,862,16*s-21,.2]],light,1.3)
 }
 local(0,0,19,0,0,0,()=>{
 // Hound in full extension, head turned back against the direction of travel.
 sweep([[232,965,0,10],[256,977,0,41,30],[291,988,0,56,44],[341,997,0,52,43],
  [397,987,0,44,35],[449,976,0,36,25],[486,969,0,38,36],[525,970,0,30,33],[551,980,0,2]],bronze,90,44,(p,a)=>{
   const ribs=bell((p.x-373)/34)*bell((p.y-974)/25)*cos((p.x+.35*p.y)*.45);
   p.z+=ribs*cos(a)*1.6;return 1+.04*ribs
  });
 const ruff=[[270,848,8,7,7],[259,865,6,25,27],[252,895,4,32,32],[258,926,2,39,37],
  [267,950,1,45,44],[271,979,0,48,44],[276,1009,0,38,36],[281,1030,0,11,11]];
 loft(ruff,shade,114,168,(p,a,t)=>{
  const row=(1-(1-t)**1.55)*PI*8.2,x=14*a+1.5*sin(a)*sin(t*PI);
  const k=1.6*(Math.pow(abs(sin(x+row)*sin(x-row)),.27)-.52);
  p.x+=k*sin(a);p.z+=k*cos(a);
  return .89+.48*k
 });
 sweep([[284,931,0,21],[334,946,0,10,18],[388,950,0,7,14],[450,941,0,2]],shade,74,28,(p,a,t)=>.82+.16*cos(131*t+3.2*cos(9*a)));
 local(267,878,8,-.055,-.47,0,()=>{
  // Pointed ears, brow, muzzle, open lower jaw and teeth.
  sweep([[-36,-1,0,3],[-25,-3,0,22,26],[0,-3,0,28,31],[25,-5,0,22,23],[46,-2,0,12,17],[73,2,0,9,13],[83,0,0,2,9]],bronze,36,26);
  sweep([[0,7,0,15,23],[21,16,0,12,19],[47,20,0,6,13],[66,21,0,5,11],[75,18,0,1]],bronze);
  oval(44,13,0,22,4,8,deep);oval(79,0,0,6,7.4,12,deep);
  for(const k of [-1,1]){
   const s=k*24;
   sweep([[-15,-14,k*15,11,9],[-20,-26,s,11,5],[-25,-37,k*28,6,3],[-29,-43,k*30,.1]],bronze);
   sweep([[-12,-19,k*23,2],[-19,-25,k*28,6,2],[-26,-43,k*32,.3]],deep,12,9);
   line([[-10,-20,k*23],[-20,-20,k*29],[-26,-32,k*32],[-29,-43,k*30,.2]],light,1.6);
   oval(24,-10,s,6.6,3.8,2.3,deep);oval(25,-10,s*1.04,2.8,2.7,1.5,edge);
   line([[13,-11,k*29,.1],[23,-15,k*25],[35,-10,k*21,.2]],light,2.3);
   line([[23,8,k*18,.1],[36,7,k*15],[59,9,k*10],[77,8,k*7,.2]],deep,1);
   for(const x of [59,68])sweep([[x,8,k*10,2.8],[x+1,14,k*10,.24]],light,3,8)
  }
 });
 for(const s of [-1,1]){
  const near=s>0,z=51*s;
  const fx=near?159:64,fy=near?1039:1050,hx=near?719:724,hy=near?1061:1037;
  sweep([[315,961,z*.39,8],[299,984,z*.72,30,20],[near?292:243,near?1048:985,z,19,16],
   [near?275:201,near?1047:1001,z,14,12],[fx+62,fy,z,8,9],[fx+34,fy-1,z,9],[fx+9,fy+2,z,6,9],[fx,fy-1,z,1]],bronze,42,20);
  sweep([[474,949,z*.35,6],[505,972,z*.72,31,21],[542,near?1003:985,z*.87,34,19],
   [near?580:596,hy-45,z,22,15],[hx-92,hy-41,z,11,9],[hx-67,hy-40,z,12,9],
   [hx-39,hy-24,z,9],[hx-18,hy-9,z,8,10],[hx,hy,z,2]],bronze,40,22);
  for(const o of [-1,0,1]){
   oval(fx+10,fy+2,z+o*5,10,4.2,3.2,bronze,10);
   line([[hx-17,hy-6,z+o*5],[hx-9,hy-1,z+o*5],[hx-2,hy,z+o*4,.5]],bronze,3.4,6)
  }
 }
 const plume=[[501,958,0,8],[535,935,0,12],[576,930,0,9],[623,930,0,6.7],[668,935,0,5],[697,944,0,1.5]];
 sweep(plume,shade,110,42,(p,a,t,u,v)=>chase(p,a,t,5,10,u,v));
 });
 // The two legs lie in different planes, leaving the arabesque of the stem visible between them.
 sweep([[430,697,-23,12],[459,732,-36,44,35],[496,791,-46,43,35],[539,845,-56,34,31],
  [560,865,-55,25,24],[579,867,-54,20,23],[615,870,-54,23,23],[664,884,-52,18,16],
  [715,903,-49,12,12],[731,909,-46,16,13],[752,927,-44,8,13],[773,939,-43,8,13],[784,950,-42,2,10]],bronze,86,32);
 sweep([[476,725,10,10],[454,738,32,36,35],[398,755,56,41,37],[339,772,73,35,32],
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
  [393,649,2,48,42],[411,675,1,41,36],[427,696,0,45,53],[444,724,-2,53,63],
  [457,746,-6,50,62],[465,758,-11,37,50],[466,767,-11,14,39]];
 loft(torso,bronze,80,72,(p,a,t)=>{
  const front=Math.max(0,cos(a)),back=Math.max(0,-cos(a)),s=sin(a);
  const b=bell((p.y-598+s*5)/21)*bell((abs(s)-.505)/.319);
  const scapula=bell((p.y-574)/45)*bell((abs(s)-.51)/.33);
  const hip=bell((p.y-730)/25);
  p.z+=front*(b*19+4.6*bell((p.y-670)/35)-2*bell((p.y-678)/3)*bell(s/.072)-1.9*bell(s/.098)*bell((p.y-602)/37))-back*(8*scapula+hip*(7-10*bell(s/.14)));
  p.y-=s*12*bell((p.y-562)/76);p.z+=s*18*bell((p.y-560)/74);
  p.x-=front*9*bell((p.y-581)/90);
  p.x-=front*4*bell((p.y-692)/36);
  return 1-.15*back*bell(s/.14)-.13*front*bell((p.y-617)/11)-.28*bell((p.y-509)/20)
 });
 // Bent arm and lifted open hand.
 sweep([[326,561,-25,8],[302,571,-32,23],[274,585,-42,22,20],[228,606,-48,17,16],
  [210,610,-46,14],[214,593,-38,16,15],[226,569,-26,15,13],[245,541,-12,10,11],
  [258,530,-7,11,15],[265,524,-6,9,15],[272,520,-5,5,12],[275,519,-5,1,6]],bronze,59,24);
 for(let k=0;k<4;k++){
  const z=3-k*5.8,end=[289,296,296,289][k],y=[496,501,507,514][k];
  sweep([[254,534,-6,3],[262,524+k*2,z*.65,4.8],[270,513+k*3,z,3.7],[end-10,y+4,z+1,3.25],[end-2,y,z,2.6],[end,y,z,.5]],bronze,18,12)
 }
 sweep([[247,542,-16,6],[262,536,-19,5],[275,529,-21,4],[285,521,-19,2.5],[286,521,-19,.3]],bronze,14,11);
 arm=true;
 // Outstretched arm, wrist and fingers. The slender cast curve extends well above the head.
 sweep([[376,546,7,6],[407,547,15,27,24],[447,544,19,22,21],[491,544,25,19,18],
  [526,543,24,17,16],[562,540,23,20,17],[606,536,21,17,15],[650,531,20,12.4,11],
  [667,525,21,15,12],[680,518,19,21,13],[693,518,19,12,9],[697,517,18,1]],bronze,67,26);
 sweep([[632,81,15,.9],[632,87,15,3.6],[632,160,16,4.3],[651,303,19,5.5],[672,418,20,6.5],
  [684,520,23,7.5],[683,602,25,5.5],[677,729,26,4.4],[679,806,25,3.6],[685,876,22,3],[685,881,22,.3]],shade,114,16);
 sweep([[658,531,23,8],[664,511,26,7],[669,493,27,4.9],[671,477,26,3.5],[672,470,26,1]],bronze,21,12);
 for(let k=0;k<4;k++){
  const y=503+8*k;
  sweep([[689,y,13,5],[696+k*.3,y-1,19,4.7],[696+k*.3,y+1,30,4.4],[689,y+4,34,4.1],[682,y+5,32,3.4],[680,y+4,31,.5]],bronze,20,11)
 }
 arm=false;
 // The shoulder bands return behind the torso in two separate windswept folds.
 // The ridges follow the bends rather than floating as individual cords.
 function mantle(rows,folds){
  // The broad axis of the ribbon follows the edge direction sketched at each station.
  // Front and back share the same continuous pleated profile, including the rolled hem.
  skin(rows.length*7,64,t=>{
   const [x,y,z,ax,ay,az,thickness]=sample(rows,t);
   const p=V(x,y,z),u=V(ax,ay,az),d=V(...sample(rows,Math.min(1,t+.0005))).sub(V(...sample(rows,Math.max(0,t-.0005))));
   const v=u.clone().cross(d).normalize();
   return a=>{
    const b=sin(a),f=cos(a),rib=.5+.5*cos(tau*folds*b);
    const twist=t>.68?sin(52*t+1.9*b):0;
    const h=(Math.sign(f)*Math.pow(abs(f),.5))*(.73+.32*Math.pow(rib,.37))*thickness+.95*twist;
    const q=p.clone().addScaledVector(u,b).addScaledVector(v,h);
    return [q,.64+.36*Math.pow(rib,.28)]
   }
  },bronze)
 }
 mantle([[393,562,-27,12,-7,0,3],[417,535,-14,16,-8,0,5],[419,522,8,21,-7,0,6],
  [411,525,34,22,-9,0,6],[401,547,46,20,-12,1,6],[396,568,36,17,-12,2,6],
  [409,579,15,14,-10,5,6],[438,579,-13,8,-13,11,6],[484,581,-46,3,-12,13,5],
  [528,593,-63,1,-11,15,5],[581,620,-55,6,-10,17,5],[615,654,-32,9,-6,18,5],
  [622,682,-11,9,0,14,5],[613,695,4,6,6,9,4],[598,697,14,.1,.2,.5,.2]],4);
 mantle([[319,567,-47,9,-2,-1,5],[304,554,-40,14,-4,0,6],[302,554,-18,16,-5,-1,6],
  [309,569,7,16,-6,-2,6],[317,600,10,13,-6,-6,5],[332,628,-1,10,-7,-9,6],
  [368,649,-25,7,0,-12,5],[401,651,-56,6,8,-7,5],[455,673,-76,3,12,-4,6],
  [512,703,-91,8,12,8,5],[566,755,-92,8,-6,14,5],[621,797,-75,8,-7,9,4],
  [671,826,-61,.2,-.1,.2,.2]],3);
 // Back view. The diagonal case has a narrow raised rim, a restrained tie and
 // the clustered fluted ends visible above the shoulder in the Gardner views.
 local(321,515,-84,-.625,.065,-.105,()=>{
  loft([[0,1,0,20],[0,4,0,21],[0,13,0,20],[0,45,0,19],[0,174,0,15],[0,194,0,14],[0,200,0,11],[0,202,0,2]],shade,42,30);
  for(const [y,w] of [[1,22],[8,21],[185,16]]){
   loft([[0,y-1,0,w-1],[0,y,0,w],[0,y+2,0,w],[0,y+3,0,w-1]],bronze,7,32)
  }
  oval(0,0,0,20,.85,20,deep,30);
  for(let j=0;j<9;j++){
   const a=j*tau/9,x=13.9*cos(a),z=13.9*sin(a),h=23+1.4*cos(a*4);
   loft([[x,-h,z,3.5],[x,-h+2,z,4.5],[x,-4,z,3],[x,3,z,3.5]],shade,10,12,(p,a)=>.86+.18*cos(4*a));
   oval(x,-h,z,2.3,1.2,2.3,deep,10)
  }
  for(const i of [-1,0,1])sweep([[i*5,-22,0,3],[i*5,4,0,3]],bronze,4,10)
 });
 mantle([[310,566,-37,0,6,1,2],[325,579,-77,-2,6,1,2],[355,593,-104,-1,6,1,2],
  [378,597,-112,0,6,0,2],[410,595,-99,1,6,1,2],[429,588,-49,2,6,1,2],[428,579,-17,2,4,1,2]],1);
 sweep([[385,561,-65,5],[409,540,-75,7],[407,522,-82,7],[398,514,-85,4],[392,518,-88,1]],bronze,22,14);
 // Center part, smooth occiput and low fall of hair down the nape.
 sweep([[351,465,-19,14],[339,485,-23,21,26],[329,514,-33,18,26],[318,534,-42,16,24],[322,544,-43,12,23],[347,553,-52,3,15]],shade);
 for(let k=-4;k<=4;k++){
  const z=k*5;
  line([[349,469,z-20],[323,495,z-23],[315,511,z-34],[305,533,z-41],[323,547,z-49],[346,552,z-52,.1]],bronze,2.4,22)
 }
 local(365,475,-1,.34,.67,.11,()=>{
  const head=[[0,-37,-4,1,1],[0,-32,-4,18,21],[0,-23,-3,28,28],[0,-10,-1,32,33],[0,2,0,31,32],
   [0,10,2,29,31],[0,22,6,24,27],[0,32,11,18,22],[0,39,17,11,14],[0,41,20,.6,.8]];
  loft(head,bronze,90,128,(p,a)=>{
   const f=Math.max(cos(a),0),x=abs(p.x),y=p.y;
   const socket=bell((x-13)/8)*bell((y-2)/5);
   p.z+=f*(2.9*bell((x-15)/10)*bell((y-10)/8)-2.7*socket+2.8*bell(x/10)*bell((y-30)/6)+1.9*bell((x-13)/9)*bell((y+4)/4));
   const bridge=bell(x/(3.8+.058*Math.max(0,y)));
   p.z+=f*(bridge*(2.7*bell((y-1)/8)+6.45*bell((y-11)/7)+4.1*bell((y-15)/2.65))+
    3.25*bell((x-3.85)/2.83)*bell((y-15.72)/2.23)+.8*bell(x/7)*bell((y-22)/3));
   const lip=bell(x/7.6),crease=bell((y-24+.003*x*x)/.64);
   p.z+=f*lip*(1.8*bell((y-22.6+.59*bell((x-3)/2))/1.55)+1.4*bell((y-25.5)/1.7)-.62*crease);
   return 1-f*(.44*crease*lip+.35*socket+.12*bell((y-19)/2))-.1*bell((y-38)/5)
  });
  // Shallow almond eyelids, unpainted eyes and sharply modeled brows.
  for(const s of [-1,1]){
   local(s*13.8,1.8,27.12,-s*.023,s*.46,0,()=>{
    oval(0,0,0,8.3,3.5,2.8,bronze,24);
    line([[-s*8,1.7,.4,.3],[-s*4,-2,1.9],[s*2,-3.4,2.4],[s*7,-1.5,1.8],[s*9,.4,.2,.18]],light,1.26,24);
    line([[-s*8,1.8,0,.1],[-s*3,3.7,2.5],[s*3,3.55,2.35],[s*9,.5,.5,.17]],bronze,1,18);
    line([[-s*8,1.4,.6,.4],[-s*4,-1.1,2.45],[s*2,-2.1,2.5],[s*9,.52,.4,.2]],deep,.58,16);
    line([[-s*12,-2,2,.12],[-s*5,-7.1,4.25],[s*2,-8.2,4.47],[s*9,-6,3.7],[s*12,-4,2,.1]],bronze,.91,18)
   });
   oval(s*30,7,-2,5,10,6.3,bronze,20);
   oval(s*34.1,6.2,-1.8,1.38,6.8,4.6,deep,16);
   line([[s*32,15,0,.3],[s*34,6,3],[s*34,0,-1],[s*33,4,-6],[s*33,10,-3,.3]],light,1.1);
   line([[s*35,10,.1,.1],[s*35,6,-2],[s*35,5,1,.2]],bronze,1.3)
  }
  for(const s of [-1,1])oval(s*3.8,17.33,36,1.25,.52,1.1,deep);
  // Radiating hair striations on a cap with the hairline cut back over each ear.
  skin(54,180,t=>a=>{
   const f=cos(a),arc=(.003+.994*t)*(1.69-.833*f+.135*abs(sin(a)));
   const part=abs(sin(a)),ridge=cos(24*arc+10*part+1.45*sin(5*a)*t);
   const radius=sin(arc)*(1+.015*ridge);
   return [V(34.25*sin(a)*radius,-1-39.5*cos(arc),-3.7+38*f*radius),.92+.138*ridge]
  },shade);
  for(const s of [-1,1])for(let k=0;k<3;k++){
   const h=k*3.2;
   line([[s*2,-26-h,24-h,.2],[s*14,-23-h,23-h*.7],[s*23,-17-h,18-h*.94],[s*29,-9-h,13-h],[s*33,-2-h,4-h,.5]],bronze,1.33,20)
  }
  line([[0,-26,24,.2],[0,-33.2,17],[0,-39.25,5],[0,-40,-8],[0,-35,-20,.25]],deep,.62);
 });
 finish(.82,.396);
 return meshes
}
