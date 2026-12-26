import {orchard,rindUV} from './orchard.js';
import {spices} from './spice-samples.js';
import {hopCones} from './hops.js';

// A demonstration alembic, as seen on both approaches to Vineyard Hill.
// The worm sits inside the copper tub. Its upper turns are visible from above.
const {PI,sin,cos}=Math;
function alembic(d,k,s,Y){
  const {metal,glass,wood,lathe,tube,pipe,rod,ring,ball,shadow}=d;
  const copper=metal(0xd47843),warm=metal(0xb95c33),seam=metal(0x914126);
  const brass=metal(0xdaa54c),iron=metal(0x41433d),tin=metal(0xa88d73);
  const x=-.238,z=-.015;
  shadow(x,z,.427,.405);
  // Flared foot and raised, rounded belly with a folded joint at the equator.
  lathe(x,0,z,[[.166,.001],[.224,.001],[.229,.006],[.229,.026],[.215,.037],[.205,.058],[.199,.097]],iron,44);
  ring(x,.023,z,.225,.005,brass);
  lathe(x,0,z,[[0,.048],[.174,.048],[.203,.055],[.231,.071],[.264,.104],[.293,.15],
    [.309,.202],[.314,.253],[.31,.296],[.301,.336],[.28,.376],[.255,.403],[.222,.428],
    [.179,.45],[.158,.465],[.154,.482],[.154,.518],[0,.518]],copper,56);
  for(const [y,r,w,c] of [[.241,.314,.006,seam],[.25,.315,.004,warm],[.481,.157,.009,brass],
    [.502,.162,.012,copper],[.517,.165,.005,seam]])ring(x,y,z,r,w,c,'y',48);
  for(const side of [-1,1]){
    // Brass bail handles mounted on pairs of riveted ears.
    const u=x+.292*side;
    for(const sign of [-1,1]){
      ball(u,.309,z+sign*.057,.025,.042,.031,brass);
      for(const y of [.293,.323])ball(x+.315*side,y,z+sign*.057,.007,.008,.008,iron,8);
    }
    pipe([[u,.313,z-.057],[u+side*.065,.334,z-.071],[u+side*.082,.348,z],
      [u+side*.065,.334,z+.071],[u,.313,z+.057]],.012,brass,20,8);
  }
  // Onion dome and tapered throat transition into the arched neck.
  lathe(x,0,z,[[.16,.506],[.163,.525],[.166,.541],[.181,.562],[.19,.59],
    [.19,.612],[.178,.645],[.151,.672],[.114,.696],[.074,.721],[.054,.742],
    [.047,.761],[.045,.805]],copper,48);
  ring(x,.536,z,.165,.005,warm,'y',48);
  ring(x,.785,z,.046,.006,brass);
  const cx=.423,cz=-.068;
  pipe([[x,.78,z],[x+.011,.85,z],[x+.058,.91,z],[x+.129,.936,z],[x+.223,.931,z],
    [.072,.911,-.026],[.172,.887,-.038]],.043,copper,32,18);
  rod([.165,.889,-.037],[.198,.881,-.041],.049,brass,24);
  rod([.182,.885,-.039],[.19,.883,-.04],.051,seam,22);
  pipe([[.19,.882,-.04],[.286,.857,-.054],[cx-.069,.823,cz],[cx-.04,.781,cz],
    [cx-.04,.736,cz]],.029,copper,22,14);
  tube(cx-.04,.727,cz,.037,.042,brass,20);
  // Raised open bucket, rolled lip, visible water line and submerged worm.
  shadow(cx,cz,.278,.26);
  for(let i=0;i<3;i++){
    const a=i*2*PI/3+PI/3,u=.151*cos(a),v=.151*sin(a);
    rod([cx+1.2*u,.014,cz+1.2*v],[cx+u,.247,cz+v],.016,iron);
    tube(cx+1.2*u,.012,cz+1.2*v,.029,.022,brass,14);
  }
  lathe(cx,0,cz,[[0,.193],[.153,.193],[.16,.201],[.162,.225],[.184,.632],[.182,.641],
    [.173,.641],[.169,.63],[.149,.222],[0,.222]],warm,44);
  for(const [y,r,w,c] of [[.205,.16,.009,iron],[.228,.162,.006,brass],[.59,.182,.005,brass],
    [.635,.18,.009,copper]])ring(cx,y,cz,r,w,c,'y',44);
  tube(cx,.224,cz,.147,.005,0x204a4a,32);
  tube(cx,.582,cz,.167,.015,glass(0x87dadb),40);
  const coil=[[cx-.04,.719,cz],[cx-.04,.656,cz],[cx-.079,.632,cz-.042]];
  for(let j=0;j<=64;j++){
    const a=PI*1.19-j*PI/8;
    coil.push([cx+.122*cos(a),.62-j*.0045,cz+.122*sin(a)]);
  }
  coil.push([cx-.121,.309,cz+.012],[cx-.086,.285,cz+.082],[cx-.016,.26,cz+.114],
    [cx,.257,cz+.135]);
  pipe(coil,.013,copper,116,8);
  // Two water connections on the side, separate from the product outlet.
  for(const side of [-1,1]){
    const y=side===1?.553:.285;
    rod([cx+.14,y,cz],[cx+.22,y,cz],.014,brass);
    for(const offset of [.188,.211])rod([cx+offset,y,cz],[cx+offset+.009,y,cz],.019,brass,12);
  }
  const rx=.61,rz=.183;
  pipe([[cx,.257,cz+.135],[cx,.253,cz+.186],[cx+.076,.25,cz+.224],
    [rx-.033,.243,rz],[rx,.226,rz],[rx,.196,rz]],.012,copper,22,10);
  rod([cx,.255,cz+.153],[cx,.255,cz+.181],.025,brass,14);
  shadow(rx,rz,.11,.11);
  lathe(rx,0,rz,[[0,.005],[.08,.005],[.089,.012],[.088,.036],[.077,.089],
    [.04,.121],[.036,.159],[.04,.166],[.041,.174],[.032,.174],[.031,.123]],glass(0xbcf6ee),28);
  ring(rx,.17,rz,.038,.005,tin,'y',24);
  tube(rx,.033,rz,.079,.046,glass(0xbadccb),24);
  // Companion tray of juniper berries and citrus peel.
  const u=-.516,v=.267;
  shadow(u,v,.183,.149);
  lathe(u,0,v,[[0,.002],[.099,.002],[.125,.046],[.122,.055],[.112,.052],[.09,.024],[0,.024]],wood(0x66351c),26);
  shadow(u,v,.103,.103,.025);
  spices(k).tray('juniper',s.x+u,Y+.024,s.z+v,.36);
  // A pared ribbon of zest has a broad coloured rind and pale inner pith.
  const peel=new d.T.BoxGeometry(1,1,1,36,1,1);
  const pos=peel.attributes.position;
  for(const [offset,shade] of [[0,0xffa115],[-.003,0xffe8af]]){
    const ribbon=peel.clone();
    for(let i=0;i<pos.count;i++){
      const t=pos.getX(i)+.5,a=9*t-.9;
      const r=.059-.019*t+offset+.003*pos.getZ(i)+.004*cos(2*a);
      const h=.094+.067*t+.006*sin(2*a)+pos.getY(i)*(.026+.005*cos(4*a));
      ribbon.attributes.position.setXYZ(i,r*sin(a),h,r*cos(a));
    }
    ribbon.computeVertexNormals();
    if(offset===0){
      const colors=new Float32Array(pos.count*3),ink=new d.T.Color(shade);
      for(let i=0;i<pos.count;i++){
        ink.toArray(colors,i*3);
        ribbon.attributes.uv.setXY(i,pos.getX(i)+.5,.5+pos.getY(i)*.14);
      }
      rindUV(ribbon);
      ribbon.setAttribute('color',new d.T.BufferAttribute(colors,3));
      k.mesh(ribbon,orchard(k).material,s.x+u,Y,s.z+v);
    }else d.mesh(ribbon,u,0,v,shade);
  }
}
// Horizontal cooperage sample. The clearances between each stave follow
// the bilge, including where the six tapered hoops cross the joints.
function barrel(d){
  const {T,metal,wood,glass,box,mesh,lathe,ring,disc,ball,tube,shadow}=d;
  const x=-.106,y=.461,iron=metal(0x666c6d),oak=wood(0x8d5029);
  const radius=z=>.353-.067*(z/.397)**2;
  shadow(x,0,.52,.435);
  for(const z of [-.24,.24]){
    box(x,.045,z,.897,.09,.102,oak);
    for(const side of [-1,1]){
      box(x+side*.299,.175,z,.222,.16,.098,wood(0xb87c46),0,0,side*.62);
      disc(x+side*.327,.18,z+.048,.017,.01,iron,8);
    }
  }
  // Each arc strip has its own edge so adjacent staves keep distinct facets.
  const colors=[0x995128,0xb77339,0xbf834c,0xac6632,0xa95926,0xc48240];
  lathe(x,y,0,Array.from({length:11},(_,j)=>[radius(j*.0794-.397)-.006,j*.0794-.397]),0x40220f,48,0,PI/2);
  for(let i=0;i<30;i++){
    const p=[],indices=[];
    for(let j=0;j<=12;j++){
      const z=.794*(j/12-.5),r=radius(z);
      for(const a of [(i+.018)*PI/15,(i+.982)*PI/15])p.push(r*sin(a),r*cos(a),z);
      const u=2*j;
      if(j)indices.push(u-2,u,u-1,u-1,u,u+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);
    mesh(g,x,y,0,wood(colors[i%6]));
  }
  for(const side of [-1,1]){
    for(const offset of [.117,.258,.36]){
      const z=offset*side;
      const profile=[-.021,-.019,.019,.021].map(t=>[radius(z+t)+(Math.abs(t)>.02?.002:.008),z+t]);
      lathe(x,y,0,profile,iron,48,0,PI/2);
      for(const dz of [-.009,.009]){
        const a=side*(1.1+offset*3.8),r=radius(z+dz)+.008;
        ball(x+r*cos(a),y+r*sin(a),z+dz,.007,.007,.007,metal(0xadb7b4),8);
      }
    }
    const end=side*.397;
    // Rounded chimes frame a recessed head of joined oak boards.
    ring(x,y,end,.271,.016,wood(0xba753d),'z',44,8);
    disc(x,y,end*.91,.267,.014,0x633315,40);
    for(let i=-3;i<=3;i++){
      const path=[];
      for(const sign of [-1,1])for(let j=-3;j<=3;j++){
        const h=.073*(i+.48*j*sign/3);
        path.push(new T.Vector2(sign*Math.sqrt(.26**2-h*h),h));
      }
      mesh(new T.ShapeGeometry(new T.Shape(path)),x,y,side*.373,wood(i%2?0xc78749:0xce9557));
    }
    ring(x,y,.377*side,.217,.0027,0x794729,'z',40);
    ring(x,y,.377*side,.208,.0017,0x794729,'z',40);
    for(let row=0;row<4;row++)for(let j=0;j<4-row;j++)
      disc(x+(j-(3-row)/2)*.047,y+.046-row*.044,side*.377,.021,.005,0x72361b,10);
    box(x+.01,y+.096,side*.377,.012,.069,.005,0x72361b,0,0,-.33);
    ball(x-.025,y+.101,side*.377,.04,.014,.004,0x72361b,10,0,0,-.42);
  }
  tube(x,y+.348,0,.052,.014,0x472519);
  tube(x,y+.36,0,.044,.028,wood(0xd8aa68));
  // Bottle and a tulip-shaped tasting glass give a second scale cue.
  const u=.508;
  shadow(u,-.142,.172,.195);
  lathe(u,0,-.142,[[0,0],[.116,0],[.126,.018],[.127,.411],[.124,.454],[.11,.492],[.06,.536],
    [.044,.563],[.04,.762],[0,.762]],metal(0x123025),28);
  tube(u,.236,-.142,.128,.176,0xffe4b4,32);
  for(const v of [.164,.308])ring(u,v,-.142,.127,.004,0x783143,'y',28);
  for(const side of [-1,1]){
    const mark=-.142+side*.129;
    for(let row=0;row<3;row++)for(let i=0;i<3-row;i++)
      disc(u+(i-1+row/2)*.021,.253-row*.019,mark,.009,.005,0x75233b,10);
    ball(u-.008,.274,mark,.019,.006,.004,0x355439,8,0,0,-.31);
  }
  for(const y of [.181,.292])ring(u,y,-.142,.128,.0017,metal(0xba944b),'y',28);
  tube(u,.704,-.142,.044,.124,0x6d1427);
  for(const y of [.65,.718,.736])ring(u,y,-.142,.044,.002,metal(0xd8a449),'y',20);
  tube(u,.751,-.142,.051,.029,metal(0xab5240));
  const v=.024;
  const glassX=-.561;
  shadow(glassX,v,.127,.134);
  lathe(glassX,0,v,[[0,0],[.094,0],[.094,.008],[.024,.016],[.008,.027],[.008,.152],
    [.018,.17],[.069,.19],[.094,.225],[.099,.271],[.087,.348],[.075,.377]],glass(0xc1edfa),32);
  lathe(glassX,0,v,[[0,.182],[.064,.196],[.09,.228],[.094,.268],[0,.268]],0x7e1733,28);
  ring(glassX,.377,v,.075,.0028,0xb3c9cd,'y',32);
}

function kettle(d,k,s,Y){
  const {metal,wood,lathe,tube,pipe,rod,ring,ball,box,shadow,disc,gauge}=d;
  const copper=metal(0xca713d),brass=metal(0xd8a455),steel=metal(0xb1bdc0);
  const dark=0x1a2e2b,x=.076,z=-.024;
  shadow(x,z,.447,.404);
  for(const side of [-1,1])for(const sign of [-1,1]){
    const u=x+.197*side,v=z+.145*sign;
    tube(u,.112,v,.027,.205,steel,14);
    tube(u,.014,v,.048,.023,dark,18);
    tube(u,.168,v,.037,.072,brass,16);
  }
  lathe(x,0,z,[[0,.125],[.183,.14],[.27,.164],[.309,.185],[.328,.221],[.329,.561],[.323,.598],
    [.306,.633],[.262,.686],[.194,.727],[.119,.763],[.085,.793],[.078,.824],[.078,.969],
    [.071,.969],[.069,.817]],copper,52);
  for(const [y,r,w,c] of [[.203,.322,.008,brass],[.535,.33,.007,brass],[.562,.33,.005,copper],
    [.812,.081,.008,brass],[.856,.079,.005,brass],[.96,.084,.006,brass]])ring(x,y,z,r,w,c,'y',44);
  tube(x,.888,z,.071,.01,dark);
  // Inspection hatch set into the slope of the copper hood.
  const a=.82,at=t=>[x,.69+t*sin(a),z+.234+t*cos(a)];
  rod(at(-.071),at(.021),.117,copper,36);
  rod(at(.021),at(.035),.124,steel,36);
  rod(at(.035),at(.039),.101,dark,36);
  rod(at(.039),at(.045),.094,metal(0x2b4044),32);
  for(let i=0;i<10;i++){
    const t=i*PI/5,[u,v,w]=at(.036);
    ball(u+.113*cos(t),v+.113*cos(a)*sin(t),w-.113*sin(a)*sin(t),.007,.007,.007,brass,8);
  }
  rod([x-.149,.759,.164],[x+.149,.759,.164],.014,steel);
  for(const dir of [-1,1])box(x+dir*.104,.728,.18,.032,.087,.035,brass,0,-a);
  // Dial, guarded level tube, and separate sample valve.
  rod([x,.401,.284],[x,.401,.337],.028,brass);
  gauge(x,.401,.334,.071,'kettle');
  for(const side of [-1,1]){
    const X=x+side*.344;
    for(const h of [.241,.53])rod([x+side*.284,h,z],[X+side*.042,h,z],.025,steel);
    if(side<0){
      tube(X+.021,.396,z,.015,.273,0x589092);
      tube(X+.021,.333,z,.016,.147,0xa74b10);
      for(const dz of [-.023,.023])tube(X-.008,.391,z+dz,.005,.29,steel,10);
    }else{
      tube(X+.03,.386,z,.017,.292,wood(0x60351e));
    }
  }
  for(const side of [-1,1]){
    const sign=side*.109;
    rod([x,.242,z+side*.288],[x,.242,z+side*.368],.019,steel);
    disc(x,.242,z+side*.371,.032,.024,brass);
    tube(x,.246,z+side*.379,.023,.11,brass,14);
    rod([x,.306,z+side*.379],[x+sign,.306,z+side*.379],.012,dark);
    pipe([[x,.198,z+side*.379],[x,.156,z+side*.379],[x+.023,.135,z+side*.379]],.014,steel,8);
  }
  const u=-.47,v=.17;
  shadow(u,v,.208,.212);
  lathe(u,0,v,[[0,.005],[.113,.005],[.152,.042],[.176,.112],[.168,.116],[.142,.076],[0,.075]],wood(0x925530),28);
  const cone=hopCones(k,.19,true);
  for(let j=0;j<6;j++){
    const a=j*2.4,rad=j===5?0:.094;
    cone(s.x+u+rad*sin(a),Y+.131+(j===5?.085:0),s.z+v+rad*cos(a),a,1.1,.34);
  }
}

export function caskDisplay(d,id,k,s,Y){
  if(id==='spirits')alembic(d,k,s,Y);
  if(id==='wine')barrel(d);
  if(id==='beer')kettle(d,k,s,Y);
}
