// Bottle, tasting flight and service hatch. All dimensions in metres.
import * as T from 'three';

const {sin,cos,PI}=Math;
const bore=.011;
const ink=0x213c40, brass=0xb58448, milk=0xffecd2;
const glass={transparent:true,depthWrite:false,opacity:.132,side:T.DoubleSide,roughness:.129};
function part(parent,name,g,color,options={}){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.44,...options}));
  m.name=name;parent.add(m);
  return m;
}
function vase(parent,name,profile,color,options){
  const curve=profile.map(([r,h])=>new T.Vector2(r,h));
  return part(parent,name,new T.LatheGeometry(curve,52),color,options);
}
function trim(parent,name,y,r,w,c=brass){
  const mesh=part(parent,name,new T.TorusGeometry(r,w,7,52),c,{roughness:.3,metalness:.36});
  mesh.rotation.x=PI/2;
  mesh.position.y=y;
}
function paper(draw){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=384;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function bottle(actor,job){
  const {name,base,lip,coat,cap,word}=job;
  const parent=new T.Group();
  parent.name='Decanter';actor.obj.add(parent);
  const r=.0385;
  const glass=job.lab?0x304651:coat;
  const neck=job.lab?.013:.015;
  const shoulder=job.wine?.071:job.lab?.048:.057;
  const profile=[[0,-base+.01],[.024,-base+.002],[.028,-base],[.034,-base],[r,-base+.006],
    [r,shoulder],[.037,shoulder+.008],[.032,shoulder+.013],[neck+.005,lip-.076],
    [neck,lip-.066],[neck,lip-.021],[neck+.001,lip-.016],[neck+.001,lip-.006],[.012,lip],
    [bore,lip],[bore,lip-.014],[0,lip-.015]];
  vase(parent,'Bottle body',profile,glass,{roughness:.216});
  const label=paper(g=>{
    g.fillStyle=job.lab?'#e1eae1':'#f6e6bf';g.fillRect(0,0,1024,384);
    g.textAlign='center';
    for(const x of [0,512,1024]){
      g.fillStyle='#b48842';g.fillRect(x-233,19,466,8);g.fillRect(x-233,350,466,8);
      g.font='bold 39px sans-serif';g.fillText('S I P',x,91);
      g.fillStyle=job.lab?'#1e5159':'#54342a';
      g.font=job.lab?'bold 74px sans-serif':'italic bold 82px serif';
      g.fillText(name,x,205);
      g.font='bold 32px sans-serif';g.fillText(word,x,291);
    }
  });
  vase(parent,'Cellar label',[[r+.00016,-base+.013],[r+.00016,job.labelTop??.036]],0xffffff,{map:label,roughness:.72});
  vase(parent,'Foil',[[neck+.0004,lip-.051],[neck+.0004,lip-.019]],cap,{roughness:.35,metalness:.43});
  trim(parent,'Bottle rim',lip-.002,.0124,.0014,cap);
  trim(parent,'Ring',lip-.044,neck+.0006,.0013);
  trim(parent,'Heel',-base+.013,r,.0012,coat);
  return parent;
}

function tastingGlass(actor,job){
  const parent=new T.Group();parent.name='Tasting glass';actor.obj.add(parent);
  const {wine,lab,stem}=job;
  // A removable foot keeps the fingers off the clear tasting bowl.
  const height=wine?.087:stem?.065:.038;
  const bowlBase=height+.003;
  const rim=bowlBase+(wine?.088:stem?.076:lab?.104:.064);
  const outer=wine?.045:stem?.042:lab?.025:.035;
  const top=wine?.033:stem?.035:outer;
  const profile=[[0,-.05],[.027,-.05],[.035,-.048],[.036,-.044],[.036,.035],
    [.034,.037],[.03,.038],[.023,.038],[0,.038]];
  vase(parent,'Flight base',profile,lab?0x204452:wine?0x5b3037:stem?0x255153:0x8f5037,{roughness:.58});
  trim(parent,'Grip trim',-.042,.0358,.00087);
  trim(parent,'Grip trim',.033,.0358,.0008);
  if(stem){
    vase(parent,'Glass stem',[[0,.038],[.029,.038],[.029,.04],[.008,.043],[.0045,.05],
      [.0045,height-.005],[.012,height]],0xb0d6d7,{...glass,opacity:.66});
  }
  const innerY=bowlBase+.003, lower=lab?.019:stem?.014:.024;
  const inside=[[lower,innerY]];
  const r=outer-.002, high=top-.002;
  if(stem) {
    // A round tulip section opens below the equator of the bowl.
    for(let k=1;k<=9;k++){
      const a=PI*k/18;
      inside.push([lower+(r-lower)*sin(a),innerY+.031*(1-cos(a))]);
    }
    for(let k=1;k<=9;k++){
      const f=k/9;
      inside.push([r-(r-high)*(.5-.5*cos(PI*f)),T.MathUtils.lerp(innerY+.031,rim,f)]);
    }
  }else{
    inside.push([r,innerY+.007],[high,rim]);
  }
  const wall=[[0,height],[lower,height],...inside.map(([x,y])=>[x+.002,y]),
    ...inside.slice().reverse(),[0,innerY]];
  vase(parent,'Clear bowl',wall,0xbfe5ec,glass);
  trim(parent,'Lip',rim-.0005,top-.00092,.00094,0xbddadc);
  if(lab){
    const marks=paper(g=>{
      g.fillStyle='#ecf8f3';g.font='bold 34px sans-serif';
      const foot=.007*PI*(lower**2+lower*r+r*r)/3;
      for(let k=1;k<=15;k++){
        const h=.007+(10e-6*k-foot)/(PI*r*r);
        const y=384*(1-(h-.006)/(rim-innerY-.008));
        for(const x of [20,532]){
          g.fillRect(x,y,k%5?41:89,3.4);
          if(k%5===0)g.fillText(k*10,x+98,y+6);
        }
      }
    });
    vase(parent,'Graduations',[[outer+.00022,innerY+.006],[outer+.00022,rim-.002]],
      0xffffff,{map:marks,transparent:true,alphaTest:.51});
  }
  return {parent,rim,inside};
}

export function service(actor,kit,job){
  actor.tool.visible=false;actor.stream.visible=false;
  const decanter=bottle(actor,job);
  const {parent:cup,rim,inside}=tastingGlass(actor,job);
  // The service cart carries an entire glass past a shutter. Only swap
  // glasses after the door is shut with the tray fully inside.
  const {box,rod,cyl}=kit;
  const z=.421,sill=.93,front=.383,end=.581;
  const shade=job.lab?0x335559:job.coat;
  const h=.274,w=end-front,centre=(end+front)/2;
  const roof=sill+h;
  box(.47,sill-.024,z,.245,.048,.273,ink);
  box(.47,sill-.008,z,.244,.004,.274,brass);
  box(.47,sill-.381,z,.071,.712,.119,ink);
  box(.47,.019,z,.168,.038,.252,ink);
  for(const s of [-1,1]){
    box(centre,sill+h/2,z+s*.102,w,h,.012,shade);
    box(centre,roof-.022,z+s*.11,w,.004,.004,brass);
    box(centre,sill+.024,z+s*.11,w,.004,.004,brass);
    box(.325,sill+.002,z+s*.066,.44,.004,.004,brass);
  }
  box(end,sill+h/2,z,.014,h,.196,shade);
  box(centre,roof,z,w+.006,.012,.218,shade);
  for(let i=0;i<7;i++){
    const a=i*PI/3.5;
    rod([centre,sill+.14,z+.111],[centre+.029*cos(a),sill+.14+.029*sin(a),z+.111],.003,brass);
  }
  const panels=[];
  // Stacking tambour slats retract into the head of the service pass.
  for(let i=0;i<12;i++){
    const slat=part(actor.obj,'Shutter',new T.BoxGeometry(.005,h/12+.00025,.198),i%2?ink:shade);
    slat.position.set(front+i*.0025,sill+h*(i+.5)/12,z);
    panels.push(slat);
  }
  const cart=part(actor.obj,'Rail tray',new T.CylinderGeometry(.061,.057,.009,42),ink);
  trim(cart,'Brass inlay',.0039,.059,.00073);
  cyl(-.196,sill+.003,z,.065,.069,.006,ink,40);
  const dock=sill+.009;
  return {decanter,bore,cup,inside,rim,dock,z,serviceDoor(open,travel){
    for(let i=0;i<panels.length;i++)panels[i].position.y=sill+(h/12)*(.5+i+(11-i)*open);
    cart.position.set(.17+.306*travel,sill+.0045,z);
    return cart.position.x;
  }};
}
