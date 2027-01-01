// The estate walk keeps its 16.6 s route and two scent stops. In the
// inspection frame the floor travels backwards under planted paws.
import * as T from 'three';
import {Shapes,ease,v} from './garden-shapes.js';

const {sin,cos,PI,sqrt}=Math;
const white=0xe9d9bc,cream=0xf4ebe0,chestnut=0x77432a,rust=0x925938;
const down=v(0,-1,0);
// Swept curls dip under the coat at both ends. Varying their length,
// lean and highlight avoids a row of spherical bumps at the hairline.
function curl(shape,x,y,z,r,c,axis) {
  const n=v(...axis).normalize(),k=41.7*x+97*y+53.6*z;
  const direction=v(.54*sin(k),-.7,-1);
  if(Math.abs(n.z)>.78)direction.z=.073;
  const across=v().crossVectors(n,direction).normalize();
  const along=v().crossVectors(across,n);
  const A=r*(1.24+.31*cos(k*13));
  const point=v(),base=v(x,y,z);
  const rings=[[-1,.211,.29],[-.65,.449,.47],[0,.61,.569],[.51,.534,.49],[.96,.29,.36],[1.21,.071,.13]];
  shape.loft(rings,c,6,0,([x,u,h])=>point.copy(base).addScaledVector(along,A*u)
    .addScaledVector(across,r*(x+.319*sin(3.78*u+.84*k)))
    .addScaledVector(n,r*(h+.813*cos(1.775*u)-.284)).toArray());
}

// Rounded ends hide the join between adjacent bends. The axial distance
// between their centres never changes during a flex or a planted stance.
function segment(parent,name,d,r,end,c) {
  const s=new Shapes();
  s.loft([[-d-end*.8,.002,.002],[-d-end*.43,end*.82,end*.82],
    [-d,end,end],[-d*.7,.71*end+.29*r,.79*end+.21*r],
    [-d*.29,r,r],[0,r*.97,r*.97],[r*.63,r*.71,r*.71],[r*.88,.001,.001]],c,20);
  return s.draw(parent,name);
}

function limb(root,i) {
  const front=i%2,side=i<2?-1:1;
  const thigh=front?.151:.126,shin=front?.155:.153,pastern=front?.054:.091;
  const x=side*(front?.068:.073);
  const hip=segment(root,'Upper '+i,thigh,front?.05:.067,.038,front?white:chestnut);
  const lower=segment(root,'Lower '+i,shin,.038,.024,white);
  const ankle=segment(root,'Pastern '+i,pastern,.024,.021,cream);
  const s=new Shapes();
  s.oval(0,-.002,.01,.034,.022,.044,white,20);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.014,z=j===1||j===2?.041:.033;
    s.oval(x,-.007,z,.011,.017,.019,cream);
    s.oval(x,-.016,z+.017,.003,.003,.007,0x644838,10);
  }
  const paw=s.draw(root,'Paw '+i);
  const leg=v(),perp=v(),offset=v();
  // Lateral sequence walk. Hind contact precedes the forepaw on
  // the same side. All four feet settle at integer travel (scent stops).
  const phase=[.251,.001,.751,.501][i];
  return (travel,shoulder,hips,roll)=>{
    const u=(travel+phase)%1, lift=ease(u,.754,1);
    const rise=.045*sin(PI*lift),stride=(.377-u+lift)*.262;
    paw.position.set(x,.024+rise,(front?.154:-.178)+stride);
    paw.rotation.x=.293*sin(PI*lift*2);
    const flex=(front?.196:.404)+sin(PI*lift)*.292;
    ankle.position.copy(paw.position).add(offset.set(0,pastern*cos(flex),-pastern*sin(flex)));
    ankle.quaternion.setFromUnitVectors(down,leg.subVectors(paw.position,ankle.position).normalize());
    // Follow the twisting trunk while the pads stay on their tracks.
    const sway=(front?.006:-.006)*roll;
    hip.position.set(x+sway,(front?shoulder:hips)-.014+side*.0032*roll,
      (front?.15:-.15)+(front?.29:.15)*stride);
    leg.subVectors(ankle.position,hip.position);
    const d=leg.length(),along=(d*d+thigh*thigh-shin*shin)/(2*d);
    leg.divideScalar(d);
    perp.set(0,-leg.z,leg.y).normalize().multiplyScalar(front?1:-1);
    lower.position.copy(hip.position).addScaledVector(leg,along)
      .addScaledVector(perp,sqrt(Math.max(0,thigh*thigh-along*along)));
    hip.quaternion.setFromUnitVectors(down,leg.subVectors(lower.position,hip.position).normalize());
    lower.quaternion.setFromUnitVectors(down,leg.subVectors(ankle.position,lower.position).normalize());
  };
}

function pelt(root) {
  const s=new Shapes();
  const rings=[[-.255,0,.009,.015],[-.221,0,.078,.081],[-.155,0,.101,.101],[-.07,0,.092,.092],
    [.021,-.012,.104,.112],[.11,-.018,.113,.126],[.179,-.027,.095,.114],[.228,-.016,.075,.078],[.261,0,.015,.021]];
  const mantle=(z,t)=>z<-.105+.057*sin(4*t)?chestnut:
    z<-.079+.054*sin(4*t)?rust:z>.052 && cos(t)>.83?chestnut:white;
  const cross=[];
  for(let j=1;j<rings.length;j++) for(let i=0;i<(j===rings.length-1?10:9);i++){
    const [z,y,a,b]=rings[j-1].map((x,k)=>x+(rings[j][k]-x)*i/9);
    cross.push([-z,a,b,0,y]);
  }
  s.loft(cross,white,64,0,([x,y,z])=>[x,z,-y]);
  for(let i=0;i<s.p.length;i+=3){
    const [x,y,z]=s.p.slice(i,i+3);
    new T.Color(mantle(z,Math.atan2(y,x))).toArray(s.c,i);
  }
  // Curl clusters follow individual rib sections, graded in both size
  // and pigment. A single draw travels with the spine.
  for(let j=1;j<rings.length-2;j++){
    const [z,y,a,b]=rings[j],[Z,Y,A,B]=rings[j+1];
    for(let k=0;k<147;k++){
      const t=k*2.4+.69*j,u=(k+.5)/147;
      const x=((1-u)*a+u*A)*cos(t);
      const v=(1-u)*y+u*Y+((1-u)*b+u*B)*sin(t),f=z+(Z-z)*u;
      const color=new T.Color(mantle(f,t)).multiplyScalar(.94+.09*cos(7*t));
      curl(s,x,v,f,.0135+.002*sin(k*3.9+j),color,[cos(t),sin(t),.37*j/6-.16]);
    }
  }
  return s.draw(root,'Curly coat');
}

function skull(root) {
  const head=new T.Group();head.name='Head';root.add(head);
  const s=new Shapes(),irises=new Shapes(),nose=new Shapes();
  s.oval(0,0,0,.095,.094,.094,cream,28,18);
  s.rod([0,-.022,.048],[0,-.029,.139],.064,.04,white,32);
  s.oval(0,-.061,.098,.048,.027,.058,0xd5b995,24);
  nose.oval(0,-.018,.143,.033,.024,.026,0x43271f,22,14);
  nose.oval(0,-.054,.139,.036,.003,.012,0x513224);
  const ears=[];
  for(const side of [-1,1]){
    const patch=side>0?chestnut:white;
    s.oval(side*.046,.032,.04,.049,.052,.034,patch,22,14);
    irises.oval(side*.041,0,.078,.02,.02,.015,0x44281a);
    irises.oval(side*.041,.001,.085,.015,.015,.012,0x854f26);
    irises.oval(side*.041,.003,.092,.011,.012,.007,0x15100d);
    irises.oval(side*.038,.009,.098,.003,.004,.003,0xfff7e7);
    nose.oval(side*.014,-.016,.165,.008,.005,.005,0x170e0e);
    const flap=new Shapes();
    flap.loft([[-.15,.011,.018],[-.128,.031,.038],[-.057,.04,.054],[-.01,.029,.042],[.007,.004,.008]],
      chestnut,23);
    for(let j=0;j<168;j++){
      const a=j*2.4,b=j/168;
      const small=1-.42*ease(b,.64,1);
      curl(flap,.038*cos(a)*small,-.132*b-.008,.051*sin(a)*small,
        .015+.0021*sin(a*7),j%3?chestnut:rust,[cos(a),-.26,sin(a)]);
    }
    const ear=flap.draw(head,'Ear '+side);
    ear.position.set(side*.083,.058,-.008);ears.push({ear,side});
    for(let j=0;j<44;j++){
      const a=2.4*j,u=j/44;
      curl(s,side*(.037+.023*u),-.039+.024*sin(a),.124-u*.066,.012+.002*sin(a*3),cream,[side,-.36,.16]);
      curl(s,side*(.009+.067*u),.047+.011*sin(a),.077-.025*u,.0135+.003*cos(a),
        side>0?rust:cream,[.57*side,.34,1]);
    }
  }
  for(let j=0;j<210;j++){
    const d=.081*sqrt(j/210),x=d*sin(j*2.4),z=d*cos(j*2.4),y=sqrt(.094**2-d*d);
    curl(s,x,y,z,.014+.003*sin(j*2),white,[x,y,z]);
  }
  s.draw(head,'Muzzle and brows');
  nose.draw(head,'Nose',{roughness:.34});
  const eyes=irises.draw(head,'Eyes',{roughness:.24});eyes.position.y=.013;
  return {head,ears,eyes};
}

export function lagotto(root) {
  const legs=Array.from({length:4},(_,i)=>limb(root,i));
  const jacket=pelt(root);
  const {head,ears,eyes}=skull(root);
  const neck=segment(root,'Neck',.242,.098,.075,white);
  const collar=new Shapes();
  collar.loft([[-.153,.094,.094],[-.119,.097,.097]],0x155554,36);
  for(const y of [-.149,-.122])collar.loft([[y-.002,.098,.098],[y+.002,.098,.098]],0xd6a860,36);
  collar.oval(0,-.138,-.099,.011,.01,.011,0xe5bd82);
  collar.draw(neck,'Collar');
  const metal=new Shapes();
  metal.oval(0,-.015,0,.014,.02,.005,0xd4a34f);
  metal.rod([0,0,0],[0,.009,0],.004,.004,0xd4a34f);
  const tag=metal.draw(root,'Tag',{metalness:.57,roughness:.31});
  const links=Array.from({length:9},(_,i)=>
    segment(root,'Tail '+i,.037,.032-i*.002,.03-i*.002,i<6?chestnut:white));
  const direction=v();
  return t=>{
    const clock=(t+1.24)%16.6;
    const beat=(a,b,c,d)=>ease(clock,a,b)-ease(clock,c,d);
    const scent=beat(1.66,2.45,3.63,4.42)+beat(10.14,10.98,14.2,15.04);
    const travel=2*ease(clock,0,2.25)+4*ease(clock,4.8,8.36)+3*ease(clock,9.15,12.15)+3*ease(clock,13.95,16.6);
    const phase=2*PI*travel, speed=beat(0,.51,1.77,2.25)+beat(4.8,5.39,7.8,8.36)
      +beat(9.15,9.71,11.59,12.15)+beat(13.95,14.47,16.08,16.6);
    const bounce=.008*speed*sin(2*phase-.55),roll=cos(phase-.31)*speed;
    const shoulders=.357+bounce-.051*scent+.0034*sin(3.3*t);
    const hips=.344-.61*bounce;
    jacket.position.y=.5*(shoulders+hips);
    jacket.rotation.set(Math.atan2(hips-shoulders,.315),.037*roll,.024*roll);
    for(const step of legs)step(travel,shoulders,hips,roll);
    const scan=.196*sin(1.35*t)+.211*scent*sin(5.7*t);
    const pitch=.79-1.34*scent+.034*sin(3.53*t);
    neck.position.set(.006*roll,shoulders,.156);
    direction.set(0,-1,0);
    neck.rotation.set(-Math.PI/2-pitch,.29*scan,0,'YXZ');
    direction.applyQuaternion(neck.quaternion);
    head.position.copy(neck.position).addScaledVector(direction,.242);
    // Keep the pendant on the underside of the neck as it rolls through
    // horizontal. Parallel transport from its bind pose avoids a flip.
    head.rotation.set(.115+.908*scent+.042*sin(t*3.77)+.051*scent*sin(10.4*t),
      scan,.053*cos(2.72*t)-.049*roll,'YXZ');
    eyes.scale.y=1-.965*ease(sin(1.67*t+.4),.986,1);
    tag.position.set(0,-.138,-.101).applyQuaternion(neck.quaternion).add(neck.position);
    tag.rotation.z=.18*roll+.09*sin(5.82*t);
    for(const {side,ear} of ears)ear.rotation.set(-.08+.111*speed*sin(2*phase-1.28)+.092*scent*sin(10.4*t-.71),
      .103*sin(3.51*t+side),side*(.22+.12*speed*cos(phase)));
    let end=direction.set(-.008*roll,hips+.023,-.22);
    for(const [j,bone] of links.entries()){
      const f=j/8;
      bone.position.copy(end);
      const wag=(.62-.36*scent)*sin(6.1*t-1.27*f+.27*roll);
      end.set(wag,sin(.53+1.12*f)+.089*sin(3*t),-cos(.53+1.12*f)).normalize();
      bone.quaternion.setFromUnitVectors(down,end);
      end.multiplyScalar(.037).add(bone.position);
    }
  };
}
