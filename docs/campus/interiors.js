import {paintContext,paintedTexture} from './surface-texture.js';
import {roomWindows} from './room-windows.js';
import {terrace,terraceFloor,terraceLevel,terraceWalls} from './terrace.js';
import { furnish } from './room-objects.js';

// The outside doors lead to independent local scenes. Positive Z is the
// entrance end. Both staircases start there, one on either side of the hall.
const rooms={
  cask:['Brewhouse','Cask cellar','Copper gallery',0x78294a,0xb76941,0x643826],
  source:['Source Hall','Spring vault','Orchard loft',0x22576e,0xe0c09c,0x765033],
  energy:['Garden Laboratory','Cold store','Botanical studio',0x326951,0xbdc9b1,0x2f514c],
  culture:['Sunset Terrace','Wine cellar','Solenne',0xa44632,0xe9b77e,0x683727],
  clocktower:['Clocktower Hall','Survey vault','Bell chamber',0x24445d,0xc4ae85,0x53382e],
  mill:['Watermill','Wheel pit','Grain loft',0x436151,0xc79967,0x573321],
  library:['Globe Archives','Map vault','Orrery loft',0x344065,0xc69b68,0x482a25]
};
const rise=4.5,opening=6.6,run=9;
const brass=0xd99c47,light=0xffdf9c,iron=0x263837;
const {PI,cos,sin,abs}=Math;

// The stair landings on the opposite floors are ordinary, walkable floor.
// Choose the surface by the walker's last grounded height, never eye height.
function flight(x,z,y){
  const side=Math.sign(x);
  return abs(x)>opening&&abs(z)<run/2&&y*side>-.6 ? side : 0;
}
function height(x,z,y=0){
  if(abs(x)>9.68||abs(z)>7.66)return NaN;
  const stair=flight(x,z,y);
  if(stair)return stair*rise*(.5-z/run);
  return Math.round(y/rise)*rise;
}

export function buildInterior(k,id){
  const [name,lower,upper,accent,plaster,wood]=rooms[id];
  const T=k.THREE,{box,rod,cyl,ball,block}=k;
  const lamp=new T.MeshBasicMaterial({color:0xffe7a9});
  const glow=new T.MeshBasicMaterial({color:0xffbb54});
  const dark=0x3f2e28,oak=0x96542b;
  const grand=['clocktower','library','culture'].includes(id);
  const labels=[lower,name,upper];
  const dining=id==='culture';
  k.floor(dining?terraceFloor(height):height);
  function level(x,y,z){
    if(dining&&y===0)return terraceLevel(x,z);
    if(flight(x,z,y))return x<0?'Cellar stairs':'Gallery stairs';
    return labels[1+Math.round(y/rise)];
  }

  // A small set of painted surfaces is shared throughout this visit.
  function painted(w,h,draw,lit=false){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(paintContext(c),w,h);
    const map=paintedTexture(c,4);map.colorSpace=T.SRGBColorSpace;
    return lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
  }
  const hex=v=>'#'+v.toString(16).padStart(6,'0');
  function sign(x,y,z,w,h,text,angle=0,color=accent){
    const mat=painted(768,112,(c,W,H)=>{
      c.fillStyle=hex(color);c.fillRect(0,0,W,H);
      c.strokeStyle='#efbf6e';c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);
      c.fillStyle='#ffedbf';c.textAlign='center';c.textBaseline='middle';
      c.font='bold 59px Georgia, serif';c.fillText(text.toUpperCase(),W/2,H/2+2,W-62);
    },true);
    box(x,y,z,w+.06,h+.05,.088,wood,angle);
    k.mesh(new T.PlaneGeometry(w,h),mat,x+sin(angle)*.05,y,z+cos(angle)*.05,angle);
  }
  const waymark=(x,y,z,w,h,text,angle=0)=>sign(x,y,z,w,h,text,angle,0x10433e);
  if(dining)terraceWalls(k,waymark);
  let seed=52381;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  function masonry(base,rows,cols,offset){
    return painted(512,512,(c,w,h)=>{
      c.fillStyle='#514336';c.fillRect(0,0,w,h);
      const a=w/cols,b=h/rows;
      for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
        const x=(i+(offset&&j%2?.5:0))*a,y=b*j;
        c.fillStyle=hex(base);c.fillRect(x,y,a-1.2,b-1.3);
        c.fillStyle='rgba(46,28,13,'+rand()*.2+')';c.fillRect(x,y,a-1.2,b-1.3);
        c.fillStyle='#ffe6ac57';c.fillRect(x,y,a-1.2,1.5);
        for(let n=0;n<24;n++){
          c.fillStyle=rand()<.5?'#ffffff16':'#17040a0f';
          c.fillRect(x+rand()*a*.74,y+rand()*b,.25*a*rand(),1+rand()*1.5);
        }
      }
    });
  }
  // Soft contact under furniture reads even on devices without shadow maps.
  const shade=painted(96,96,(c,w,h)=>{
    const fill=c.createRadialGradient(48,48,0,48,48,48);
    fill.addColorStop(0,'#1a0b03ab');fill.addColorStop(.48,'#23150878');
    fill.addColorStop(1,'#25160400');c.fillStyle=fill;c.fillRect(0,0,w,h);
  },true);
  shade.transparent=true;shade.depthWrite=false;
  const shadows=new Map();
  function contact(x,y,z,w,d){
    if(!shadows.has(w))shadows.set(w,new T.PlaneGeometry(w,d));
    const geo=shadows.get(w);
    k.mesh(geo,shade,x,y+.035,z,0,-PI/2);
  }
  const ashlar=masonry(0x927965,8,15,true);
  const stone=masonry(0xa78f74,14,17,true);
  const tiles=masonry(grand?0xeed2a0:id==='energy'?0x9cb7a6:0xc9976a,14,16,false);
  const boards=masonry(0xbf8953,36,7,true);
  // One oak surface for tread and riser in every building. Keep the grain
  // across the width of the flight, independent of the guild's trim colour.
  const stairOak=painted(512,80,(c,w,h)=>{
    c.fillStyle='#b77643';c.fillRect(0,0,w,h);
    for(let i=0;i<135;i++){
      const y=i*h/135;
      c.beginPath();
      for(let x=0;x<=w;x+=8){
        const grain=.74*sin(x*.022+y*.14)+.44*cos(x*.043-y*.08);
        c.lineTo(x,y+grain+.4*sin(3*i+x*.035));
      }
      c.strokeStyle=i%3?'#42210c17':'#ffd3952b';
      c.lineWidth=.42+.78*sin(i*11)**2;c.stroke();
    }
  });

  const windows=roomWindows(T,id);
  const carpet=painted(320,896,(c,w,h)=>{
    c.fillStyle=hex(accent);c.fillRect(0,0,w,h);
    c.strokeStyle='#f2be6b';
    for(const margin of [6,11,26,30]){
      c.lineWidth=margin===26?3:1.5;c.strokeRect(margin,margin,w-2*margin,h-2*margin);
    }
    for(let j=0;j<42;j++)for(const x of [18,w-18]){
      c.save();c.translate(x,18+j*21);c.rotate(PI/4);
      c.fillStyle='#e1ac58';c.fillRect(-3,-3,6,6);c.restore();
    }
    for(let j=0;j<3;j++){
      c.save();c.translate(w/2,170+j*278);
      c.strokeStyle='#deab64';c.lineWidth=2;
      for(const r of [25,77,82,97]){c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()}
      for(let i=0;i<8;i++){
        c.rotate(PI/4);c.fillStyle=i%2?'#ca8f4a':'#ffe6ab';
        c.beginPath();c.moveTo(0,-(i%2?72:103));c.lineTo(18,-17);c.lineTo(0,0);c.closePath();c.fill();
      }
      c.restore();
    }
  });
  function rail(x1,y1,z1,x2,y2,z2){
    const count=Math.ceil(Math.hypot(x1-x2,z1-z2)/.6);
    for(let i=0;i<=count;i++){
      const t=i/count,x=x1+t*(x2-x1),y=y1+t*(y2-y1),z=z1+t*(z2-z1);
      const post=!i||i===count;
      cyl(x,y+.49,z,post?.069:.028,post?.09:.035,1.05,post?wood:iron,8);
      if(post)ball(x,y+1.07,z,.101,.108,.101,brass,8);
      else ball(x,y+.6,z,.063,.094,.063,brass,6);
    }
    for(const h of [.23,.97])rod([x1,y1+h,z1],[x2,y2+h,z2],h<.5?.027:.061,brass,8);
  }
  // Leave an actual opening in each of the two intermediate slabs.
  function slab(y,mat,side){
    const piece=(x,z,w,d)=>box(x,y-.115,z,w,.23,d,mat);
    if(!side){piece(0,0,20,16);return}
    piece(-1.7*side,0,16.6,16);
    for(const s of [-1,1])piece(8.3*side,6.25*s,3.4,3.5);
  }
  slab(-rise,stone,0);slab(0,tiles,-1);slab(rise,boards,1);
  box(0,9.1,0,20,.2,16,wood);
  for(const s of [-1,1]){
    const low=Math.min(0,s*rise),high=low+rise;
    const x=s*8.3,edge=s*opening;
    // Risers continue to the underside, closing the inaccessible wedge.
    for(let j=0;j<25;j++){
      const z=s*(4.5-(j+.5)*.36),h=.18*(j+1);
      if(j)box(x,low+(h-.18)/2,z,3.39,h-.18,.35,oak);
      box(x,low+h-.09,z,3.4,.18,.36,stairOak,j%2?PI:0);
    }
    rail(edge,0,4.5,edge,rise*s,-4.5);
    rail(s*9.86,0,4.5,s*9.86,rise*s,-4.5);
    rail(edge,high,s*4.5,edge,high,-s*4.5);
    rail(edge,high,s*4.5,s*9.9,high,s*4.5);
    block(edge,0,.12,9,low,high+1);
    block(x,4.5*s,3.4,.16,high,high+1);
    block(x,-4.5*s,3.4,.12,low,low+rise-.4);
    sign(x,2.92,4.61,3.2,.485,s<0?'↓  '+lower:dining?'↑  Solenne · Fine dining':'↑  '+upper);
    for(const a of [-1,1])rod([x+a*1.36,3.12,4.61],[x+a*1.36,4.32,4.61],.019,brass,5);
    // Return signs face the landing at the far end of each staircase.
    sign(x,rise*s+2.8,-4.67,3.1,.48,'Main hall',PI);
    for(const a of [-1,1])rod([x+a*1.31,rise*s+3,-4.67],[x+a*1.31,rise*s+4.37,-4.67],.02,iron,5);
  }

  function lantern(x,y,z){
    cyl(x,y+.09,z,.14,.14,.42,lamp,8);
    for(const s of [-1,1])cyl(x,y+.09+.23*s,z,.19,.19,.055,brass,8);
    cyl(x,y+.395,z,.058,.195,.173,iron,8);
    for(const s of [-1,1])for(const t of [-1,1])box(x+.106*s,y+.09,z+.106*t,.023,.46,.023,iron);
    ball(x,y-.22,z,.055,.1,.055,glow,6);
  }
  function chandelier(x,y,z){
    cyl(x,y+3.84,z,.025,.025,.97,iron,8);
    cyl(x,y+3.48,z,.145,.105,.4,brass,8);
    for(let i=0;i<6;i++){
      const a=i*PI/3,dx=.82*cos(a),dz=.82*sin(a);
      rod([x,y+3.59,z],[x+dx,y+3.56,z+dz],.031,brass);
      rod([x+dx,y+3.49,z+dz],[x+.82*cos(a+PI/3),y+3.49,z+.82*sin(a+PI/3)],.026,wood);
      lantern(x+dx,y+3.08,z+dz);
    }
  }
  const bezel=new T.RingGeometry(.308,.332,8);
  const gilt=new T.MeshLambertMaterial({color:brass});
  function windowBay(x,y,z,angle,w){
    function trim(u,v,f,b,h,d,color){
      box(x+u*cos(angle)+f*sin(angle),y+v,z-u*sin(angle)+f*cos(angle),b,h,d,color,angle);
    }
    trim(0,2.31,0,w,2.72,.08,windows.pane(x,y+2.31,z,w,angle));
    for(const side of [-1,1]){
      trim(side*w/2,2.3,.053,.12,2.89,.17,wood);
      trim(side*w*.195,2.3,.05,.052,2.65,.093,iron);
    }
    for(const v of [1,2.8,3.68])trim(0,v,.076,w+.22,v===2.8?.067:.127,.2,wood);
    trim(0,.87,.118,w+.46,.108,.37,light);
    trim(0,3.81,.102,w+.43,.105,.25,brass);
    trim(0,3.22,.057,w,.029,.025,iron);
    k.mesh(bezel,gilt,x+.07*sin(angle),y+3.22,z+.07*cos(angle),angle);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      trim(.32*cos(a),3.22+.32*sin(a),.081,.095,.095,.074,brass);
    }
    trim(0,3.22,.08,.29,.29,.08,accent);
  }
  for(let n=-1;n<=1;n++){
    const y=rise*n,wall=n<0?ashlar:plaster;
    for(const s of [-1,1]){
      const sideWall=!dining||n!==0||s<0,endWall=!dining||n!==0||s>0;
      if(sideWall)box(s*10.15,y+2.25,0,.3,4.5,16,wall);
      if(endWall)box(0,y+2.25,s*8.15,20,4.5,.3,wall);
      for(const [v,h,d,c] of [[.44,.88,.075,wood],[.89,.1,.16,brass],[.09,.18,.17,dark],[4.04,.28,.28,wood],[3.87,.06,.3,brass]]){
        if(sideWall)box(s*9.99,y+v,0,d,h,16,c);
        if(endWall)box(0,y+v,s*7.99,20,h,d,c);
      }
      for(const z of [-6,0,6])if(sideWall&&n>=0&&(z||s<0||dining&&n===1))windowBay(9.89*s,y,z,-s*PI/2,2.35);
      for(const x of [-8.15,-4.1,0,4.1,8.15]){
        if(endWall&&n>=0&&(x||s<0||n&&id!=='energy'))windowBay(x,y,7.89*s,s>0?PI:0,2.71);
      }
      for(const x of [-6.55,-2.26,2.26,6.55]){
        box(x,y+2.08,7.76*s,.32,4.16,.34,wood);
        for(const v of [.16,.64,3.44,3.73])box(x,y+v,7.76*s,.49,.131,.55,brass);
        lantern(x,y+2.26,7.43*s);
      }
      for(const z of [-4.56,4.56]){
        const x=6.52*s;
        box(x,y+2.05,z,.29,4.1,.29,wood);
        block(x,z,.3,.3,y,y+4);
        for(const v of [.12,.4,3.42,3.8])box(x,y+v,z,.42,.166,.42,brass);
        for(const dir of [-1,1])rod([x,y+3.04,z],[x+dir*1.01,y+4.08,z],.11,wood);
      }
      for(const z of [-3,-1,1,3]){
        box(6.52*s,y+4.09,z,.32,.29,2.05,wood);
      }
      box(0,y+4.06,s*4.56,20,.31,.34,wood);
      for(let j=-3;j<=3;j++){
        const x=j*1.85;
        box(x,y+4.18,s*4,.133,.17,8,wood);
      }
    }
    box(0,y+.015,1.93,2.73,.025,9.17,carpet);
    for(const s of [-1,1]){
      contact(3.9*s,y,.36,4.45,2.98);
      contact(4.64*s,y,-6.92,3.84,2.36);
    }
    if(!dining||n!==0)contact(0,y,-3.4,6.18,3.84);
    chandelier(-3.4,y,1.95);chandelier(3.4,y,1.95);
    if(dining&&n===1)sign(0,y+3.72,1.29,3.02,.44,'Solenne',PI,0x482035);
    else sign(0,y+3.72,1.29,3.02,.44,labels[1+n]);
    for(const s of [-1,1])rod([s*1.265,y+3.93,1.29],[s*1.265,y+4.34,1.29],.026,brass);
  }
  // Double doors with recessed panels and paired brass pull handles.
  function exitDoor(y,studio){
    for(const s of [-1,1]){
      box(s*.78,y+1.61,7.78,1.54,3.22,.26,wood);
      for(const v of [.81,2.24]){
        box(s*.78,y+v,7.62,1.23,1.13,.1,oak);
        box(s*.78,y+v,7.55,1.06,.96,.08,dark);
        box(s*.78,y+v,7.51,.98,.88,.057,wood);
      }
      rod([s*.17,y+1.16,7.48],[s*.17,y+1.66,7.48],.055,brass);
      box(s*1.64,y+1.71,7.66,.19,3.42,.44,dark);
    }
    sign(0,y+3.21,7.43,3.48,.5,studio?'Upper Walk':'Exit to campus',PI);
    block(0,7.8,3.28,.47,y,y+3.6);
    k.discover({x:0,y:y+1.55,z:7.59,w:3.2,h:3.1,d:.33,kind:name,exit:true,upper:studio,
      name:studio?'Conservatory':'Return outside',action:studio?'Upper Walk':'Exit'});
  }
  exitDoor(0,false);
  if(id==='energy')exitDoor(rise,true);
  if(!dining)furnish(k,id,{name,lower,upper,accent,wood,brass,iron,light,lamp,rise});
  const spawn={x:0,y:0,z:6.65,yaw:0,pitch:-.042};
  const dispose=dining?terrace(k,waymark,windows):undefined;
  return {spawn,dispose,marketSpawn:{x:18,y:0,z:6.4,yaw:0,pitch:-.09},upperSpawn:{...spawn,y:rise},level,windows};
}
