// Reuse the campus bird sculptor for
// close inspection. The large outdoor flocks keep their lightweight meshes.
import * as T from 'three';
import {sculpt} from '../campus/wildlife.js';

const {sin,cos} = Math;
const smooth = T.MathUtils.smoothstep;

export function swallow(root) {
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
  const iris=sculpt(T);
  for(const s of [-1,1]) {
    // Tucked tarsi and curled toes stay just inside the belly contour.
    hull.oval(-.061,-.045,.021*s,.036,.006,.005,ink,-.274,16);
    for(let j=0;j<3;j++)
      hull.oval(-.089,-.04+.002*j,(.019+.002*j)*s,.014,.002,.002,ink,.29,12);
    iris.oval(.022,.003,.05*s,.015,.014,.006,0x704128,0,16);
    iris.oval(.024,.004,.053*s,.012,.011,.006,ink,0,16);
    iris.oval(.029,.008,.058*s,.0028,.0028,.002,0xfff9dc,0,10);
    face.oval(.003,.018,.048*s,.035,.005,.004,slate,.18,12);
  }
  const body=hull.finish(paint,'Valley swallow');
  const head=face.finish(paint,'Swallow head');
  head.position.set(.157,.026,0);
  const eyes=iris.finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.24}),'Eyes');
  head.add(eyes);
  body.add(head);
  body.scale.setScalar(1.22);
  root.add(body);

  const wings=[-1,1].map(side=>{
    // Inboard coverts follow the shoulder. The long primaries overlap at
    // the wrist and sweep back together during the lighter recovery stroke.
    const inner=sculpt(T), outer=sculpt(T), rudder=sculpt(T);
    inner.oval(0,.001,.101*side,.086,.018,.133,blue,0,18);
    outer.oval(-.022,-.001,side*.046,.084,.014,.073,blue,0,24,-.371*side);
    for(let j=0;j<7;j++) {
      const z=side*(.018+.028*j);
      inner.oval(-.031+.003*j,-.005,z,.103,.009,.024,j%2 ? slate : blue,0,12,-.18*side);
      inner.oval(.01+.003*j,.015,z,.059,.007,.025,slate,0,12,-.15*side);
      const x=.13-.012*j, reach=.34-.029*j;
      outer.oval(.064-.015*j-x,.003-.002*j,side*reach*.5,
        x,.007,.036,j%2 ? blue : slate,.032,30,-side*reach/(2*x));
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
    const turn=sin(1.62*t), phase=24.8*t+.32*sin(t*3.57), effort=smooth(.65+sin(t*1.85),0,1);
    body.position.y=.012*effort*cos(phase-.44)+.019*sin(1.57*t);
    body.rotation.set(.3*turn,.24*cos(1.62*t),.074*sin(3*t));
    head.rotation.set(-.22*turn,-.19*sin(1.62*t+.49),.036*cos(phase)*effort);
    const blink=Math.max(0,cos(t*2.281+.91))**170;
    eyes.scale.y=1-.94*blink;
    eyes.position.y=.003*(1-eyes.scale.y);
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
