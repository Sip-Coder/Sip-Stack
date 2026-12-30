// The four production batches follow their own campus demonstrations.
// The tools are rigid. All lengths, including grip centres, are metres.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';
import {add,turn,trim,ease,wood,refocus,kitchenStudy} from './campus-kitchen.js';

const {PI,sin,cos,exp,hypot,max,sqrt}=Math;
const up=new T.Vector3(0,1,0);
const wine=37,malt=47,tea=54,flor=64;
const batches={
  [wine]: {z:.648,r:.315,fill:1.007,base:.181,grips:[.682,.441],hue:0x701737,count:202},
  [malt]: {z:.605,r:.294,fill:1.023,base:.164,grips:[.669,.428],hue:0x9d5c25,count:274},
  [tea]:  {z:.583,r:.244,fill:1.063,base:.685,grips:[.667,.425],hue:0x623717,count:65},
  [flor]: {z:.622,r:.292,fill:1.057,base:.232,grips:[.674,.429],hue:0x89182f,count:53}
};

// Periods differ deliberately. Alba presses down between patches of skin,
// Aline cuts a figure eight through the heavier mash, Ren coasts between
// gentle turns and Marisol folds a broad swath of flowers into the water.
function stroke(id,t) {
  if(id===wine) {
    const a=t*1.057-.16*cos(t*2.114), press=.5+.5*cos(2*a);
    return {x:.123*cos(a),y:.931-.139*press,z:.046*sin(a),
      drive:press,twist:.19*sin(a),sway:.045*cos(a+.27),bend:.117+.121*press,
      shoulder:.058+.136*cos(a+.33),bank:-.05*cos(a+.59)};
  }
  if(id===malt) {
    const a=t*1.259+.147*sin(t*2.518+.56);
    return {x:.119*sin(a),y:.84+.023*cos(2*a-.42),z:.068*sin(2*a),
      drive:.52-.38*cos(2*a-.24),twist:.43*cos(a),sway:.041*sin(a+.26),
      bend:.167+.044*sin(2*a+.47),shoulder:.065+.155*sin(a+.44),bank:-.041*sin(a+.16)};
  }
  if(id===tea) {
    const a=t*1.35+.65*sin(t*1.35-.66);
    return {x:.066*cos(a),y:.915+.014*sin(a+.47),z:-.079*sin(a),
      drive:.39+.23*cos(a),twist:-.24*cos(a),sway:.022*cos(a+.16),
      bend:.131-.039*sin(a+.31),shoulder:.046+.109*cos(a+.21),bank:-.035*cos(a+.4)};
  }
  const a=1.758*t-.18*sin(1.758*t);
  return {x:.095*cos(a),y:.892+.038*cos(a+.37),z:.081*sin(a),
    drive:.5-.37*sin(a-.41),twist:.29*sin(a+.66),sway:.031*cos(a+.33),
    bend:.151+.042*sin(a+.38),shoulder:.083+.131*cos(a+.24),bank:-.043*cos(a+.55)};
}

function performance(id,tool,surface) {
  const {z,fill,grips}=batches[id];
  const axis=new T.Vector3(),point=new T.Vector3(),tip=tool.position;
  const male=id===tea||id===flor;
  return (p,t)=>{
    const s=stroke(id,t), {drive,twist,sway,shoulder,bank}=s;
    const rest=(t+id*.116)%10.43;
    const glance=u=>ease((u-7.66)/.917)*ease((10.31-u)/.989);
    const eyes=glance(rest),lift=glance(rest-.078);
    p.sway=sway;
    p.bend=s.bend-.023*lift;
    tip.set(s.x,s.y,z+s.z);
    axis.set(-.194+.61*s.x,1.435+(male?.056:0)-.04*drive,.304+.46*s.z).sub(tip).normalize();
    tool.quaternion.setFromUnitVectors(up,axis);
    tool.rotateY(twist);
    p.right=tip.clone().addScaledVector(axis,grips[0]).toArray();
    p.left=tip.clone().addScaledVector(axis,grips[1]).toArray();
    p.grip.left.axis=p.grip.right.axis=axis.toArray();
    p.pole={left:[4,-1,.92]};
    point.copy(tip).addScaledVector(axis,(fill-tip.y)/axis.y);
    const rise=surface(point.x,point.z-z,t,drive);
    point.addScaledVector(axis,rise/axis.y);
    const gaze=refocus(point,p,male?1.65:1.58,eyes,lift);
    return {...gaze,shoulder,bank,load:drive,tilt:twist*.127-.025*lift,
      focus:.085+.049*drive-.056*eyes,accent:.136*lift-.061*drive+.043*sin(t*1.12),
      grin:.11+.29*lift+.061*sin(.86*t+id),breath:.029+.057*drive};
  };
}

const pewter=0x839796, iron=0x334744, gold=0xc98b45;
// Directional score marks follow the turned shell. The oak grain runs
// vertically along each stave. A fixed sequence keeps exports repeatable.
function surfaceFinish(oak) {
  const image=document.createElement('canvas');
  image.width=512;image.height=256;
  const brush=image.getContext('2d');
  brush.fillStyle='#f7f7f7';
  brush.fillRect(0,0,512,256);
  let state=14711;
  const random=()=>((state=state*16807%2147483647)/2147483647);
  for(let i=0;i<(oak?620:1800);i++) {
    const x=random()*512, y=random()*256;
    brush.strokeStyle=i%3?'#4d3524':'#ffffff';
    brush.globalAlpha=(oak?.19:.071)*random();
    brush.lineWidth=oak?1+random()*9:1;
    brush.beginPath();
    if(oak) {
      const d=19*sin(x*.026);
      brush.moveTo(x,0);
      brush.bezierCurveTo(x+d,91,x-2*d,164,x+.6*d,256);
    } else {
      brush.moveTo(x,y);
      brush.lineTo(x+128*random(),y);
    }
    brush.stroke();
  }
  const map=new T.CanvasTexture(image);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

function vessel(parent,id) {
  const {z,r,base,fill}=batches[id],top=fill+.053;
  const shell=r+.016, kettle=id===tea||id===flor;
  const metal=id===wine ? 0xb8c8cb : id===malt ? 0x7d4d2c : 0xca7046;
  const floor=kettle ? r*.72 : shell;
  // Separate metal liner. Keep the full inside diameter above the dished
  // bottom so a deep sweep cannot intersect the wall near the lip.
  const wall=turn([[0,base],[floor,base],[shell,base+(kettle?.091:.012)],
    [shell,top-.013],[shell-.003,top],[r,top],[r,base+(kettle?.106:.035)],
    [floor-.025,base+.024],[0,base+.024]],96);
  const p=wall.attributes.position,tones=[];
  const color=new T.Color();
  for(let i=0;i<p.count;i++) {
    const a=Math.atan2(p.getX(i),p.getZ(i)), liner=i%9>=5;
    wall.attributes.uv.setY(i,(p.getY(i)-base)/(top-base));
    color.setHex(liner&&id!==malt?pewter:metal);
    const f=id===malt ? 1 : .86+.07*cos(a*5)+.09*sin(a*12)+.042*cos(37*a);
    tones.push(color.r*f,color.g*f,color.b*f);
  }
  wall.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const vat=add(parent,'Open vessel',wall,0xffffff,id===malt?.66:.34,id===malt?0:.46);
  vat.position.z=z;
  vat.material.vertexColors=true;
  if(id!==malt)vat.material.map=surfaceFinish(false);
  const k=makeKit(vat),{box,cyl,rod}=k;
  const band=kettle?gold:iron;
  trim(vat,'Rolled edge',top,r+.007,.009,kettle?pewter:band);
  for(const h of [top-.099,base+.123])trim(vat,'Binding',h,shell,id===malt?.019:.008,band);
  if(id===malt) {
    // Alternating toasted and pale oak staves tucked under two hoops.
    const planks=new T.InstancedMesh(new T.BoxGeometry(shell*.203,top-base-.008,.017),
      new T.MeshStandardMaterial({map:surfaceFinish(true),roughness:.61}),30);
    vat.add(planks);
    for(let i=0;i<planks.count;i++) {
      const a=2*PI*i/30;
      planks.setMatrixAt(i,new T.Matrix4().makeRotationY(a)
        .setPosition(shell*sin(a),(top+base)/2,shell*cos(a)));
      planks.setColorAt(i,new T.Color([0xa46d43,0xa76839,0xb97d4b,0x99663d][i%4]));
    }
  }
  if(id===tea||id===wine) {
    for(const side of [-1,1])for(const edge of [-1,1]) {
      const x=.513*r*side,d=.513*r*edge;
      cyl(x,base/2,d,.024,.027,base,id===tea?pewter:iron,16);
      cyl(x,base-.025,d,.034,.034,.048,band,16);
      cyl(x,.013,d,.032,.034,.026,gold,20);
      box(x,.174,0,.024,.035,r*1.05,iron);
    }
    box(0,.174,0,r*1.09,.035,.024,iron);
    if(id===tea) {
      cyl(0,base-.024,0,r*.704,r*.741,.048,iron,48);
      trim(vat,'Warmer',base-.043,r*.74,.009,gold);
    }
  } else {
    cyl(0,base*.5,0,floor*.89,floor,base,iron,48);
    trim(vat,'Pedestal',.03,floor*.988,.009,gold);
    trim(vat,'Seat',base-.012,floor*.898,.012,band);
  }
  if(kettle) {
    for(const side of [-1,1]) {
      for(const end of [-1,1]) {
        const x=side*(shell+.079), y=top-.149, d=end*.069;
        rod([side*(shell-.024),y,d],[x,y,d],.013,gold,12);
        cyl(x,y,d,.021,.021,.021,gold,16,PI/2);
      }
      cyl(side*(shell+.079),top-.149,0,.02,.02,.131,0x603e26,18,PI/2);
    }
  }
  if(id!==malt) {
    const y=base+(top-base)*.463;
    // Dial in a raised ferrule on the front of the jacket.
    cyl(0,y,shell+.01,.059,.059,.035,gold,40,PI/2);
    cyl(0,y,shell+.029,.052,.052,.005,iron,40,PI/2);
    cyl(0,y,shell+.032,.047,.047,.004,0xefe2b9,40,PI/2);
    for(let i=-7;i<=7;i++) {
      const a=i*.283;
      box(.038*sin(a),y+.038*cos(a),shell+.035,.002,i%2?.007:.012,.002,i>4?0xbc3e37:iron,0,0,-a);
    }
    const a=id===wine?-.82:1.04;
    box(.017*sin(a),y+.017*cos(a),shell+.038,.003,.046,.003,0x93282c,0,0,-a);
    cyl(0,y,shell+.04,.005,.005,.005,iron,16,PI/2);
  }
  if(id!==tea) {
    const y=base+.197,d=shell+.099;
    cyl(0,y,shell,.041,.041,.039,band,24,PI/2);
    cyl(0,y,shell+.056,.019,.019,.119,pewter,18,PI/2);
    cyl(0,y-.019,d,.021,.021,.081,pewter,18);
    cyl(0,y+.036,d,.009,.009,.052,gold);
    box(.026,y+.057,d,.102,.017,.022,0x873331);
    cyl(0,y-.06,d,.015,.015,.002,0x2b2421);
  }
  k.flush();
  return vat;
}

function utensil(tool,id) {
  const end=batches[id].grips[0]+.109;
  const width=id===wine?.081:id===tea?.046:.064;
  const shaft=turn([[0,0],[width*.72,0],[width,.014],[width,.098],[width*.85,.139],
    [.023,.193],[.018,.217],[.018,end-.039],[.023,end-.028],[.022,end-.005],[.019,end],[0,end]],36);
  const p=shaft.attributes.position;
  for(let i=0;i<p.count;i++) {
    p.setZ(i,p.getZ(i)*(.23+.77*ease((p.getY(i)-.126)/.077)));
    if(id===malt&&p.getY(i)<.153) p.setXYZ(i,p.getX(i)*.24,.155+.2*p.getY(i),p.getZ(i)*.49);
  }
  shaft.computeVertexNormals();
  wood(tool,'Paddle',shaft);
  trim(tool,'Grip stop',end-.04,.018,.0017,id===wine?pewter:gold);
  if(id!==malt)return;
  // Pierced head lets the mash flow through on the return stroke.
  const shape=new T.Shape();
  shape.moveTo(-.061,0).lineTo(.061,0).lineTo(.061,.139).lineTo(.02,.19)
    .lineTo(-.02,.19).lineTo(-.061,.139).closePath();
  for(const x of [-.035,0,.035]) {
    const slot=new T.Path();
    slot.absarc(x,.119,.011,0,PI,false);
    slot.absarc(x,.03,.011,PI,2*PI,false);
    shape.holes.push(slot);
  }
  const head=new T.ExtrudeGeometry(shape,{depth:.017,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:8});
  head.translate(0,0,-.0085);
  add(tool,'Mash rake',head,0xb5743e,.51);
}

function solids(id) {
  const palette={
    [wine]:[0x51203c,0x962844,0x661334,0xa74850],
    [malt]:[0xffca77,0xdaa85c,0x9e5830,0xecc28c],
    [tea]:[0x443622,0x605125,0x704824,0x533719],
    [flor]:[0xdc2544,0xba1739,0x780b2f,0xa91c41]
  }[id];
  const geometry=id===flor ? turn([[0,0],[.75,.25],[.92,.89],[.84,.91],[.64,.28],[0,.1]],15) :
    new T.SphereGeometry(1,8,6);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(id===flor) p.setY(i,y*(1+.31*cos(5*Math.atan2(x,z))));
    if(id===tea) p.setY(i,y*.22+.16*sin(4*z)+.5*x*x);
    if(id===wine) p.setY(i,y+.21*sin(4*x-2*z));
  }
  geometry.computeVertexNormals();
  const instances=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.32}),batches[id].count);
  instances.name={ [wine]:'Grape skins',[malt]:'Grist',[tea]:'Tea leaves',[flor]:'Calyces' }[id];
  const color=new T.Color();
  for(let i=0;i<instances.count;i++)instances.setColorAt(i,color.setHex(palette[i%4]));
  return instances;
}

function infusion(vat,id) {
  const {r,fill,hue}=batches[id];
  const pool=new T.RingGeometry(0,r+.001,72,27);
  pool.rotateX(-PI/2);
  const liquid=add(vat,'Stirred surface',pool,hue,id===malt?.36:.19);
  liquid.position.y=fill;
  const flecks=solids(id);
  vat.add(flecks);
  const seed=new T.Object3D(),v=pool.attributes.position;
  const pigment=new T.BufferAttribute(new Float32Array(3*v.count),3);
  if(id===flor) {
    pool.setAttribute('color',pigment);
    liquid.material.color.setHex(0xffffff);
    liquid.material.vertexColors=true;
  }
  return (x,z,t,drive)=>{
    // Use the local stroke velocity, including the changes of direction,
    // rather than an independent water clock. Depress the grape cap under
    // the punch and ease the skins back up as it moves on.
    const a=stroke(id,t-.025),b=stroke(id,t+.025);
    const dx=20*(b.x-a.x),dz=20*(b.z-a.z);
    const angle=id===tea?-.54*t-.21*sin(t*1.35):id===wine?.037*t:id===malt?.33*sin(t*1.259):.726*t;
    function height(u,w) {
      const d=hypot(u,w),f=u-x,g=w-z;
      const flow=f*dx+g*dz;
      const wave=(1.82*flow-(id===wine?.016*drive:0))*exp(-101*(f*f+g*g));
      const ripple=.0026*sin(43*d-1.86*t)*cos(24*u-19*w-angle);
      return (wave+ripple)*(1-(d/r)**4)+.003*ease((d-r+.022)/.022);
    }
    for(let i=0;i<v.count;i++) {
      const u=v.getX(i),w=v.getZ(i);
      v.setY(i,height(u,w));
      if(id===flor) {
        const f=u-x,g=w-z,twist=angle-12*hypot(u,w);
        const swirl=.5+.5*sin(33*(cos(twist)*u+sin(twist)*w)-1.8*angle);
        const dye=exp(-58*(f*f+g*g))+.29*swirl;
        pigment.setXYZ(i,.32-.172*dye,.014-.009*dye,.043-.024*dye);
      }
    }
    if(id===flor)pigment.needsUpdate=true;
    v.needsUpdate=true;
    pool.computeVertexNormals();
    for(let i=0;i<flecks.count;i++) {
      const d=(r-.04)*sqrt((i+.5)/flecks.count);
      const theta=i*2.39996+angle*(1-.89*d);
      let u=d*cos(theta),w=d*sin(theta);
      const f=u-x,g=w-z,dist=hypot(f,g);
      const push=ease((.143-dist)/.119);
      const spread=push*(id===wine?.023:.051)/max(.017,dist);
      u+=f*spread;
      w+=g*spread;
      const sink=push*(id===wine?.077*drive:.024);
      seed.position.set(u,fill+height(u,w)-sink,w);
      seed.rotation.set(.17*sin(i+t),-theta+i,.09*sin(i-t));
      const size=.91+.21*cos(i*9);
      if(id===wine)seed.scale.set(.016,.008,.02);
      if(id===malt)seed.scale.set(.0029,.0023,.006);
      if(id===tea)seed.scale.set(.006,.008,.017);
      if(id===flor)seed.scale.set(.014,.012+.006*sin(i+angle),.013);
      seed.scale.multiplyScalar(size);
      seed.updateMatrix();
      flecks.setMatrixAt(i,seed.matrix);
    }
    flecks.instanceMatrix.needsUpdate=true;
    return height(x,z);
  };
}

export function vat(actor,id) {
  const {tool,obj}=actor;
  obj.parent.userData.upgradeAction={
    [wine]:'Punch down the grape cap',
    [malt]:'Work the paddle through the mash',
    [tea]:'Steep and stir the tea',
    [flor]:'Infuse hibiscus for agua fresca'
  }[id];
  utensil(tool,id);
  const surface=infusion(vessel(obj,id),id);
  return kitchenStudy(performance(id,tool,surface),1.8,actor);
}
