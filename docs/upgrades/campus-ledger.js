import * as T from 'three';
import {cuticles} from './campus-hands.js';
const {sin,cos,exp,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);

export function binding(mesh,actor,illustrate,pressure) {
  const book=actor.tool;
  book.name='Campus ledger';
  casework(actor,illustrate);
  cuticles(actor);
  const holdBook=[clasp(mesh,actor,-1),clasp(mesh,actor,1)], inverse=new T.Matrix4();
  const pose=actor.afterPose;
  actor.afterPose=()=>{
    pose();
    inverse.copy(book.matrix).invert();
    for(const [i,update] of holdBook.entries())update(book.matrix,inverse,pressure?.[i]);
  };
  return book;
}

export function ledger(mesh,actor) {
  const book=binding(mesh,actor);
  const p=new T.Vector3(), route=new T.Vector3(), eye=new T.Vector3(0,1.58,.065);
  return (t,pose,look)=>{
    const u=(t+.936)%8.93;
    const high=hold(u,.24,1.37,3.36,4.73)+.69*hold(u,5.11,6.08,7.11,8.23);
    const read=hold(u,.396,.925,3.07,3.55)+hold(u,5.23,5.87,6.94,7.58);
    const see=hold(u,.34,.87,3.02,3.43)+hold(u,5.18,5.82,6.88,7.51);
    const track=hold(u,1.22,2.32,6.46,6.78);
    const reply=hold(u,3.54,3.91,4.48,4.91), nod=hold(u,4.27,4.55,4.62,5.02);
    const sway=.009*sin(.87*t);
    book.rotation.set(.89-.26*high+.026*cos(1.58*t),.043*sin(1.11*t),.022*sin(1.48*t));
    book.position.set(sway-.016*track,1.118+.114*high+.006*cos(1.28*t),.346+.024*high);
    book.updateMatrix();
    pose.pole={};pose.grip={};
    for(const s of [-1,1]) {
      const key=s<0?'right':'left';
      const hand=p.set(s*.158,-.017+.007*s,.018).applyMatrix4(book.matrix);
      pose[key]=hand.toArray();
      pose.pole[key]=[s*.863,-.82,-.4];
    }
    route.set(.04-.082*track,.049-.054*track,-.023).applyMatrix4(book.matrix);
    // Interpolate direction and vergence separately. A world-space line
    // from the visitor to the page would crowd the turn into the last few
    // centimetres of focus travel and abruptly hit the eye rotation limit.
    route.sub(eye);
    look.set(-.29+.06*sin(t),1.612,1.93).sub(eye);
    const depth=1/((1-see)/look.length()+see/route.length());
    look.normalize().lerp(route.normalize(),see).setLength(depth).add(eye);
    return {voice:reply*.67,grin:.116+.46*reply,emphasis:reply,nod:.091*nod,
      pitch:.014+.704*read,yaw:-.11+(.179-.171*track)*read,bank:.019*sin(1.31*t),
      sway,bend:.029+.047*read,shoulder:.044*cos(t),tilt:.048*reply};
  };
}

// Use the same dimensions as the two outside rails (264 × 201 × 46 mm).
// A single rounded case carries the pressed leather cover, endpaper route
// and cut paper edges, so the clasp has one continuous contact surface.
function atlas(g) {
  const gold='#efc06c', teal='#17524e', paper='#f3e1bb', ink='#184841';
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const frame=(x,y,w,h,c,line)=>{g.lineWidth=line;g.strokeStyle=c;g.strokeRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
  const label=(x,y,text,font,c)=>{
    g.font='bold '+font+'px serif';g.textAlign='center';g.fillStyle=c;g.fillText(text,x,y);
  };
  box(0,0,1024,512,teal);
  for(let j=0;j<13000;j++)box((j*79)%512,190+186*sin(j*2.18),2,1,'#092d2b33');
  frame(20,20,472,344,gold,3);
  g.setLineDash([5,6]);frame(31,31,450,322,gold,1.6);g.setLineDash([]);
  label(256,82,'S I P   C A M P U S',24,gold);
  label(256,320,'Route ledger',28,gold);
  g.save();g.translate(256,195);
  dot(0,0,76,gold);dot(0,0,72,teal);
  for(let i=0;i<32;i++){
    box(-1,-70,2,i%4?4:10,gold);
    if(i%4===0){
      g.beginPath();g.moveTo(-13,0);g.lineTo(0,i%8?-52:-86);
      g.lineTo(13,0);g.fillStyle=i%8?'#cb8841':gold;g.fill();
    }
    g.rotate(PI/16);
  }
  dot(0,0,8,ink);dot(0,0,5,gold);g.restore();

  // The three places are laid out in reading order. Rear x runs right
  // to left as seen from in front of the character.
  box(512,0,512,384,paper);
  frame(532,20,472,344,ink,3);
  label(768,58,'CAMPUS WALK',21,ink);
  g.strokeStyle='#a5b69d';g.lineWidth=2;
  for(let x=548;x<1001;x+=24)box(x,76,1,270,'#cfc7a0');
  for(let y=76;y<352;y+=24)box(547,y,440,1,'#cfc7a0');
  g.beginPath();g.moveTo(690,100);g.bezierCurveTo(770,126,708,201,848,201);
  g.bezierCurveTo(890,296,731,229,750,306);g.strokeStyle='#a24728';g.lineWidth=6;g.stroke();
  for(const [x,y,title] of [[690,100,'GATE'],[848,201,'BRIDGE'],[750,306,'ORCHARD']]) {
    dot(x,y,12,ink);dot(x,y,5,gold);label(x,y-17,title,16,ink);
  }
  box(0,384,1024,128,'#823e29');
  for(const y of [397,489])box(0,y,1024,3,gold);
  for(let y=401;y<487;y++)box(512,y,512,1,y%3?'#f3d6a3':'#b4885e');
  for(let x=32;x<512;x+=111)box(x,384,10,128,gold);
}

function casework(actor,illustrate=atlas) {
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=512;
  illustrate(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const geo=new T.BoxGeometry(.264,.201,.046,42,32,8);
  const {position,uv}=geo.attributes;
  const p=new T.Vector3(),q=new T.Vector3();
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);
    const side=Math.abs(p.x)>.131999, top=Math.abs(p.y)>.10049;
    const front=Math.abs(p.z)>.022999;
    const u=uv.getX(i),v=uv.getY(i);
    // BoxGeometry uses independent faces. Resolve shared corners by the
    // original face normal before rounding the case and remapping the atlas.
    const n=geo.attributes.normal;
    if(front&&n.getZ(i)) uv.setXY(i,(p.z>0?0:.5)+.005+.49*u,.257+.735*v);
    else if(side||top) {
      const along=side&&n.getX(i)?v:u, thickness=p.z/.046+.5;
      uv.setXY(i,(n.getX(i)<0?0:.5)+.005+.49*along,.005+.24*thickness);
    }
    q.set(T.MathUtils.clamp(p.x,-.127,.127),T.MathUtils.clamp(p.y,-.0955,.0955),T.MathUtils.clamp(p.z,-.018,.018));
    p.sub(q).setLength(.005).add(q);
    position.setXYZ(i,p.x,p.y,p.z);
  }
  geo.computeVertexNormals();
  const caseMesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.71}));
  caseMesh.name=illustrate===atlas?'Compass binding':'Record binding';
  actor.tool.geometry.setDrawRange(0,0);
  actor.tool.add(caseMesh);
}

// Fit one skin to the moving wrist and the two faces of the book. Work
// in millimetres about the grip in the right half of the case, then
// mirror it for the opposite hand. Keep the public rig's index range.
function clasp(mesh,actor,s) {
  const suffix=s>0?' L':' R';
  const hand=mesh.groups.find(g=>g.name==='Hand'+suffix);
  const fore=mesh.groups.find(g=>g.name==='Forearm'+suffix);
  const {positions,normals,indices}=actor.rig;
  const {geometry}=actor.body;
  const {color,stitch}=geometry.attributes;
  const skin=new T.Color().fromBufferAttribute(color,fore.vert+15*13);
  const y0=-17+7*s, first=hand.vert;
  const point=()=>new T.Vector3(), p=point(),q=point(),n=point();
  const bell=x=>exp(-x*x);
  const at=Array.from({length:1157},point);
  const joint=point(),axis=point(),across=point(),up=point();
  let cursor=hand.start;
  function triangle(a,b,c){
    indices[cursor++]=first+a;
    indices[cursor++]=first+(s>0?b:c);
    indices[cursor++]=first+(s>0?c:b);
  }
  function bridge(lo,hi,skip=false){
    const m=lo.length,k=hi.length;
    let i=0,j=0;
    while(i<m||j<k){
      if(skip&&i===10&&j===10){i=j=14;continue;}
      if((i+1)*k<=(j+1)*m)triangle(lo[i%m],lo[++i%m],hi[j%k]);
      else triangle(lo[i%m],hi[(j+1)%k],hi[j++%k]);
    }
  }
  function paint(i,x,y,d,fold=0){
    const value=.985-.048*fold+.035*d;
    color.setXYZ(first+i,skin.r*(value+.029*fold),skin.g*value,skin.b*(value-.023*fold));
    stitch.setXYZW(first+i,Math.round(100*x),Math.round(100*y),-1,Math.round(-20000-800*d));
  }
  const ring=(f,k)=>Array.from({length:9},(_,i)=>437+144*f+9*k+i);
  const roots=[];
  const height=[86,92,98,104,111,116,121,129,135,139,143,147,151,155,158,160];
  for(let f=0;f<5;f++){
    const thumb=f===4,root=ring(f,0);
    roots.push(root);
    const y=26.4-17.6*f,r=[8.45,8.64,8.15,7.3,10.42][f];
    const tip=[85,79,84,98][f];
    const path=thumb?[
      [181,-9,-16],[171,1,-25],[164,7,-28],[158,12,-30],[153,16,-32],
      [147,19,-33],[140,22,-34],[132,25,-34],[125,28,-34],[119,30,-33],
      [114,31,-32],[110,32,-31.9],[106,33,-31.7],[102,34,-31.8],[99,34,-32],[97,34,-32]
    ]:height.map((h,k)=>{
      const x=T.MathUtils.lerp(148,tip,(h-86)/74);
      const z=[27,30.5,33,34.6,35.7,36.1,36.2,35.6,34.3,33,31.5,30.8,29.8,29.7,30.2,30.5][k]-(f===3?1.2*ease(k,7,11):0);
      return [x,y+[3.1,1,-1.3,-3.1][f]*ease(k,0,14),z];
    });
    for(let k=thumb?1:0;k<16;k++){
      const row=ring(f,k);
      const width=r*[1.07,1.02,.99,.98,1,1.04,.985,.92,.916,.957,.923,.884,.879,.815,.61,.287][k];
      const c=point().fromArray(path[k]);
      axis.fromArray(path[Math.min(15,k+1)]).sub(p.fromArray(path[Math.max(0,k-1)])).normalize();
      across.set(0,thumb?-1:1,0);
      up.crossVectors(across,axis).normalize();
      across.crossVectors(axis,up);
      for(const [j,i] of row.entries()){
        const angle=j*2*PI/9+(thumb?.41*(1-ease(k,1,6)):0),d=cos(angle),u=sin(angle);
        const v=at[i].copy(c).addScaledVector(up,d*width).addScaledVector(across,u*width);
        if(v.x<138)v.z=(thumb?-1:1)*Math.max(23.09,Math.abs(v.z));
        paint(i,(thumb?53:y)+8.4*width*u/r,height[k],d,k===5||k===9?1:0);
      }
    }
  }
  // Weld the sides of adjacent finger roots. The outside of the four
  // openings is also the last palm ring, with no cap across the web.
  for(let f=0;f<3;f++)for(let j=1;j<=3;j++){
    const i=roots[f][9-j];
    roots[f+1][j]=i;
    at[i].set(j===2?146:148,17.6*(1-f),[34,27,20][j-1]);
    paint(i,at[i].y,86,2-j);
  }
  const edge=[];
  for(let f=3;f>=0;f--){
    if(f===3)edge.push(roots[f][7],roots[f][8]);
    edge.push(roots[f][0],roots[f][1]);
    if(f===0)edge.push(roots[f][2]);
  }
  for(let f=0;f<4;f++)edge.push(...roots[f].slice(f?4:3,7));

  // A side opening spans three palm rows and four sectors for the
  // thumb mound. Leave the far end of the wrist inside the forearm.
  let start=0;
  const rows=Array.from({length:17},(_,k)=>
    Array.from({length:k===0?22:k===1?23:24},()=>start++));
  rows.push(edge);
  for(let k=0;k<17;k++)bridge(rows[k],rows[k+1],k>=8&&k<11);
  const rim=[...rows[8].slice(11,15),rows[9][14],rows[10][14],
    ...rows[11].slice(10,15).reverse(),rows[10][10],rows[9][10],rows[8][10]];
  roots[4]=rim;
  for(const [f,root] of roots.entries()){
    let row=root;
    for(let k=1;k<=15;k++){
      const next=ring(f,k);
      bridge(row,next);
      row=next;
    }
    for(let j=1;j<8;j++)triangle(row[0],row[j],row[j+1]);
  }
  if(cursor!==hand.end)throw Error('Ledger hand index range');
  const end=point().set(148,0,27), palm=[];
  for(let k=0;k<17;k++)for(const [j,i] of rows[k].entries()){
    const t=(k-2)/15,a=PI*(2*j/rows[k].length-.5),u=sin(a),d=cos(a);
    const to=at[edge[Math.round(j*24/rows[k].length)]];
    const spread=ease(t,0,.72),blend=.47*Math.max(0,t)+.53*ease(t,.075,1);
    const x=(21+17.6*spread)*u;
    const h=(21-1.6*spread+3.6*u*u*spread)*d;
    const pad=Math.max(0,u)**3*bell((t-.58)/.255);
    const line=1.5*Math.max(0,d)*spread*bell((t-.74)/.155)*(.5-.5*cos(.357*to.y));
    palm.push({i,t,x:x*(1-blend),h:h*(1-blend)+line,
      offset:point().set(-4.1*pad,0,-6.1*pad).addScaledVector(p.subVectors(to,end),blend)});
    paint(i,x,86*t,d);
  }
  geometry.index.needsUpdate=color.needsUpdate=stitch.needsUpdate=true;
  // Use valid skin positions even for the unused end of the former palm
  // and the nine original thumb base slots. Neither is drawn.
  for(let i=start;i<437;i++)at[i]=at[0];
  for(let i=0;i<9;i++)at[1013+i]=at[rim[Math.round(14*i/9)]];
  const centres=[point(),point()];
  const mound=ring(4,1).map((i,j)=>({i,base:at[i].clone(),k:Math.round(j*14/9)}));
  // Relax the join between the broad thenar pad and the round base
  // of the thumb. Skip the bearing surfaces and the knuckles.
  const neighbours=new Map();
  for(const i of [...rim,...ring(4,1),...ring(4,2)])neighbours.set(i+first,[]);
  for(let j=hand.start;j<hand.end;j+=3)for(let k=0;k<3;k++)
    neighbours.get(indices[j+k])?.push(3*indices[j+(k+1)%3]);
  const web=Array.from(neighbours,([i,others])=>({from:3*i,others,mean:point()}));
  return (matrix,inverse,load=0)=>{
    for(const [row,c] of centres.entries()){
      c.setScalar(0);
      for(let j=0;j<15;j++)c.add(p.fromArray(positions,3*(fore.vert+15*(14+row)+j)));
      c.divideScalar(15);
    }
    joint.copy(centres[0]).lerp(centres[1],.71).applyMatrix4(inverse).multiplyScalar(1000);
    joint.x*=s;joint.y-=y0;
    axis.subVectors(end,joint).normalize();
    up.crossVectors(across.set(0,.7,-.7),axis).normalize();
    across.crossVectors(axis,up);
    // Approach the shared web along the wrist axis. Thumb and finger
    // roots stay continuous as the forearm swivels relative to the book.
    for(const {i,t,x,h,offset} of palm){
      at[i].copy(joint).lerp(end,t).addScaledVector(across,x).addScaledVector(up,h).add(offset);
    }
    for(const {i,base,k} of mound){
      at[i].copy(at[rim[k]]).lerp(at[i+9],.6).lerp(base,.29);
    }
    for(let i=0;i<at.length;i++){
      p.copy(at[i]);
      // Cup the inside of the thumb around the spine. This warp is
      // common to both the web and digit, fading out before the pads.
      if(p.x>132&&p.x<197&&Math.abs(p.z)<38){
        p.x-=8*ease(p.x,132,154)*ease(-p.x,-197,-169)*
          ease(-Math.abs(p.z),-38,-10)*ease(p.y,-15,9);
      }
      if(load&&((i>=437&&i<581)||i>=1013)){
        const thumb=i>=1013;
        const amount=load*(thumb?.095:.026);
        const anchor=thumb?170:148;
        const x=p.x-anchor,y=p.y-(thumb?6:26.4);
        const a=-amount*ease((i-437)%144,9,52);
        p.x+=x*(cos(a)-1)-y*sin(a);
        p.y+=y*(cos(a)-1)+x*sin(a);
      }
      p.set(s*p.x,p.y+y0,p.z).multiplyScalar(.001).applyMatrix4(matrix).toArray(positions,3*(first+i));
    }
    for(let step=0;step<2;step++){
      for(const {from,others,mean} of web){
        mean.setScalar(0);
        for(const other of others)mean.add(p.fromArray(positions,other));
        mean.divideScalar(others.length).lerp(p.fromArray(positions,from),.52);
      }
      for(const {from,mean} of web)mean.toArray(positions,from);
    }
    normals.fill(0,hand.from,hand.to);
    for(let i=hand.start;i<hand.end;i+=3){
      p.fromArray(positions,3*indices[i]);
      q.fromArray(positions,3*indices[i+1]).sub(p);
      n.fromArray(positions,3*indices[i+2]).sub(p);
      q.cross(n);
      for(let j=i;j<i+3;j++){
        const k=3*indices[j];
        normals[k]+=q.x;normals[k+1]+=q.y;normals[k+2]+=q.z;
      }
    }
    for(let i=hand.from;i<hand.to;i+=3){
      p.fromArray(normals,i);
      if(!p.lengthSq())p.copy(up).transformDirection(matrix);
      p.normalize().toArray(normals,i);
    }
  };
}
