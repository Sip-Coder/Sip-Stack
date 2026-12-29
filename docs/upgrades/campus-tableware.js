// Dining room props share the actor's metre-space grip transforms.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';

const {sin,cos,PI}=Math;
const brass=0xb58747,cream=0xffebcb,teal=0x20454a,brown=0x5b3427,creamware=0xe6eee7;
const enamel=(color,roughness=.35,metalness=.41)=>new T.MeshStandardMaterial({color,roughness,metalness});
const vec=(x,y,z)=>new T.Vector3(x,y,z);

export function group(parent,name){
  const g=new T.Group();
  g.name=name;
  parent.add(g);
  return g;
}

function turned(k,x,z,rows,color){
  const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),44);
  k.mesh(g,color,x,0,z);
}

function text(parent,name,width,height,paint,x,y,z,reverse=false) {
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=Math.round(768*height/width);
  paint(canvas.getContext('2d'),canvas.width,canvas.height);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map,roughness:.48}));
  panel.name=name;panel.position.set(x,y,z);panel.rotation.y=reverse?PI:0;
  parent.add(panel);
}

function station(parent,y,z,r) {
  const stand=group(parent,'Service pedestal'), k=makeKit(stand);
  stand.position.set(0,y,z);
  k.cyl(0,.015-y,0,.142,.173,.03,teal,36);
  k.cyl(0,.037-y,0,.048,.123,.016,brass,36);
  k.cyl(0,-y*.5,0,.031,.044,y-.08,teal,28);
  k.cyl(0,-.04,0,.086,.045,.026,brass,26);
  k.cyl(0,-.018,0,r,r-.018,.027,brown,44);
  k.cyl(0,-.007,0,r+.001,r+.001,.006,brass,44);
  k.cyl(0,-.002,0,r-.004,r-.004,.004,teal,44);
  k.flush();
}

function latte(k,s) {
  const x=.099*s,z=.006*s;
  const cup=enamel(creamware,.187,0);
  turned(k,x,z,[[0,-.086],[.041,-.086],[.068,-.08],[.071,-.075],[.068,-.073],[.041,-.079],[0,-.079]],cup);
  turned(k,x,z,[[0,-.079],[.026,-.079],[.027,-.074],[.036,-.067],[.042,-.052],
    [.045,-.031],[.046,-.009],[.043,-.009],[.043,-.022],[0,-.022]],cup);
  k.cyl(x,-.016,z,.043,.043,.012,0x9a5023,38);
  k.ball(x,-.009,z,.037,.002,.036,s<0?0xc87c36:0x683119,26);
  // Feathered milk leaves follow the crema, with a different finish on each cup.
  for(let j=0;j<(s>0?4:6);j++){
    for(const d of [-1,1]){
      const r=.013-j*.0015;
      k.ball(x+d*.75*r,-.0074,z+j*.006-.015,r,.00095,.0039,cream,16,0,d*.31);
    }
  }
  k.rod([x,-.0069,z-.021],[x,-.0069,z+.021],.0012,cream);
  let last;
  for(let i=0;i<=16;i++){
    const a=PI*i/16,p=[x+s*(.038+.028*sin(a)),-.039+.022*cos(a),z];
    if(last)k.rod(last,p,.0041,cup);
    last=p;
  }
}

function dessert(k,s) {
  const x=s*.099,z=0;
  turned(k,x,z,[[0,-.086],[.06,-.086],[.08,-.078],[.079,-.076],[.063,-.08],[0,-.08]],creamware);
  k.cyl(x,-.073,z,.041,.042,.014,0xc78f43,36);
  k.cyl(x,-.065,z,.041,.041,.004,cream,36);
  k.cyl(x,-.052,z,.037,.04,.023,brown,36);
  k.cyl(x,-.04,z,.036,.037,.004,enamel(0x44251b,.215,0),36);
  for(let j=0;j<5;j++){
    const a=j*PI*.4;
    k.ball(x+.017*cos(a),-.03,z+.017*sin(a),.011,.011,.011,s<0?0xab2227:0x4d3448,15);
  }
  k.ball(x+.011,-.017,z,.018,.003,.008,0x63874c,14,-.66,0,.36);
  const glass=new T.MeshStandardMaterial({color:0xcbe8ea,transparent:true,opacity:.14,
    depthWrite:false,side:T.DoubleSide,roughness:.097});
  const dome=[[.069,-.078],[.068,-.026]];
  for(let i=0;i<=14;i++){
    const a=i*PI/28;
    dome.push([.068*cos(a),-.026+.066*sin(a)]);
  }
  turned(k,x,z,dome,glass);
  turned(k,x,z,[[.067,-.078],[.07,-.078],[.07,-.074],[.067,-.074]],brass);
  k.cyl(x,.041,z,.009,.011,.007,brass,24);
  k.ball(x,.051,z,.011,.009,.011,brass,16);
}

export function serviceTray(actor,id){
  const serving=id===87;
  const width=serving?.278:.277;
  const task={present:true,action:serving?'Carry two coffees to the pass':'Present the dessert flight',
    period:serving?7.75:9.18,offset:0,lead:serving?-1:1,distance:serving?.297:.272,
    height:serving?.967:.951,rake:.004,width,pull:serving?.052:.063,lift:serving?.11:.128,
    track:serving?.392:.413,marks:[[-.099,serving?-.008:.01,0],[.099,serving?-.008:.01,0]],
    away:serving?[.33,1.486]:[-.427,1.503],voice:serving?.61:.38,steady:.214};
  station(actor.obj.parent,task.height,.566,.185);
  const tray=actor.tool=group(actor.obj,'Serving tray');
  const k=makeKit(tray);
  k.cyl(0,-.099,0,.201,.196,.016,brass,50);
  k.cyl(0,-.089,0,.198,.198,.006,serving?teal:brown,50);
  turned(k,0,0,[[.2,-.098],[.204,-.084],[.203,-.077],[.199,-.077],[.198,-.086]],brass);
  for(const side of [-1,1]){
    const x=width*side;
    k.cyl(x,0,0,.015,.015,.174,serving?brown:teal,28);
    k.cyl(x,.081,0,.016,.016,.011,brass,22);
    k.rod([side*.187,-.096,0],[x,-.096,0],.01,brass);
    k.cyl(x,-.088,0,.017,.017,.021,brass,24);
    (serving?latte:dessert)(k,side);
  }
  k.flush();
  return task;
}

export function shaker(actor){
  const body=group(actor.obj,'Cobbler shaker'), k=makeKit(body);
  const metal=enamel(0xc6d1d2,.247,.72);
  turned(k,0,0,[[0,-.156],[.04,-.156],[.0436,-.15],[.0436,.142],
    [.04,.15],[.026,.162],[.025,.175],[0,.175]],metal);
  k.cyl(0,.165,0,.026,.026,.017,teal,36);
  k.cyl(0,.174,0,.028,.028,.007,brass,36);
  k.cyl(0,0,0,.044,.044,.039,teal,40);
  for(const side of [-1,1]){
    k.cyl(0,side*.02,0,.0447,.0447,.0027,brass,36);
    k.cyl(0,side*.136,0,.044,.044,.004,brass,36);
    for(let i=0;i<4;i++)k.cyl(0,side*(.031+i*.004),0,.0439,.0439,.0014,metal,36);
  }
  k.flush(); return body;
}

export function manifest(actor){
  const board=group(actor.obj,'Receiving tablet'),k=makeKit(board);
  k.box(0,0,0,.238,.226,.019,teal);
  k.box(0,0,.01,.219,.196,.004,brown);
  for(const s of [-1,1]){
    k.cyl(.163*s,0,0,.015,.015,.193,brown,24);
    for(const end of [-1,1])k.box(s*.137,end*.099,0,.068,.017,.021,brass);
  }
  text(board,'Receipt',.207,.187,(g,w,h)=>{
    g.fillStyle='#eae6d2';g.fillRect(0,0,w,h);
    g.fillStyle='#173e3a';g.font='bold 51px serif';g.fillText('Intake    /   043',55,82);
    g.font='bold 32px sans-serif';
    ['COFFEE      •      GRADE 1','6 TRAYS           18 kg','LOT   03   /   08','SEAL   INTACT'].forEach((row,i)=>{
      g.fillStyle=i%2?'#dcd6b9':'#f4efdf';g.fillRect(58,132+110*i,w-116,98);
      g.fillStyle='#264c41';g.fillText(row,85,195+110*i);
    });
  },0,0,-.0098,true);
  text(board,'Dock code',.211,.184,(g,w,h)=>{
    g.fillStyle='#783f2a';g.fillRect(0,0,w,h);
    g.strokeStyle=g.fillStyle='#ebcd94';g.lineWidth=9;g.strokeRect(29,28,w-58,h-56);
    g.textAlign='center';g.font='bold 86px serif';g.fillText('DOCK  03',w/2,245);
    g.font='bold 42px sans-serif';g.fillText('RECEIVING',w/2,355);
    for(let i=0;i<56;i++)g.fillRect(91+i*10,415,3+3*sin(2.15*i),114);
  },0,0,.0126);
  k.flush();
  station(actor.obj.parent,.886,.562,.25);
  const shipment=group(actor.obj.parent,'Coffee case');
  const c=makeKit(shipment);
  shipment.position.set(0,.886,.593);
  c.box(0,.064,0,.346,.128,.201,0x895335);
  for(const s of [-1,1]){
    c.box(s*.122,.065,0,.023,.131,.2015,teal);
    c.box(0,.065,.102*s,.344,.103,.003,0xb98759);
    c.box(s*.122,.065,.104*s,.023,.131,.0025,teal);
  }
  text(shipment,'Seal',.183,.081,(g,w,h)=>{
    g.fillStyle='#fcebc0';g.fillRect(0,0,w,h);
    g.fillStyle='#173f40';g.textAlign='center';g.font='bold 98px serif';g.fillText('LOT  03',w/2,141);
    g.font='bold 51px sans-serif';g.fillText('GREEN COFFEE',w/2,242);
  },0,.07,.106);
  c.box(.066,.131,.019,.057,.005,.057,0xc58231);
  c.flush();
  return board;
}

export function plating(actor){
  const y=1.011,z=.455;
  station(actor.obj.parent,y,z,.225);
  const platter=group(actor.obj,'Dinner plate'),k=makeKit(platter);
  platter.position.set(0,y,z);
  turned(k,0,0,[[0,0],[.12,0],[.174,.019],[.17,.023],[.121,.007],[0,.007]],creamware);
  for(const side of [-1,1]){
    k.cyl(.083*side,.015,.027,.036,.039,.016,0xc87a2e,28);
    k.cyl(.083*side,.025,.027,.033,.035,.004,0xffc15f,28);
    k.ball(.079*side,.014,-.06,.028,.009,.023,0xd2ac62,18);
    for(let i=0;i<5;i++)k.ball(.115*side+.014*side*cos(i*.76),.014,-.014+.031*sin(i*.76),
      .007,.007,.007,i%2?0x7d9f4c:0xb33e29,12);
  }
  k.ball(0,.021,-.026,.043,.014,.064,0xa95731,22);
  for(let i=0;i<5;i++)k.rod([-.025,.035,-.061+.014*i],[.025,.035,-.043+.014*i],.0014,0x78321a);
  k.flush();
  const food=group(actor.obj,'Garnish'),herb=makeKit(food);
  herb.ball(0,0,0,.009,.009,.009,0x783027,20);
  for(let i=0;i<4;i++){
    const angle=i*1.616;
    herb.ball(.008*cos(angle),.011,.011*sin(angle),.012,.002,.005,0x55823a,18,angle,.142,.119);
  }
  herb.flush();
  const tongs=group(actor.obj,'Plating tweezers'),t=makeKit(tongs);
  t.cyl(0,.002,0,.0027,.0027,.113,enamel(0xa2acab),20);
  for(let i=0;i<7;i++)t.cyl(0,.017-.006*i,0,.0029,.0029,.0013,brass,20);
  t.flush();
  const tips=[-1,1].map(side=>{
    const branch=group(tongs,'Tine');
    const parts=makeKit(branch);
    parts.rod([0,0,0],[0,-.095,0],.00152,0xabbcbb,14);
    parts.cyl(0,-.095,0,.0017,.0017,.004,brass,14);
    parts.flush();branch.position.y=-.054;
    return {branch,side};
  });
  return {tongs,food,tips,y:y+.036,z:z+.027};
}
