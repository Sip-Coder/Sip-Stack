// Close-range swimming studies. In local space the bill points along +X,
// the waterline crosses Y=0 and the folded wings are on the Z flanks.
import * as T from 'three';
import {sculpt} from '../campus/wildlife.js';

const {sin,cos,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const ink=0x1f1a1b,pearl=0xfff9ed;
const pairs=[-1,1];
const species=[
  ['Mute swan',0xfff4df,0xfefbf3,0xf77d36,0xe7ded1,.106,2.26],
  ['Mallard hen',0xb58054,0x996637,0xd4873a,0x754529,.17,3.4],
  ['Mallard drake',0xb4ac9d,0x096047,0xf3c148,0x827367,.173,3.15],
  ['Duckling',0xffd576,0xffd569,0xf09637,0xaf6e33,.196,5.5],
  ['Canada goose',0xc8b598,0x171b1d,0x262529,0x65513b,.134,2.8]
];

function face(id,paint) {
  const [kind,,crown,bill,,r]=species[id-8];
  const young=id===11,goose=id===12,swan=id===8,striped=id===9||young;
  const f=sculpt(T);
  f.oval(-.055,.026,0,1.175,1.013,.98,crown,.031,58);
  f.oval(.502,-.11,0,.781,.77,.852,crown,-.18,26);

  if(goose)f.oval(.17,-.62,0,.684,.294,.736,pearl,-.35,26);
  const length=swan?1.41:young?1.272:1.554;
  // Separate the soft lower mandible and the darker nail from the bill.
  f.oval(1.005+length/2,-.348,0,.082+length/2,.242,.479,bill,-.163,26);
  f.oval(1.046+length/2,-.471,0,.038+length/2,.128,.445,ink,-.165,24);
  f.oval(1+length,-.455,0,.13,.114,.23,swan?ink:0x403123,-.07,20);
  if(swan)f.oval(1.09,.007,0,.385,.441,.565,ink,-.28,20);
  for(const side of pairs) {
    if(swan)f.oval(.782,.067,.674*side,.62,.238,.182,ink,-.217,24,-.472*side);
    if(goose)f.oval(.014,-.33,.803*side,.842,.301,.143,pearl,-.34,24);
    f.oval(1.636,-.234,.413*side,.108,.041,.04,ink,-.179,14);
  }
  const head=f.finish(paint,kind+' head');
  // Paint the stripe into the cheek. A raised eye stripe looks like a
  // bar in profile and can leave the face altogether on a duckling.
  if(striped) {
    const {position:v,color:c}=head.geometry.attributes;
    const tone=new T.Color(),cap=new T.Color(young?0xb4782e:0x613f27);
    for(let i=0;i<58*33;i++){
      const x=v.getX(i),y=v.getY(i);
      const tuft=.017*sin(89*x+24*y);
      const stripe=(1-ease(Math.abs(y-.14+.041*x+tuft),.055,.163))*
        (1-ease(x,.37,.62))*ease(x,-1.21,-.684);
      tone.fromBufferAttribute(c,i).lerp(cap,ease(y+tuft,.49,.83));
      tone.multiplyScalar(1-.877*stripe).toArray(c.array,i*3);
    }
  }
  head.scale.setScalar(r);
  const lower=sculpt(T);
  lower.oval(length/2,-.085,0,length/2,.13,.436,swan?ink:bill,-.159,22);
  const jaw=lower.finish(paint,'Lower mandible');
  jaw.position.set(1.021,-.467,0);
  head.add(jaw);
  const eyePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.21});
  const eyes=pairs.map(side=>{
    const e=sculpt(T);
    e.oval(0,0,0,.16,.161,.098,0x201b18,0,24);
    e.oval(.008,.002,.032*side,.141,.14,.099,0x86572e,0,24);
    e.oval(.017,.006,.071*side,.117,.121,.081,0x100f14,0,20);
    e.oval(.047,.054,.144*side,.025,.026,.012,0xfffef6,0,12);
    const eye=e.finish(eyePaint,'Eye');
    eye.position.set(.382,.139,.932*side);
    eye.rotation.y=side*.239;
    head.add(eye);
    return eye;
  });
  return {head,eyes,jaw};
}

// The folded wing has overlapping flight feathers and shorter coverts.
// A light edge and exposed shafts break up the flat colour of the flank.
function wing(id,paint) {
  const swan=id===8,hen=id===9,drake=id===10,young=id===11;
  const color=species[id-8][4];
  const w=sculpt(T);
  for(const s of pairs) {
    w.oval(-.134,.156,.178*s,.426,.183,.122,color,-.205,32);
    if(young) {
      w.oval(-.22,.194,.25*s,.243,.131,.042,0xba7940,-.263,23);
      continue;
    }
    const edge=swan?0xfffaee:drake?0xb7aea2:hen?0xc18e56:0x9d8166;
    for(let j=0;j<8;j++){
      const x=-.149-j*.028, y=.116+j*.027, z=.289-.0042*(j-2.6)**2;
      const tip=swan?0xfff8ea:id===12?0x4c4036:j<2?0xffedc4:j<5?0x254172:0x66503e;
      w.oval(x,y,z*s,.249,.041,.034,tip,-.17-j*.011,16,.069*s);
      w.oval(x,y,(z+.033)*s,.125,.002,.002,edge,-.17-j*.011,12,.069*s);
    }
    for(let j=0;j<4;j++)for(let k=0;k<5-j;k++) {
      const x=.162-.017*j-.079*k,y=.118+.049*j+.024*k;
      const z=.295-.006*(k-3)**2-.007*(j-1)**2;
      const tint=swan?0xf0e8dc:hen?(k%2?0x71452e:0x846045):drake?0xa39786:color;
      w.oval(x,y,z*s,.115,.046,.034,edge,-.314,18,-.08*s);
      w.oval(x+.016,y+.006,(z+.006)*s,.105,.041,.034,tint,-.314,18,-.08*s);
    }
  }
  return w.finish(paint,'Folded wings');
}

function web(side,colour,paint) {
  const leg=sculpt(T),f=sculpt(T);
  leg.oval(-.031,-.082,0,.028,.114,.026,colour,-.37,18);
  for(const toe of [-1,0,1])f.oval(-.085,0,toe*.042,.099,.013,.047,colour,0,18,-.36*toe);
  const shin=leg.finish(paint,'Shank'),foot=f.finish(paint,'Webbed foot');
  shin.position.set(-.119,-.087,.135*side);
  foot.position.set(-.069,-.174,0);
  shin.add(foot);
  return {side,shin,foot};
}

export function waterfowl(root,id) {
  const [kind,coat,crown,,,r,rate]=species[id-8];
  const swan=id===8,goose=id===12,drake=id===10;
  const bird=sculpt(T);
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.74});
  bird.oval(-.041,.062,0,.552,.262,.28,coat,-.017,36);
  bird.oval(.292,.103,0,.246,.23,.239,drake?0x813e2a:coat,.34,32);
  bird.oval(-.524,.176,0,.196,.086,.121,goose?ink:swan?pearl:0x5e4330,-.298,28);
  for(const s of pairs)for(let j=0;j<4;j++)
    bird.oval(-.543,.223,.032*j*s,.162-.023*j,.041,.036,swan?pearl:goose?ink:0x79543b,-.33,18);
  const hull=bird.finish(paint,kind),wingPair=wing(id,paint);
  const {head,jaw,eyes}=face(id,paint);
  const n=sculpt(T);
  if(swan)n.neck([[.251,.078,.185],[.386,.277,.123],[.39,.436,.08],[.327,.647,.069],
    [.304,.831,.067],[.362,.94,.07],[.456,.966,.069]],crown,26);
  else if(goose)n.neck([[.275,.147,.172],[.397,.316,.125],[.411,.519,.081],
    [.396,.73,.077],[.427,.846,.094],[.473,.867,.09]],crown,26);
  else n.neck([[.245,.14,.18],[.307,.213,.167],[.346,.285,.16],[.355,.348,.148],[.357,.397,.138],[.375,.49,.127]],crown,24);

  const neck=n.finish(paint,'Neck');
  const top=new T.Vector3(swan?.456:goose?.473:.375,swan?.966:goose?.867:.49,0);
  const p=neck.geometry.attributes.position,rest=p.array.slice();
  if(drake) {
    const c=neck.geometry.attributes.color;
    const collar=new T.Color(pearl);
    for(let i=0;i<p.count;i++)if(i>=8*24&&i<10*24)
      collar.toArray(c.array,3*i);
  }
  p.setUsage(T.DynamicDrawUsage);
  const feet=pairs.map(s=>web(s,swan||goose?0x343035:0xcb742d,paint));
  hull.add(wingPair,neck,head,...feet.map(f=>f.shin));
  root.add(hull);
  const q=new T.Quaternion(),origin=new T.Vector3(.291,.168,0);
  const turn=new T.Euler(),v=new T.Vector3();
  const offset=.28*sin(id);
  return t=>{
    // Ease both reversals within the stroke so the paddles repeat after
    // 2π/rate even while the bird looks around and follows the swell.
    const stroke=rate*t+offset,phase=stroke-.05*sin(2*stroke);
    const scan=sin(.97*t+id*.37),look=.316*scan+.146*cos(1.59*t);
    const dip=ease(-sin(1.217*t+id),.47,.98),bow=(swan?.23:goose?.196:.153)*dip;
    // The study tracks the mean swimming speed. Each push adds a small
    // surge along the heading, with peak speed 15° after mid-stroke.
    const heading=-.19+.196*sin((.69+.04*(id-8))*t+id*1.31),surge=-.012*sin(2*phase-PI/6);
    hull.rotation.set(.046*sin(phase),heading,.022*cos(phase*2),'YXZ');
    hull.position.set(surge*cos(heading),.008*cos(phase*2)+.004*cos(2.46*t),-surge*sin(heading));
    wingPair.rotation.z=.009*sin(phase*2)-.015*dip;
    for(const {side,shin,foot} of feet){
      const a=phase+(side<0?PI:0);
      shin.rotation.z=-.144+.621*cos(a);
      // Open over the last third of recovery and feather near the end
      // of the drive. Set pitch in hull space so the shank never rolls
      // the toes up through the ankle as it swings aft.
      const open=ease(sin(a+PI/6),-.45,.45);
      foot.rotation.z=.10+1.11*open-shin.rotation.z;
      foot.scale.z=.55+.45*open;
    }
    // Turn the upper neck with the head. Transform each rest ring just
    // once and keep the base seated inside the breast at full extension.
    const pitch=-bow+.024*cos(phase),yaw=look*.64;
    for(let i=0;i<p.count;i++){
      v.fromArray(rest,3*i);
      const w=ease(v.y,.178,top.y-r*.54);
      q.setFromEuler(turn.set(0,yaw*w,pitch*w,'YXZ'));
      v.sub(origin).applyQuaternion(q).add(origin);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    p.needsUpdate=true;neck.geometry.computeVertexNormals();
    q.setFromEuler(turn.set(0,yaw,pitch,'YXZ'));
    head.position.copy(top).sub(origin).applyQuaternion(q).add(origin);
    // Stabilize the eye line against paddle roll and pitch in the
    // forward frame. Keep the hull heading and deliberate feeding bow.
    q.setFromEuler(turn.set(.84*hull.rotation.x,0,.84*hull.rotation.z,'YXZ')).invert();
    head.rotation.set(.009*scan,look*1.46,-.073-.19*dip+.012*cos(phase-.37),'YXZ');
    head.quaternion.premultiply(q);
    jaw.rotation.z=-.088*Math.max(0,sin(t*2.93+.67*id))**14*(.2+.8*dip);
    const blink=Math.max(0,cos(1.98*t+id+.21*sin(.89*t+id)))**166;
    for(const eye of eyes)eye.scale.y=1-.948*blink;
  };
}
