import {provisions} from './provisions.js';
import {vineyard} from './vineyard.js';
import {paintContext,paintedTexture} from './surface-texture.js';
import {barrelGallery} from './cellar.js';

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

export function wine(k,hardware) {
  const T=k.THREE, {box,cyl,ball,mesh,rod,ground,block}=k;
  const {PI,sin,cos,hypot}=Math;
  const {drum,frame,gauge,union}=hardware.site(-1);
  const oak=0x834428,wood=0xae6237,honey=0xd0904f,heart=0x512c20,
    steel=0x9caaa9,iron=0x30403f,cream=0xffdfa4,brass=0xe9a34a,
    red=0x78223c,leaf=0x60772a,green=0x163f31,stone=0xc19069;
  let seed=139;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const grape=()=>[0x452043,0x70315c,0x542854,0x803557,0x582652][Math.floor(rand()*5)];
  const workers=k.workers || (k.workers=[]);
  const worker=(name,role,x,z,yaw,style={})=>workers.push({name,role,x,z,yaw,
    shirt:0xffedcc,apron:red,skin:0xbc7c54,hair:0x3f271e,...style});

  // Moving parts share instance buffers. The paddle, cap,
  // press and conveyor use campus time so nearby work stays synchronized.
  const stock=provisions(k),grapes=vineyard(k);
  // Crushed skins have folded edges and a depressed centre. The berry
  // skin and the wet cap use the same colour palette.
  const skin=new T.SphereGeometry(1,9,6),position=skin.attributes.position;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    position.setXYZ(i,x+.1*z*z,y*(1-.89*y*y)+.28*sin(5*x+z)+.12*z,z*(1+.16*x));
  }
  skin.computeVertexNormals();
  const motion=[
    {geo:new T.SphereGeometry(1,6,4),parts:[]},
    {geo:new T.CylinderGeometry(1,1,1,10),parts:[]},
    {geo:new T.BoxGeometry(),parts:[]},
    ...stock.rotating.map(geo=>({geo,parts:[],material:stock.glass})),
    {geo:skin,parts:[],material:new T.MeshPhongMaterial({shininess:19,specular:0x8a4152})}
  ];
  const animate=(type,color,place)=>motion[type].parts.push({color,place});
  function start(){
    const tool=new T.Object3D(),finish=new T.MeshLambertMaterial();
    function place(x,y,z,w,h,d,rz=0,rx=0,ry=0){
      tool.position.set(x,y,z);tool.scale.set(w,h,d);
      tool.rotation.set(rx,ry,rz,'YXZ');tool.updateMatrix();
    }
    for(const entry of motion){
      const m=new T.InstancedMesh(entry.geo,entry.material||finish,entry.parts.length);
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
    for(let i=0;i<5;i++){
      const a=i*2.5;
      grapes.bunch(x+.14*sin(a),y+.304+.028*rand(),z+.088*cos(a),.84,a,1.4);
    }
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
        const end=[x+.04*s,b+1.619,v+s*.196];
        rod([x,b+1.25,v+s*.35],end,.016,leaf);
        for(let j=0;j<9;j++){
          const a=j*2.4+s,t=.105*j;
          const start=[x+.04*s*t,b+1.25+.369*t,v+s*(.35-.154*t)];
          const tip=[x+cos(a)*.139,start[1]+.055,start[2]+sin(a)*.144];
          rod(start,tip,.005,leaf,5);
          grapes.leaf(...tip,.123+.045*rand(),PI/2+.62*sin(a),-.45+.42*cos(a),1.13*s+.74*sin(a));
        }
      }
      for(const n of [-1,0,1]){
        const h=b+1.07+n*.047,a=2.42*(i+n);
        rod([x,b+1.24,v+.28*n],[x+.115,h+.113,v+.212*n],.009,leaf,5);
        grapes.bunch(x+.115,h,v+.212*n,1.18,a);
        grapes.leaf(x+.115,h+.113,v+.212*n,.118,PI/2+sin(a)*.43,-.65,1.03);
      }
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
    box(x,y+.009,z,1.32,.018,.684,steel);
    for(const s of [-1,1])box(x,y+.045,z+s*.342,1.41,.087,.029,iron);
    // Bake contact shadows into the brushed-steel table. The tiny fruit
    // and their stems keep their grounding even with shadows switched off.
    const tray=texture(c=>{
      const g=c.createLinearGradient(0,0,0,384);
      ['#5b6563','#c3cecb','#b4bfb7','#80918e'].forEach((color,i)=>g.addColorStop(i/3,color));
      c.fillStyle=g;c.fillRect(0,0,768,384);
      for(let i=0;i<810;i++){
        c.fillStyle=i%2?'#42484f17':'#ffffff21';
        c.fillRect(768*(sin(i*4)+1)/2,384*(cos(i*7)+1)/2,83,.79);
      }
      function shadow(u,v,a,w,h){
        c.save();c.translate(384+u*768/1.32,192+v*384/.684);c.rotate(-a);
        c.scale(w,h);
        const shade=c.createRadialGradient(0,0,0,0,0,1);
        shade.addColorStop(0,'#280f27c0');shade.addColorStop(.6,'#30213a6b');shade.addColorStop(1,'#291c3100');
        c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
      }
      for(let i=0;i<10;i++){
        const row=i<5?-1:1,angle=(row>0?PI:0)+.54*sin(i*2.72+1.4);
        const u=(i%5-2)*.229+.017*sin(3*i),v=.124*row+.022*sin(5*i);
        grapes.bunch(x+u,y+.095,z+v,.828,angle,1.326);
        shadow(u-.057*sin(angle),v-.057*cos(angle),angle,58,84);
      }
      for(let i=0;i<12;i++){
        const u=rand()-.5,v=.043*sin(i*2.45);
        grapes.loose(x+u,y+.052,z+v,i*2.4);
        shadow(u,v,0,21,21);
      }
    });
    mesh(new T.PlaneGeometry(1.32,.684),tray,x,y+.021,z,0,-PI/2);
    crate(x-.936,y,z,.52,.55);
    box(x+.941,y+.027,z,.56,.056,.53,oak);
    for(let i=0;i<6;i++)grapes.leaf(x+.79+.115*(i%3),y+.079+i*.003,z-.08+.17*(i>>1),.094,i*2.4,-PI/2);
  }
  function crusher({x,z}){
    const y=ground(x,z);
    platform(x,z,2.23,1.47,y+.205);
    for(const i of [-1,1])for(const j of [-1,1]){
      box(x+i*.77,y+.603,z+j*.35,.108,.86,.108,iron);
    }
    drum(x+.12,y+1.23,z,.307,1.28,steel,2);
    for(const side of [-1,1]){
      drum(x+.12+side*.586,y+1.23,z,.313,.034,iron,2);
      box(x-.38,y+1.771,z+side*.407,1.06,.031,.048,iron);
    }
    for(const side of [-1,1]){
      box(x,y+.973,z+side*.36,1.68,.136,.124,green);
      cyl(x+.12+side*.624,y+1.23,z,.327,.327,.061,iron,16,0,0,PI/2);
      box(x-.38,y+1.575,z+side*.317,1.04,.442,.043,steel,0,side*.46);
      box(x-.38+side*.42,y+1.574,z,.041,.44,.785,steel,0,0,-side*.424);
    }
    box(x-.38,y+1.695,z,.862,.096,.626,0x522338);
    for(let i=0;i<7;i++)grapes.bunch(x-.66+.185*(i%4),y+1.85+.038*rand(),
      z+.115-.251*(i>>2),.94,i*2.26,1.07);
    // Spoked flywheel on the front shaft.
    const u=x+.48,v=z+.445;
    mesh(new T.TorusGeometry(.343,.043,6,24),red,u,y+1.205,v);
    cyl(u,y+1.205,v,.092,.092,.24,brass,10,PI/2);
    for(let i=0;i<3;i++)animate(2,red,(t,p)=>p(u,y+1.205,v,.66,.039,.048,t*2.38+i*PI/3));
    for(let i=0;i<5;i++)box(x-.31+i*.132,y+1.207,z+.303,.026,.403,.033,iron);
    box(x-.252,y+.793,z+.252,.449,.119,.506,steel,0,.15);
    box(x-.252,y+.354,z+.383,.799,.278,.558,iron);
    box(x-.252,y+.492,z+.383,.748,.024,.509,red);
    for(let j=0;j<4;j++)
      animate(1,red,(t,p)=>p(x-.409+.093*j,y+.644,z+.466,.017+.008*sin(8*t+j),.281,.021));
    for(let i=0;i<10;i++){
      const q=rand();
      animate(6,grape(),(t,p)=>{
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
    hardware.brushed(brushed);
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
    // The sample valve and dial face the viewing lane, clear of the paddle.
    gauge(x,y+.588,z-.555,.104,'cool');
    drum(x,y+.337,z-.603,.033,.212,steel,1);
    union(x,y+.337,z-.594,.033,1);
    cyl(x,y+.394,z-.674,.014,.014,.102,brass);
    box(x,y+.444,z-.674,.136,.024,.029,red);
    drum(x,y+.303,z-.699,.034,.101,steel);
    worker('Fermentation lead','stir',x-.76,z,PI/2,{reach:.76,man:false,skin:0xd89b6c,hair:0x542c22});

    // This is the same motion as the worker's two-handed paddle. Each
    // skin is displaced radially and submerged as the blade passes it.
    let dx=0,dz=0,dip=0;
    for(let i=0;i<147;i++){
      const a=i*2.39996,r=.471*Math.sqrt((i+.5)/147);
      const u=r*cos(a),v=r*sin(a),size=.036+.018*rand();
      animate(6,grape(),(t,p)=>{
        if(i===0){
          dx=.10*sin(1.58*t);dz=-.155*cos(1.58*t);
          dip=1-.32*sin(3.16*t);
        }
        const du=u-dx,dv=v-dz,dist2=du*du+dv*dv;
        const push=Math.max(0,1-dist2/.091);
        const bob=sin(i+t*2.6);
        p(x+u+du*push*.43,y+.966+.01*bob-push*push*dip*.147,z+v+dv*push*.43,
          size,.039+.006*bob,size*.942,.14*bob,.21*sin(a),a);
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
    drum(u,b+1.94,v,.117,.116,brass);
    drum(u,b+1.991,v,.133,.026,iron);
    // Sampling port above the separate low racking connection.
    drum(u,b+.75,v-.398,.033,.161,steel,1);
    union(u,b+.75,v-.395,.033,1);
    drum(u,b+.716,v-.476,.032,.11,steel);
    cyl(u,b+.822,v-.465,.019,.019,.095,brass);
    box(u,b+.873,v-.465,.123,.02,.034,red);
    drum(u,b+.382,v-.395,.043,.13,steel,1);
    union(u,b+.382,v-.421,.043,1);
    drum(u,b+.382,v-.468,.045,.021,iron,1);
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
    drum(x,y+1.909,z,.138,.283,brass);
    for(const s of [-1,1]){
      drum(x,y+1.909+s*.115,z,.15,.039,iron);
      cyl(x+s*.635,y+1.923,z+.132,.044,.044,.041,steel,6,PI/2);
    }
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

  // Individual stave joints and hoop rivets share one repeating oak texture.
  function texture(draw){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=384;draw(paintContext(canvas));
    const map=paintedTexture(canvas,4);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;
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
  // Two coopered heads share an atlas. The cellar stamps selected lots with
  // a bunch of grapes, leaving the tapped barrel clear for the sampling demo.
  const endGrain=texture(c=>{
    for(let i=0;i<12;i++){
      const x=i*64;
      c.fillStyle=['#c68042','#e9ac66','#d39451','#d89b5d','#c6874b'][i%5];
      c.fillRect(x,0,64,384);
      for(let j=0;j<23;j++){
        const u=x+2+j*2.6,v=134+193*sin(i*23+j*137);
        c.strokeStyle=j%2?'#773a255e':'#ffdd9e6b';c.lineWidth=1.6;
        c.beginPath();c.moveTo(u,v);
        c.bezierCurveTo(u+6,v+112,u-8,v+103,u+1,v+235);c.stroke();
      }
      c.fillStyle='#593524';c.fillRect(x,0,3,384);
      c.fillStyle='#ffde96';c.fillRect(x+3,0,2,384);
    }
    for(const x of [192,576]){
      const shade=c.createRadialGradient(x,192,108,x,192,192);
      shade.addColorStop(0,'#48191d00');shade.addColorStop(.87,'#48191d38');
      shade.addColorStop(1,'#281921db');c.fillStyle=shade;c.fillRect(x-192,0,384,384);
    }
    c.fillStyle=c.strokeStyle='#5e1f2fd6';c.lineWidth=7;
    c.beginPath();c.arc(576,192,84,0,2*PI);c.stroke();
    for(let i=0;i<3;i++)for(let j=i;j<3;j++){
      c.beginPath();c.arc(576+33*(j-i/2-1),172+i*31,14,0,2*PI);c.fill();
    }
    c.beginPath();c.moveTo(576,163);c.quadraticCurveTo(574,131,603,132);c.stroke();
    c.beginPath();c.ellipse(561,141,21,9,.57,0,2*PI);c.fill();
  });
  const heads=[0,1].map(i=>{
    const g=new T.CircleGeometry(.318,24),uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)/2);
    return g;
  });
  function barrel(x,y,z,spigot=false){
    mesh(cask,cooperage,x,y,z,0,PI/2);
    cyl(x,y,z,.349,.349,1.04,wood,12,PI/2);
    cyl(x,y,z-.528,.327,.327,.033,honey,16,PI/2);
    const stamped=!spigot&&Math.round(2*x+3*y)%3===0;
    mesh(heads[stamped?1:0],endGrain,x,y,z-.548,PI);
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
    barrelGallery(k);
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
    box(x+.112,1.161,z,.591,.382,.436,iron);
    for(let i=0;i<8;i++){
      box(x-.144+i*.073,1.161,z,.064,.404,.451,i%2?iron:cream);
    }
    for(const a of [-.207,.431])box(x+a,1.166,z,.053,.487,.579,green);
    frame(x-.2335,x+.4575,1.019,1.324,z,.251,.016);
    rod([x+.11,1.254,z],[x+.11,1.457,z],.029,steel);
    gauge(x+.11,1.478,z-.048,.129);
    // Filtered sample enters a small comparison cell behind the trial glasses.
    rod([x+.33,1.302,z+.115],[x+.768,1.302,z+.115],.026,brass);
    box(x+.843,1.064,z+.179,.412,.287,.274,green);
    box(x+.843,1.124,z+.039,.238,.071,.01,cream);
    cyl(x+.768,1.319,z+.115,.062,.062,.212,steel,10);
    cyl(x+.768,1.353,z+.115,.066,.066,.124,red,10);
    cyl(x+.768,1.435,z+.115,.073,.073,.048,iron,10);
    for(let j=0;j<3;j++)box(x+.778+.066*j,1.128,z+.031,.032,.036,.009,leaf);
    const bowl=new T.LatheGeometry([[0,.009],[.045,.016],[.071,.043],[.081,.087],[.079,.147],[.064,.208],
      [.061,.208],[.076,.147],[.078,.085],[.069,.045],[.043,.019],[0,.012]].map(p=>new T.Vector2(...p)),22);
    const crystal=new T.MeshPhongMaterial({color:0xcde9f1,specular:0xffffff,shininess:68,transparent:true,opacity:.24,depthWrite:false});
    const rim=new T.TorusGeometry(.062,.0023,4,24);
    for(let i=0;i<3;i++){
      const v=x+.62+i*.227;
      cyl(v,.922,z-.143,.054,.068,.01,steel,16);
      cyl(v,.988,z-.143,.007,.008,.126,steel,8);
      mesh(bowl,crystal,v,1.04,z-.143);
      mesh(rim,steel,v,1.248,z-.143,0,PI/2);
      const hue=[0x54213e,0x8a2139,0xbf4352][i];
      cyl(v,1.084,z-.143,.073,.027,.062,hue,18);
      cyl(v,1.132,z-.143,.077,.073,.036,hue,18);
      cyl(v,1.151,z-.143,.077,.076,.003,[0x832944,0xad344c,0xda5c66][i],18);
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
      drum(x+s*.405,1.723,z,.077,.207,steel);
      drum(x+s*.405,1.659,z,.089,.026,iron);
      drum(x+s*1.271,.839,z,.052,.416,steel,1);
      cyl(x+s*1.271,.839,z-.221,.03,.03,.034,iron,8,PI/2);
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
      for(const [part,from] of [[3,0],[4,4],[5,4.65]]){
        animate(part,0xffffff,(t,p)=>{
          const j=(i+index(t*.67))%6;
          const sealed=from!==4||j>4||t*.67%1>.19;
          const size=j<from||!sealed?.001:Math.max(.001,Math.min(1,j*3,(6-j)*3));
          p(x+(j-3)*.405,.896,z,size,1,size);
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
        stock.package(0,u,h+.028,20.31,.061*sin(j*2+h),1.035);
      }
    }
    // Cased bottles waiting for dispatch.
    for(let j=0;j<3;j++){
      const u=x+.84-j*.83;
      for(const h of [0,.313])crate(u,h,19.57,.74,.564,false);
      block(u,19.57,.746,.571);
      for(let n=0;n<6;n++){
        const a=u+.178*(n%3-1),v=19.48+.187*Math.floor(n/3);
        stock.package(0,a,.353,v,.193*sin(7*n+.59),1.084);
      }
    }
  }
  [harvest,sort,crusher,ferment,press,cellar,clear,bottle].forEach((build,i)=>build(wineStops[i]));
  pergola();
  start();
}
