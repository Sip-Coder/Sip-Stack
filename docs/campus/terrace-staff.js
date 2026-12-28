import {people} from './students.js?v=staging1';
import {identity} from './identity.js';
import {makeKit} from './kit.js';

const {sin,cos,PI}=Math;
const ink=0x202634,cream=0xfff4de,teal=0x105a51,claret=0x722242,
  silver=0xc8d2d5,brass=0xd6a455,wood=0x633c29;
const vertical={axis:[0,1,0]};
const men=['Riverside guide','Campus walk','Crush pad operator','Arlo','Green coffee grader',
  'North quay','Tomas','Shipping clerk','Cellar hand','Dinner guest'];
const women=['Grape sorter','Coffee break','Fermentation lead','Mara','Esme',
  'Compass guide','Beverage steward','Orchard student','Tea picker','Cellar analyst'];
const skin=[0xb76f48,0x844832,0xdfa17b,0x9d5e3f,0xe9b28a,0xc07b54,0x754330];
const hair=[0x291c18,0x573425,0x3d2218,0x221918,0x8d5433];

// Keep the origin of each accessory at the centre of the hand grip.
// The shoulder, wrist and fingers are solved by the same rig as the shop.
function turned(T,actor,rows){
  const geo=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),18);
  const colors=[],color=new T.Color();
  for(let i=0;i<geo.attributes.position.count;i++){
    color.setHex(rows[i%rows.length][2]);
    colors.push(color.r,color.g,color.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const prop=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x909389}));
  actor.obj.add(prop);
  return prop;
}

function showDrink(T,actor,{job,prop,role,apron}){
  const wine=job==='sommelier',band=apron||claret;
  const glass=wine?0x21352a:role==='Dairy producer'?cream:0x8c491d;
  const drink=role==='Roaster'?0x522414:role==='Bottler'?0x9bd6d9:0xf8a52b;
  const item=turned(T,actor,prop==='cup'?
    [[0,-.058,cream],[.034,-.058,cream],[.041,-.035,cream],[.042,-.029,band],
      [.043,.024,band],[.043,.027,cream],[.044,.054,cream],[.04,.054,brass],
      [.04,.045,drink],[0,.045,drink]]:
    [[0,-.105,glass],[.038,-.105,glass],[.042,-.098,glass],[.042,-.074,glass],
      [.042,-.072,band],[.042,-.064,band],[.042,-.063,cream],[.042,.028,cream],
      [.042,.029,brass],[.042,.033,brass],[.042,.034,glass],[.042,.065,glass],
      [.038,.083,glass],[.017,.109,glass],[.017,.132,glass],[.018,.133,band],
      [.018,wine?.193:.151,band],[.019,wine?.194:.152,brass],[0,wine?.201:.159,brass]]);
  actor.action=t=>{
    const lift=.5+.5*sin(1.28*t),x=-.15+.06*lift;
    const right=[x,1.19+.115*lift,.298+.101*lift];
    item.position.fromArray(right);
    item.rotation.z=wine?-.22*lift:0;
    return {right,left:[.175-.108*lift,1.09+.082*lift,.305],sway:.012*cos(t),
      grip:{right:wine?{axis:[sin(.22*lift),cos(.22*lift),0]}:vertical},
      look:[x*(1-lift),1.2+.41*lift,.298+1.102*lift]};
  };
}

function shake(T,actor){
  const shaker=turned(T,actor,[[0,-.154,ink],[.036,-.154,silver],[.049,.012,silver],
    [.05,.014,brass],[.05,.022,brass],[.05,.023,silver],[.048,.061,silver],
    [.025,.086,silver],[.025,.102,ink],[.026,.103,brass],[.026,.134,brass],[0,.134,silver]]);
  actor.action=t=>{
    const beat=sin(12*t)*(.5+.5*sin(1.15*t)),tilt=1.04+.16*cos(2*t);
    const axis=[sin(tilt),cos(tilt),0];
    const center=[beat*.079,1.34+.052*beat,.339+.035*cos(2*t)];
    shaker.position.fromArray(center);shaker.rotation.z=-tilt;
    const at=d=>center.map((v,i)=>v+axis[i]*d);
    return {right:at(-.082),left:at(.064),grip:{right:{axis},left:{axis}},
      sway:.03*beat,look:[.19*sin(t),1.32,.82]};
  };
}

function carry(k,actor){
  const tray=new k.THREE.Group();
  actor.obj.add(tray);
  const {cyl,flush}=makeKit(tray,k.camera,k.state,{});
  cyl(0,0,0,.2,.195,.018,brass,32);
  cyl(0,.01,0,.192,.192,.009,teal,32);
  for(const side of [-1,1]){
    cyl(.245*side,.074,0,.014,.014,.148,wood,10);
    cyl(.217*side,0,0,.009,.009,.066,silver,8,0,0,PI/2);
    cyl(.245*side,.146,0,.016,.016,.01,brass,10);
    cyl(.089*side,.019,0,.064,.059,.011,cream,20);
    cyl(.089*side,.063,0,.044,.031,.082,cream,16);
    cyl(.089*side,.104,0,.041,.041,.003,side>0?0x5b2e1d:0xaf6035,16);
  }
  flush();
  actor.action=t=>{
    const y=1.162+.009*sin(3*t),x=.017*sin(t);
    tray.position.set(x,y-.074,.403);
    return {left:[x+.245,y,.403],right:[x-.245,y,.403],grip:{left:vertical,right:vertical},
      look:[.26*sin(t),1.54,1.7]};
  };
}

function checkDelivery(k,actor){
  const board=new k.THREE.Group();
  actor.obj.add(board);
  const {box,flush}=makeKit(board,k.camera,k.state,{});
  box(0,0,0,.258,.29,.012,wood);
  box(0,0,-.008,.23,.262,.005,cream);
  box(0,.118,-.013,.109,.031,.01,silver);
  for(let i=0;i<6;i++){
    box(-.009,.072-i*.032,-.011,.158,.005,.002,ink);
    box(.089,.072-i*.032,-.011,.014,.014,.002,teal);
  }
  flush();
  actor.action=t=>{
    const a=.65+.063*sin(t),y=1.169+.013*sin(t*1.4);
    board.position.set(0,y,.337);board.rotation.x=a;
    const grip={axis:[0,cos(a),sin(a)]};
    return {right:[-.129,y,.337],left:[.129,y,.337],grip:{left:grip,right:grip},
      look:[0,1.25+.34*cos(t),.59],bend:.115};
  };
}

export function work(k,actor,member){
  const {job,prop}=member;
  if(job==='pour'||job==='book'||job==='guest')return; // Existing tableside pour and seated poses.
  if(job==='server')return carry(k,actor);
  if(job==='bartender')return shake(k.THREE,actor);
  if(job==='receiver')return checkDelivery(k,actor);
  if(job==='sommelier'||prop)return showDrink(k.THREE,actor,member);
  if(job==='chef'){
    // A pair of plating tweezers reaches the vegetables on the pass.
    const tongs=turned(k.THREE,actor,[[0,-.121,silver],[.003,-.121,silver],[.008,.033,silver],
      [.008,.052,brass],[0,.053,brass]]);
    actor.action=t=>{
      const wave=sin(1.8*t),lift=1-cos(3.6*t);
      const right=[-.032+.078*wave,1.212+.053*lift,.508-.04*lift];
      tongs.position.fromArray(right);
      return {right,grip:{right:vertical},left:[.186,1.092,.469],
        bend:.23,sway:.02*wave,look:[0,1.03,.53]};
    };
  }else{
    actor.action=t=>({look:[.34*sin(.7*t),1.59,1.1],sway:.013*sin(t),
      right:[-.207+.057*sin(t),1.203+.072*cos(t*1.3),.395],left:[.178,1.09,.276]});
  }
}

export function terraceStaff(k){
  const rooms=new Map(),counts=[0,0];
  function staff(member){
    const {y=0,job,prop}=member;
    const man=member.man??(counts[1]<=counts[0]);
    const pool=man?men:women,index=counts[+man]++;
    const dress=job==='pour'||job==='sommelier'||job==='server'||job==='bartender';
    const seated=job==='guest',pattern=job==='vendor'?index%4:0;
    const spec={man,identity:identity(pool[index%pool.length]),role:job==='pour'?'pour':'hall',
      shirt:member.shirt??cream,pants:ink,apron:seated?null:member.apron??teal,
      skin:skin[(index*3+(man?1:0))%skin.length],hair:hair[index%hair.length],
      style:2,pattern,leather:wood,thread:brass,mobile:true,seated,
      glasses:index%5===3,hat:job==='chef'?'toque':job==='receiver'?'cap':null};
    if(dress)Object.assign(spec,{neckwear:'bow',scarf:ink});
    if(job==='pour'||job==='book')spec.job=job;
    if(job==='bartender')spec.grips=['bottle','bottle'];
    else if(job==='pour'||job==='sommelier'||prop)spec.grips=['bottle'];
    else if(job==='server'||job==='receiver'||job==='book')spec.grips=['crate','crate'];
    else if(job==='chef')spec.grips=['stem'];
    const market=job==='vendor',key=market?'market':y;
    if(!rooms.has(key))rooms.set(key,{level:y,market,members:[]});
    rooms.get(key).members.push({...member,spec});
  }
  function finish(){
    const cleanup=[];
    // Shoe contact is solved against one floor at a time. This also lets
    // the cellar and main floor skip all pose work behind solid ceilings.
    for(const {level,market,members} of rooms.values()){
      const scene=new k.THREE.Group();
      k.scene.add(scene);
      scene.visible=false;
      const tick=fn=>k.tick((t,dt)=>{
        const {x,y,z}=k.camera.position,height=y-level;
        const first=!scene.visible;
        // The doorway at the south end of the partition is the only
        // sight line between the vendors and the restaurant.
        const behindWall=z<4&&(market?x<9:x>11);
        scene.visible=!behindWall&&height> -2&&height<5.6;
        if(scene.visible)fn(t,first?0:dt);
      });
      cleanup.push(people({...k,scene,tick},()=>level,(_,cast)=>{
        for(const member of members){
          const {name,x,z,yaw=0,spec,to}=member;
          const scale=market||member.job==='bartender'?(spec.man?1.025:1.06):1;
          const actor=cast(name,x,z,yaw,spec,scale,to);
          work(k,actor,member);
        }
      }));
    }
    return ()=>cleanup.forEach(dispose=>dispose());
  }
  return {staff,finish};
}
