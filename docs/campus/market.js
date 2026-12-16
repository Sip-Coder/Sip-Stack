import {paintContext,paintedTexture} from './surface-texture.js';
// The striped market faces the river along both banks. A cross-lane at
// z=30 runs between the flowers and the bakery toward the upper gardens.
const stalls=[
  [46,21.5,'Orchard Press','APPLE   •   PEAR   •   CITRUS','#a43733'],
  [46,25.65,'Meadow & Stem','FRESH CUT  •  FIELD FLOWERS','#62517b'],
  [46.9,34.6,'River Bakery','HEARTH BREAD  •  BRIOCHE','#245966'],
  [-24.5,35.9,'Lemon & Honey','THE  VALLEY  APIARY','#a65b20']
];
const {sin,cos,PI}=Math;
const oak=0x95542b, wood=0x63371e, heartwood=0x442718, maple=0xc57c38, birch=0xe5b16d;
const green=0x245b42, gold=0xe6a64a, bronze=0x9a5626, brass=0xfdd77b, iron=0x233633;
const chalk=0xfff2ce, shadow=0x33261d, teal=0x156361, rose=0x91303e;

// One painted sheet for the linen, signwriting, shutter boards, woven
// baskets and trailing flowers. It is shared by all four market stalls.
function cloth(k,rand) {
  const T=k.THREE;
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const c=paintContext(canvas);
  function oval(x,y,w,h,r,color) {
    c.fillStyle=color;
    c.beginPath(); c.ellipse(x,y,w,h,r,0,PI*2); c.fill();
  }
  function label(y,size,font,txt,color) {
    c.fillStyle=color;c.font=`${size}px ${font}`;
    c.fillText(txt,1536,y,787);
  }
  function timber(x,y,w,h,base) {
    c.fillStyle=base;c.fillRect(x,y,w,h);
    for(let i=0;i<660;i++){
      const u=x+rand()*(w-160),v=y+rand()*h;
      c.strokeStyle=i%2?'#ffdf8619':'#31151023';
      c.lineWidth=.5+rand()*3.5;
      const len=15+rand()*143;
      c.beginPath();c.moveTo(u,v);
      c.quadraticCurveTo(u+len*.43,v+rand()*8-4,u+len,v);
      c.stroke();
    }
  }
  stalls.forEach(([,,title,goods,dye],i)=>{
    c.save(); c.translate(0,i*512);c.textAlign='center';
    // Narrow seams and paired threads border every strip of linen.
    const w=1024/13;
    for(let j=0;j<13;j++){
      const u=j*w;
      c.fillStyle=j%2?'#fff1c9':dye;
      c.fillRect(u,0,w+1,512);
      c.fillStyle=j%2?dye:'#f6dfa6';
      c.fillRect(u+4,0,2,512);
      c.fillRect(u+w-6,0,2,512);
      const grad=c.createLinearGradient(u,0,u+w,0);
      grad.addColorStop(0,'#472e2244');
      grad.addColorStop(.41,'#ffdca729');
      grad.addColorStop(.87,'#ffdcab08');
      grad.addColorStop(1,'#3725184d');
      c.fillStyle=grad;c.fillRect(u,0,w,512);
    }
    for(let t=0;t<512;t+=3){
      c.fillStyle=t%2?'#5d371913':'#fff6e926';
      c.fillRect(0,t,1024,1);
    }
    c.fillStyle='#9b613e';c.fillRect(0,476,1024,5);
    c.fillStyle='#f7c66d';c.fillRect(0,481,1024,8);
    // Carved signboard on tea-stained maple, painted by each guild.
    timber(1024,0,1024,256,'#86502d');
    c.beginPath();c.roundRect(1036,12,1000,232,25);
    c.fillStyle='#fae4b2'; c.fill();
    c.strokeStyle='#ffcc73';c.lineWidth=7;c.stroke();
    c.beginPath();c.roundRect(1052,26,968,204,16);
    c.strokeStyle=dye;c.lineWidth=5;c.stroke();
    label(136,'bold 94','Georgia,serif',title,'#372a1b');
    label(134,'bold 94','Georgia,serif',title,dye);
    label(197,'bold 28','sans-serif',goods,'#5d3a1d');
    for(const side of [-1,1]){
      c.save();c.translate(1536+side*442,123);c.scale(side,1);
      c.strokeStyle='#566931'; c.lineWidth=5;
      c.beginPath();c.moveTo(-1,66);c.quadraticCurveTo(37,0,1,-58);c.stroke();
      for(let j=0;j<4;j++)oval(8+10*(j%2),-39+30*j,8,19,j%2?.65:-.82,j%2?'#728134':'#3b572c');
      if(i===1){
        for(let j=0;j<7;j++)oval(-10+19*sin(j*.9),5+19*cos(j*.9),10,15,-j*.9,dye);
        oval(-10,5,10,10,0,'#dda332');
      }else if(i===2) {
        for(let j=0;j<3;j++)for(const side of [-1,1])oval(-12+7*side,22-j*22,8,18,side*.7,'#c98429');
      }else{
        oval(-14,1,18,24,.48,i?'#db9122':'#ba4021');
        oval(-19,-8,4,9,.46,'#ffde88');
      }
      c.restore();
    }
    if(i===0){
      timber(1024,256,1024,256,'#9b512c');
      for(let j=0;j<5;j++) {
        c.fillStyle='#44200f';c.fillRect(1024,256+j*51,1024,5);
        c.fillStyle='#d79a60';c.fillRect(1024,261+j*51,1024,2);
        for(let dx=0;dx<8;dx++) oval(1082+127*dx,265+51*j,2.5,2.5,0,'#5b3520');
      }
    } else if(i===1) {
      c.fillStyle='#79512a';c.fillRect(1024,256,1024,256);
      for(let j=0;j<20;j++)for(let l=0;l<24;l++){
        const x=1028+l*44+(j%2?22:0),y=256+j*13;
        c.fillStyle=j%2?'#c78b42':'#e3a960';c.fillRect(x,y,39,10);
        c.fillStyle='#fed887';c.fillRect(x,y,39,2);
        c.fillStyle='#825438';c.fillRect(x+32,y,7,10);
      }
    } else {
      // Densely massed leaves with a transparent silhouette, used for
      // the hanging herb bundles and the florist's hand-tied bouquets.
      const hues=i===2?['#fff1e1','#d78dca','#a251a3','#eed4ff']:['#fffcd6','#fdc749','#ff7352','#de4b42'];
      for(let j=0;j<95;j++){
        const a=j*2.4,x=1536+449*cos(a)*Math.sqrt(rand()),y=398+63*sin(a)*rand();
        oval(x,y,19,47,a,['#67853a','#87a731','#3c622f','#243c29'][j%4]);
      }
      for(let j=0;j<53;j++){
        const x=1102+rand()*860,y=331+rand()*127,h=hues[j%4];
        for(let m=0;m<5;m++){
          const a=m*2*PI/5;
          oval(x+11*cos(a),y+11*sin(a),11+rand()*4,7,a,h);
        }
        oval(x,y,6,6,0,'#eea93e');
      }
    }
    c.restore();
  });
  const texture=paintedTexture(canvas,4);
  texture.colorSpace=T.SRGBColorSpace;
  const positions=[],uv=[],indices=[];
  function panel(points,u,v,w,h){
    const i=positions.length/3;
    for(const p of points)positions.push(...p);
    uv.push(u/2048,1-v/2048,(u+w)/2048,1-v/2048,(u+w)/2048,1-(v+h)/2048,u/2048,1-(v+h)/2048);
    indices.push(i,i+3,i+1,i+3,i+2,i+1);
  }
  function flush(){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setIndex(indices); geom.computeVertexNormals();
    const draws=new T.Mesh(geom,new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,alphaTest:.49}));
    draws.receiveShadow=draws.castShadow=true;
    k.scene.add(draws);
  }
  return {panel,flush};
}

export function market(k) {
  let seed=103918;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const atlas=cloth(k,rand);
  const honey=new k.THREE.MeshBasicMaterial({color:0xffd67e});
  for(const [i,[x,z]] of stalls.entries()){
    const s=x>0 ? 1:-1, a=-s*PI/2, h=k.ground(x,z);
    const pos=(u,y,d)=>[x-d*s,h+y,z+u*s];
    const beam=(u,y,d,w,t,l,c,rx=0,ry=0,rz=0)=>k.box(...pos(u,y,d),w,t,l,c,a+ry,rx,rz);
    const stick=(p,q,r,c)=>k.rod(pos(...p),pos(...q),r,c,5);
    const tub=(u,y,d,rt,rb,t,c,n=8)=>k.cyl(...pos(u,y,d),rt,rb,t,c,n);
    const bead=(u,y,d,w,t,l,c,n=5)=>k.ball(...pos(u,y,d),l,t,w,c,n);
    const panel=(points,...r)=>atlas?.panel(points.map(q=>pos(...q)),...r);
    const front=(u,y,d,w,t,...r)=>panel([[u-w/2,y+t/2,d],[u+w/2,y+t/2,d],[u+w/2,y-t/2,d],[u-w/2,y-t/2,d]],...r);
    const stripe=[rose,0x765091,teal,0xba6228][i];
    const height=[2.8,2.99,2.89,2.76][i], awning=height-.42;
    k.block(x,z,2.1,3.9);
    beam(0,.03,0,3.86,.12,2.1,heartwood);
    // Slatted back, two display shelves and varnished bar.
    beam(0,1.31,-.949,3.56,2.52,.13,wood);
    beam(0,(2.475+height)*.5,-.949,3.56,height-2.625,.131,wood);
    for(const d of [-1.018,-.88])front(0,1.31,d,3.56,2.51,1030,260,1010,248);
    for(let j=0;j<11;j++)beam(-1.64+j*.328,1.32,-1.023,.052,2.53,.048,oak);
    for(const y of [.977,1.573]){
      beam(0,y,-.657,3.55,.069,.453,maple);
      beam(0,y-.056,-.476,3.56,.074,.057,heartwood);
    }
    beam(0,.5,.542,2.66,.852,.737,wood);
    front(0,.512,.916,2.655,.831,1030,260,1010,248);
    beam(0,.153,.544,2.692,.121,.789,heartwood);
    beam(0,.929,.563,2.741,.069,.85,birch);
    beam(0,.855,.565,2.718,.081,.841,oak);
    for(const u of [-1.25,0,1.25]){
      beam(u,.5,.933,.081,.603,.066,oak);
      for(const y of [.275,.738])bead(u,y,.97,.019,.019,.009,gold);
    }
    for (const side of [-1,1]){
      const u=1.741*side;
      for(const d of [-.835,.527]){
        const high=d<0?height-.116:awning+.013;
        beam(u,high*.5,d,.127,high,.127,oak);
        for(const y of [.18,.308,high-.246]){
          beam(u,y,d,.154,.07,.161,y===.308?gold:heartwood);
        }
        stick([u,high-.65,d],[u-side*.57,high-.12,d],.051,wood);
      }
      // Hinged braces carry the overhang. The lowest edge clears heads.
      stick([u,1.725,.511],[u,awning-.058,1.155],.038,iron);
      beam(u,1.3,-.165,.138,.063,1.38,wood);
      beam(u,.65,-.165,.075,1.296,1.31,wood);
      for(const y of [.29,.933])beam(u+.05*side,y,-.18,.055,.083,1.38,maple);
    }
    beam(0,height-.195,-.835,3.87,.147,.193,wood);
    beam(0,awning-.008,1.149,3.96,.069,.058,oak);
    const top=(u,t)=>[u,height-.42*t-.113*sin(t*PI),-1.08+2.298*t];
    for(let j=0;j<8;j++){
      panel([top(-1.98,j/8),top(1.98,j/8),top(1.98,(j+1)/8),top(-1.98,(j+1)/8)],
        1,512*i+2+49*j,1022,49);
    }
    for(let j=0;j<13;j++){
      const span=3.96/13, start=-1.98+span*j,tex=1022/13;
      const tip=t=>[start+span*t,awning-.111-.094*sin(t*PI),1.226];
      for(let n=0;n<6;n++){
        panel([[start+span*n/6,awning,1.218],[start+span*(n+1)/6,awning,1.218],tip((n+1)/6),tip(n/6)],
          1+tex*(j+n/6),512*i+395,tex/6,114);
      }
    }
    // Hanging enamel sign, pendant lanterns and brass mounting rings.
    const signY=awning-.409;
    beam(0,signY,.833,1.907,.489,.084,wood);
    front(0,signY,.879,1.9,.481,1028,512*i+4,1016,248);
    for(const u of [-.729,.729]){
      stick([u,signY+.153,.833],[u,awning+.024,.833],.013,iron);
      beam(u,awning-.017,.83,.059,.072,.631,wood);
    }
    for(const u of [-1.427,1.427]){
      const y=awning-.483;
      stick([u,y+.207,.914],[u,awning+.005,.914],.014,iron);
      tub(u,y,.914,.114,.083,.248,honey,6);
      k.quayGlow?.(...pos(u,y,.914),1.48,.74,.145);
      for(const v of [-1,1])stick([u+.075*v,y-.147,.987],[u+.099*v,y+.156,.999],.012,iron);
      tub(u,y+.179,.914,.035,.168,.117,iron,6);
      tub(u,y-.148,.914,.126,.048,.073,iron,6);
      bead(u,y-.217,.914,.035,.05,.035,gold);
    }

    function hamper(u,y,d,r,t) {
      tub(u,y+.5*t,d,r*.985,r*.741,t,maple,12);
      tub(u,y+t,d,1.058*r,1.058*r,.053,birch,12);
      tub(u,y+.032,d,r*.796,r*.795,.048,wood,12);
      const edge=(j,v)=>[u+sin(j*PI/6)*r*(v?.993:.75),y+t*v,d+cos(j*PI/6)*r*(v?.993:.75)];
      for(let j=0;j<12;j++)panel([edge(j,1),edge(j+1,1),edge(j+1,0),edge(j,0)],1030+84*j,772,84,244);
      return y+t;
    }
    function flowers(u,y,d,w,hue) {
      for(let a=0;a<3;a++){
        const t=a*PI/3,du=w*cos(t),dd=w*sin(t),raise=a%2*.06;
        const edge=(s,v)=>[u+s*du*(v?.98:.54),y+v*w*.965+raise,d+s*dd*(v?.98:.54)];
        panel([edge(-1,1),edge(1,1),edge(1,0),edge(-1,0)],1030,1283+hue*512,1008,248);
      }
      for(let j=0;j<7;j++){
        const a=j*2.4;
        const dist=w*.412*(j===0?0:1);
        const b=y+w*(.45+.34*rand());
        const p=[u+dist*sin(a),b,d+dist*cos(a)];
        stick([u,y-.012,d],p,.009,green);
        bead(...p,w*.109,w*.109,w*.101,
          hue ? [0xff7064,0xffbd25,0xfdf6c4][j%3] : [0xe390dc,0x8b68bc,0xfef1e8][j%3]);
      }
    }
    function orchard(u,y,d,r,hue) {
      const colors=[[0xe4bb17,0xf9da2e,0xfaae31],[0xc53721,0x912515,0xfd6a28],[0x758d23,0xabbb36,0xe1db56]];
      for(let j=0;j<25;j++){
        const a=j*2.4,dist=r*.878*Math.sqrt(j/25),
          p=u+dist*sin(a),q=d+dist*cos(a),b=y+.061+.145*(1-j/25);
        bead(p,b,q,.079,.079,.088,colors[hue][j%3],6);
        if(j%4===0) {
          stick([p,b+.054,q],[p+.01,b+.11,q],.007,wood);
          bead(p-.024,b+.094,q,.044,.011,.029,0x577535);
        }
      }
    }
    function loaf(u,y,d,size=1) {
      bead(u,y+.127*size,d,.269*size,.143*size,.189*size,0xc76726,8);
      for(let j=-1;j<=1;j++){
        stick([u+(.103*j-.036)*size,y+(.25-.024*Math.abs(j))*size,d-.052*size],
              [u+(.103*j+.036)*size,y+(.25-.024*Math.abs(j))*size,d+.052*size],.017,birch);
      }
    }
    function baguettes(u,y,d) {
      // Split crusts travel with the slant of each loaf.
      for(let j=0;j<9;j++){
        const a=j*2.4,l=.395+rand()*.25;
        const dx=.301*sin(a), dz=.267*cos(a);
        const pt=(v,s=0)=>[u+dx*(.54+v*.494)+s,y-.087+l*v,d+dz*(.55+v*.425)];
        stick(pt(0),pt(1),.088,j%2?0xdc8833:0xc4772b);
        bead(...pt(1),.088,.101,.088,j%2?0xdc8833:0xc4772b);
        if(dz>0)for(let b=0;b<3;b++){
          const A=pt(.347+.189*b,-.051),B=pt(.401+.189*b,.051);
          A[2]+=.081;B[2]+=.081;
          stick(A,B,.013,0xf0b973);
        }
      }
    }
    function bottle(u,y,d,shade,scale=1) {
      const r=.108*scale;
      tub(u,y+.167*scale,d,r,r,.334*scale,shade);
      tub(u,y+.384*scale,d,r*.406,r,.102*scale,shade);
      tub(u,y+.469*scale,d,r*.41,r*.41,.081*scale,shade);
      tub(u,y+.514*scale,d,r*.505,r*.505,.052*scale,brass);
      tub(u,y+.195*scale,d,r*1.055,r*1.055,.118*scale,chalk);
      bead(u,y+.192*scale,d+r*1.03,.03,.039,.009,stripe);
    }
    function preserve(u,y,d,t) {
      tub(u,y+.114,d,.109,.109,.224,t);
      tub(u,y+.244,d,.109,.124,.057,chalk);
      tub(u,y+.242,d,.124,.122,.018,stripe);
      beam(u,y+.111,d+.105,.119,.083,.012,0xffeeaf);
      bead(u,y+.111,d+.118,.024,.024,.009,t);
    }
    function display(u,w) {
      beam(u,.986,.549,w,.045,.602,heartwood);
      for(const d of [.255,.859])beam(u,1.027,d,w,.104,.032,maple);
      for(const sign of [-1,1])beam(u+sign*w*.5,1.027,.555,.028,.104,.62,oak);
    }

    // A small runner down the counter and a bucket of mixed flowers.
    const runner=i%2?-.821:.836;
    beam(runner,.966,.577,.529,.009,.842,stripe);
    beam(runner,.657,.996,.529,.619,.012,stripe);
    for(const u of [runner-.216,runner+.216]){
      beam(u,.974,.579,.012,.008,.854,chalk);
      beam(u,.664,1.006,.012,.629,.011,chalk);
    }
    for(let j=0;j<14;j++){
      const u=runner-.251+j*.038;
      stick([u,.353,.997],[u,.313+rand()*.03,.997],.007,chalk);
    }
    const bucket=i%2?1.543:-1.543;
    const flowersAt=hamper(bucket,.089,.665,.313,.601);
    flowers(bucket,flowersAt,.665,.413,i%2);
    const bin=-bucket, topY=hamper(bin,.088,.677,.301,.506);
    if(i===0||i===3)orchard(bin,topY,.677,.259,0);
    if(i===1)flowers(bin,topY,.677,.416,0);
    if(i===2)baguettes(bin,topY,.677);

    if(i===0){
      // Two stacked fruit trays, jugs of juice and full orchard baskets.
      for(const u of [-.848,0,.848]){
        display(u,.78);
        const j=Math.round(u/.848)+1;
        orchard(u,1.037,.568,.282,[1,0,2][j]);
        const y=hamper(u,1.606,-.684,.287,.193);
        orchard(u,y,-.684,.26,j);
      }
      for(let j=0;j<11;j++){
        bottle(-1.459+.289*j,1.014,-.643,[0xaa301d,0xe9941a,0x70844f][j%3],.805+(j%2)*.16);
      }
    } else if(i===1) {
      // Clusters of lavender, chamomile and sunflowers wrap the stand.
      for(let j=-2;j<=2;j++){
        const u=j*.527, v=.094*(j%2);
        tub(u,1.164+v*.5,.568,.188,.112,.397+v,j%2?teal:bronze);
        tub(u,1.329+v,.568,.203,.203,.032,brass);
        flowers(u,1.349+v,.568,.491-j*.028,j%2?0:1);
      }
      for(let j=0;j<5;j++){
        const u=-1.247+.625*j;
        tub(u,1.741,-.647,.203,.135,.268,0xb05427);
        tub(u,1.845,-.647,.217,.217,.059,maple);
        flowers(u,1.868,-.647,.371,(j+1)%2);
        tub(u,1.158,-.647,.117,.088,.283,j%2?teal:chalk);
        tub(u,1.319,-.647,.074,.117,.066,j%2?teal:chalk);
      }
    } else if(i===2) {
      // The baker displays loaves in two heights and hanging pretzels.
      display(-.407,1.684);
      for(let j=0;j<6;j++)loaf(-.938+.528*(j%3),1.004+.178*Math.floor(j/3),.674-.228*Math.floor(j/3),.9);
      const h=hamper(.869,.965,.55,.286,.251);
      baguettes(.869,h,.55);
      for(let j=0;j<5;j++) {
        const u=-1.25+j*.625;
        loaf(u,1.011,-.643);
        loaf(u,1.609,-.643,.91);
        const ring=t=>[u+.19*cos(t),2.134+.123*sin(t),-.603];
        stick([u,2.224,-.603],[u,height-.147,-.603],.012,wood);
        for(let n=0;n<10;n++)stick(ring(n*PI/5),ring((n+1)*PI/5),.041,maple);
        stick([u-.1,2.25,-.605],[u+.12,2.024,-.573],.026,birch);
        stick([u+.1,2.25,-.605],[u-.12,2.024,-.573],.026,birch);
      }
    } else {
      display(-.678,1.046);orchard(-.678,1.054,.538,.321,0);
      for(let j=0;j<4;j++)preserve(.163+j*.309,.972,.692,j%2?0xf29a14:0xbb5811);
      for(let j=0;j<3;j++)preserve(.313+j*.309,1.246,.671,j%2?0xf29a14:0xbb5811);
      for(let j=0;j<8;j++) {
        const u=-1.32+.372*j;
        preserve(u,1.012,-.64,j%2?0xffa10c:bronze);
        bottle(u,1.61,-.64,j%2?0xe08a1c:0xa84413,.78+rand()*.435);
      }
      stick([-.214,1.066,.864],[.137,1.294,.896],.021,birch);
      for(let j=0;j<4;j++)tub(-.214,1.037+j*.031,.865,.061,.061,.022,maple);
    }
    for(const end of [-1,1]){
      // Little pots suspended from the ends of the counter.
      const u=end*1.787, y=awning-.416;
      for(const v of [-1,1])stick([u,y,.295+v*.164],[u,awning+.089,.295],.008,bronze);
      tub(u,y-.09,.295,.171,.114,.188,bronze);
      flowers(u,y,.295,.265,i%2);
      const warm=0xffce72;
      // A garland caught on the eaves.
      for(const u of [1.225,1.633]){
        front(u*end,awning+.09,1.222,.451,.197,1030,1283+(i%2)*512,1008,248);
      }
      for(let j=0;j<8;j++){
        const du=end*(1.844-j*.112);
        const py=awning+.054+.022*cos(j);
        bead(du,py,1.171,.101,.048,.142,j%2?green:0x6b8f32);
        if(j%3===0)bead(du,py+.071,1.203,.033,.034,.036,warm);
      }
    }
  }
  atlas?.flush();
}
