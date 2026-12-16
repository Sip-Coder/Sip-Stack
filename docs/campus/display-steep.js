// Steep guild teaching models, in tabletop coordinates.
const {PI,sin,cos,sqrt}=Math;
const enamel=0x10443f, graphite=0x202829, cream=0xffecc4;

export function steepDisplay(d,id){
  if(id==='coffee')roaster(d);
  if(id==='tea')witheringRack(d);
  if(id==='kombucha')fermentationJar(d);
}

// Relief above the sample bed. Two convex lobes flank the center crease.
function beans(T,mesh){
  const positions=[],indices=[];
  for(let j=0;j<=5;j++){
    const u=cos(j*PI/5),r=sin(j*PI/5);
    for(const [v,h] of [[-1,0],[-.52,1],[0,.3],[.52,1],[1,0]]){
      positions.push(-u*.018,h*r*.011,(v*r+.14*sin(PI*u))*.011);
    }
    if(j)for(let i=j*5-5;i<j*5-1;i++)indices.push(i,i+1,i+5,i+1,i+6,i+5);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setIndex(indices);g.computeVertexNormals();
  return (x,y,z,c,angle)=>mesh(g,x,y,z,c,angle);
}

function roaster({T,mesh,metal,glass,wood,box,tube,disc,rod,ring,pipe,lathe,ball,gauge,shadow,label}){
  const brass=metal(0xd59b48),copper=metal(0xb46536),steel=metal(0xafbfbd);
  const walnut=wood(0x71341c),dark=metal(0x384547),x=-.196;
  const bean=beans(T,mesh);
  shadow(-.044,-.079,.64,.343);
  shadow(x,.221,.26,.204);
  // Plinth, ventilated cabinet and horizontal drum.
  for(const u of [-.412,.02,.32])for(const v of [-.303,.039])
    tube(u,.022,v,.035,.044,graphite,10);
  box(-.048,.059,-.133,.836,.054,.42,dark);
  box(x,.246,-.137,.439,.334,.384,enamel);
  for(const side of [-1,1])for(let i=0;i<6;i++)
    box(x+side*.221,.139+i*.022,-.141,.006,.009,.226,graphite);
  disc(x,.461,-.14,.233,.393,enamel,40);
  for(const z of [-.325,.047])disc(x,.461,z,.239,.026,brass,40);
  disc(x,.461,.065,.224,.024,dark,40);
  disc(x,.461,.078,.195,.012,graphite,40);
  for(let i=0;i<14;i++){
    const a=i*PI/7;
    disc(x+.209*sin(a),.461+.209*cos(a),.084,.01,.015,steel,6);
  }
  // The hopper lip turns back over a hollow cone. A sliding charge gate
  // is distinct from the lever on the lower discharge flap.
  tube(x,.686,-.132,.086,.087,brass);
  lathe(x,.719,-.132,[[.082,0],[.082,.022],[.218,.204],[.218,.22],
    [.209,.22],[.209,.205],[.075,.026],[.075,0]],copper,36);
  ring(x,.939,-.132,.214,.009,brass,'y',36);
  tube(x,.723,-.132,.076,.011,graphite);
  box(x,.714,-.099,.209,.02,.238,dark);
  rod([x,.714,.02],[x,.714,.114],.01,brass);
  rod([x,.714,.114],[x,.714,.218],.021,walnut);
  gauge(x-.078,.55,.085,.064,'roast');
  disc(x+.076,.547,.104,.037,.052,brass);
  disc(x+.076,.547,.158,.014,.072,steel);
  disc(x+.076,.547,.237,.024,.087,walnut);
  disc(x+.076,.547,.282,.025,.011,brass);
  disc(x,.439,.095,.064,.028,brass);
  disc(x,.439,.111,.052,.012,0x201616);
  for(let j=0;j<7;j++)
    ball(x+.012*(j-3),.425+.008*sin(j*4),.118,.008,.011,.004,j%2?0x985834:0x704431,6,0,0,j);
  disc(x,.439,.127,.048,.004,glass(0xa2ccca));
  ring(x,.439,.128,.052,.005,steel,'z',20,5);
  box(x,.326,.097,.197,.078,.027,brass);
  rod([x-.115,.36,.12],[x+.113,.36,.12],.012,steel);
  rod([x+.109,.36,.12],[x+.18,.418,.147],.009,brass);
  rod([x+.18,.418,.147],[x+.25,.475,.174],.018,walnut);
  box(x,.268,.136,.192,.012,.118,steel,0,.36);
  for(const side of [-1,1])box(x+.093*side,.282,.136,.009,.036,.118,steel,0,.36);
  // Separate cooling pan below the chute, with a sweep arm and paddles.
  const z=.215;
  tube(x,.052,z,.143,.104,enamel);
  tube(x,.106,z,.192,.083,steel,32);
  tube(x,.151,z,.19,.016,0x452315,32);
  ring(x,.155,z,.19,.009,brass,'y',32);
  for(let j=0;j<45;j++){
    const a=2.4*j,r=.023*sqrt(j+1);
    bean(x+r*sin(a),.158,z+r*cos(a),j%3?0x69381d:0x854c27,a*2);
  }
  tube(x,.176,z,.027,.054,dark,12);
  tube(x,.207,z,.018,.011,brass,12);
  for(let j=0;j<3;j++){
    const a=2*PI*j/3+.36;
    rod([x,.193,z],[x+.173*sin(a),.193,z+.173*cos(a)],.007,steel);
    for(const r of [.076,.146])box(x+r*sin(a),.18,z+r*cos(a),.008,.037,.054,brass,a+.29);
  }

  // Exhaust duct entering the side of a cyclone, with a removable chaff cup.
  const cx=.204,cz=-.166;
  for(const s of [-1,1]){
    box(cx+s*.14,.312,cz,.021,.466,.042,dark);
    box(cx+s*.132,.516,cz,.046,.037,.058,steel);
  }
  tube(cx,.151,cz,.084,.131,dark);
  tube(cx,.216,cz,.087,.018,brass);
  lathe(cx,.221,cz,[[.047,0],[.047,.048],[.123,.27],[.127,.294],[.127,.477]],enamel);
  for(const h of [.516,.693])tube(cx,h,cz,.133,.02,brass);
  tube(cx,.757,cz,.058,.122,dark);
  ring(cx,.821,cz,.057,.007,steel,'y',20,5);
  tube(cx,.819,cz,.05,.001,graphite,20);
  pipe([[x+.171,.566,-.217],[.016,.629,-.235],[.09,.641,-.235],[.156,.641,-.235]],.038,copper,10);
  // Green input sample beside the roasted batch in the cooling pan.
  shadow(.492,.146,.197,.188);
  lathe(.492,0,.146,[[.106,0],[.107,.022],[.159,.093],[.16,.113],[.147,.113],[.142,.084]],walnut,24);
  lathe(.492,0,.146,[[.142,.082],[.142,.097],[0,.119]],0x787546,24);
  for(let i=0;i<42;i++){
    const a=i*2.4,r=.0192*sqrt(i);
    bean(.492+r*sin(a),.096+.022*(1-r/.142),.146+r*cos(a),i%3?0xacaa75:0x938e58,a*3);
  }
  box(.492,.046,.334,.235,.092,.027,walnut);
  label(.492,.046,.35,.222,.077,['Green coffee'], '#efe2bd','#3b3424');
}

// One folded blade with a raised midrib. The tip curls away from the rack.
function blade(T,length,width,lift){
  const pos=[],indices=[];
  for(let j=0;j<=6;j++){
    const t=j/6,bow=sin(t*PI),r=.0003+width*bow*(1.1-.25*t);
    const z=(t-.5)*length,y=lift*t*t+.008*bow;
    pos.push(-r,y-.007*bow,z,0,y,z,r,y-.004*bow,z);
    if(j)for(const i of [3*j-3,3*j-2])indices.push(i,i+3,i+1,i+1,i+3,i+4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
function witheringRack({T,metal,wood,box,rod,mesh,ring,tube,lathe,disc,label,shadow}){
  const oak=wood(0xa76334),bamboo=wood(0xd6a260),dark=wood(0x713f23),brass=metal(0xbc873c);
  const x=-.16;
  shadow(x,0,.529,.415);
  // Stiles sit outside the trays so the front edges can pull forward.
  for(const side of [-1,1]){
    const u=x+side*.476;
    for(const z of [-.278,.206]){
      box(u,.397,z,.039,.794,.041,dark);
      for(const y of [.039,.775])box(u,y,z,.044,.044,.046,brass);
    }
    for(const y of [.063,.343,.623,.766])box(u,y,-.036,.037,.037,.526,oak);
    rod([u,.077,-.278],[u,.758,.206],.008,brass,6);
  }
  for(const y of [.063,.766])box(x,y,-.278,.926,.041,.04,dark);
  const leaves=[blade(T,.124,.025,.018),blade(T,.097,.02,.034),blade(T,.108,.024,.013)];
  // Open lattice floors let air pass through the thin layer of shoots.
  for(let i=0;i<3;i++){
    const y=.115+i*.28,z=.081-i*.08;
    for(const side of [-1,1]){
      box(x+side*.45,y-.045,-.037,.067,.031,.579,dark);
      box(x+side*.436,y,z,.024,.062,.55,oak);
      box(x,y,z+side*.284,.896,.062,.021,oak);
      box(x,y+.031,z+side*.284,.9,.007,.023,bamboo);
      for(const s of [-1,1])disc(x+s*.411,y,z+side*.296,.009,.006,brass,8);
      rod([x+side*.071,y,z+.294],[x+side*.071,y,z+.326],.007,brass,8);
    }
    rod([x-.077,y,z+.326],[x+.077,y,z+.326],.012,dark);
    for(let j=-20;j<=20;j++)box(x+j*.021,y-.011,z,.011,.003,.55,bamboo);
    for(let j=-12;j<=12;j++)box(x,y-.008,z+j*.022,.851,.003,.01,bamboo);
    for(let j=0;j<72;j++){
      const n=i*72+j,a=cos(n*n*3.179)*PI;
      const u=x+(j%9-4)*.088+.014*cos(n*23.347);
      const v=z+(Math.floor(j/9)-3.5)*.055+.012*sin(n*5.679);
      mesh(leaves[n%3],u,y-.005+(j%2)*.005,v,[0x4f7a25,0x6e9137,0x386732,0x86a541,0x486b24][n%5],a);
    }
  }
  // Raised paper labels and lid seams on a tea caddy beside the rack.
  const u=.52;
  shadow(u,-.094,.17,.205);
  box(u,.215,-.094,.259,.43,.259,enamel);
  for(const y of [.019,.414])box(u,y,-.094,.267,.024,.267,brass);
  tube(u,.446,-.094,.104,.041,dark);
  tube(u,.484,-.094,.113,.044,enamel);
  ring(u,.498,-.094,.111,.005,brass);
  label(u,.251,.039,.204,.154,['Black tea','Loose leaf'],'#f2e4bd','#264432');
  shadow(u,.238,.17,.158);
  lathe(u,0,.238,[[.069,0],[.069,.017],[.127,.095],[.129,.131],[.121,.132],[.117,.094]],cream);
  tube(u,.106,.238,.118,.008,0x8b4620);
  ring(u,.131,.238,.126,.005,enamel);
}

// The binding gathers the cover at the neck. Pleats widen towards the hem.
function cover(T,rows){
  const positions=[],indices=[],n=90;
  for(const [j,[radius,height,pleat]] of rows.entries())for(let i=0;i<n;i++){
    const a=i*2*PI/n;
    const r=radius+pleat*(cos(a*14)+.37*sin(a*22)+.21*cos(a*7));
    positions.push(r*sin(a),height+pleat*.61*sin(a*9),r*cos(a));
    if(j){
      const p=(j-1)*n+i,q=(j-1)*n+(i+1)%n;
      indices.push(p,q,p+n,q,q+n,p+n);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

function fermentationJar({T,metal,glass,wood,box,tube,ring,pipe,lathe,ball,mesh,shadow,label}){
  const pane=glass(0xc8f4e7),edge=glass(0x8bccc1),tea=0xbf631e;
  const band=0x9d3441,steel=metal(0xaac0bc);
  shadow(0,0,.358,.355);
  // Opaque contents and a separate glass shell with a thick, rounded heel.
  lathe(0,0,0,[[.21,.001],[.248,.002],[.273,.012],[.281,.036],[.281,.527],
    [.28,.579],[.271,.606],[.237,.648],[.228,.669],[.228,.759]],pane,44);
  ring(0,.028,0,.265,.013,edge,'y',40);
  lathe(0,0,0,[[0,.028],[.238,.029],[.26,.043],[.263,.064],[.263,.487],[0,.487]],tea,40);
  // An irregular pale film rests at the liquid surface below the headspace.
  lathe(0,0,0,[[.25,.48],[.262,.486],[.263,.499],[.253,.513],[0,.513]],0xf0c27b,40);
  for(let i=0;i<25;i++){
    const a=2*PI*i/25;
    ball(.229*sin(a),.501+.003*sin(i*3),.229*cos(a),.038,.013+.003*cos(i),.031,
      i%3?0xf0c27b:0xe7b76e,8,a);
  }
  for(let i=0;i<36;i++){
    const a=i*2.399,r=.003+(i%4)*.0016;
    ball(.262*sin(a),.135+.326*Math.abs(sin(i*3.61)),.262*cos(a),r,r,r,0xf7b556,6);
  }
  // Secured breathable cloth, open to the air through the weave.
  mesh(cover(T,[[.295,.59,.017],[.271,.62,.013],[.236,.687,.003],
    [.24,.72,.001],[.248,.747,.002],[.244,.766,.001],[.231,.772,0],[.121,.769,0],[0,.768,0]]),
    0,0,0,0xf2dfb6);
  mesh(cover(T,[[.297,.589,.017],[.29,.599,.016]]),0,0,0,band);
  for(const y of [.687,.699])ring(0,y,0,.24,.008,band,'y',44);
  for(const s of [-1,1]){
    pipe([[0,.694,.243],[s*.078,.728,.25],[s*.093,.695,.251],
      [s*.057,.688,.25],[0,.694,.246]],.007,band,15,6);
    pipe([[0,.694,.251],[s*.04,.633,.283],[s*.056,.57,.304]],.007,band,9,6);
  }
  ball(0,.694,.251,.017,.013,.015,band,10);
  // Reference tag at the base and a graduated starter jug with a loop handle.
  box(0,.067,.33,.36,.134,.035,wood(0x723c27));
  label(0,.069,.35,.339,.119,['Kombucha','Tea culture']);
  const x=-.469,z=.005;
  shadow(x,z,.156,.176);
  lathe(x,0,z,[[.098,.001],[.116,.012],[.127,.331],[.132,.358]],pane,28);
  ring(x,.357,z,.131,.005,edge,'y',24,5);
  tube(x,.099,z,.108,.174,0xb4531c,28);
  pipe([[x-.118,.297,z],[x-.193,.268,z],[x-.192,.129,z],[x-.11,.091,z]],.013,edge,16);
  for(let i=0;i<8;i++)box(x,.062+.034*i,.124+i*.001,.041+(i%2)*.033,.005,.005,enamel);
  // Support the meter on a clamp stand above a separate sample beaker.
  const u=.478;
  shadow(u,-.149,.146,.124);
  tube(u,.015,-.149,.104,.03,graphite);
  tube(u,.293,-.149,.012,.547,steel,10);
  tube(u,.445,-.149,.024,.057,graphite,12);
  box(u,.446,-.07,.026,.026,.162,steel);
  box(u,.445,.051,.155,.024,.1,graphite);
  shadow(u,.05,.165,.176);
  lathe(u,0,.05,[[.104,.001],[.116,.007],[.119,.242]],pane,24);
  ring(u,.24,.05,.118,.005,edge,'y',24);
  tube(u,.065,.05,.106,.097,0xd88a32);
  tube(u,.196,.05,.034,.25,graphite,16);
  tube(u,.308,.05,.045,.034,steel,16);
  box(u,.449,.05,.14,.256,.091,enamel);
  label(u,.497,.099,.115,.095,['pH'],'#d6dfb9','#112d27');
  for(const s of [-1,1])ball(u+s*.029,.389,.097,.016,.016,.007,s===1?cream:band,8);
}
