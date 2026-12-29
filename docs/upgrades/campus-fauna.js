// Reuse the campus bird sculptor and the river koi's section profiles for
// close inspection. The large outdoor flocks keep their lightweight meshes.
import * as T from 'three';
import {sculpt} from '../campus/wildlife.js';
import {fishShape} from '../campus/river-fish.js';

const {sin,cos} = Math;
const smooth = T.MathUtils.smoothstep;

function swallow(root) {
  const paint = new T.MeshStandardMaterial({vertexColors:true,roughness:.64});
  const blue=0x192f48, slate=0x364f70, russet=0x9c5738, cream=0xded3b3, ink=0x0c131b;
  const hull=sculpt(T), face=sculpt(T);
  hull.neck([[-.18,.007,.003],[-.097,.004,.036],[0,0,.058],[.089,.003,.06],[.156,.022,.035]],blue,22);
  hull.oval(.028,-.025,0,.127,.043,.052,cream,-.035,24);
  hull.oval(.116,.004,0,.057,.059,.058,blue,.23,20);
  hull.oval(.138,.004,0,.051,.051,.05,russet,.42,20);
  face.oval(0,0,0,.065,.054,.055,blue,0,22);
  face.oval(.031,-.009,0,.034,.04,.045,russet,.09,20);
  face.neck([[.041,-.013,.018],[.066,-.013,.012],[.096,-.018,.001]],ink,14);
  for(const s of [-1,1]) {
    face.oval(.022,.003,.05*s,.015,.014,.006,0x704128,0,16);
    face.oval(.024,.004,.053*s,.012,.011,.006,ink,0,16);
    face.oval(.029,.008,.058*s,.0028,.0028,.002,0xfff9dc,0,10);
    face.oval(.003,.018,.048*s,.035,.005,.004,slate,.18,12);
  }
  const body=hull.finish(paint,'Valley swallow');
  const head=face.finish(paint,'Swallow head');
  head.position.set(.157,.026,0);
  body.add(head);
  body.scale.setScalar(1.22);
  root.add(body);

  const wings=[-1,1].map(side=>{
    // Inboard coverts follow the shoulder. The long primaries overlap at
    // the wrist and sweep back together during the lighter recovery stroke.
    const inner=sculpt(T), outer=sculpt(T), rudder=sculpt(T);
    inner.oval(0,.001,.101*side,.086,.018,.133,blue,0,18);
    for(let j=0;j<7;j++) {
      const z=side*(.018+.028*j);
      inner.oval(-.031+.003*j,-.005,z,.103,.009,.024,j%2 ? slate : blue,0,12,-.18*side);
      inner.oval(.01+.003*j,.015,z,.059,.007,.025,slate,0,12,-.15*side);
      const x=.13-.012*j, reach=.34-.029*j;
      outer.oval(.064-.015*j-x,.003-.002*j,side*reach*.5,
        x,.007,.034,j%2 ? blue : slate,.032,18,-side*reach/(2*x));
    }
    for(let j=0;j<4;j++) {
      const length=.067+.016*j;
      rudder.oval(-length,0,side*(.009+.018*j),length,.007,.025,j%2 ? blue : slate,0,14,-side*.15*j);
      if(j>0) rudder.oval(-length,.006,side*(.009+.018*j),.012,.002,.0045,0xbcb5a1,0,12,-side*.15*j);
    }
    const wing=inner.finish(paint,'Shoulder');
    const wrist=outer.finish(paint,'Primaries');
    const tail=rudder.finish(paint,'Tail streamers');
    wing.position.set(.016,.018,.029*side);
    wrist.position.set(.01,0,.184*side);
    tail.position.set(-.14,0,0);
    body.add(wing,tail);
    wing.add(wrist);
    return {side,wing,wrist,tail};
  });
  return t=>{
    const turn=sin(1.62*t), phase=19*t, effort=smooth(.65+sin(t*1.85),0,1);
    body.rotation.set(.3*turn,.24*cos(1.62*t),.074*sin(3*t));
    head.rotation.set(-.22*turn,-.19*sin(1.62*t+.49),.036*cos(phase)*effort);
    const fold=effort*Math.max(0,cos(phase));
    for(const {side,wing,wrist,tail} of wings) {
      wing.rotation.x=-side*(.119+.68*effort*sin(phase));
      wrist.rotation.x=-side*(.21*effort*sin(phase-.94)-.066);
      wrist.rotation.y=-side*(.095+.28*fold+.046*turn*side);
      tail.rotation.y=side*(.035+.071*effort)+.105*turn;
      tail.rotation.z=.064*cos(phase-.67)*effort-.035;
    }
  };
}

function pondKoi(root) {
  const geometry=fishShape(T,true);
  const {position,color,flutter,spots}=geometry.attributes;
  const bind=position.array.slice();
  const orange=new T.Color(0xff7d27),salt=new T.Color(0xfff3d5),tone=new T.Color();
  for(let i=0;i<color.count;i++) {
    // Preserve the lily pond's white and pumpkin pattern on the deeper
    // profile. Eyes, mouth, barbels, fins and gill strokes keep their paint.
    if(spots.getX(i)>-2) {
      tone.copy(salt).lerp(orange,smooth(spots.getX(i),-.25,.32));
      color.setXYZ(i,tone.r,tone.g,tone.b);
    }
  }
  position.setUsage(T.DynamicDrawUsage);
  const fish=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.43,color:0xdadada,side:T.DoubleSide}));
  fish.scale.setScalar(.702);
  fish.name='Lily pond koi';
  root.add(fish);
  return t=>{
    const phase=4.7*t, turn=sin(1.23*t), breathe=.5+.5*sin(3.58*t);
    fish.position.y=-.056+.032*sin(t);
    fish.rotation.set(.15*turn,.25*sin(1.23*t-.37)+.07*sin(phase),.076*sin(2*t));
    for(let i=0;i<position.count;i++) {
      const x=bind[i*3],y=bind[i*3+1],z=bind[i*3+2];
      const tail=Math.max(0,.34-.702*x);
      const jaw=smooth(x,.423,.5)*(1-smooth(y,-.035,-.013));
      const gill=(1-smooth(Math.abs(x-.3),.014,.067))*smooth(Math.abs(z),.047,.077);
      const fin=flutter.getX(i);
      const fan=.63*phase+1.7*x;
      position.setXYZ(i,x+.019*fin*cos(fan),y+.045*fin*sin(fan)-.009*jaw*breathe,
        z*(1+.049*gill*breathe)-.016*fin*Math.sign(z)*cos(fan)+.19/.702*tail*tail*sin(phase+3.51*x));
    }
    position.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}

export function campusPortrait(root,id) {
  const original=root.children[0];
  root.remove(original);
  original.geometry.dispose();
  original.material.dispose();
  return id===13 ? swallow(root) : pondKoi(root);
}
