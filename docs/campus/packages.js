import {paintContext,paintedTexture} from './surface-texture.js';
import {lotNumber} from './production.js';

// The same sealed unit is used in the three logistics demonstrations and
// beside its pour at the restaurant. A complete unit takes one mesh and map.
// [body, label ink, name, descriptor, package, shoulder height, neck radius]
const stock={
  water:['#1d748b','#124664','Spring water','STILL  ·  GLASS','screw',.183,.020],
  juice:['#f59a16','#994022','Orange juice','PASTEURIZED','wide',.175,.028],
  milk:['#fffced','#194577','Whole milk','KEEP CHILLED','carton'],
  wine:['#263d29','#5b1938','Red wine','BARREL AGED','cork',.196,.016],
  beer:['#a8b3b6','#74411c','Golden ale','RETURN KEG','keg'],
  spirits:['#a9470a','#583018','Malt whisky','OAK MATURED','stopper',.175,.018],
  coffee:['#6a3321','#583121','Arabica','COFFEE BEANS','valve'],
  tea:['#496746','#244833','Black tea','LOOSE LEAF','pouch'],
  kombucha:['#733a16','#864522','Kombucha','KEEP CHILLED','screw',.172,.022],
  health:['#f89a17','#b44a1e','Citrus blend','ORANGE + GINGER','wide',.173,.026],
  protein:['#f2d09e','#315044','Pea shake','PEA PROTEIN','wide',.162,.03],
  energy:['#d8821a','#983224','Guarana','STILL  ·  CAFFEINE','screw',.164,.022],
  carbonated:['#699234','#285237','Lime soda','CARBONATED','crown',.152,.015],
  fermented:['#966027','#63451e','Apple cider','DRY  ·  STILL','crown',.18,.016],
  regional:['#971438','#7c143b','Jamaica','HIBISCUS','wide',.156,.026]
};
const {PI,sin,cos}=Math;

function emblem(c,id,ink){
  function oval(x,y,w,h,a,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill();
  }
  const gilt='#b78538',paper='#ffefc1',green='#537244';
  oval(0,0,37,37,0,gilt);oval(0,0,34,34,0,ink);
  c.save();c.scale(.85,.85);
  if(id==='wine'){
    for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)oval((j-(3-i)*.5)*12,i*10-10,5.7,5.5,0,paper);
    oval(-8,-21,12,5,.5,'#bbcb73');
  }else if(id==='coffee'){
    for(const sign of [-1,1]){
      oval(7*sign,0,6,22,.49,paper);
      oval(-4*sign,12*sign,3.2,8,.58,paper);
    }
  }else if(id==='juice'||id==='carbonated'||id==='health'){
    oval(0,0,24,24,0,paper);
    for(let i=0;i<9;i++){
      const a=2*PI*i/9;
      c.fillStyle=id==='carbonated'?'#97b940':'#e88822';
      c.beginPath();c.moveTo(0,0);c.arc(0,0,20,a+.07,a+.63);c.closePath();c.fill();
    }
  }else if(id==='milk'||id==='water'){
    c.fillStyle=paper;c.beginPath();c.moveTo(0,-26);
    c.bezierCurveTo(-4,-15,-31,13,-8,21);
    c.bezierCurveTo(21,29,18,-2,0,-26);c.fill();
    oval(-7,7,2.5,7,.16,ink);
  }else if(id==='spirits'||id==='beer'){
    for(const side of [-1,1])for(let i=0;i<4;i++)oval(side*6.6,i*9-13,3.8,7,-side*.78,paper);
    oval(0,-20,3.8,8,0,paper);c.fillStyle=paper;c.fillRect(-1,15,2,13);
  }else if(id==='fermented'){
    for(const side of [-1,1])oval(side*6,4,11,15,-side*.22,paper);
    oval(5,-17,9,4,-.66,'#aec470');
  }else if(id==='regional'){
    for(let i=0;i<5;i++){c.rotate(PI*.4);oval(0,-13,9,15,.31,'#fc8591')}
    oval(0,0,6,6,0,paper);
  }else if(id==='energy'){
    for(const side of [-1,1]){
      oval(side*11,0,10,16,-.53,paper);oval(side*11,0,6,10,-.53,'#281514');
    }
  }else if(id==='protein'){
    oval(0,0,29,9,-.48,green);
    for(let i=-1;i<=1;i++)oval(i*13,-i*7,6.3,6.3,0,'#ffc44d');
  }else{
    oval(-10,5,7,16,-.77,'#d1df96');oval(7,-3,8,21,.58,'#b8d977');
    c.fillStyle=paper;c.fillRect(-3,7,2,17);
  }
  c.restore();
}

export function wrapper(T,id,pixels=768,{open=false,unlabelled=false}={}){
  const [body,ink,name,detail,type]=stock[id];
  if(typeof document==='undefined')return new T.MeshPhongMaterial({color:body});
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=pixels;
  const c=paintContext(sheet),keg=type==='keg',carton=type==='carton',bag=type==='valve'||type==='pouch';
  c.scale(pixels/768,pixels/768);
  const line=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function words(text,x,y,max,font,color){
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=font;
    c.fillText(text,x,y,max);
  }
  const gold='#d8a953',paper='#fff1cd';
  line(0,0,768,768,body);
  const sheen=c.createLinearGradient(0,0,768,0);
  const bands=bag||carton?
    [[0,'#301b153d'],[.19,'#33191148'],[.28,'#26130e00'],[.46,'#fff4bd17'],[.7,'#39231934'],[1,'#151c2d11']]:
    [[0,'#09091b55'],[.11,'#15071520'],[.21,'#fff5de4a'],[.242,'#edfaff23'],[.31,'#2017194c'],[.361,'#fff3c86b'],[.415,'#fff4db0e'],[.54,'#10061515'],[.581,'#fffacb4e'],[.603,'#edfaff15'],[.7,'#0e050e65'],[.79,'#fff8df42'],[.88,'#fff4cf12'],[1,'#09091b55']];
  for(const [n,color] of bands)sheen.addColorStop(n,color);
  if(keg){
    for(let i=0;i<768;i++){
      line(0,i,768,1,i%5?'#08192912':'#ffffff14');
      if(i%11===1)line(0,i,768,2,'#f8feff12');
    }
    for(const i of [0,1,2,3])for(const y of [78,691]){
      c.fillStyle='#1c272e';c.beginPath();c.roundRect(61+i*192,y-20,74,42,15);c.fill();
    }
  }else if(bag){
    for(const y of [0,717]){
      line(0,y,768,51,ink);
      for(let x=0;x<768;x+=7)line(x,y,3,51,'#fff4c830');
    }
    if(type==='valve')for(const [r,color] of [[32,'#201a1a'],[26,'#997447'],[23,'#312319'],[11,'#110d0c']]){
      c.fillStyle=color;c.beginPath();c.arc(384,170,r,0,2*PI);c.fill();
    }
  }else if(carton){
    for(const y of [0,150,684])line(0,y,768,53,ink);
    for(const y of [214,666])line(0,y,768,6,'#d39932');
  }else if(!open){
    const cork=type==='cork',cap=type==='stopper'?88:type==='crown'?42:65;
    line(0,0,768,cork?205:cap,ink);
    line(0,cap-9,768,6,gold);
    if(cork)line(0,185,768,8,gold);
    else for(let j=0;j<96;j++)line(j*8,0,2,cap-9,'#fffac43e');
    line(0,cap+3,768,7,'#0a07106b');
    line(0,730,768,27,'#27170968');
    line(0,725,768,3,'#fff4cc79');
  }
  line(0,0,768,768,sheen);
  const h=keg?169:bag||carton?355:288;
  const w=keg?91:carton?162:bag?193:224;
  const y=keg?384:bag?437:carton?434:487;
  const printed=!unlabelled&&(!open||carton);
  if(printed)for(const center of [0,384,768]){
    c.save();c.translate(center,y);c.scale(w/224,h/288);
    line(-112,-144,224,288,paper);
    c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(-104,-136,208,272);
    c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(-99,-131,198,262);
    c.save();c.translate(0,-74);emblem(c,id,ink);c.restore();
    words(name,0,-9,182,'bold 34px Georgia,serif',ink);
    words(detail,0,32,175,'bold 16px sans-serif',ink);
    line(-70,59,140,1,gold);
    words('LOT  '+lotNumber(id),0,91,146,'bold 21px monospace',ink);
    c.restore();
  }
  if(printed)for(const x of [150,534]){
    line(x,y-54,84,108,paper);
    for(let i=0;i<21;i++)line(x+8+i*3.27,y-42,i%3===1?2.6:1,74,'#212328');
    words('LOT '+lotNumber(id),x+42,y+41,74,'bold 14px monospace',ink);
  }
  const map=paintedTexture(sheet,4);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshPhongMaterial({map,side:open?T.DoubleSide:T.FrontSide,shininess:keg?72:43,specular:keg?0xaba99d:bag||carton?0x161311:0x574d3d});
}

// Square gable-top carton or a pouch with pressed seams and outward-curving
// faces. The UV seam is on the back, and each panel carries its own print.
function folded(T,carton,open){
  const pos=[],uv=[],index=[];
  const rows=carton?[[0,.052,.052],[.005,.054,.054],[.197,.054,.054],[.235,.054,.003],[.253,.054,.003]]:
    [[0,.067,.025],[.012,.071,.033],[.028,.068,.038],[.065,.067,.042],[.159,.067,.035],[.213,.071,.005],[.234,.071,.004]];
  if(open&&carton)rows.splice(3,2,[.253,.054,.054]);
  const sides=32;
  const height=rows.at(-1)[0];
  rows.forEach(([y,w,d],r)=>{
    for(let i=0;i<=sides;i++){
      const a=(i/sides-.5)*2*PI,u=sin(a),v=cos(a);
      const edge=carton?1/Math.max(Math.abs(u),Math.abs(v)):Math.pow(u**6+v**6,-1/6);
      const gusset=carton?0:Math.pow(Math.abs(u),12)*d*.19;
      pos.push((edge*w-gusset)*u,y,d*v*edge);
      uv.push(i/sides,y/height);
      if(!r||!i)continue;
      const j=pos.length/3-1,b=j-sides-1;
      index.push(b-1,b,j,j,j-1,b-1);
    }
  });
  const end=(rows.length-1)*(sides+1);
  for(let i=1;i<sides-1;i++){
    index.push(0,i+1,i);
    if(!open)index.push(end,end+i,end+i+1);
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(index);
  shape.computeVertexNormals();return shape;
}

function spun(T,style,h,n,open){
  let points;
  if(style==='keg'){
    points=[[0,.013],[.116,.013],[.136,0],[.147,0],[.152,.006],[.151,.018],[.146,.021],
      [.146,.071],[.139,.08],[.136,.117],[.145,.123],[.145,.134],[.136,.14],[.136,.24],
      [.145,.246],[.145,.257],[.136,.263],[.139,.30],[.146,.31],[.146,.362],[.152,.367],
      [.152,.377],[.148,.38],[.137,.38],[.136,.355],[.127,.323],[.052,.339],[.045,.343],
      [.045,.355],[.051,.358],[.051,.365],[.027,.365],[.027,.347],[0,.347]];
  }else{
    const r=style==='wide'?.046:style==='stopper'?.05:.043;
    const lip=style==='crown'?.004:.002,top=h+(style==='cork'?.126:style==='wide'?.088:.103);
    points=[[0,.011],[r*.43,.005],[r*.73,0],[r*.92,0],[r,.005],[r,.013],[r*.976,.016],
      [r*.976,h-.015],[r,h-.011],[r,h],[r*.96,h+.009],[n+.009,h+.026],[n+.003,h+.033],
      [n,h+.04],[n,top-.033],[n+.003,top-.032],[n+.003,top-.027],[n,top-.026],
      [n+lip,top-.024],[n+lip,top-.003],[n+.001,top],[0,top]];
    if(open)points.splice(-4,4,[n+.002,top-.022],[n+.002,top],[n-.003,top]);
  }
  const shape=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),32,-PI);
  const {position,uv}=shape.attributes, height=points.at(-1)[1];
  for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)/(style==='keg'?.38:height));
  return shape;
}

export function packedProduct(T,id,pixels=768,{open=false,unlabelled=false}={}){
  const [,,,,style,h,n]=stock[id];
  const geometry=['carton','pouch','valve'].includes(style)?folded(T,style==='carton',open):spun(T,style,h,n,open);
  geometry.computeBoundingSphere();
  const material=wrapper(T,id,pixels,{open,unlabelled});
  return {geometry,material};
}
