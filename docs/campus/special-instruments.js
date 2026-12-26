// Geometry and marker coordinates share the turntable's local Y-up frame.
// Keep the generated Sip Equip inventory intact, including the order and IDs.
const scopeParts=[
  ['Binocular eyepieces','Each black barrel ends in a recessed lens. The two angled tubes meet at the viewing head.',[.19,2.91,.78]],
  ['Objective turret','The silver nosepiece carries several short lens barrels. A coloured band circles each objective.',[.277,1.56,.166]],
  ['Slide and stage','Two clips hold the glass slide on a flat black platform. The circular condenser sits directly below it.',[-.32,1.009,.44]]
];
const instruments={
  wine:{'wine-yeast-counting':[microscope,scopeParts]},
  beer:{'yeast-microscope':[microscope,scopeParts]},
  fermented:{'kefir-microscope':[microscope,scopeParts]},
  kombucha:{
    'culture-microscopy':[microscope,scopeParts],
    'breathable-lid':[lid,[
      ['Woven cover','Fine threads cross in two directions across the mouth of the vessel.',[-.26,1.125,.05]],
      ['Retaining band','The steel ring follows the edge of the fabric. Folded cloth extends below the band.',[.715,1.04,.479]],
      ['Vessel shoulder','The curved glass shoulder narrows into a short neck beneath the cover.',[-.27,.64,.938]]
    ]],
    'pellicle-handling':[handlingTable,[
      ['Cellulose pellicle','The pale disc is a sheet of cellulose. Its curled edge and uneven surface distinguish it from the tray.',[-.39,1.203,.21]],
      ['Perforated tray','The removable metal insert has a raised lip and rows of round openings.',[-.949,1.128,.447]],
      ['Broad tongs','A spring bend joins two arms with wide, flat gripping ends.',[.868,1.158,.282]]
    ]],
    'cip-cart':[cleaningCart,[
      ['Reservoirs','Two cylindrical tanks sit side by side. Each has a separate lid, a colour band and a sight tube.',[-.665,1.47,.258]],
      ['Motor and pump casing','The ribbed motor and rounded pump casing share a shaft axis on the lower deck.',[.41,.58,.59]],
      ['Dial gauge','A needle and a ring of tick marks sit behind the round bezel on the front pipe.',[.65,1.53,.63]]
    ]]
  }
};

export function refineInstruments(catalog){
  for(const [academy,entries] of Object.entries(instruments)){
    for(const room of catalog[academy]??[])for(const station of room.tour.stations){
      const spec=entries[station.id];
      if(!spec)continue;
      const [make,parts]=spec;
      station.parts=parts.map(([name,note,position],i)=>({...station.parts[i],name,note,position:[...position]}));
      station.build=()=>buildInstrument(globalThis.THREE,station,make);
    }
  }
  return catalog;
}

const {PI,sin,cos}=Math;
const circle=2*PI;
const up=[0,1,0],front=[0,0,1],side=[1,0,0];

// All resources are local to a single inspection. Reuse each finish across the
// assembly, then release it once. The studio owns its own environment and maps.
function buildInstrument(T,station,make){
  const root=new T.Group(),resources=new Set();
  root.name=station.title;
  function keep(asset){resources.add(asset);return asset}
  function finish(color,tag,options={}){
    const m=keep(new T.MeshStandardMaterial({color,roughness:.41,...options}));
    m.userData.surfaceFinish=tag;
    return m;
  }
  const steel=finish(0xe0e1d1,'steel'),brass=finish(0xc7ad76,'steel');
  const rubber=finish(0x263136,'paint'),enamel=finish(0xe1e2db,'paint');
  const teal=finish(0x126460,'paint'),ink=finish(0x17242e,'paint');
  const glass=finish(0xafdfe8,'glass',{roughness:.12,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide});
  function mesh(geometry,material,p,axis=up){
    const m=new T.Mesh(keep(geometry),material);
    m.position.fromArray(p);
    m.quaternion.setFromUnitVectors(new T.Vector3(...up),new T.Vector3(...axis).normalize());
    root.add(m);return m;
  }
  function box(m,p,w,h,d,round=0){
    if(!round)return mesh(new T.BoxGeometry(w,h,d),m,p);
    const r=Math.min(round,w*.45,d*.45),a=w/2-r,b=d/2-r;
    const s=new T.Shape();
    s.absarc(a,b,r,0,PI/2).absarc(-a,b,r,PI/2,PI);
    s.absarc(-a,-b,r,PI,1.5*PI).absarc(a,-b,r,1.5*PI,circle);
    return mesh(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5})
      .rotateX(-PI/2).translate(0,-h/2,0),m,p);
  }
  function disc(m,p,r,h,axis=up,n=40){
    return mesh(new T.CylinderGeometry(r,r,h,n),m,p,axis);
  }
  function ring(m,p,r,t,axis=up){
    return mesh(new T.TorusGeometry(r,t,8,56).rotateX(PI/2),m,p,axis);
  }
  function pipe(m,r,...points){
    const axis=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return mesh(new T.TubeGeometry(axis,points.length*6,r,10),m,[0,0,0]);
  }
  function shell(m,profile){
    return mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),72),m,[0,0,0]);
  }
  const animate=make({T,root,keep,finish,mesh,box,disc,ring,pipe,shell,steel,brass,rubber,enamel,teal,ink,glass});
  // The two horizontal exhibits read best from above the work surface.
  const pitch=make===handlingTable ? .62 : make===lid ? .54 : undefined;
  return {root,partRoot:root,pitch,update(phase){animate(phase*circle)},dispose(){
    root.removeFromParent();root.clear();
    for(const item of resources)item.dispose();
    resources.clear();
  }};
}

function microscope({T,mesh,box,disc,ring,finish,steel,brass,enamel,ink,rubber,teal,glass}){
  // The cast arm has a C profile and a clear opening above the stage.
  const arm=new T.Shape();
  arm.moveTo(-.31,.15).lineTo(-.98,.15).lineTo(-.98,1.82)
    .bezierCurveTo(-.98,2.19,-.78,2.33,-.41,2.33).lineTo(.14,2.33)
    .lineTo(.14,1.97).lineTo(-.29,1.97)
    .bezierCurveTo(-.53,1.97,-.55,1.74,-.55,1.52).lineTo(-.55,.73)
    .quadraticCurveTo(-.54,.4,-.31,.15);
  mesh(new T.ExtrudeGeometry(arm,{depth:.38,bevelThickness:.053,bevelSize:.045,bevelSegments:4})
    .translate(0,0,-.19).rotateY(-PI/2),enamel,[0,0,0]);
  box(rubber,[0,.045,.02],1.4,.09,2.03,.26);
  box(enamel,[0,.165,.02],1.48,.17,2.1,.26);
  box(teal,[0,.256,.93],.73,.02,.08,.03);
  disc(ink,[0,.3,.3],.315,.11);
  disc(steel,[0,.367,.3],.26,.04);
  const lens=finish(0x12526a,'lens',{metalness:.34,roughness:.12});
  disc(lens,[0,.395,.3],.21,.03);
  // Paired coarse and fine wheels with separate index marks.
  const indices=[];
  for(const s of [-1,1]){
    disc(ink,[s*.315,.575,-.53],.21,.27,side);
    disc(rubber,[s*.465,.575,-.53],.229,.14,side);
    disc(steel,[s*.548,.575,-.53],.194,.027,side);
    disc(rubber,[s*.592,.575,-.53],.128,.084,side);
    disc(teal,[s*.635,.575,-.53],.097,.015,side);
    indices.push(box(enamel,[s*.646,.575,-.53],.009,.14,.018));
    for(let i=0;i<24;i++){
      const a=i*circle/24;
      box(ink,[s*.465,.575+.23*cos(a),-.53+.23*sin(a)],.12,.011,.018).rotation.x=a;
    }
  }
  box(enamel,[0,.74,-.395],.56,.208,.52,.04);
  box(ink,[0,.804,.11],.59,.12,.95,.055);
  disc(ink,[0,.709,.30],.18,.20);
  ring(steel,[0,.658,.30],.18,.024);
  ring(brass,[0,.736,.30],.18,.011);
  box(rubber,[0,.914,.13],1.44,.10,1.13,.08);
  box(ink,[0,.97,.13],1.39,.021,1.08,.06);
  disc(lens,[0,.981,.30],.152,.004);
  box(glass,[0,.996,.30],1.17,.027,.36);
  box(glass,[0,1.019,.30],.397,.013,.288);
  for(let i=-3;i<=3;i++){
    box(enamel,[.03*i,1.026,.30],.003,.001,.18);
    box(enamel,[0,1.026,.30+.03*i],.18,.001,.003);
  }
  for(const s of [-1,1]){
    box(steel,[s*.437,1.019,.18],.052,.025,.49);
    disc(brass,[s*.437,1.031,-.048],.042,.034);
  }
  // The four differently sized objective sleeves are fixed to one turret.
  disc(enamel,[0,2.145,.08],.324,.41);
  disc(ink,[0,1.907,.08],.222,.126);
  disc(steel,[0,1.806,.08],.336,.098);
  ring(ink,[0,1.787,.08],.331,.012);
  const bands=[teal,finish(0x2977bf,'paint'),finish(0xb2392b,'paint'),brass];
  for(let i=0;i<4;i++){
    const a=PI*i/2,dx=sin(a),dz=cos(a),tilt=i ? .307 : 0;
    const axis=[-dx*sin(tilt),cos(tilt),-dz*sin(tilt)];
    const point=t=>[.213*dx-axis[0]*t,1.76-axis[1]*t,.08+.213*dz-axis[2]*t];
    const length=[.54,.365,.22,.307][i];
    disc(steel,point(length/2),.086,length,axis);
    disc(ink,point(.049),.097,.061,axis);
    disc(bands[i],point(length-.065),.09,.035,axis);
    disc(rubber,point(length+.009),.062,.044,axis);
    disc(lens,point(length+.033),.046,.008,axis);
  }
  box(enamel,[0,2.32,.251],.685,.285,.52,.117);
  for(const s of [-1,1]){
    const axis=[0,.8,.6],point=t=>[s*.19,2.39+.8*t,.39+.6*t];
    disc(teal,point(.054),.157,.18,axis);
    disc(steel,point(.212),.112,.18,axis);
    disc(ink,point(.413),.127,.31,axis);
    disc(brass,point(.36),.129,.017,axis);
    disc(rubber,point(.594),.143,.112,axis);
    ring(rubber,point(.646),.124,.02,axis);
    disc(lens,point(.652),.096,.009,axis);
  }
  return t=>{for(const index of indices)index.rotation.x=.68*sin(t)};
}

function lid({T,keep,finish,box,disc,ring,shell,glass,steel,teal,ink}){
  // A plain weave. The light and dark strands alternate at each crossing.
  const size=256,pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x%8-3.5,v=y%8-3.5;
    const top=((x>>3)+(y>>3))%2?u:v;
    const value=Math.abs(u)+Math.abs(v)>6?87:241-5*top*top;
    pixels.set([value,.91*value,.74*value,255],4*(y*size+x));
  }
  const weave=keep(new T.DataTexture(pixels,size,size));
  weave.colorSpace=T.SRGBColorSpace;weave.magFilter=T.LinearFilter;
  weave.generateMipmaps=true;weave.minFilter=T.LinearMipmapLinearFilter;
  weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(2,2);weave.anisotropy=4;weave.needsUpdate=true;
  const cloth=finish(0xfff8ed,'cloth',{map:weave,roughness:.89});
  const linen=finish(0xe1c796,'cloth',{side:T.DoubleSide,roughness:.87});
  shell(glass,[[0,.004],[.87,.004],[.94,.023],[.982,.078],[.982,.617],
    [.96,.695],[.902,.754],[.808,.817],[.79,.869],[.79,1.02],[.815,1.04],[.815,1.094]]);
  ring(glass,[0,.067,0],.948,.035);
  ring(glass,[0,.67,0],.96,.018);
  ring(glass,[0,.838,0],.811,.032);
  const amber=finish(0xcf772a,'glass',{transparent:true,opacity:.71,roughness:.22});
  disc(amber,[0,.29,0],.945,.47);
  ring(amber,[0,.525,0],.932,.014);
  // Gather the skirt into soft folds below the steel hoop.
  const skirt=shell(linen,[[.81,1.12],[.852,1.084],[.848,.981],[.87,.935],[.917,.855],[.922,.822]]);
  const p=skirt.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),fold=Math.max(0,.98-y);
    const f=1+fold*(.235*cos(19*a)+.11*cos(9*a));
    p.setXYZ(i,x*f,y+fold*.14*sin(11*a),z*f);
  }
  skirt.geometry.computeVertexNormals();
  const fabric=disc(cloth,[0,1.113,0],.824,.033,up,80);
  disc(steel,[0,1.03,0],.861,.106,up,80);
  for(const h of [.98,1.083])ring(steel,[0,h,0],.86,.009);
  for(const s of [-1,1]){
    box(steel,[s*.139,1.03,.861],.123,.092,.075,.017);
    disc(ink,[s*.139,1.03,.902],.019,.012,front,6);
  }
  disc(steel,[0,1.03,.87],.026,.182,side);
  box(teal,[.011,1.032,.928],.157,.062,.037,.014);
  return t=>{fabric.position.y=1.113+.003*sin(t)};
}

function handlingTable({T,root,keep,shell,box,disc,pipe,finish,steel,rubber,teal}){
  for(const x of [-1.098,1.098])for(const z of [-.52,.52]){
    disc(rubber,[x,.034,z],.086,.068);
    disc(steel,[x,.537,z],.055,.96);
  }
  box(steel,[0,.213,0],2.236,.055,1.075,.09);
  box(steel,[0,1,0],2.49,.117,1.33,.09);
  box(steel,[0,1.176,-.626],2.46,.297,.057,.02);
  box(teal,[0,1.28,-.591],2.31,.027,.01);
  // Punched insert and its rolled lip.
  box(steel,[-.391,1.092,.012],1.58,.069,1.09,.073);
  for(const s of [-1,1]){
    box(steel,[-.391+s*.768,1.137,.012],.045,.102,1.033,.018);
    box(steel,[-.391,1.137,.012+s*.52],1.546,.102,.045,.018);
  }
  const dots=[];
  for(let i=-7;i<=7;i++)for(let j=-5;j<=5;j++){
    const x=.093*i,z=.087*j;
    if(Math.hypot(x,z)>.396)dots.push([x-.391,1.127,z+.012]);
  }
  const holes=keep(new T.InstancedMesh(keep(new T.CylinderGeometry(.021,.021,.002,10)),rubber,dots.length));
  dots.forEach((v,i)=>holes.setMatrixAt(i,new T.Matrix4().makeTranslation(...v)));
  root.add(holes);
  const skin=finish(0xe2bd74,'film',{roughness:.29,side:T.DoubleSide});
  const sheet=shell(skin,[[0,-.032],[.379,-.032],[.439,-.022],[.45,.023],
    [.429,.045],[.393,.037],[.33,.025],[.265,.036],[.2,.029],[.1,.035],[0,.031]]);
  sheet.position.set(-.38,1.169,.017);
  const p=sheet.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),u=Math.hypot(x,z);
    const r=1+.048*cos(5*a)+.029*sin(9*a)+.017*cos(14*a);
    p.setXYZ(i,x*r,p.getY(i)+u*(.046*sin(4*a)+.034*cos(10*a)),z*r*.918);
  }
  sheet.geometry.computeVertexNormals();
  // Tongs rest on the worktop. Both arms meet the continuous spring at the back.
  const tines=[];
  pipe(steel,.032,[.665,1.133,-.414],[.711,1.133,-.502],[.82,1.133,-.502],[.868,1.133,-.414]);
  for(const s of [-1,1]){
    box(steel,[.766+s*.102,1.129,-.067],.058,.096,.72,.026);
    box(teal,[.766+s*.102,1.179,-.186],.061,.018,.34,.023);
    tines.push(box(steel,[.766+s*.102,1.111,.36],.107,.093,.287,.05));
  }
  return t=>{for(const tine of tines)tine.rotation.x=.038*sin(t)};
}

function cleaningCart({box,disc,ring,pipe,finish,steel,brass,rubber,teal,enamel,ink}){
  box(steel,[0,.372,0],2.38,.111,1.42,.088);
  box(teal,[0,.368,.71],2.15,.042,.009);
  for(const x of [-.94,.94])for(const z of [-.517,.517]){
    ring(rubber,[x,.137,z],.094,.043,side);
    disc(steel,[x,.137,z],.09,.076,side);
    for(const s of [-1,1])box(steel,[x+s*.058,.212,z],.018,.154,.087);
    disc(steel,[x,.137,z],.023,.153,side,6);
    disc(steel,[x,.294,z],.071,.052);
  }
  pipe(steel,.032,[-1.123,.411,-.466],[-1.123,1.14,-.466],[-1.29,1.447,-.466],
    [-1.32,1.487,-.4],[-1.32,1.487,.4],[-1.29,1.447,.466],[-1.123,1.14,.466],[-1.123,.411,.466]);
  disc(rubber,[-1.32,1.487,0],.05,.581,front);
  for(const s of [-1,1]){
    const x=s*.521,band=s<0?teal:brass;
    for(const d of [-.27,.27])box(steel,[x+d,.506,-.15],.081,.16,.421);
    disc(steel,[x,1.164,-.154],.437,1.175);
    for(const h of [.592,1.72,1.765])ring(steel,[x,h,-.154],.432,.022);
    disc(band,[x,1.558,-.154],.441,.107);
    disc(steel,[x,1.773,-.154],.448,.043);
    pipe(steel,.026,[x-.14,1.785,-.154],[x-.137,1.885,-.154],
      [x-.078,1.9,-.154],[x+.078,1.9,-.154],[x+.137,1.885,-.154],[x+.14,1.785,-.154]);
    for(const y of [.786,1.484]){
      disc(steel,[x,y,.32],.05,.134,front);
      disc(steel,[x,y,.376],.051,.083);
    }
    disc(band,[x,1.13,.373],.026,.626);
    for(let i=0;i<8;i++)box(enamel,[x, .899+.064*i,.401],i%3 ? .025 : .043,.008,.007);
    disc(steel,[x,.66,.36],.062,.225,front);
    ring(steel,[x,.66,.413],.076,.014,front);
  }
  // A finned motor and circular pump casing share the front cross-member.
  box(steel,[0,.456,.492],.809,.06,.312,.025);
  disc(teal,[-.071,.625,.493],.152,.531,side);
  for(let i=0;i<14;i++){
    const a=circle*i/14;
    box(teal,[-.093,.625+.159*cos(a),.493+.159*sin(a)],.414,.026,.018).rotation.x=a;
  }
  disc(steel,[.2,.625,.493],.135,.083,side);
  disc(steel,[.32,.625,.493],.178,.18,side);
  ring(steel,[.4,.625,.493],.163,.019,side);
  disc(ink,[.327,.625,.493],.183,.017,side);
  pipe(steel,.04,[.338,.74,.493],[.338,.983,.493],[.393,1.04,.493],
    [.851,1.04,.493],[.923,1.11,.493],[.923,1.262,.493]);
  for(const x of [.466,.821])disc(steel,[x,1.04,.493],.067,.052,side);
  disc(steel,[.65,1.218,.493],.035,.343);
  disc(steel,[.65,1.53,.546],.171,.117,front);
  disc(enamel,[.65,1.53,.61],.146,.014,front);
  ring(steel,[.65,1.53,.614],.155,.014,front);
  for(let i=-10;i<=10;i++){
    const a=i*.229;
    box(ink,[.65+.121*sin(a),1.53+.121*cos(a),.62],.007,i%5 ? .018 : .034,.005).rotation.z=-a;
  }
  const needle=box(finish(0xaa351d,'paint'),[.65,1.53,.627],.011,.13,.008);
  needle.geometry.translate(0,.036,0);
  disc(ink,[.65,1.53,.636],.017,.012,front);
  disc(steel,[-1.125,1.18,0],.039,.936,front);
  pipe(steel,.034,[-1.11,1.18,0],[-1.2,1.18,0],[-1.352,1.18,0],[-1.39,1.285,0]);
  for(let i=0;i<2;i++)ring(rubber,[-1.21-i*.079,.913,.006],.34,.038,side);
  return t=>{needle.rotation.z=.44+.24*sin(t)};
}
