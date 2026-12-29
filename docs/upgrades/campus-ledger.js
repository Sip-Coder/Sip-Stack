import * as T from 'three';
const {sin,cos,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);

export function binding(mesh,actor,illustrate,pressure) {
  const book=actor.tool;
  book.name='Campus ledger';
  casework(actor,illustrate);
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

// The campus rig supplies the forearm and wrist. Fit its 23 × 19 palm
// rings to the rectangular binding. The fingers remain in contact while
// the palm web opens and closes a little with the angle of the forearm.
function clasp(mesh,actor,s) {
  const suffix=s>0?' L':' R';
  const hand=mesh.groups.find(g=>g.name==='Hand'+suffix);
  const fore=mesh.groups.find(g=>g.name==='Forearm'+suffix);
  const {positions,normals}=actor.rig;
  const {color}=actor.body.geometry.attributes;
  const skin=new T.Color().fromBufferAttribute(color,fore.vert+15*13);
  const nail=skin.clone().lerp(new T.Color(0xffcbb2),.3);
  const y0=-.017+.007*s;
  const knuckle=new T.Vector3(.158*s,y0,.018);
  const digit=new Float32Array(5*144*3), normal=new Float32Array(digit.length);
  const first=hand.vert+23*19;
  const p=new T.Vector3(), q=new T.Vector3(), n=new T.Vector3();
  const axis=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3();

  // Allocate the five existing tubes to the four metacarpal rays and
  // opposing thumb. Profiles in mm, mirrored at the spine.
  for(let i=0;i<5;i++) {
    const thumb=i===4, depth=thumb?-1:1;
    const y=28.5-19*i;
    const r=[8.2,8.7,7.9,7.04,10.4][i], end=[92,86,91,103][i];
    const path=thumb ? [
      [184,-18,-11,6],[172,-11,-19,14],[157,-3,-26,13],
      [147,9,-32,11.6],[133,18,-36,10.9],[119,25,-34,10.4],
      [109,30,-30.55,9],[104,32,-31.5,6.3],[100,33,-31.5,.24]
    ] : [
      [161,y*.67,17-y*.36,4],[155,y*.85,24-y*.22,r*1.09],
      [146,y,34.3,r],[135,y+1,36.2,r*.96],
      [end+.61*(135-end),y+1,35.8,r],[end+.33*(135-end),y+2,33,r*.9],
      [end+5,y+3,28.25,r*.85],[end,y+3,27.75,r*.74],[end-5,y+3,29,.24]
    ];
    const curve=(v,out)=>{
      const f=8*eased(v), j=Math.min(7,Math.floor(f)), u=f-j;
      return out.fromArray(path[j]).lerp(q.fromArray(path[j+1]),u);
    };
    function eased(t) {return Math.min(1,Math.max(0,t))}
    for(let j=0;j<16;j++){
      const t=j/15;
      const c=curve(t,new T.Vector3());
      const f=8*t,k=Math.min(7,Math.floor(f));
      const radius=T.MathUtils.lerp(path[k][3],path[k+1][3],f-k);
      curve(t+.054,axis).sub(curve(t-.054,p)).normalize();
      across.set(axis.y*depth,-axis.x*depth,0).normalize();
      up.crossVectors(across,axis).normalize();
      for(let a=0;a<9;a++){
        const theta=s*a*2*PI/9, v=144*i+9*j+a;
        n.copy(across).multiplyScalar(sin(theta)).addScaledVector(up,cos(theta));
        p.copy(c).addScaledVector(n,radius);
        if(p.x<134) {
          const gap=depth*p.z-23.08;
          if(gap<1.4){
            p.z=depth*(23.08+.35*Math.max(0,1+gap/1.4)**2);
            n.lerp(q.set(0,0,-depth),1-ease(gap,-1.4,1.4)).normalize();
          }
        }
        p.x*=s; p.y+=1000*y0; n.x*=s;
        p.multiplyScalar(.001).toArray(digit,v*3);
        n.toArray(normal,v*3);
        const plate=ease(cos(theta)-((t-.806)/.132)**2,.095,.685);
        const pigment=skin.clone().multiplyScalar([5,9].includes(j)?.921:1).lerp(nail,plate);
        color.setXYZ(first+v,pigment.r,pigment.g,pigment.b);
      }
    }
  }
  color.needsUpdate=true;

  const wrist=new T.Vector3(), direction=new T.Vector3(), center=new T.Vector3();
  const ring=(out,j)=>{
    out.set(0,0,0);
    for(let i=0;i<15;i++)out.add(q.fromArray(positions,3*(fore.vert+15*j+i)));
    return out.divideScalar(15);
  };
  return (matrix,inverse,load=0)=>{
    // Project the real posed radiocarpal joint into the moving case frame.
    ring(wrist,14).lerp(ring(p,15),.71).applyMatrix4(inverse);
    direction.copy(wrist).sub(ring(p,10).applyMatrix4(inverse)).normalize();
    axis.copy(knuckle).sub(wrist).normalize();
    for(let j=0;j<19;j++){
      const t=(j-3)/14, blend=ease(t,.07,.78);
      const tip=ease(t,.84,1.145);
      center.copy(wrist).lerp(knuckle,t);
      const z=n.copy(direction).lerp(axis,blend).normalize();
      across.copy(up.set(0,.7,-.7)).cross(z).normalize();
      up.crossVectors(z,across);
      const w=(.021+.0175*blend)*(1-.53*tip);
      const h=(.0216-.005*blend)*(1-.86*tip);
      for(let a=0;a<23;a++){
        const u=s*2*PI*a/23, v=hand.from+3*(23*j+a);
        p.copy(center).addScaledVector(across,h*cos(u)).addScaledVector(up,w*sin(u));
        p.applyMatrix4(matrix).toArray(positions,v);
        q.copy(across).multiplyScalar(w*cos(u)).addScaledVector(up,h*sin(u));
        q.addScaledVector(z,.017*tip).transformDirection(matrix).toArray(normals,v);
      }
    }
    for(let k=0;k<digit.length;k+=3) {
      p.fromArray(digit,k);
      if(load) {
        // Slide the thumb pad along the paper as the load shifts. Leave
        // its base fixed and counter with a smaller shift of the index.
        const finger=Math.floor(k/432),ring=Math.floor((k%432)/27);
        if(finger===0||finger===4)p.y+=(finger===4?.0065:.0016)*load*ease(ring,3,13);
      }
      p.applyMatrix4(matrix).toArray(positions,first*3+k);
      q.fromArray(normal,k).transformDirection(matrix).toArray(normals,first*3+k);
    }
  };
}
