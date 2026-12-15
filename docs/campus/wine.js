// A red-wine lot, followed from bunches on the vine to a corked bottle.
// The viewing lane runs between the crush pad and the barrel gallery.
export const wineStops = [
  {id:'wine-pick',name:'Grape harvest',x:-50,z:9.6,role:'Vineyard picker',
    action:'Pickers select ripe bunches and lay them in shallow crates. Keeping the grapes intact protects the fruit on its short trip to the winery.',
    gear:'Trellis, picking snips, harvest crates',
    watch:'Look for the purple bunches tucked under the leaves and the full crates beside the row.'},
  {id:'wine-sort',name:'Hand sorting',x:-46,z:10.3,role:'Sorting crew',
    action:'Sorters spread the clusters in a thin layer and remove leaves and damaged berries. Only sound fruit goes on to the hopper.',
    gear:'Sorting table, harvest bins, reject tray',
    watch:'Follow the sorter’s hands across the berries. The loose leaves go into a separate tray.'},
  {id:'wine-crush',name:'Destem and crush',x:-41.9,z:10.3,role:'Crush pad operator',
    action:'A rotating cage separates the berries from their woody stems. Rollers split the skins and send the juice, skins and seeds together to the vat as must.',
    gear:'Feed hopper, destemmer, crushing rollers, must pump',
    watch:'Watch the wheel turn and the purple must fall into the sump below the rollers.'},
  {id:'wine-ferment',name:'Cap punchdown',x:-37.65,z:10.3,role:'Fermentation lead',
    action:'Yeast turns grape sugar into alcohol and carbon dioxide. The gas lifts skins into a floating cap, which the worker pushes back into the juice to keep it wet and extract colour and tannin.',
    gear:'Open fermenter, punchdown paddle, thermometer',
    watch:'Follow the paddle through the cap. The skins part and sink, revealing red juice beneath.'},
  {id:'wine-press',name:'Basket pressing',x:-33.35,z:10.3,role:'Press operator',
    action:'After fermentation the team drains the free-run wine. The press squeezes the remaining skins, collecting the more tannic press wine separately for blending.',
    gear:'Slatted basket press, pressure plate, collection pan',
    watch:'Look beneath the basket for the dark stream of press wine running into the pail.'},
  {id:'wine-oak',name:'Barrel ageing',x:-33.35,z:18,role:'Cellar hand',
    action:'The cellar team moves the wine into oak, where malolactic conversion can soften its acidity. They check and top up each barrel as the wine matures.',
    gear:'Oak barriques, bungs, barrel racks, sampling tap',
    watch:'Find the bung on the crown of the barrel and the tap used for drawing a sample.'},
  {id:'wine-clear',name:'Clarify and check',x:-29.4,z:18,role:'Cellar analyst',
    action:'The crew draws wine from above the sediment, called lees. After comparing blends of free-run and press wine, the team filters the selected blend and checks its clarity.',
    gear:'Settling tank, blending samples, sheet filter, clarity meter',
    watch:'Compare the sediment at the foot of the tank with the clearer wine in the glass.'},
  {id:'wine-bottle',name:'Fill and cork',x:-25.6,z:18,role:'Bottling operator',
    action:'Clean bottles move beneath the filler, then the corker seals each one. A final check catches a poor fill or crooked label before the bottles go into cases.',
    gear:'Filling head, corker, conveyor, labels, packing case',
    watch:'Trace one bottle along the line. Look for the cork and cream label on the finished bottles.'}
];

export function wine(k) {
  const T=k.THREE, {box,cyl,ball,mesh,rod,ground,block}=k;
  const {PI,sin,cos,hypot}=Math;
  const oak=0x834428,wood=0xae6237,honey=0xd0904f,heart=0x512c20,
    steel=0x9caaa9,iron=0x30403f,cream=0xffdfa4,brass=0xe9a34a,
    red=0x78223c,leaf=0x60772a,green=0x163f31,stone=0xc19069;
  let seed=139;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const grape=()=>[0x452043,0x70315c,0x542854,0x803557,0x582652][Math.floor(rand()*5)];
  const workers=k.workers || (k.workers=[]);
  const worker=(name,role,x,z,yaw,style={})=>workers.push({name,role,x,z,yaw,
    shirt:0xffedcc,apron:red,skin:0xbc7c54,hair:0x3f271e,...style});

  // All moving parts share three small instance buffers. The paddle, cap,
  // press and conveyor use campus time so nearby work stays synchronized.
  const motion=[
    {geo:new T.SphereGeometry(1,6,4),parts:[]},
    {geo:new T.CylinderGeometry(1,1,1,10),parts:[]},
    {geo:new T.BoxGeometry(),parts:[]}
  ];
  const animate=(type,color,place)=>motion[type].parts.push({color,place});
  function start(){
    const tool=new T.Object3D(),finish=new T.MeshLambertMaterial();
    function place(x,y,z,w,h,d,rz=0,rx=0,ry=0){
      tool.position.set(x,y,z);tool.scale.set(w,h,d);
      tool.rotation.set(rx,ry,rz,'YXZ');tool.updateMatrix();
    }
    for(const entry of motion){
      const m=new T.InstancedMesh(entry.geo,finish,entry.parts.length);
      entry.parts.forEach(({color},i)=>m.setColorAt(i,new T.Color(color)));
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.boundingSphere=new T.Sphere(new T.Vector3(-35,1.7,14),13.7);
      entry.m=m;k.scene.add(m);
    }
    function move(t){
      for(const {m,parts} of motion){
        for(let i=0;i<parts.length;i++){
          parts[i].place(t,place);m.setMatrixAt(i,tool.matrix);
        }
        m.instanceMatrix.needsUpdate=true;
      }
    }
    move(0);
    let last=0;
    k.tick(t=>{
      const p=k.camera.position, d=hypot(p.x+35,p.z-14);
      const distant=d>(k.state.quality==='light'?26:39);
      for(const entry of motion)entry.m.visible=!distant;
      if(distant||k.state.reduced){
        if(last){move(0);last=0}
        return;
      }
      if(t>last && t-last<(d>22?.085:1/30))return;
      move(t);last=t;
    });
  }
  const warm=new T.MeshBasicMaterial({color:0xffebaf});
  function light(x,y,z){
    cyl(x,y+.135,z,.043,.182,.122,green,10);
    cyl(x,y,z,.11,.095,.173,warm,10);
    cyl(x,y-.111,z,.136,.069,.069,brass,10);
    for(const u of [-1,1])for(const v of [-1,1])
      cyl(x+.076*u,y,z+.076*v,.009,.009,.225,iron,5);
    k.beacon?.(x,y-.113,z,.92);
  }
  function pergola(){
    const top=ground(-42,10.3)+2.99;
    for(const u of [-47.76,-43.965,-39.91,-35.72,-31.797]){
      const y=ground(u,9.22);
      box(u,(y+top)/2,9.22,.137,top-y+.067,.141,oak);
      box(u,y+.215,9.22,.259,.441,.267,stone);
      box(u,top-.211,9.22,.214,.214,.212,honey);
      box(u,top-.041,10.186,.153,.136,2.568,wood);
      rod([u,top-.991,9.224],[u,top-.113,10.402],.071,oak,5);
      block(u,9.22,.24,.254);
    }
    for(const v of [9.22,10.33,11.295])
      box(-39.77,top+.066,v,16.58,.14,.123,oak);
    for(let n=0;n<19;n++){
      const u=-47.823+.899*n;
      box(u,top+.183,10.19,.083,.095,2.458,honey);
      for(const v of [9.23,11.27]){
        if(rand()<.16)continue;
        for(let i=0;i<4;i++)
          ball(u+.73*rand()-.36,top+.141+.121*rand(),v+.268*rand()-.15,
            .329,.146,.222,[0x60782e,0x7b8b39,0x465c25][i%3],5);
      }
    }
    for(const {x,z,id} of wineStops.slice(1,5)){
      const v=id==='wine-press'?11.294:10.33;
      const h=ground(x,z)+(id==='wine-press'?2.652:2.341);
      cyl(x,(top+h)/2,v,.013,.013,top-h,iron,5);
      light(x,h,v);
    }
    const h=ground(-50,9.6)+2.06;
    cyl(-50.32,h-1.07,9.6,.034,.065,2.419,oak,6);
    box(-50.09,h+.216,9.6,.684,.065,.087,oak);
    light(-49.91,h,9.6);
  }
  function platform(x,z,w,d,top){
    // The walking surface drops toward the river. Bury each foundation
    // down to its lowest corner and keep the equipment absolutely level.
    const low=ground(x,z+d/2)-.07;
    box(x,(low+top)/2,z,w,top-low,d,stone);
    box(x,top-.035,z,w+.07,.07,d+.07,0xe1be91);
    block(x,z,w,d);
  }
  function bench(x,z,w,d,y){
    for(const s of [-1,1])for(const r of [-1,1]){
      const u=x+s*(w/2-.1),v=z+r*(d/2-.095),b=ground(u,v)-.052;
      box(u,(b+y)/2,v,.09,y-b,.09,oak);
      box(u,b+.159,v,.106,.097,.106,iron);
    }
    box(x,y-.128,z,w-.064,.09,d-.06,heart);
    for(let j=0;j<5;j++)box(x,y-.045,z+d*(j-2)/5,w,.09,d/5-.006,j%2?wood:honey);
    block(x,z,w,d);
  }
  function bunch(x,y,z,s=1){
    for(let i=0;i<11;i++){
      const r=i<5?.052:i<9?.032:.011;
      const a=i*2.51, u=s*r*cos(a),v=s*r*sin(a);
      const w=s*(.033+.008*rand());
      ball(x+u,y-s*.013*i,z+v,w,w*1.08,w,grape(),5);
    }
    rod([x,y,z],[x+.029*s,y+.11*s,z],.008*s,leaf,5);
  }
  function crate(x,y,z,w=.61,d=.42,full=true){
    box(x,y+.02,z,w,.04,d,heart);
    for(const s of [-1,1]){
      for(const t of [-1,1])box(x+s*(w/2-.032),y+.148,z+t*(d/2-.03),.05,.29,.054,oak);
      for(const h of [.068,.166,.264]){
        box(x,y+h,z+s*d/2,w,.084,.022,wood);
        box(x+s*w/2,y+h,z,.024,.084,d,honey);
      }
    }
    if(!full)return;
    box(x,y+.191,z,w-.052,.107,d-.036,0x472242);
    for(let i=0;i<5;i++)bunch(x+w*(rand()-.5)*.7,y+.316+.038*rand(),z+d*(rand()-.5)*.56,.87);
  }
  function harvest({x,z}){
    for(const s of [-1,1]){
      const v=z+s*1.15;
      cyl(x,ground(x,v)+.86,v,.054,.07,1.84,oak,8);
      cyl(x,ground(x,v)+1.79,v,.069,.069,.063,iron,8);
    }
    for(const h of [.73,1.12,1.53]){
      rod([x,ground(x,z-1.15)+h,z-1.15],[x,ground(x,z+1.15)+h,z+1.15],.011,iron,5);
    }
    for(let i=-1;i<=1;i++){
      const v=z+.73*i,b=ground(x,v);
      rod([x-.17,b,v+.09],[x,b+.92,v],.064,heart,7);
      for(const s of [-1,1]){
        rod([x,b+.88,v],[x,b+1.25,v+s*.35],.034,oak);
        for(let j=0;j<9;j++){
          const t=v+s*rand()*.42;
          ball(x+rand()*.23-.134,ground(x,t)+1.26+.34*rand(),t,
            .155,.108,.147,[leaf,0x567226,0x869a31,0x719033][j%4],6);
        }
      }
      for(const n of [-1,0,1])bunch(x+.09,b+1.07+n*.047,v+.197*n,1.18);
    }
    block(x,z,.42,2.43);
    worker('Harvest picker','sort',x+.51,z,-PI/2,{hat:'straw',apron:green});
    const u=x+.99,v=z+.92,b=ground(u,v-.21);
    platform(u,v,1.47,.62,b+.05);
    for(const s of [-1,1])crate(u+s*.34,b+.05,v);
    // Rest a pair of picking snips on the rim between the two crates.
    for(const s of [-1,1]){
      rod([u+.038*s,b+.372,v-.141],[u-.02*s,b+.372,v+.104],.009,steel,5);
      rod([u+.038*s,b+.378,v-.146],[u+.011*s,b+.378,v-.049],.016,red,6);
    }
    cyl(u,b+.383,v,.019,.019,.012,brass,6);
  }
  function sort({x,z}){
    const y=ground(x,z-.62)+.90;
    bench(x,z,2.53,.72,y);
    worker('Grape sorter','sort',x,z-.62,0,{man:true,hair:0x6a3923,apron:0x284d53});
    box(x,y+.01,z,1.32,.02,.684,steel);
    for(const s of [-1,1])box(x,y+.045,z+s*.342,1.41,.087,.029,iron);
    for(let i=0;i<10;i++)bunch(x+(i%5-2)*.228,y+.145+.025*rand(),z-.14+Math.floor(i/5)*.26,.85);
    for(let i=0;i<12;i++)ball(x+rand()-.5,y+.055,z+.19*rand(),.031,.032,.031,grape(),6);
    crate(x-.936,y,z,.52,.55);
    box(x+.941,y+.027,z,.56,.056,.53,oak);
    for(let i=0;i<8;i++)ball(x+.73+rand()*.38,y+.066,z-.15+rand()*.33,.072,.022,.061,leaf,6);
  }
  function crusher({x,z}){
    const y=ground(x,z);
    platform(x,z,2.23,1.47,y+.205);
    for(const i of [-1,1])for(const j of [-1,1]){
      box(x+i*.77,y+.603,z+j*.35,.108,.86,.108,iron);
    }
    cyl(x+.12,y+1.23,z,.307,.307,1.28,steel,16,0,0,PI/2);
    for(const side of [-1,1]){
      box(x,y+.973,z+side*.36,1.68,.136,.124,green);
      cyl(x+.12+side*.624,y+1.23,z,.327,.327,.061,iron,16,0,0,PI/2);
      box(x-.38,y+1.575,z+side*.317,1.04,.442,.043,steel,0,side*.46);
      box(x-.38+side*.42,y+1.574,z,.041,.44,.785,steel,0,0,-side*.424);
    }
    box(x-.38,y+1.695,z,.862,.096,.626,0x522338);
    for(let i=0;i<7;i++)bunch(x-.721+.66*rand(),y+1.86+.049*rand(),z+.405*(rand()-.5),1.08);
    // Spoked flywheel on the front shaft.
    const u=x+.48,v=z+.445;
    mesh(new T.TorusGeometry(.343,.043,6,24),red,u,y+1.205,v);
    cyl(u,y+1.205,v,.092,.092,.24,brass,10,PI/2);
    for(let i=0;i<3;i++)animate(2,red,(t,p)=>p(u,y+1.205,v,.66,.039,.048,t*2.38+i*PI/3));
    for(let i=0;i<5;i++)box(x-.31+i*.132,y+1.207,z+.28,.026,.403,.033,iron);
    box(x-.252,y+.793,z+.252,.449,.119,.506,steel,0,.15);
    box(x-.252,y+.354,z+.383,.799,.278,.558,iron);
    box(x-.252,y+.492,z+.383,.748,.024,.509,red);
    for(let j=0;j<4;j++)
      animate(1,red,(t,p)=>p(x-.409+.093*j,y+.644,z+.466,.017+.008*sin(8*t+j),.281,.021));
    for(let i=0;i<10;i++){
      const q=rand();
      animate(0,grape(),(t,p)=>{
        const f=(q+t*1.91)%1;
        p(x-.403+q*.31,y+.769-.266*f*f,z+.397+.065*f,.043,.065,.038);
      });
    }
    // Expose three rollers inside a loop of flexible hose on the must pump.
    const px=x+.441,py=y+.481,pz=z+.598;
    box(px,y+.357,pz-.201,.441,.304,.268,green);
    cyl(px,py,pz-.073,.236,.236,.138,iron,18,PI/2);
    mesh(new T.TorusGeometry(.189,.035,6,20),red,px,py,pz+.011);
    rod([x+.102,y+.327,pz],[px,y+.292,pz],.036,red);
    rod([px,py+.189,pz],[x+.834,py+.189,pz],.036,red);
    rod([x+.834,py+.189,pz],[x+.834,py+.189,z-.328],.036,red);
    for(let j=0;j<3;j++){
      const phase=j*2*PI/3;
      animate(1,steel,(t,p)=>{
        const a=phase-2*t;
        p(px+.104*cos(a),py+.104*sin(a),pz+.016,.053,.072,.053,0,PI/2);
      });
    }
    cyl(px,py,pz+.016,.044,.044,.082,brass,10,PI/2);
    worker('Crush pad operator','carrier',x-1.384,z-.408,PI*.41,{man:true,shirt:0xd7ad6f,apron:green});
  }

  let brushed;
  // The top lip stays clear of the skins. A separate inner wall lets the
  // visitor look down into the fermenter from the edge of the viewing lane.
  function ferment({x,z}){
    const y=ground(x,z);
    platform(x,z,1.22,1.36,y+.174);
    const wall=new T.CylinderGeometry(.527,.527,.81,32,1,true);
    brushed=texture(c=>{
      const g=c.createLinearGradient(0,0,768,0);
      const bands=['#a8ada4','#dad7c7','#928f7f','#6e797a','#eceee6','#acbdbb','#7f857c','#b0afa5',
        '#a8ada4','#dad7c7','#928f7f','#6e797a','#eceee6','#acbdbb','#7f857c','#b0afa5','#a8ada4'];
      bands.forEach((v,i)=>g.addColorStop(i/(bands.length-1),v));
      c.fillStyle=g;c.fillRect(0,0,768,384);
      for(let j=0;j<1250;j++){
        c.fillStyle=j%2?'#2a19110c':'#ffffff0f';
        c.fillRect(rand()*768,rand()*384,rand()*132,.84);
      }
      c.fillStyle='#404743';
      for(let j=0;j<12;j++)c.fillRect(64*j,0,1.4,384);
    });
    brushed.side=T.DoubleSide;
    mesh(wall,brushed,x,y+.646,z);
    for(const h of [.25,.33,.829,1.045]){
      mesh(new T.TorusGeometry(.532,.018,6,32),h===1.045?steel:iron,x,y+h,z,0,PI/2);
    }
    cyl(x,y+.579,z,.52,.52,.719,new T.MeshPhongMaterial({
      color:0x771d39,specular:0xf9b685,shininess:52,emissive:0x260619
    }),28);
    for(let i=0;i<10;i++){
      const a=PI*i/5;
      box(x+.526*sin(a),y+.592,z+.526*cos(a),.009,.483,.005,0x72817f,a);
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      ball(x+.533*sin(a),y+.766,z+.533*cos(a),.014,.014,.014,iron,5);
    }
    cyl(x,y+.588,z+.544,.105,.105,.083,iron,16,PI/2);
    cyl(x,y+.588,z+.591,.09,.09,.018,cream,16,PI/2);
    for(let j=-4;j<=4;j++){
      const a=j*.557;
      box(x+.073*sin(a),y+.588+.073*cos(a),z+.602,.007,.018,.004,iron,0,0,-a);
    }
    box(x+.019,y+.61,z+.604,.104,.013,.006,red,0,0,.78);
    cyl(x,y+.337,z+.603,.042,.042,.212,brass,8,PI/2);
    box(x,y+.397,z+.682,.167,.035,.034,red);
    worker('Fermentation lead','stir',x-.76,z,PI/2,{reach:.76,man:false,skin:0xd89b6c,hair:0x542c22});

    // This is the same motion as the worker's two-handed paddle. Each
    // skin is displaced radially and submerged as the blade passes it.
    let dx=0,dz=0,dip=0;
    for(let i=0;i<147;i++){
      const a=i*2.39996,r=.471*Math.sqrt((i+.5)/147);
      const u=r*cos(a),v=r*sin(a),size=.036+.018*rand();
      animate(0,grape(),(t,p)=>{
        if(i===0){
          dx=.10*sin(1.58*t);dz=-.155*cos(1.58*t);
          dip=1-.32*sin(3.16*t);
        }
        const du=u-dx,dv=v-dz,dist2=du*du+dv*dv;
        const push=Math.max(0,1-dist2/.091);
        const bob=sin(i+t*2.6);
        p(x+u+du*push*.43,y+.966+.01*bob-push*push*dip*.147,z+v+dv*push*.43,
          size,.029+.006*bob,size*.942);
      });
    }
    for(let j=0;j<19;j++){
      const a=2.4*j,r=.229+.212*rand();
      animate(0,0xf0ac9d,(t,p)=>{
        const q=(t*.65+j*.331)%1,w=.003+.012*sin(q*PI);
        p(x+r*sin(a),y+.941+q*.076,z+r*cos(a),w,w,w);
      });
    }
    // A jacketed holding tank and the must hose run behind the open vat.
    const u=x+1.05,v=z-.638,b=ground(u,v);
    platform(u,v,.752,.762,b+.129);
    cyl(u,b+.973,v,.357,.357,1.49,brushed,24);
    cyl(u,b+1.809,v,.093,.36,.188,steel,24);
    for(const h of [.304,1.639,1.705])cyl(u,b+h,v,.371,.371,.044,iron,20);
    cyl(u,b+1.94,v,.117,.117,.116,brass,12);
    const hose=[[u,b+.48,v+.35],[u-.097,b+.279,v+.608],[u-.414,b+.227,v+.607],[x+.493,y+.345,z+.058]];
    for(let i=1;i<hose.length;i++)rod(hose[i-1],hose[i],.032,red,7);
  }
  function press({x,z}){
    const y=ground(x,z);
    platform(x,z,1.54,2.17,y+.266);
    cyl(x,y+.632,z,.61,.61,.123,iron,22);
    cyl(x,y+.71,z,.594,.594,.038,red,22);
    cyl(x,y+1.003,z,.475,.475,.589,0x482234,20);
    for(let i=0;i<22;i++){
      const a=PI*i/11;
      box(x+.485*sin(a),y+1.064,z+.485*cos(a),.126,.721,.05,i%2?wood:honey,a);
    }
    for(const h of [.815,1.304])mesh(new T.TorusGeometry(.52,.032,5,24),iron,x,y+h,z,0,PI/2);
    for(const s of [-1,1]){
      box(x+s*.47,y+.426,z,.155,.332,.21,oak);
      box(x+s*.635,y+1.253,z,.117,1.455,.188,red);
      box(x+s*.635,y+1.901,z,.176,.224,.239,iron);
    }
    box(x,y+1.923,z,1.489,.169,.242,red);
    cyl(x,y+1.909,z,.138,.138,.283,brass,12);
    animate(1,oak,(t,p)=>p(x,y+1.508+.122*cos(t*1.1),z,.469,.128,.469));
    animate(1,iron,(t,p)=>p(x,y+1.884+.122*cos(t*1.1),z,.066,.831,.066));
    for(let i=0;i<7;i++)
      animate(1,steel,(t,p)=>p(x,y+1.626+.045*i+.117*cos(t*1.1),z,.072,.018,.072));
    animate(2,iron,(t,p)=>p(x,y+2.271+.122*cos(t*1.1),z,.816,.047,.045,0,0,2*sin(t*1.1)));
    // A separate runnel catches the wine released under pressure.
    cyl(x,y+.633,z+.615,.056,.056,.335,brass,8,PI/2);
    cyl(x,y+.379,z+.803,.217,.155,.231,steel,16);
    cyl(x,y+.482,z+.803,.219,.218,.018,iron,16);
    cyl(x,y+.499,z+.803,.197,.197,.012,red,16);
    animate(1,0x9b2940,(t,p)=>{
      const r=.013+.008*sin(t*1.1);
      p(x,y+.566,z+.771,r,.141,r);
    });
    worker('Basket press operator','cellar',x+1.108,z,-PI/2,{man:true,shirt:0x87a4af,
      hat:'cap',apron:heart,skin:0x8f563b});
  }

  // A cutaway cellar with four vaulted bays. Individual stave joints and
  // hoop rivets are baked into one small repeating oak texture.
  function texture(draw){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=384;draw(canvas.getContext('2d'));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x51352b});
  }
  const cooperage=texture(c=>{
    c.fillStyle='#48281c';c.fillRect(0,0,768,384);
    for(let i=0;i<24;i++){
      const x=i*32;
      c.fillStyle=['#ac6737','#a66032','#a96e40','#b57945'][i%4];
      c.fillRect(x,0,30,384);
      c.fillStyle='#f7c582';c.fillRect(x,0,1.92,384);
      for(let j=0;j<24;j++){
        c.fillStyle=j%2?'#722e1b5a':'#ffd88d3d';
        c.fillRect(x+rand()*29,rand()*356,rand()*2.06,rand()*120);
      }
    }
    for(const y of [0,63,142,230,301,365]){
      c.fillStyle='#261c17';c.fillRect(0,y,768,19);
      c.fillStyle='#514942';c.fillRect(0,y+1,768,15);
      c.fillStyle='#ccb687';c.fillRect(0,y+1,768,2);
      c.fillStyle='#eabb77';
      for(let i=0;i<8;i++){
        c.beginPath();c.arc(i*96+21,y+9,3.1,0,2*PI);c.fill();
      }
    }
  });
  const cask=new T.LatheGeometry([[-.53,.346],[-.485,.375],[-.262,.413],[0,.432],
    [.262,.413],[.485,.375],[.53,.346]].map(([y,r])=>new T.Vector2(r,y)),18);
  function barrel(x,y,z,spigot=false){
    mesh(cask,cooperage,x,y,z,0,PI/2);
    cyl(x,y,z,.349,.349,1.04,wood,12,PI/2);
    cyl(x,y,z-.528,.327,.327,.033,honey,16,PI/2);
    for(let i=-2;i<=2;i++){
      const u=.113*i,l=Math.sqrt(.316*.316-u*u);
      box(x+u,y,z-.547,.005,2*l,.005,oak);
    }
    cyl(x,y+.436,z,.066,.051,.059,heart,8);
    if(spigot){
      cyl(x,y-.103,z-.627,.048,.048,.168,brass,10,PI/2);
      cyl(x,y-.157,z-.698,.031,.031,.11,brass,8);
      cyl(x,y-.041,z-.67,.017,.017,.12,iron,6);
      box(x,y+.013,z-.67,.139,.026,.03,red);
      cyl(x,y+.122,z-.553,.117,.117,.014,red,14,PI/2);
      for(const side of [-1,1])
        box(x+side*.033,y+.124,z-.564,.018,.118,.013,cream,0,0,-side*.47);
    }
  }
  function cellar({x,z}){
    const face=16.64,back=20.75;
    const brick=texture(c=>{
      c.fillStyle='#dbb990';c.fillRect(0,0,768,384);
      for(let i=0;i<12;i++)for(let j=-1;j<10;j++){
        const u=(j+(i%2)/2)*76.8,v=32*i;
        c.fillStyle=['#b7643e','#ac5536','#a45737','#ad613d'][~~(rand()*4)];
        c.fillRect(u,v,74,29.4);
        c.fillStyle='#724128';c.fillRect(u,v+27,74,2.3);
        c.fillStyle='#ffc27c';c.fillRect(u,v,74,1.3);
      }
    });
    brick.map.repeat.set(5.6,2.25);
    box(-32.68,2.16,back,18.24,4.54,.32,brick);
    block(-32.68,back,18.24,.32);
    box(-41.62,2.21,18.72,.38,4.55,4.1,stone);
    block(-41.62,18.72,.38,4.1);
    const tiles=texture(c=>{
      c.fillStyle='#512b22';c.fillRect(0,0,768,384);
      for(let j=0;j<11;j++)for(let i=0;i<23;i++){
        const w=768/23,h=384/11,u=i*w,v=j*h;
        const tile=c.createLinearGradient(u,0,u+w,0);
        ['#963e24','#c76238','#f29158','#ba5d38','#75331f'].forEach((r,m)=>tile.addColorStop(m/4,r));
        c.fillStyle=tile;c.fillRect(u,v,w,h-2.1);
        c.fillStyle='#4b291a50';c.fillRect(u,v,w,5);
      }
    });
    tiles.map.repeat.x=4;
    for(const s of [-1,1]){
      box(-32.69,4.731,18.585+s*1.329,18.82,.183,2.886,tiles,0,s*.249);
      box(-32.69,4.38,18.585+s*2.682,18.85,.156,.102,oak);
      box(-32.69,4.351,18.585+s*2.726,18.88,.062,.06,brass);
      for(const side of [-1,1])
        box(-32.69+side*9.366,4.664,18.585+s*1.329,.155,.159,2.915,wood,0,s*.249);
    }
    rod([-42.177,5.149,18.585],[-23.23,5.149,18.585],.129,oak,8);
    box(-32.69,4.454,18.58,18.34,.119,5.19,oak);
    const tri=new T.Shape();
    tri.moveTo(-2.56,0);tri.lineTo(2.56,0);tri.lineTo(0,.686);tri.closePath();
    const endwall=new T.ExtrudeGeometry(tri,{depth:.094,bevelEnabled:false});
    for(const side of [-1,1])
      mesh(endwall,stone,-32.69+side*9.14,4.398,18.585,PI/2);
    box(-32.69,4.31,16.06,18.79,.27,.2,oak);
    box(-32.69,4.45,16.02,18.82,.083,.26,honey);
    box(-32.69,2.82,back-.23,17.83,.23,.21,heart);
    box(-40.49,3.34,18.62,2.33,1.81,4.43,stone);
    const shape=new T.Shape();
    shape.moveTo(-1.95,4.39);shape.lineTo(-1.95,2.47);shape.lineTo(-1.726,2.47);
    shape.absarc(0,2.47,1.726,PI,0,true);shape.lineTo(1.95,2.47);
    shape.lineTo(1.95,4.39);shape.closePath();
    const vault=new T.ExtrudeGeometry(shape,{depth:4.42,bevelEnabled:false,curveSegments:12});
    const plaster=new T.MeshLambertMaterial({color:0xc08c62,emissive:0x271408});
    for(let i=0;i<=4;i++){
      const u=-39.2+3.9*i;
      box(u,1.29,face,.432,2.62,.55,stone);
      for(const h of [.257,2.34,2.47])box(u,h,face,.559,.168,.679,cream);
      block(u,face,.43,.55);
      if(i===4)continue;
      const center=u+1.95;
      mesh(vault,plaster,center,0,16.28);
      for(let n=-6;n<=6;n++){
        const a=n*PI/13;
        box(center+1.864*sin(a),2.47+1.864*cos(a),16.205,.431,n===0?.43:.289,.21,
          n%2?0xdfb685:0xedc89e,0,0,-a);
      }
      // Each pool of amber light sits directly over the workstation.
      cyl(center,3.73,18.05,.019,.019,1.08,iron,5);
      cyl(center,3.081,18.05,.202,.346,.217,green,12);
      ball(center,2.942,18.05,.175,.147,.175,warm,8);
      cyl(center,2.976,18.05,.318,.318,.024,brass,12);
      k.beacon?.(center,2.86,18.05,.935);
      // Brass glints on the arch bosses and oak string course.
      cyl(center,4.305,16.066,.099,.099,.086,brass,10,PI/2);
      for(let j=-4;j<=4;j++)
        box(center+j*.413,4.201,16.073,.121,.178,.147,wood);
      for(const d of [-1.43,1.43])box(center+d,1.47,back-.208,.127,2.88,.154,oak);
    }
    // Racks in the shaded rear bay, one working barrel on the near cradle.
    for(const row of [0,1,2]){
      const count=7-row;
      for(let j=0;j<count;j++)barrel(-40.78+.463*row+j*.926,.559+row*.77,19.71);
    }
    block(-38,19.71,6.51,1.19);
    for(const v of [19.38,20.01])box(-37.98,.115,v,6.5,.171,.114,oak);
    for(const u of [-38.35,-37.43,-36.51])barrel(u,.591,18.32);
    for(const u of [-37.9,-36.96])barrel(u,1.37,18.32);
    block(-37.43,18.32,2.71,1.17);
    for(const v of [18,18.64])box(-37.43,.163,v,2.76,.205,.119,oak);
    barrel(x,.975,z,true);
    for(const s of [-1,1]){
      box(x,.452,z+s*.364,1.26,.188,.166,wood);
      for(const q of [-1,1]){
        box(x+q*.371,.29,z+s*.364,.134,.712,.166,heart,0,0,-q*.247);
        box(x+q*.345,.586,z+s*.364,.143,.238,.158,honey,0,0,q*.741);
      }
    }
    block(x,z,1.31,1.24);
    worker('Cellar hand','cellar',x-.877,z,PI/2,{man:true,skin:0xa26446,shirt:0xe2ae76,apron:green});
    for(const u of [-34.08,-33.14])barrel(u,.583,19.78);
    barrel(-33.61,1.343,19.78);
    block(-33.61,19.78,1.9,1.17);
    for(const v of [19.41,20.14])box(-33.61,.14,v,1.982,.22,.139,heart);
  }
  function clear({x,z}){
    bench(x,z,2.692,.861,.91);
    const u=x-.853;
    cyl(u,1.493,z,.357,.357,1.075,brushed,20);
    cyl(u,2.103,z,.146,.354,.149,steel,20);
    for(const h of [.947,1.12,1.84,2.032])cyl(u,h,z,.372,.372,.04,iron,20);
    cyl(u,2.214,z,.168,.168,.093,brass,12);
    // The narrow inspection tube shows the boundary above the lees.
    cyl(u,1.454,z-.37,.05,.05,.823,0xab3044,10);
    cyl(u,1.182,z-.37,.054,.054,.28,0x45202c,10);
    for(const h of [1.054,1.88])cyl(u,h,z-.361,.074,.074,.062,brass,10);
    for(let j=0;j<7;j++)box(u+.073,1.172+.091*j,z-.364,.055,.012,.01,cream);
    const pipe=[[u+.24,1.56,z],[u+.52,1.56,z],[u+.52,1.27,z],[x+.059,1.27,z]];
    for(let j=1;j<pipe.length;j++)rod(pipe[j-1],pipe[j],.033,brass,8);
    for(let i=0;i<8;i++){
      box(x-.144+i*.073,1.161,z,.064,.404,.451,i%2?iron:cream);
    }
    for(const sign of [-1,1])rod([x-.238,1.242,z+.228*sign],[x+.467,1.242,z+.228*sign],.021,brass);
    cyl(x+.11,1.456,z,.132,.132,.105,iron,14,PI/2);
    cyl(x+.11,1.456,z-.058,.11,.11,.018,cream,14,PI/2);
    box(x+.14,1.473,z-.077,.094,.017,.014,red,0,0,.54);
    // Filtered sample enters a small comparison cell behind the trial glasses.
    rod([x+.33,1.302,z+.115],[x+.768,1.302,z+.115],.026,brass);
    box(x+.843,1.064,z+.179,.412,.287,.274,green);
    box(x+.843,1.124,z+.039,.238,.071,.01,cream);
    cyl(x+.768,1.319,z+.115,.062,.062,.212,steel,10);
    cyl(x+.768,1.353,z+.115,.066,.066,.124,red,10);
    cyl(x+.768,1.435,z+.115,.073,.073,.048,iron,10);
    for(let j=0;j<3;j++)box(x+.778+.066*j,1.128,z+.031,.032,.036,.009,leaf);
    for(let i=0;i<3;i++){
      const v=x+.62+i*.227;
      cyl(v,.93,z-.143,.057,.057,.018,steel,10);
      cyl(v,1,z-.143,.01,.01,.149,steel,6);
      cyl(v,1.118,z-.143,.073,.039,.125,i===0?0x58212e:i===1?0x8a2739:0xb33e4c,10);
      cyl(v,1.183,z-.143,.074,.074,.009,cream,10);
    }
    worker('Cellar analyst','sample',x+.844,z+.701,PI,{man:false,skin:0x834c37,shirt:0xffeed9,apron:0x283f58});
  }
  function bottle({x,z}){
    const w=2.72;
    bench(x,z,w,.73,.78);
    box(x,.832,z,w,.112,.397,iron);
    for(let i=-11;i<=11;i++)box(x+i*.111,.889,z,.031,.014,.38,steel);
    for(const s of [-1,1]){
      box(x,.913,z+s*.153,w,.065,.032,steel);
      box(x+s*.405,1.327,z+.232,.124,1.103,.093,green);
      box(x+s*.405,1.79,z+.106,.17,.115,.38,steel);
      cyl(x+s*.405,1.723,z,.077,.077,.207,brass,12);
      const h=s<0?1.207:1.419;
      cyl(x+s*.405,h,z+.303,.073,.073,.097,brass,10);
    }
    box(x,1.896,z+.17,1.14,.194,.247,green);
    box(x,1.89,z+.031,1.02,.047,.042,brass);
    // The label web meets each bottle downstream of the corking head.
    cyl(x+.971,1.038,z+.276,.098,.098,.451,iron,10);
    cyl(x+.971,1.123,z+.276,.139,.139,.146,cream,16);
    cyl(x+.971,1.208,z+.276,.151,.151,.024,brass,16);
    cyl(x+.724,1.047,z+.13,.051,.051,.183,steel,12);
    box(x+.846,1.065,z+.131,.247,.128,.012,cream);
    // The bottles dwell under the heads before the conveyor indexes.
    const index=t=>{
      const f=Math.min(1,Math.max(0,(t%1-.69)/.31));
      return Math.floor(t)+f*f*(3-2*f);
    };
    const stroke=t=>Math.max(0,Math.min(1,Math.sin((t%1)*PI/.69)*1.42));
    animate(1,steel,(t,p)=>p(x-.405,1.557-.137*stroke(t*.67),z,.026,.25,.026));
    animate(1,brass,(t,p)=>p(x+.405,1.566-.118*stroke(t*.67),z,.064,.228,.064));
    for(let i=0;i<6;i++){
      for(const [y,h,r,color,from] of [[1.046,.301,.078,green,0],[1.199,.05,.062,green,0],
        [1.26,.115,.032,green,0],[1.305,.028,.04,green,0],[1.292,.076,.041,red,4],
        [1.051,.136,.079,cream,4.65],[1.022,.019,.08,red,4.65]]){
        animate(1,color,(t,p)=>{
          const j=(i+index(t*.67))%6;
          const sealed=from!==4||j>4||t*.67%1>.19;
          const size=j<from||!sealed?.001:r*Math.max(.001,Math.min(1,j*3,(6-j)*3));
          p(x+(j-3)*.405,y,z,size,h,size);
        });
      }
    }
    worker('Bottling operator','cellar',x+1.43,z+.182,-PI*.592,{man:false,shirt:0xefe2be,apron:green,hair:0x231a18});
    // Glazed bottle store on the rear wall.
    for(const h of [.984,1.527,2.071]){
      box(x,h,20.32,2.53,.055,.38,oak);
      box(x,h+.027,20.121,2.53,.022,.041,honey);
      for(let j=-5;j<=5;j++){
        const u=x+.205*j;
        cyl(u,h+.194,20.31,.064,.064,.339,green,7);
        cyl(u,h+.417,20.31,.027,.038,.12,green,7);
        cyl(u,h+.462,20.31,.031,.031,.069,red,7);
        cyl(u,h+.188,20.31,.066,.066,.112,cream,7);
      }
    }
    // Cased bottles waiting for dispatch.
    for(let j=0;j<3;j++){
      const u=x+.84-j*.83;
      for(const h of [0,.313])crate(u,h,19.57,.74,.564,false);
      block(u,19.57,.746,.571);
      for(let n=0;n<6;n++){
        const a=u+.178*(n%3-1),v=19.48+.187*Math.floor(n/3);
        cyl(a,.531,v,.079,.079,.342,green,8);
        cyl(a,.726,v,.032,.047,.117,green,8);
        cyl(a,.786,v,.034,.034,.054,red,8);
      }
    }
  }
  [harvest,sort,crusher,ferment,press,cellar,clear,bottle].forEach((build,i)=>build(wineStops[i]));
  pergola();
  start();
}
