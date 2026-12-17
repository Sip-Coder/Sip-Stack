import {orchard} from './orchard.js';

// These are enlarged teaching pieces. The sample cells and readout use
// the same two observations as the river exercise in the field journal.
export function sourceDisplay(d,id,k,s,Y) {
  if(id==='water') meter(d);
  if(id==='juice') press(d,k,s,Y);
  if(id==='milk') cooler(d);
}

const {sin,cos,PI}=Math;
const rubber=0x162629, enamel=0x135353, charcoal=0x283a3d, ivory=0xe9ebdc;
const steel=0xb5c3c8, silver=0xe3e6de;

function meter(d) {
  const {T,box,mesh,metal,glass,disc,tube,ring,lathe,label,shadow}=d;
  const bright=metal(silver),rail=metal(steel);
  // Rounded impact case, sealed face, a separate gasket and removable
  // optical chamber cover above the keys.
  function mould(y,z,w,h,depth,r,c) {
    const l=-w/2,b=-h/2,t=h/2,a=w/2;
    const s=new T.Shape();
    s.moveTo(l+r,b);
    s.lineTo(a-r,b);s.quadraticCurveTo(a,b,a,b+r);
    s.lineTo(a,t-r);s.quadraticCurveTo(a,t,a-r,t);
    s.lineTo(l+r,t);s.quadraticCurveTo(l,t,l,t-r);
    s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
    const profile=new T.ExtrudeGeometry(s,{depth,curveSegments:4,bevelSegments:2,bevelSize:.008,bevelThickness:.006});
    mesh(profile,0,y,z-depth/2,c);
  }
  shadow(0,0,.43,.30);
  for(const x of [-.16,.16])box(x,.015,0,.084,.03,.36,rubber);
  mould(.363,-.071,.534,.665,.134,.078,rubber);
  mould(.363,.019,.535,.665,.037,.078,metal(0x7a9496));
  mould(.363,.091,.534,.665,.09,.078,enamel);
  mould(.37,.148,.459,.613,.023,.064,ivory);
  mould(.45,.173,.393,.223,.016,.028,charcoal);
  mould(.45,.19,.355,.193,.011,.012,rubber);
  label(0,.45,.204,.349,.185,['2.00 NTU','UPSTREAM'],'#cbe4cc','#143535');
  // Thumb pads and a contrasting read key. Keep the well sealed while
  // the two comparison cells are on view in their holders.
  for(const x of [-.132,0,.132])for(const y of [.168,.271]){
    const read=!x&&y===.271;
    disc(x,y,.17,.047,.017,rubber,16);
    disc(x,y,.184,.04,.014,read?0xe4a343:enamel,16);
    if(read)ring(x,y,.193,.019,.003,ivory,'z',14,4);
    else if(!x){
      ring(x,y,.193,.018,.003,ivory,'z',14,4);
      box(x,y+.018,.195,.012,.013,.004,enamel);
      box(x,y+.016,.199,.005,.024,.004,ivory);
    }
    else if(y===.271){
      for(const s of [-1,1])box(x-Math.sign(x)*.001,y+s*.008,.194,.024,.005,.004,ivory,0,0,-s*Math.sign(x)*.72);
    }
    else {
      box(x,y,.194,.033,.005,.004,ivory);
      if(x>0)box(x,y,.194,.005,.033,.004,ivory);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<7;j++)box(.272*s,.194+j*.044,0,.014,.019,.217,charcoal);
    for(const y of [.094,.63])disc(.195*s,y,-.146,.013,.007,bright,8);
  }
  box(0,.283,-.146,.346,.393,.016,charcoal);
  box(0,.336,-.158,.313,.249,.012,rubber);
  box(0,.111,-.16,.081,.028,.016,rail);
  tube(0,.706,0,.14,.025,rubber);
  tube(0,.723,0,.133,.016,rail);
  lathe(0,0,0,[[.128,.728],[.132,.742],[.132,.839],[.13,.854],[.118,.861],[0,.861]],charcoal);
  for(let j=0;j<32;j++){
    const a=j*PI/16;
    box(.132*sin(a),.792,.132*cos(a),.012,.084,.009,rubber,a);
  }
  box(0,.738,.136,.013,.036,.006,ivory);
  box(0,.691,.142,.013,.031,.006,ivory);
  // Logged reading and two capped cells, with a visible meniscus
  // below the shoulder and an index mark on the neck.
  for(const side of [-1,1]){
    const x=side*.475,z=.045,shade=side===1?0xbeaf88:0x7cb3bc;
    shadow(x,z,.188,.177);
    tube(x,.019,z,.155,.038,rubber);
    tube(x,.046,z,.147,.021,rail);
    tube(x,.068,z,.118,.035,enamel);
    ring(x,.082,z,.111,.009,bright,'y',24,5);
    lathe(x,0,z,[[.094,.083],[.101,.093],[.101,.407],[.098,.419],[.082,.435],[.082,.46]],glass(0xd3f9fa),28);
    tube(x,.22,z,.095,.265,glass(shade),22);
    tube(x,.352,z,.095,.004,shade,22);
    ring(x,.35,z,.096,.004,ivory,'y',24,5);
    tube(x,.476,z,.101,.073,charcoal);
    tube(x,.515,z,.099,.01,side===1?0xa05c33:enamel);
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      box(x+.101*sin(a),.478,z+.101*cos(a),.011,.059,.007,rubber,a);
    }
    box(x,.414,z+.099,.009,.025,.003,ivory);
    if(side===1){
      box(x,.083,.205,.27,.153,.017,enamel);
      label(x,.083,.217,.249,.136,['18 NTU','BRIDGE'],'#e7e9d8','#193b3b');
    }
  }
}

function press(d,k,s,Y) {
  const {box,rod,disc,lathe,tube,ring,pipe,metal,wood,shadow}=d;
  const iron=metal(0x27393c),chrome=metal(silver),zinc=metal(0x859399);
  const frame=metal(0x882c21),cherry=metal(0xb7442b);
  const x=-.055,z=-.042;
  shadow(x,z,.493,.381);
  // A single apple beside the press identifies the orchard crop while
  // keeping the press basket filled with crushed fruit.
  shadow(-.588,.29,.101,.11);
  orchard(k).apple(s.x-.588,Y+.081,s.z+.29,.095,false,.4);
  // Cast crossbeam, bolt-down feet and the two load-bearing columns.
  for(const side of [-1,1]){
    const u=x+.388*side;
    box(u,.023,z,.119,.046,.58,frame);
    box(u,.111,z,.083,.16,.159,frame);
    box(u,.44,z,.067,.676,.09,cherry);
    box(u,.463,z+.046,.029,.598,.014,frame);
    for(const sign of [-1,1]){
      tube(u,.053,z+sign*.246,.028,.014,iron,10);
      tube(u,.066,z+sign*.246,.019,.02,chrome,6);
      rod([u,.212,z],[u,.041,z+.188*sign],.024,frame,8);
    }
    box(u,.165,z,.112,.098,.145,frame);
    box(u,.789,z,.104,.103,.153,frame);
    disc(u,.795,z+.085,.036,.019,iron,16);
    disc(u,.795,z+.099,.026,.018,chrome,6);
    disc(u,.166,z+.081,.024,.021,chrome,6);
  }
  box(x,.791,z,.759,.089,.082,frame);
  for(const y of [.744,.838])box(x,y,z,.774,.017,.134,cherry);
  tube(x,.791,z,.093,.129,iron,8);
  tube(x,.857,z,.076,.023,metal(0xae8042),12);
  // The slotted basket sits inside a shallow collecting tray. The flared
  // outlet faces diagonally forward so it clears the right column.
  lathe(x,0,z,[[0,.139],[.326,.139],[.353,.15],[.355,.204],[.344,.204],[.34,.165],[0,.165]],frame,40);
  ring(x,.205,z,.35,.007,cherry,'y',40,6);
  const a=.505;
  const pt=(r,y)=>[x+r*sin(a),y,z+r*cos(a)];
  rod(pt(.337,.175),pt(.403,.152),.027,zinc,16);
  rod(pt(.351,.173),pt(.377,.17),.038,chrome,12);
  const [jug,,v]=pt(.403,0);
  shadow(jug,v,.135,.113);
  lathe(jug,0,v,[[0,0],[.084,0],[.093,.009],[.104,.104],[.099,.108],[.092,.093],[.086,.019],[0,.019]],chrome,24);
  tube(jug,.051,v,.088,.066,0xdb8b2f,24);
  pipe([[jug+.097,.089,v],[jug+.14,.088,v],[jug+.136,.037,v],[jug+.09,.027,v]],.008,zinc,10,6);
  // Dark pressed fruit visible in the gaps between beech staves.
  tube(x,.34,z,.272,.337,0x69391c,32);
  // Small broken pieces of peel and browned flesh, visible through the slots.
  for(let i=0;i<88;i++){
    const a=(i+.5)*PI/12;
    box(x+.272*sin(a),.282+(i%7)*.028,z+.272*cos(a),.024,.026+.008*cos(i),.006,
      [0xe7ae6f,0xb64826,0xe09553,0xcf8447,0xffcc89][i%5],a,0,.56*sin(i*2));
  }
  const timber=[0xe5b679,0xb87b45,0xd79c5a,0xd39652].map(n=>wood(n));
  for(let j=0;j<24;j++){
    const a=j*PI/12;
    box(x+.29*sin(a),.365,z+.29*cos(a),.07,.399,.029,timber[j%4],a);
  }
  for(const y of [.246,.487]){
    lathe(x,y,z,[[.303,-.022],[.311,-.022],[.311,.022],[.303,.022]],zinc,36);
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      rod([x+.308*sin(a),y,z+.308*cos(a)],[x+.318*sin(a),y,z+.318*cos(a)],.007,chrome,6);
    }
  }
  tube(x,.52,z,.271,.063,timber[1],32);
  for(const s of [-1,1])box(x,.571,z+s*.086,.439,.051,.095,timber[0]);
  tube(x,.608,z,.164,.025,iron);
  tube(x,.631,z,.071,.027,zinc);
  tube(x,.792,z,.034,.307,iron,18);
  // Consecutive turns form one continuous helix on the exposed spindle.
  for(const [start,turns] of [[.648,5],[.873,3]]){
    const points=[];
    for(let n=0;n<=turns*12;n++){
      const a=n*PI/6;
      points.push([x+.035*sin(a),start+n*.0015,z+.035*cos(a)]);
    }
    pipe(points,.006,chrome,turns*16,5);
  }
  tube(x,.966,z,.06,.082,frame);
  tube(x,1.008,z,.047,.012,chrome);
  rod([x-.348,.967,z],[x+.348,.967,z],.02,chrome,16);
  for(const sign of [-1,1])rod([x+sign*.35,.967,z],[x+sign*.37,.967,z],.03,iron,12);
}

function cooler(d) {
  const {T,shadow,metal,label,lathe,tube,box,disc,rod,pipe,mesh,ring}=d;
  const tank=metal(steel),rim=metal(silver),casting=metal(0x607678),blue=metal(0x11536b);
  // Jacketed horizontal farm tank, shown broadside. The legs carry load
  // through two saddle frames beneath the shell.
  const y=.426,z=-.065;
  shadow(0,z,.689,.353);
  for(const x of [-.39,.39]){
    box(x,.147,z,.106,.081,.431,casting);
    for(const s of [-1,1]){
      const leg=z+s*.202;
      tube(x,.013,leg,.06,.026,rubber,12);
      tube(x,.032,leg,.055,.019,rim,12);
      tube(x,.057,leg,.025,.037,casting,12);
      tube(x,.14,leg,.041,.142,tank,16);
      rod([x,.119,leg],[x,.246,leg+s*.036],.04,tank,14);
    }
  }
  const shell=[[0,-.615],[.117,-.607],[.204,-.589],[.261,-.561],[.29,-.529],[.305,-.482],[.309,-.436]];
  lathe(0,y,z,[...shell,...shell.slice().reverse().map(([r,x])=>[r,-x])],tank,40,0,0,-PI/2);
  for(const sign of [-1,1]){
    // Rolled jacket seams and two welded saddles, perpendicular to the tank.
    mesh(new T.TorusGeometry(.309,.005,5,40),sign*.436,y,z,rim,PI/2);
    mesh(new T.TorusGeometry(.31,.017,6,32,PI*.65),sign*.39,y,z,casting,PI/2,0,-PI*.825);
  }
  // Raised manway, lid hinge and lift handle.
  tube(-.195,.719,z,.15,.058,casting,28);
  tube(-.195,.745,z,.152,.015,rubber,28);
  lathe(-.195,.751,z,[[.158,0],[.161,.014],[.147,.028],[.085,.041],[0,.044]],rim);
  ring(-.195,.755,z,.158,.006,tank,'y',28,6);
  box(-.195,.718,z-.165,.085,.09,.036,casting);
  rod([-.262,.767,z-.161],[-.128,.767,z-.161],.016,rim);
  pipe([[-.26,.782,z],[-.254,.836,z],[-.196,.841,z],[-.136,.836,z],[-.13,.782,z]],.01,casting,14,6);
  box(-.195,.731,z+.154,.047,.085,.024,casting);
  disc(-.195,.715,z+.167,.014,.016,rim,8);
  // Top-mounted agitator drive, cooling fins and flex conduit.
  const m=.205;
  tube(m,.735,z,.116,.058,rim);
  tube(m,.773,z,.084,.043,blue,8);
  tube(m,.807,z,.068,.038,casting,12);
  tube(m,.883,z,.075,.136,blue);
  for(let j=0;j<18;j++){
    const a=j*PI/9;
    box(m+.08*sin(a),.88,z+.08*cos(a),.008,.115,.018,blue,a);
  }
  tube(m,.955,z,.091,.039,blue);
  tube(m,.978,z,.078,.012,casting);
  box(.294,.873,z,.057,.075,.082,blue);
  pipe([[.322,.87,z],[.37,.844,z],[.378,.746,.054],[.342,.633,.239],[.203,.513,.269]],.011,rubber,20,7);
  // Temperature readout and sealed operator keys.
  box(0,.432,.26,.425,.261,.111,casting);
  box(0,.432,.312,.407,.242,.026,rim);
  box(0,.432,.33,.376,.209,.015,enamel);
  box(-.039,.432,.34,.248,.132,.014,rubber);
  label(-.039,.432,.352,.226,.111,['4.0 °C'],'#112b2d','#bbfdd2');
  for(const s of [-1,1]){
    disc(.135,.432+s*.048,.343,.035,.018,rubber,14);
    disc(.135,.432+s*.048,.355,.027,.011,s===1?0x65bfa4:0xf6af49,14);
    box(.135,.432+s*.048,.363,.024,.004,.004,ivory);
    if(s>0)box(.135,.48,.363,.004,.024,.004,ivory);
    for(const yy of [.339,.525])disc(s*.176,yy,.34,.008,.009,rim,6);
  }
  // Low sanitary outlet, capped ferrule, valve stem and lever.
  const u=-.276;
  disc(u,.197,.192,.04,.24,tank);
  disc(u,.197,.166,.067,.025,casting);
  disc(u,.197,.254,.06,.056,casting,12);
  tube(u,.26,.254,.019,.059,rim,12);
  tube(u,.293,.254,.033,.017,casting,12);
  rod([u,.3,.254],[u-.161,.316,.254],.015,tank);
  rod([u-.085,.309,.254],[u-.205,.32,.254],.022,blue);
  for(const f of [.311,.341])disc(u,.197,f,.056,.018,rim);
  disc(u,.197,.326,.061,.016,casting,16);
  disc(u,.197,.355,.048,.018,blue);
  box(u+.059,.197,.326,.024,.035,.024,tank);
  // Rear services and the second connection on the jacket.
  for(const x of [.17,.31]){
    disc(x,.385,-.372,.022,.075,tank,12);
    disc(x,.385,-.408,.031,.017,casting,8);
    pipe([[x,.385,-.404],[x,.276,-.39],[x,.182,-.29],[x,.174,-.201]],.015,rubber,12,6);
  }
}
