// The demonstrations and ingredients follow terrace-market.js.
// Keep the front label visible above the hand rather than through the pads.
import * as T from 'three';
import {add,turn,trim,ease} from './campus-kitchen.js';
import {peel,dish} from './campus-crops.js';

const {PI,sin,cos}=Math;
const ivory=0xfff2d6,gold=0xc99448;
const up=new T.Vector3(0,1,0);

// A band of underglaze decoration on the wheel-thrown cups. Keep it
// flush with the clay to avoid shifting finger contact on the rim.
function glaze(shell,kind,h) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=448;
  const g=canvas.getContext('2d'),coffee=kind==='Coffee';
  g.fillStyle=coffee?'#633627':'#fff0d2';g.fillRect(0,0,1024,448);
  for(let i=0;i<448;i++){
    g.fillStyle='rgba(105,36,17,'+(.094+.089*sin(1.137*i)*cos(.151*i))+')';
    g.fillRect(0,i,1024,1);
  }
  g.fillStyle=coffee?'#efc68a':'#761f49';
  for(let i=0;i<12;i++){
    g.save();g.translate(85.33*(i+.5),202);
    g.beginPath();
    if(coffee){
      g.ellipse(0,0,24,36,.51,0,2*PI);
      g.fill();g.beginPath();g.moveTo(-18,30);
      g.bezierCurveTo(-19,-1,18,4,18,-30);
      g.strokeStyle='#633627';g.lineWidth=4;g.stroke();
    }else{
      for(let j=0;j<5;j++){
        g.rotate(2*PI/5);g.moveTo(12,18);g.ellipse(0,18,12,18,0,0,2*PI);
      }
      g.fill();
    }
    g.restore();
  }
  g.fillRect(0,41,1024,7);g.fillRect(0,383,1024,6);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const uv=shell.geometry.attributes.uv,pos=shell.geometry.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setY(i,(pos.getY(i)+.063)/(h+.063));
  shell.material.map=map;
  shell.material.color.setHex(0xffffff);
}

function bottle(parent,color,cap,label,r=.042) {
  const short=r<.04;
  const base=short?-.079:-.105;
  const h=short?.109:.166;
  const section=short
    ? [[0,base],[r-.004,base],[r,base+.004],[r,.058],
       [.033,.065],[.026,.081],[.026,.108],[0,.108]]
    : [[0,base],[r-.005,base],[r,base+.005],[r,.066],
       [r-.001,.074],[.019,h-.049],[.016,h-.04],[.016,h],[0,h]];
  add(parent,'Sealed bottle',turn(section,48),color,.2);
  const radius=short?.028:.019;
  const lid=add(parent,'Safety cap',new T.CylinderGeometry(radius,radius,.025,48),cap,.36);
  lid.position.y=h-.0115;
  trim(parent,'Break ring',h-.027,radius-.001,.00186,cap);
  trim(parent,'Foot',base+.006,r-.0004,.00078,color);
  const ridges=new T.InstancedMesh(new T.BoxGeometry(.00084,.021,.00112),
    new T.MeshStandardMaterial({color:cap,roughness:.54}),48);
  for(let i=0;i<48;i++) {
    const a=2*PI*i/48;
    ridges.setMatrixAt(i,new T.Matrix4().makeRotationY(a).setPosition(radius*sin(a),h-.012,radius*cos(a)));
  }
  parent.add(ridges);
  const sleeve=document.createElement('canvas');
  sleeve.width=1024;sleeve.height=480;
  const g=sleeve.getContext('2d');
  g.fillStyle='#fff4d7';g.fillRect(0,0,1024,480);
  g.fillStyle='#'+cap.toString(16).padStart(6,'0');
  g.textAlign='center';
  for(let k=0;k<2;k++) {
    const x=256+512*k;
    g.font='bold 72px Georgia,serif';g.fillText(label,x,89);
    g.fillRect(x-180,113,360,4);
    g.beginPath();g.arc(x,248,81,0,PI*2);g.fill();
    g.save();
    g.fillStyle='#f8dfab';g.beginPath();g.ellipse(x,238,21,46,.61,0,2*PI);g.fill();
    g.restore();
    g.font='bold 41px system-ui';g.fillText('SIP   /   TERRACE',x,409);
  }
  g.fillRect(0,0,1024,16);g.fillRect(0,441,1024,39);
  const map=new T.CanvasTexture(sleeve);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const tag=add(parent,'Bottle label',turn([[r,base+.017],[r,short?.056:.065]],48),0xffffff,.64);
  tag.geometry.rotateY(PI/2);
  tag.material.map=map;
  tag.material.polygonOffset=true;
  tag.material.polygonOffsetFactor=-1;
  tag.material.polygonOffsetUnits=-1;
  return {height:h};
}

function coffeeBeans(parent) {
  add(parent,'Roast tin',turn([[0,-.044],[.032,-.044],[.036,-.04],[.036,.036],
    [.034,.038],[.032,.036],[.031,.007],[0,.007]]),0x24584c);
  trim(parent,'Tin rim',.036,.035,.0013,gold);
  add(parent,'Roast',new T.CylinderGeometry(.031,.031,.021,36),0x422516,.8).position.y=.018;
  const seed=new T.SphereGeometry(1,20,14);
  const p=seed.attributes.position;
  for(let i=0;i<p.count;i++) {
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
    const seam=Math.exp(-(((a-.094*sin(3*c))/.153)**2));
    p.setXYZ(i,.0045*a,.0037*b*(1-.62*seam),.0069*c);
  }
  seed.computeVertexNormals();
  const beans=new T.InstancedMesh(seed,new T.MeshStandardMaterial({roughness:.38}),19);
  beans.name='Coffee beans';
  for(let j=0;j<19;j++) {
    const a=2.39996*j,r=.006*Math.sqrt(j);
    const tilt=new T.Euler(.47*cos(a),3.14*j*.763,.29*sin(3*a));
    const y=.031+.008*(1-r/.026);
    beans.setMatrixAt(j,new T.Matrix4().makeRotationFromEuler(tilt).setPosition(r*sin(a),y,r*cos(a)));
    beans.setColorAt(j,new T.Color(j%3?0x70381d:0x542818));
  }
  parent.add(beans);
}

// Top follows the world horizon. Pulp, crema and carbonation stay inside
// their respective drinks, following the tilted wall and liquid together.
function cup(parent,kind,r,tone) {
  const still=kind==='Still',soda=kind==='Lime',clear=still||soda||kind==='Orange';
  const coffee=kind==='Coffee',orange=kind==='Orange';
  const h=clear?.073:r>.04?.062:.051;
  const top=h-(clear?.025:.023);
  const glass=add(parent,'Cup',turn([[0,-.063],[r-.007,-.063],[r,-.056],
    [r,h-.003],[r-.001,h],[r-.003,h],[r-.004,h-.003],[r-.004,-.053],[0,-.054]],48),
    clear?0xc6ebe8:tone,.24);
  if(!clear)glaze(glass,kind,h);
  if(clear){
    glass.material.transparent=true;glass.material.opacity=.158;
    glass.material.depthWrite=false;
  }
  trim(parent,'Rim',h-.0008,r-.0018,.0013,clear?0xc4dad5:ivory);
  trim(parent,'Foot',-.059,r-.004,.0013,clear?0xc4dad5:gold);
  if(!clear)trim(parent,'Glaze',h-.009,r,.00074,gold);
  const color=coffee?0x57260f:orange?0xf7900e:still?0x85bed3:soda?0xabc877:0x9b1838;
  const inner=r-.0044;
  const liquid=add(parent,'Liquid',turn([[0,-.052],[inner,-.052],[inner,top-.023],
    [inner,top+.001],[.95*inner,top],[0,top]],48),color,.14);
  if(clear){
    liquid.material.transparent=true;liquid.material.opacity=orange?.946:soda?.59:.39;
    liquid.material.depthWrite=false;liquid.renderOrder=-1;
  }
  const count=orange?54:coffee?45:soda?52:0;
  let beads;
  if(count) {
    const material=new T.MeshStandardMaterial({
      color:orange?0xffce52:coffee?0xd18341:0xdbf3d2,roughness:.31});
    beads=new T.InstancedMesh(new T.SphereGeometry(1,9,6),material,count);
    beads.name=orange?'Pulp':coffee?'Crema':'Bubbles';
    parent.add(beads);
  }
  const a=liquid.geometry.attributes.position,rest=a.array.slice();
  const inv=new T.Quaternion(),normal=new T.Vector3(),mat=new T.Matrix4();
  const height=(x,z)=>top-(x*normal.x+z*normal.z)/normal.y;
  return {height:top,update(t){
    normal.copy(up).applyQuaternion(inv.copy(parent.quaternion).invert());
    for(let i=0;i<a.count;i++)if(rest[3*i+1]>top-.007)
      a.setY(i,rest[3*i+1]-top+height(a.getX(i),a.getZ(i)));
    a.needsUpdate=true;liquid.geometry.computeVertexNormals();
    for(let i=0;i<count;i++) {
      const phi=i*2.4+.143*t;
      const d=inner*(coffee?.828+.068*sin(5*phi):.108+.741*(i%11)/11);
      const x=d*sin(phi),z=d*cos(phi),u=soda?(t*.56+i*.618)%1:1;
      const y=-.049+(height(x,z)+.049)*u;
      const size=(.00047+.00086*(i%7)/7)*(soda?ease(9*u)*ease(11*(1-u)):1);
      mat.makeScale(size,soda?size:.64*size,orange?size*1.74:size).setPosition(x,y,z);
      beads.setMatrixAt(i,mat);
    }
    if(beads)beads.instanceMatrix.needsUpdate=true;
  }};
}

export function samples(actor,id) {
  const right=actor.obj.children.find(n=>n.geometry?.type==='LatheGeometry'&&n!==actor.hat);
  right.visible=false;
  const drink=new T.Group(),other=new T.Group();
  drink.name='Market drink';other.name='Market pairing';
  actor.obj.add(drink,other);
  const accent=actor.spec.apron;
  let a,b;
  switch(id) {
    case 92:
      a=cup(drink,'Orange',.042,accent);peel(other,44,0);break;
    case 93:
      a=bottle(drink,ivory,accent,'Milk');b=bottle(other,0xffedc0,0x244b63,'Kefir',.036);break;
    case 94:
      a=cup(drink,'Coffee',.042,accent);coffeeBeans(other);break;
    case 95:
      a=bottle(drink,0x81411c,accent,'Kombucha');b=cup(other,'Hibiscus',.036,0xf6e9db);break;
    case 96:
      a=cup(drink,'Lime',.042,accent);b=cup(other,'Still',.036,accent);break;
    case 97:
      a=bottle(drink,0x714221,accent,'Guaraná');dish(other,58,0);break;
  }
  return {drink,other,a,b:b||{height:.04}};
}
