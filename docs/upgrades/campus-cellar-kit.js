// Studio equipment is built at working scale in metres. Keep moving parts
// separate from the bench so that the hand targets can use the same pivots.
import * as T from 'three';

const {cos,sin,PI}=Math;
const brass=0xc58b49,iron=0x28333b,red=0x893534,oak=0xa06039;
const v=(...p)=>new T.Vector3(...p);
const col=new T.Color();
function piece(parent,name,geometry,color,roughness=.45,metalness=0) {
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}));
  m.name=name;
  parent.add(m);
  return m;
}
function group(parent,name) {
  const g=new T.Group();
  g.name=name;
  parent.add(g);
  return g;
}
function lathe(parent,name,section,color,roughness=.36,metalness=0) {
  return piece(parent,name,new T.LatheGeometry(section.map(p=>new T.Vector2(...p)),56),color,roughness,metalness);
}
function tube(parent,name,y,r,h,c,metalness=.54) {
  const m=piece(parent,name,new T.CylinderGeometry(r,r,h,36),c,.32,metalness);
  m.position.y=y;
  return m;
}
function ring(parent,y,r,width,c) {
  const m=piece(parent,'Bead',new T.TorusGeometry(r,width,8,56),c,.3,.62);
  m.rotation.x=PI/2;
  m.position.y=y;
}
function bar(parent,start,end,r,color) {
  const a=v(...start),b=v(...end);
  const m=tube(parent,'Strut',0,r,a.distanceTo(b),color);
  m.position.lerpVectors(a,b,.5);
  m.quaternion.setFromUnitVectors(v(0,1,0),b.sub(a).normalize());
  return m;
}
function wood(m,c) {
  const pos=m.geometry.attributes.position,colors=[];
  for(let j=0;j<pos.count;j++) {
    const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
    const a=x*785+z*367+1.4*sin(28*y+97*x)+.66*sin(67*y+155*x);
    const s=.83+.085*sin(a)+.077*cos(a*.35)+.051*sin(4*a+10*z);
    col.setHex(c).multiplyScalar(s).toArray(colors,3*j);
  }
  m.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  m.material.color.setHex(0xffffff);
  m.material.vertexColors=true;
  return m;
}
function post(parent,x,y,z,w,h,d,color) {
  const m=piece(parent,'Frame',new T.BoxGeometry(w,h,d),color);
  m.position.set(x,y,z);
  return m;
}
function stand(parent,y,width,depth) {
  for(const side of [-1,1]) {
    const x=side*(width*.5-.05);
    for(const edge of [-1,1]) {
      const z=edge*(depth*.5-.055);
      post(parent,x,y/2,z,.047,y,.047,iron);
      post(parent,x,.017,z,.058,.034,.058,brass);
    }
    post(parent,x,.175,0,.043,.049,depth-.11,iron);
  }
  post(parent,0,y-.025,0,width,.05,depth,oak);
  post(parent,0,y-.032,0,width+.002,.006,depth+.002,brass);
  post(parent,0,y-.005,0,width+.005,.01,depth+.005,iron);
}
// A smooth stave bulge with the grain running along the barrel. The
// vertical press uses the same stave stock with narrow drainage slots.
function staves(parent,h,r,belly) {
  const count=belly?28:24,geom=new T.PlaneGeometry(1,1,18,26);
  const pos=geom.attributes.position,u=geom.attributes.uv;
  for(let i=0;i<pos.count;i++) {
    const a=(u.getX(i)-.5)*(belly?.991:.914)*2*PI/count;
    const y=u.getY(i)-.5, radius=r-belly*4*y*y;
    pos.setXYZ(i,radius*sin(a),h*y,radius*cos(a));
  }
  geom.computeVertexNormals();
  const strip=new T.InstancedMesh(geom,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.57}),count);
  strip.name='Oak staves';
  wood(strip,oak);
  const matrix=new T.Matrix4();
  for(let j=0;j<count;j++){
    strip.setMatrixAt(j,matrix.makeRotationY(j*2*PI/count));
    strip.setColorAt(j,col.setRGB(1,.965,.914).multiplyScalar(1+.22*sin(j*2.05)));
  }
  parent.add(strip);
  for(const k of belly?[-.456,-.318,-.12,.12,.318,.456]:[-.39,.34]){
    const a=k-.045,b=k+.045;
    lathe(parent,'Hoop',[[r-belly*4*a*a+.003,a*h],[r-belly*4*b*b+.003,b*h]],iron,.39,.63);
    const rad=r-belly*4*k*k+.005;
    for(let j=0;j<6;j++){
      const angle=j*PI/3;
      const stud=piece(parent,'Hoop rivet',new T.SphereGeometry(.0057,10,8),brass,.31,.73);
      stud.position.set(rad*sin(angle),k*h,rad*cos(angle));
    }
  }
}

export function press(obj) {
  const g=group(obj,'Basket press');
  g.position.z=.469;
  stand(g,.605,.58,.48);
  tube(g,'Catch basin',.625,.23,.04,red);
  ring(g,.648,.222,.009,brass);
  const basket=group(g,'Basket');
  basket.position.y=.791;
  staves(basket,.292,.183,0);
  tube(basket,'Skins',-.021,.177,.25,0x4d1828,0);
  for(const sign of [-1,1]){
    post(g,sign*.236,.826,0,.035,.448,.045,red);
    post(g,sign*.236,1.021,0,.053,.055,.065,iron);
    bar(g,[sign*.236,1.02,.031],[sign*.236,1.02,.039],.013,brass);
  }
  post(g,0,1.019,0,.49,.047,.058,red);
  tube(g,'Guide',1.021,.044,.074,brass);
  const screw=group(g,'Press screw');
  tube(screw,'Steel ram',-.021,.017,.292,iron);
  // The thread and the head travel by the same pitch on both strokes.
  const thread=[];
  for(let j=0;j<=512;j++){
    const a=j*PI/16;
    thread.push(v(.018*sin(a),-.149+.016*a/(2*PI),.018*cos(a)));
  }
  piece(screw,'Thread',new T.TubeGeometry(new T.CatmullRomCurve3(thread),420,.0026,6),0xb8a798,.28,.67);
  tube(screw,'Platen',-.165,.173,.036,oak,0);
  post(screw,0,0,0,.462,.026,.032,iron);
  tube(screw,'Cap nut',.008,.035,.034,brass);
  const pins=[-1,1].map(s=>{
    const pin=group(screw,s<0?'Right grip':'Left grip');
    pin.position.set(s*.212,.094,0);
    wood(lathe(pin,'Turned handle',[[0,-.081],[.021,-.08],[.021,.074],[.019,.08],[0,.081]],oak),0xc27744);
    for(const k of [-1,1])tube(pin,'Ferrule',k*.068,.022,.012,brass);
    return pin;
  });
  return {screw,pins};
}

export function topUp(obj) {
  const g=group(obj,'Barrel stand');
  g.position.z=.502;
  stand(g,.505,.629,.509);
  for(const s of [-1,1])for(const edge of [-1,1]){
    const block=post(g,s*.202,.543,edge*.177,.083,.099,.109,oak);
    block.rotation.x=-edge*.53;
  }
  const cask=group(g,'Oak cask');
  cask.position.y=.755;
  cask.rotation.z=PI/2;
  staves(cask,.598,.25,.039);
  for(const s of [-1,1]){
    const end=wood(tube(cask,'Barrel head',s*.282,.211,.031,oak,0),0xb97d4d);
    end.rotation.y=.82;
    ring(cask,.299*s,.209,.007,oak);
    for(let i=-2;i<=2;i++){
      const z=.072*i;
      const w=Math.sqrt(.201**2-z*z);
      bar(cask,[-w,.298*s,z],[w,.298*s,z],.0014,0x6b412a);
    }
  }
  tube(g,'Bung',1.003,.038,.024,brass);
  lathe(g,'Filter',[[.016,1.006],[.016,1.054],[.089,1.144],[.089,1.151],
    [.087,1.151],[.087,1.145],[.014,1.054],[.014,1.006]],0xc78f54,.32,.66);
  ring(g,1.151,.088,.0024,brass);
  const left=group(g,'Left grip');
  left.position.set(.186,1.108,0);
  tube(left,'Filter handle',0,.018,.148,iron);
  for(const h of [-.064,.064]){
    bar(left,[0,h,0],[h<0?-.156:-.102,h*.51,0],.006,brass);
    tube(left,'Collar',h,.019,.012,brass);
  }
  const right=group(obj,'Right grip');
  wood(lathe(right,'Walnut grip',[[0,-.077],[.019,-.076],[.019,.075],[0,.078]],oak),oak);
  for(const h of [-.066,.066]){
    bar(right,[0,h,0],[.078,h*.87,0],.007,brass);
    tube(right,'Handle band',h,.02,.01,brass);
  }
  const pot=group(right,'Topping pot');
  pot.position.x=.117;
  lathe(pot,'Copper',[[0,-.102],[.059,-.102],[.064,-.093],[.066,.022],[.058,.048],[.035,.076],
    [.035,.095],[0,.095]],0xb46235,.29,.56);
  tube(pot,'Lid',.094,.04,.011,brass);
  tube(pot,'Finial',.105,.008,.018,iron);
  ring(pot,-.091,.064,.003,brass);
  const spout=[v(.057,-.049,0),v(.086,-.018,0),v(.115,.069,0),v(.153,.076,0)];
  const metal=piece(pot,'Spout',new T.TubeGeometry(new T.CatmullRomCurve3(spout),32,.009,16),brass,.35,.6);
  metal.material.side=T.DoubleSide;
  const stream=piece(obj,'Red wine',new T.PlaneGeometry(1,1,16,28),0x7f1835,.21);
  stream.material.side=T.DoubleSide;
  return {left,right,stream,spout:metal};
}

// Each sample has an engraved lot and a narrow rule at the target fill.
// The darker back face of the glass gives a visible rim against both
// bright and dark studio backgrounds without sorting two transparent walls.
function lot(item,y,r,h,id,kind) {
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const g=c.getContext('2d');
  g.fillStyle='#fbeacf';g.fillRect(0,0,512,256);
  g.strokeStyle='#ba7a30';g.lineWidth=6;g.strokeRect(10,10,492,236);g.strokeRect(18,18,476,220);
  g.textAlign='center';g.fillStyle='#472e2c';g.font='bold 42px Georgia';
  g.fillText(kind,256,74);
  g.fillStyle='#75304b';g.font='bold 94px Georgia';
  g.fillText(id,256,175);
  for(let i=0;i<5;i++){
    g.beginPath();g.arc(212+22*i,210,i===2?9:5,0,2*PI);g.fill();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const band=piece(item,'Lot number',new T.CylinderGeometry(r,r,h,60,1,true,-1.16,2.32),0xffffff,.74);
  band.material.map=map;band.position.y=y;
}
export function samples(obj,cask) {
  return [-1,1].map(s=>{
    const g=group(obj,s<0?'Right grip':'Left grip');
    const volume=cask?.061:s<0?.158:.127;
    const glass=cask?0xf4fbff:0xabc898;
    if(cask){
      // A thick cut foot, straight grasp, flared bowl and inward lip.
      lathe(g,'Whisky',[[0,-.054],[.022,-.054],[.022,.046],[.029,.054],[.033,.06],[0,volume]],s<0?0xc6741c:0x94391b,.19);
      ring(g,-.066,.021,.0029,0xc5d2cc);
      lot(g,-.056,.0241,.019,s<0?'C 07':'C 14','OAK');
    } else {
      lathe(g,'Wine',[[0,-.068],[.031,-.068],[.032,.086],[.031,.092],[.012,.114],
        [.012,volume],[0,volume]],0x551728,.23);
      tube(g,'Capsule',.195,.016,.041,s<0?red:0x385c47);
      ring(g,.207,.016,.0017,brass);
      lot(g,.066,.0346,.039,s<0?'21':'22','DOMAINE');
      ring(g,.157,.0144,.00064,0xffdc94);
      ring(g,-.071,.032,.002,0x416453);
    }
    const body=lathe(g,'Glass',cask?
      [[0,-.07],[.021,-.07],[.024,-.064],[.024,.045],[.032,.054],[.036,.064],[.036,.078],[.027,.119]]:
      [[0,-.074],[.031,-.074],[.034,-.069],[.034,.085],[.033,.094],[.03,.099],
        [.016,.113],[.014,.121],[.014,.191]],glass,.124);
    Object.assign(body.material,{transparent:true,opacity:cask?.24:.35,depthWrite:false,side:T.DoubleSide});
    ring(g,cask?.119:.174,cask?.027:.014,.0012,cask?0xe4f1f5:brass);
    ring(g,volume,cask?.0325:.011,.0009,cask?0xf8bf72:0xbc4651);
    return g;
  });
}
