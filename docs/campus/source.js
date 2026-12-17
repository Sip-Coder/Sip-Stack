import {grainSacks} from './sacks.js';
import {kernels} from './kernels.js';
import {hopCrates} from './hops.js';
import {orchard} from './orchard.js';
import {packedProduct} from './packages.js';
import {paintContext,paintedTexture} from './surface-texture.js';
// Two open workshops. The Source bays sit below the matching dairy, orchard
// and spring doors. The two Cask lines share the malt mill and mash tun.
const stops=[];
// Bottling and treatment face the paved aisle south of the rail cutting.
const treatmentRow=-29.45;
function stop(key,name,x,z,role,action,gear,watch) {
  const id='source-'+key;
  stops.push({id,name,x,z,role,action,gear,watch});
  return id;
}
const milk=[
  stop('chill','From pasture to chiller',-46.6,-40.5,'Dairy receiver',
    'The farm cools milk promptly after milking. At the dairy, the receiver takes a sample and sends accepted milk into a separate chilled silo.',
    'Farm cooler, bulk tank, sampling bench, receiving silo','Follow the silver inlet from the churn to the insulated vessel.'),
  stop('cream','Cream separator',-42.6,-40.5,'Dairy operator',
    'In the spinning bowl, lighter cream moves inward and denser skim milk moves outward. The operator recombines them for whole milk before homogenization.',
    'Disc separator, blending tank, valve homogenizer','Compare the two outlets above the red wheel, then find the moving homogenizer pistons.'),
  stop('milk-heat','Milk pasteurizer',-42.6,-35,'Pasteurizer operator',
    'Milk passes through a monitored heating stage and then a cooling section. The operator checks the record before releasing the batch for filling.',
    'Plate heat exchanger, holding tube, temperature recorder','Trace the warm copper line and the blue return around the plate stack.'),
  stop('carton','Cold carton line',-46.6,-35,'Dairy packer',
    'The packer checks fill level, seals the folded tops and verifies the lot code. The cartons stay chilled through delivery.',
    'Carton filler, sealing jaws, refrigerated cases','Watch a carton move from the filling head to the closing jaws.')
];
const juice=[
  stop('sort','Orange harvest',-36.8,-40.5,'Orchard sorter',
    'The sorter checks ripe oranges from the orchard and removes damaged fruit before washing. Fruit quality shapes the aroma in the glass.',
    'Field crates, sorting table, brush washer','Watch the sorter turn the fruit next to the wash rollers.'),
  stop('press','Citrus extractor',-32.8,-40.5,'Press operator',
    'A ribbed reamer turns against the flesh inside the orange half. The peel stays in the upper cup while the juice drains through a screen.',
    'Citrus reamer, finishing screen, juice catch pan','Watch the orange descend onto the rotating cone and follow the juice into the pan.'),
  stop('juice-heat','Juice pasteurizer',-32.8,treatmentRow,'Juice technician',
    'The technician checks the heating record against the treatment established for this juice. Rapid cooling helps preserve aroma on the way to the filling line.',
    'Balance tank, heat exchanger, holding tube, temperature dial','Follow the amber markers through the copper loop above the plates.'),
  stop('juice-pack','Orange juice bottler',-36.8,treatmentRow,'Juice packer',
    'The packer checks the level and cap on each bottle before the chilled juice goes into delivery crates.',
    'Bottle rinser, filling head, capper, crate','Follow one amber bottle along the moving belt.')
];
const water=[
  stop('spring','Protected spring',-27,-40.5,'Catchment steward',
    'The steward checks the spring surroundings and samples the incoming water. The covered intake feeds a closed tank. The front spout shows a separate sample stream.',
    'Stone spring house, intake screen, balance tank','Find the screened inlet beside the spout, then trace the pipe to the small tank.'),
  stop('filter','Sand and carbon',-23,-40.5,'Filter operator',
    'Sand traps suspended particles. Activated carbon helps remove unwanted tastes and odors before the water reaches its final treatment.',
    'Sand filter, carbon vessel, turbidity meter','Look for water moving through the sandy bed on the left and the dark carbon on the right.'),
  stop('uv','Water quality check',-23,treatmentRow,'Water technician',
    'Water passes through an enclosed ultraviolet chamber. The technician checks the lamp monitor and holds each lot for water quality clearance.',
    'Shielded UV chamber, flow meter, sample tap','Find the blue status light on the outside of the enclosed chamber.'),
  stop('water-pack','Still water bottler',-27,treatmentRow,'Bottling operator',
    'The operator checks clean glass bottles as the filler dispenses still spring water. A sealed cap and lot code keep the source traceable.',
    'Inspection gate, measured filler, capper, labeling roller, crate','Watch the blue bottles pass under the brass filling head.')
];
const mill=stop('mill','Barley and malt',-45,-23.65,'Maltster',
  'The maltster steeps barley, lets it germinate and dries it in a kiln. Rollers crack the malt into grist so water can reach the starchy interior.',
  'Barley sheaves, malt sacks, hopper, roller mill','Watch the mill wheel turn and the pale grist fall into the bin.');
const mash=stop('mash','Mash and lauter',-41.25,-23.65,'Mash operator',
  'In warm water, malt enzymes break starch into sugars. The grain bed on a slotted floor filters the sweet liquid, called wort, as it drains away.',
  'Mash tun, paddle, slotted false bottom, run-off valve','Watch the paddle travel through the grain and find the low outlet.');
const beer=[mill,mash,
  stop('kettle','Hop kettle',-37.5,-23.65,'Brewer',
    'Boiling with hops brings bitterness to the wort. A whirlpool gathers hop debris and proteins, then a plate cooler draws heat from the clearer wort.',
    'Copper kettle, hop cones, plate cooler','Find the separate blue cooling lines and amber wort outlet beside the kettle.'),
  stop('ale','Ale fermentation',-33.75,-23.65,'Fermentation lead',
    'Yeast converts malt sugars into alcohol and carbon dioxide. The brewer follows the change in sweetness and aroma as the golden ale develops.',
    'Jacketed fermenter, sampling valve, gas lock','Find the bubbles in the gas lock above the conical tank.'),
  stop('bright','Bright beer tank',-30,-23.65,'Cellar operator',
    'A porous stone disperses carbon dioxide into the cold ale. The operator checks clarity and dissolved gas before releasing the batch for kegging.',
    'Bright tank, gas supply, sight glass, pressure gauge','Watch the fine bubbles rise in the amber column beside the vessel.'),
  stop('keg','Kegging station',-26.25,-23.65,'Keg packer',
    'A filling head connects to a clean keg. The packer checks the seal, weight and batch code before the keg leaves for service.',
    'Keg filler, coupling, scale, stainless kegs','Watch the coupling rise above the keg on the scale.')
];
const spirits=[mill,mash,
  stop('wash','Malt washback',-45,-18.5,'Washback operator',
    'Yeast ferments the malt wort in a washback. The operator follows changes in aroma as the liquid becomes wash for the still.',
    'Wooden washback, sampling cup, level gauge','Look for a pale cap of bubbles inside the wooden rim.'),
  stop('still','Copper pot still',-41.25,-18.5,'Distiller',
    'In the heated still, some of the fermented wash becomes vapor. The long copper neck carries that vapor toward the condenser.',
    'Copper pot, swan neck, inspection window','Trace the neck as it narrows above the round copper pot.'),
  stop('coil','Condenser and safe',-37.5,-18.5,'Spirit receiver',
    'The cutaway coil shows how cooling turns vapor back into liquid. More than one distillation is common. The distiller checks the spirit and routes the selected portion to a receiver.',
    'Cooling coil, spirit safe, sample receiver','Follow the copper spiral, then look for clear drops falling inside the brass frame.'),
  stop('oak','Oak maturation',-33.75,-18.5,'Cask keeper',
    'The cask keeper records each oak barrel and checks it during maturation. Contact with wood adds color and changes the spirit’s aroma over time.',
    'Oak casks, hoops, rack, sampling tool','Notice the dark hoops gripping the curved oak staves.'),
  stop('blend','Cask selection',-30,-18.5,'Whisky blender',
    'The blender compares cask samples and combines selected lots. For this whisky, water brings the batch to its intended bottling strength.',
    'Sample carafes, tasting glass, blending vat, water inlet','Compare the shades of amber, then trace the blue line into the tank.'),
  stop('whisky-pack','Whisky bottler',-26.25,-18.5,'Spirits packer',
    'The packer checks the fill, closure and label against the chosen batch. Bottles are boxed for delivery to the shop or bar.',
    'Bottle filler, cork press, labeling belt, case','Follow the amber bottles from the nozzle to the cork press.')
];
export const sourceStops=stops;
export const sourceRoutes={water,juice,milk,beer,spirits};
// The equipment, its crew and the viewer must agree on the working face.
export const sourceFacing=z=>z===-35||z===-18.5?-1:1;

const {PI,sin,cos}=Math, turn=PI*2;
const brass=0xe0a34a, gold=0xffd584, copper=0xc46630, bronze=0x813d22, iron=0x393843,
  steel=0xb4c5c7, slate=0x50636b, white=0xfff2ce, oak=0x91512b, pine=0xd99248, wood=0x653421,
  cool=0x377ba4, aqua=0x49ddeb, red=0xb93726, juiceGold=0xff9721, emerald=0x3c7839, oat=0xd8ad61;
const finishes={milk:0x36768a,juice:0xb9551b,water:0x156660,beer:0x8e3821,spirits:0x533655};

export function source(k,hardware) {
  const T=k.THREE;
  const fruit=orchard(k);
  const moving={box:[],sphere:[],cylinder:[],orange:[],half:[]};
  const metal=hardware.brushed(new T.MeshPhongMaterial({vertexColors:true,specular:0x8a715b,shininess:47}));
  // Bake the custom copper and steel profiles into a single indexed mesh.
  const positions=[],colors=[],faces=[];
  // A shared atlas keeps the engraved maker's plates crisp at bench height.
  const atlas=document.createElement('canvas');
  atlas.width=2048;atlas.height=768;
  const pen=paintContext(atlas),plates=[],uvs=[],indices=[];
  const goldInk='#ffdda1';
  k.workers??=[];
  for(const stop of stops){
    const product=Object.keys(sourceRoutes).find(key=>sourceRoutes[key].includes(stop.id));
    const {x:X,z:Z}=stop, side=sourceFacing(Z);
    const Y=k.ground(X,Z), enamel=finishes[product];
    const pt=(x,y,z)=>[X+side*x,Y+y,Z+side*z];
    const fittings=hardware.site(side,pt);
    const {drum,union}=fittings;
    const box=(x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0)=>k.box(...pt(x,y,z),w,h,d,c,yaw+(side<0?PI:0),pitch,roll);
    const cyl=(x,y,z,r,h,c,axis=0,base=r)=>k.cyl(...pt(x,y,z),r,base,h,c,12,axis===1?PI/2:0,side<0?PI:0,axis===2?PI/2:0);
    const ball=(x,y,z,w,h,d,c)=>k.ball(...pt(x,y,z),w,h,d,c,8);
    const pipe=(a,b,r=.037,c=brass)=>k.rod(pt(...a),pt(...b),r,c,7);
    function line(path,r,c){
      path.slice(1).forEach((p,i)=>{
        pipe(path[i],p,r,c);
        if(i<path.length-2)ball(...p,r*1.12,r*1.12,r*1.12,c);
      });
    }
    function curved(path,r,c){
      const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...pt(...p))));
      const tube=new T.TubeGeometry(curve,path.length*3,r,9,false);
      const first=positions.length/3,tone=new T.Color(c);
      positions.push(...tube.attributes.position.array);
      for(let i=0;i<tube.attributes.position.count;i++)colors.push(tone.r,tone.g,tone.b);
      for(const i of tube.index.array)faces.push(first+i);
      tube.dispose();
    }
    const move=(kind,c,pose)=>moving[kind].push({X,Y,Z,side,c,pose});
    const worker=(name,x,z,role,man=false,dir=1,hat='cap')=>{
      k.workers.push({name,x:X+side*x,z:Z+side*z,role,man,hat,apron:enamel,shirt:white,
        skin:[0xa56342,0xe0a781,0xb97953,0x81472f][name.length%4],yaw:dir*side*PI/2});
    };
    // The radius can change abruptly at flanges, lids and collars.
    function turnMetal(x,z,profile,c,offset=0,arc=turn) {
      const segments=Math.round(28*arc/turn),n=arc<turn?segments+1:segments,tone=new T.Color(c);
      for(const [row,[h,r]] of profile.entries()){
        const start=positions.length/3;
        for(let i=0;i<n;i++) {
          const a=offset+i*arc/segments,shade=.98+.046*cos(7*a)+.021*sin(13*a);
          positions.push(...pt(x+sin(a)*r,h,z+cos(a)*r));
          colors.push(tone.r*shade,tone.g*shade,tone.b*shade);
          if(!row||i===segments)continue;
          const j=start+i,q=start+(i+1)%n;
          faces.push(j-n,q-n,j,j,q-n,q);
        }
      }
    }
    function hoop(x,y,z,r,c,h=.055) {
      turnMetal(x,z,[[y-h/2,r-.05],[y-h/2,r],[y+h/2,r],[y+h/2,r-.05]],c);
    }
    function tap(x,y,z) {
      drum(x,y,z,.045,.28,steel,1);
      union(x,y,z-.017,.045,1);
      drum(x,y-.062,z+.116,.05,.16,steel);
      cyl(x,y-.142,z+.116,.036,.008,iron);
      cyl(x,y+.058,z,.024,.15,iron);
      box(x,y+.14,z,.21,.042,.048,red);
    }
    const gauge=(x,y,z,scale='bar')=>fittings.gauge(x,y,z,.137,scale);
    function tank(x,z,r,h,c,conical=false){
      // Dished lower heads on storage tanks. The ale cone terminates in
      // a separate low drain, clear of the sample cock above the shoulder.
      const lo=conical?1.066:.48;
      for(const s of [-1,1])for(const d of [-1,1]){
        const a=x+s*r*.64,b=z+d*r*.53,leg=r<.32?.03:.047;
        cyl(a,(.21+lo)/2,b,leg,lo-.21,steel);
        cyl(a,.212,b,leg*1.47,.052,slate);
      }
      const bottom=conical?[[.427,.073],[lo-.066,r*.967]]:
        [[.32,.075],[.333,r*.56],[.395,r*.894],[lo-.025,r*.981]];
      turnMetal(x,z,[...bottom,[lo,r],[h-.17,r],[h-.118,r*.977],[h-.071,r*.881],
        [h-.036,r*.744],[h-.008,r*.47],[h,.116],[h,0]],c);
      const rim=c===copper?brass:steel;
      for(const y of [lo+.043,h-.206])hoop(x,y,z,r+.013,rim,.029);
      // Gasket, clamping band and two swing catches on the top cover.
      const lid=Math.min(.198,r*.46);
      drum(x,h+.022,z,lid*.87,.066,slate);
      drum(x,h+.072,z,lid,.046,rim);
      drum(x,h+.1,z,lid*.875,.019,c);
      for(const s of [-1,1])box(x+s*lid*.94,h+.065,z,.042,.108,.046,slate);
      const scale=product==='water'||stop.id==='source-bright'?'bar':
        stop.id==='source-chill'?'cold':conical||product==='spirits'||stop.id==='source-cream'?'cool':'hot';
      if(r>.24)gauge(x,h-.47,z+r,scale);
      const outlet=conical?1.258:.713;
      if(conical){
        line([[x,.439,z],[x,.325,z],[x,.325,z+.57],[x,.238,z+.57]],.055,steel);
        union(x,.325,z+.34,.055,1);
        box(x+.114,.401,z+.34,.246,.037,.052,red);
      }
      if(stop.id!=='source-filter'&&r>.24){
        pipe([x,outlet,z],[x,outlet,z+r+.079],.044,steel);
        tap(x,outlet,z+r+.064);
      }
    }
    function level(x,z,b,t,c){
      // A protected sight tube is connected at both ends. Put the scale on
      // its backing strip so it doesn't obscure the moving bubbles.
      const mid=(b+t)*.5;
      box(x,mid,z,.149,t-b,.036,slate);
      cyl(x-.016,mid,z+.041,.037,t-b,c);
      for(const h of [b,t]){
        pipe([x-.016,h,z-.186],[x-.016,h,z+.046],.031,steel);
        cyl(x-.016,h,z+.041,.053,.065,steel);
      }
      for(let i=1;i<12;i++)box(x+.053,b+(t-b)*i/12,z+.021,i%3?.022:.044,.009,.011,white);
    }
    function bench(x,z,w,d=.72,shelf=.285) {
      for(const s of [-1,1])for(const a of [-1,1])box(x+s*(w/2-.08),.52,z+a*(d/2-.08),.094,.73,.091,wood);
      box(x,shelf,z,w-.06,.06,d-.06,oak);
      box(x,.83,z,w,.12,d,pine);
      box(x,.884,z,w+.03,.024,d+.02,white);
    }
    function crate(x,y,z,w=.84,d=.59) {
      box(x,y+.04,z,w,.08,d,wood);
      for(const a of [-1,1]){
        for(const b of [-1,1])box(x+a*(w/2-.042),y+.19,z+b*(d/2-.042),.075,.38,.08,wood);
        for(const h of [.11,.265]){
          box(x,y+h,z+a*d*.5,w,.12,.039,pine);
          box(x+a*w*.5,y+h,z,.034,.12,d,oak);
        }
      }
    }
    function wheel(x,y,z,r,c){
      for(let i=0;i<12;i++){
        const a=i*PI/6,b=(i+1)*PI/6;
        pipe([x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],.031,c);
      }
      for(let i=0;i<3;i++)move('box',brass,t=>[x,y,z,r*2,.036,.038,0,0,i*PI/3+t*1.4]);
      cyl(x,y,z-.121,.039,.28,bronze,1);
      cyl(x,y,z,.069,.12,gold,1);
    }
    function bottleLine(c){
      const cartons=product==='milk';
      bench(0,-.05,2.92,.92,.226);
      box(0,.933,0,2.91,.089,.608,slate);
      for(const s of [-1,1]){
        drum(1.395*s,.907,0,.07,.64,steel,1);
        cyl(1.395*s,.907,.336,.04,.046,slate,1);
        for(const d of [-1,1])box(1.178*s,.972,d*.226,.032,.167,.029,slate);
        pipe([-1.32,1.041,s*.199],[1.32,1.041,s*.199],.025,brass);
        box(.60*s,1.4,-.36,.146,1.04,.156,steel);
      }
      box(0,1.89,-.111,1.6,.21,.69,enamel);
      box(0,1.85,.24,1.61,.041,.042,gold);
      turnMetal(-.33,-.12,[[1.97,.12],[2.1,.29],[2.46,.29],[2.51,.21],[2.51,0]],steel);
      for(const i of [-1,0,1])cyl(i*.145,1.93,.239,.03,.022,i===0?emerald:gold,1);
      for(const p of [-.6,.6]) {
        drum(p,1.693,0,.083,.236,steel);
        drum(p,1.624,0,.096,.032,slate);
        drum(p,1.756,0,.102,.035,steel);
        const radius=p<0?.018:cartons?.035:.069;
        move('cylinder',brass,t=>[p,(p<0?1.549:1.582)-.095*cos(t*turn),0,radius,.207,radius]);
      }
      // The case, the label roller and the dispatch team all use the same
      // finished package. Only the gable-top dairy carton arrives preprinted.
      const finished=packedProduct(T,product,384);
      const blank=packedProduct(T,product,cartons?384:128,{open:true});
      finished.material.userData.fineDetail=true;
      finished.geometry.computeBoundingBox();
      const scale=.405/finished.geometry.boundingBox.max.y;
      crate(-.85,.256,.1,.82,.54);
      for(let i=0;i<8;i++){
        const p=pt(-1.12+.18*(i%4),.336,i<4?.01:.19);
        k.mesh(finished.geometry,finished.material,...p,side<0?PI:0,0,0,scale);
      }

      // Compact the seven units into their current stages each stroke, so
      // no hidden lids, labels or empty bottles ride along inside the others.
      const stages=[],pose=new T.Matrix4();
      function stage({geometry,material}){
        const batch=new T.InstancedMesh(geometry,material,7);
        batch.position.set(...pt(0,.979,0));
        batch.rotation.y=side<0?PI:0;
        batch.boundingSphere=new T.Sphere(new T.Vector3(0,.2,0),1.55);
        batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
        stages.push(batch);k.scene.add(batch);
        return batch;
      }
      const packed=stage(finished),open=stage(blank);
      const capped=cartons?packed:stage(packedProduct(T,product,128,{unlabelled:true}));
      const folding=cartons?stage({geometry:blank.geometry.clone(),material:blank.material}):null;
      const empty=cartons?open:stage({geometry:blank.geometry,material:new T.MeshPhongMaterial({
        color:product==='water'?0x64cbdb:0xc7e2ec,transparent:true,opacity:.38,
        specular:0xffffff,shininess:70,depthWrite:false,side:T.DoubleSide
      })});
      // Hold still for the filling and sealing stroke, then advance one place.
      const fill=t=>Math.min(1,((t+.21)%1)/.42);
      const travel=t=>.5-.5*cos(PI*Math.max(0,Math.min(1,(t%1-.21)/.58)));
      const slot=(i,slide)=>((i+slide)%7-3.5)*.4;
      const radius=finished.geometry.boundingBox.max.x*scale*.93;
      const depth=cartons?.3:.244;
      move('cylinder',c,t=>{
        const bottom=.987+depth*fill(t),tip=1.446-.095*cos(t*turn);
        return fill(t)<1?[-.6,(bottom+tip)/2,0,.011,tip-bottom,.011]:[-.6,.94,0,.001,.001,.001];
      });
      if(cartons){
        // The printed shell stays open between the spout and the jaws.
        for(let i=0;i<7;i++)move('box',c,t=>{
          const p=slot(i,travel(t)),h=depth*(p<-.601?0:p>-.599?1:fill(t));
          return [p,.987+h/2,0,2*radius,Math.max(.001,h),2*radius];
        });
      }else move('cylinder',c,t=>{
        const h=fill(t)<1?depth*fill(t):0;
        return [-.6,h?.987+h/2:.94,0,radius,Math.max(.001,h),radius];
      });
      function index(t){
        const slide=travel(t);
        for(const batch of stages)batch.count=0;
        for(let i=0;i<7;i++){
          const x=slot(i,slide);
          const full=x>-.599||(x>=-.601&&fill(t)===1);
          const sealed=x>.601||(x>=.599&&(t%1<=.5||t%1>.974));
          const batch=x>=.995?packed:sealed?capped:folding&&x>=.599?folding:full?open:empty;
          batch.setMatrixAt(batch.count++,pose.makeScale(scale,scale,scale).setPosition(x,0,0));
        }
        if(folding?.count){
          const rim=folding.geometry.attributes.position,original=blank.geometry.attributes.position;
          const gap=Math.min(1,(.109-.101*cos(t*turn))/(scale*.054));
          for(let i=0;i<rim.count;i++)if(rim.getY(i)>.2)rim.setZ(i,gap*original.getZ(i));
          rim.needsUpdate=true;folding.geometry.computeVertexNormals();
        }
        for(const batch of stages)batch.instanceMatrix.needsUpdate=true;
      }
      index(0);
      k.tick(t=>{
        const near=(k.camera.position.x-X)**2+(k.camera.position.z-Z)**2<=35**2;
        for(const batch of stages)batch.visible=near;
        if(near&&!k.state.reduced)index(t);
      });
    }
    // Slightly raised tiled plinths keep feet and vessels grounded on the slope.
    const casks=stop.id==='source-oak',mid=casks?-.343:0,width=casks?2.42:3.09;
    box(mid,-.01,0,width-.03,.34,1.49,0x9f8163);
    box(mid,.119,0,width,.087,1.526,enamel);
    box(mid,.16,0,width+.03,.052,1.55,0xecd1aa);
    k.block(X+mid*side,Z,width-.06,1.48);
    for(const s of [-1,1])box(mid+s*(width/2-.082),.186,.647,.119,.007,.119,brass,PI/4);
    const n=indices.length/6,u=n%4,v=Math.floor(n/4);
    const label=stop.id===mill||stop.id===mash?'MALT':product.toUpperCase();
    pen.save();pen.translate(512*u,128*v);
    pen.fillStyle='#'+enamel.toString(16).padStart(6,'0');
    pen.fillRect(0,0,512,128);
    pen.strokeStyle=pen.fillStyle=goldInk;
    pen.lineWidth=3;
    pen.strokeRect(7,7,498,114);pen.strokeRect(13,13,486,102);
    pen.textAlign='center';pen.textBaseline='middle';
    pen.font='bold 20px Georgia,serif';
    pen.fillText('◆   '+label+'   ◆',256,39);
    pen.fillStyle='#fff2cc';
    pen.font='bold 42px Georgia,serif';
    pen.fillText(stop.name,256,82,448);
    pen.restore();
    const angle=-.54,w=.52,h=.13;
    box(mid,.308,.707,1.083,.293,.052,bronze,0,angle);
    for(const [s,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      plates.push(...pt(mid+s*w,.308+h*j*cos(angle)-.031*sin(angle),.707+h*j*sin(angle)+.031*cos(angle)));
      uvs.push((u+(s<0?.002:.998))/4,1-(v+(j<0?.994:.006))/6);
    }
    indices.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3);
    switch(stop.id.slice(7)) {
      case 'chill':
        tank(.58,-.04,.61,1.96,steel);
        level(.93,.482,.628,1.55,white);
        line([[.57,2,-.09],[.57,2.27,-.09],[-.51,2.27,-.09],[-.51,1.16,-.09]],.055,steel);
        for(let i=0;i<4;i++)move('sphere',white,t=>[-.49+1.038*((.48*t+i/4)%1),2.27,-.09,.078,.061,.061]);
        for(const [x,z] of [[-.52,-.09],[-1.13,.32]]){
          turnMetal(x,z,[[.18,.24],[.23,.263],[.87,.25],[1.015,.139],[1.14,.139],[1.15,0]],steel);
          cyl(x,1.15,z,.178,.063,slate);
          for(const s of [-1,1])box(x+s*.252,.875,z,.068,.095,.143,brass);
        }
        worker('Mara',-1.79,-.1,'carrier',false,1,'straw');
        break;
      case 'cream':
        box(-.61,.52,0,.91,.675,.83,enamel);
        wheel(-.61,.533,.46,.27,red);
        turnMetal(-.61,0,[[.84,.19],[1.06,.42],[1.28,.21],[1.53,.14],[1.58,.41],[1.84,.45],[1.84,0]],steel);
        for(const i of [-1,1]) {
          const h=1.22+i*.093;
          const d=i*.109;
          line([[-.61,h,d],[.45+d,h,d],[.45+d,h+.66,d],[.86,h+.66,d],[.86,1.65,d]],.041,i<0?white:brass);
          for(let j=0;j<3;j++)move('sphere',i<0?white:gold,t=>[-.26+(.7+d)*((t*.6+j/3)%1),h,d,.071,.045,.045]);
        }
        tank(.91,-.03,.442,1.66,steel);
        // Three reciprocating plungers share a manifold feeding the valve.
        box(.166,.441,.123,.54,.509,.565,slate);
        cyl(.169,.963,.326,.071,.52,steel,2);
        for(let i=-1;i<=1;i++){
          const a=.167+i*.139;
          cyl(a,.904,.326,.055,.15,brass);
          move('cylinder',steel,t=>[a,.719+.051*sin(t*6+i*turn/3),.326,.031,.352,.031]);
        }
        line([[.43,.961,.326],[.661,.961,.326],[.661,.856,.14]],.036,brass);
        gauge(.168,.445,.44);
        break;
      case 'milk-heat':
      case 'juice-heat': {
        const color=product==='milk'?white:juiceGold;
        tank(.91,-.09,.43,1.88,steel);
        level(.637,.296,.646,1.54,color);
        for(const s of [-1,1])box(-.55+s*.78,.926,0,.129,1.46,.856,enamel);
        fittings.frame(-1.395,.295,.55,1.45,0,.378,.027);
        // The recessed gaskets close each narrow gap between plates.
        box(-.55,.994,0,1.441,.978,.66,iron);
        for(let i=0;i<14;i++)box(-1.21+i*.101,.994,0,.083,1.01,.691,i%2?steel:slate);
        // The product traverses the holding loop. The blue coolant circuit
        // stays on the opposite side of the heat-transfer plates.
        const hold=[[-1.29,1.46,.14],[-1.29,1.86,.14],[.11,1.86,.14],
          [.11,2.08,.14],[-1.05,2.08,.14],[-1.05,2.08,-.139],
          [.18,2.08,-.139],[.18,1.5,-.139]];
        line(hold,.051,copper);
        for(const a of [-1.06,-.26]){
          box(a,1.88,0,.044,.75,.035,slate);
          for(const h of [1.86,2.08])box(a,h,0,.07,.037,.34,brass);
        }
        for(let i=0;i<5;i++){
          move('sphere',color,t=>[-1.28+1.38*((i/5+t*.31)%1),1.86,.14,.083,.057,.057]);
          move('sphere',color,t=>[.103-1.142*((i/5+t*.37)%1),2.08,.14,.083,.057,.057]);
        }
        line([[-1.3,.52,.14],[-1.3,.65,.49],[.294,.65,.49],[.294,.65,.21]],.046,cool);
        line([[.79,1.65,.103],[.79,1.65,.485],[-1.29,1.65,.485],[-1.29,1.54,.33]],.04,steel);
        for(const x of [-.861,-.074])union(x,1.65,.485,.04,2);
        gauge(-1.28,1.61,.543,'hot');
        if(product==='milk')worker('Arlo',-1.8,.13,'sample',true);
        break;
      }
      case 'carton':
        bottleLine(white);
        for(const d of [-1,1])move('box',steel,t=>[.6,1.367,d*(.132-.101*Math.max(0,cos(turn*t))),.21,.091,.046]);
        break;
      case 'juice-pack':
      case 'water-pack':
        bottleLine(product==='juice'?juiceGold:0x2987a0);
        // Inspection gate before filling, with a label roll at the exit.
        for(const d of [-1,1])box(-1.1,1.214,.27*d,.069,.549,.061,steel);
        box(-1.1,1.502,0,.21,.088,.599,slate);
        cyl(-1.1,1.439,0,.057,.051,aqua);
        cyl(1.091,1.133,-.193,.122,.281,white);
        for(const y of [.998,1.278])cyl(1.091,y,-.193,.127,.026,enamel);
        move('box',brass,t=>[1.091,1.304,-.193,.24,.024,.028,t*4]);
        break;
      case 'whisky-pack':
        bottleLine(0x975020);
        cyl(1.123,1.134,-.258,.126,.203,white);
        cyl(1.123,1.134,-.258,.041,.446,steel);
        cyl(.916,1.128,-.128,.049,.31,brass);
        box(1.015,1.133,-.13,.221,.11,.009,white);
        break;
      case 'sort':
        bench(-.62,0,1.81,.87);
        line([[-.701,.89,-.341],[-.701,1.501,-.341],[-.701,1.501,.017],[.109,1.501,.017],[.109,1.501,-.341],[.109,.89,-.341]],.027,steel);
        for(let i=0;i<3;i++){
          const a=-.568+.26*i;
          cyl(a,1.474,.017,.038,.062,brass);
          for(let j=0;j<4;j++)move('sphere',aqua,t=>{
            const u=(t*2.2+j*.25)%1;
            return [a+.031*sin(i*3+j)*u,1.438-u*.295,.017+.117*cos(j*2.39)*u,.009,.032,.009];
          });
        }
        for(let i=0;i<7;i++)cyl(-.94+i*.175,.961,0,.082,.69,i%2?pine:oak,1);
        // Roll each orange along the washer at the belt's surface speed.
        for(let i=0;i<6;i++)move('orange',0xffffff,t=>[-.96+((i*.18+t*.33)%1.08),1.137,
          .125*cos(i*PI),.102,.102,.102,0,0,2.39*i-t*.33/.102]);
        for(const z of [-.15,.15])fruit.orange(...pt(-1.36,.98,z),.084,z*11);
        worker('Sol',-1.78,0,'sort',false,1,'straw');
        for(const [x,y,z] of [[.864,.18,-.27],[.864,.18,.36],[.864,.56,-.27]]) {
          crate(x,y,z,.91,.59);
          // The lower crate in the stack needs clearance for the box above.
          for(let i=0;i<12;i++){
            const a=x-.285+i%4*.19,b=z-.18+Math.floor(i/4)*.18;
            fruit.orange(...pt(a,y+.17,b),.088,2.4*i);
            if(z>0||y>.2){
              const center=pt(a+.013*sin(i),y+.343,b+.007*cos(i));
              fruit.orange(...center,.089,2.3*i+.7);
              if(i%5===1)k.mesh(...fruit.model('leaf'),center[0],center[1]+.09,center[2],2.3*i,.6,.11,.113);
            }
          }
        }
        break;
      case 'press': {
        box(-.26,.39,0,1.55,.42,1.06,enamel);
        for(const x of [-.96,.44])cyl(x,1.34,0,.071,1.78,steel);
        box(-.26,2.211,0,1.694,.194,.344,iron);
        // In this citrus cutaway the peel stays up in the cup. Juice passes
        // through slots around the turning cone to the separate pan.
        turnMetal(-.26,0,[[.595,.323],[.934,.438],[1.032,.518],[1.071,.518],[1.071,.439],[1.015,.415]],steel);
        hoop(-.26,.96,0,.473,brass);
        cyl(-.26,1.032,0,.442,.036,juiceGold);
        for(let i=0;i<24;i++){
          const a=i*turn/24;
          box(-.26+.371*cos(a),1.058,.371*sin(a),.148,.025,.046,steel,-a);
        }
        turnMetal(-.26,0,[[1.04,.294],[1.196,.211],[1.308,.095],[1.343,0]],brass);
        for(let i=0;i<5;i++)move('box',gold,t=>[-.26,1.171,0,.466,.09,.065,t*2.8+i*PI/5]);
        for(const x of [-.96,.44])for(const h of [.657,2.349])cyl(x,h,0,.126,.074,brass);
        for(let i=-2;i<=2;i++)cyl(-.26+i*.241,.422,.54,.032,.033,brass,1);
        const seat=t=>1.301+.235*cos(t*1.9);
        move('half',0xffffff,t=>[-.26,seat(t),0,.319,.319,.319,0,PI]);
        move('cylinder',steel,t=>[-.26,seat(t)+.244,0,.39,.21,.39]);
        move('cylinder',brass,t=>[-.26,seat(t)+.156,0,.407,.045,.407]);
        move('cylinder',steel,t=>[-.26,seat(t)+.802,0,.078,.92,.078]);
        wheel(-.257,2.28,.22,.245,red);
        turnMetal(1.03,.197,[[.18,.207],[.661,.319],[.671,.289],[.646,.279]],steel);
        cyl(1.03,.642,.197,.289,.017,juiceGold);
        line([[.136,.934,.169],[1.03,.884,.169],[1.03,.817,.169]],.046,brass);
        move('cylinder',juiceGold,t=>{
          const r=.017+.014*cos(1.9*t-PI);
          return [1.03,.73,.169,r,.166,r];
        });
        // A half-orange on the sample tray shows the orientation of the cut.
        box(-1.284,.513,.199,.463,.033,.437,steel);
        box(-1.284,.355,.199,.066,.344,.067,slate);
        fruit.half(...pt(-1.284,.714,.267),.185,-.08,.89);
        break;
      }
      case 'spring':
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
          box((j-1.5)*.49,.41+i*.43,-.35,.476,.416,.466,[0xad9673,0xd4bd91,0x967f64][(i+j)%3]);
        }
        for(const s of [-1,1]){
          box(s*.55,2.113,-.35,1.37,.12,1.09,bronze,0,0,-s*.4);
          box(s*.55,2.069,.196,1.37,.068,.07,brass,0,0,-s*.4);
          cyl(s*.858,1.021,.06,.092,1.66,0xe8cf9b);
          for(const h of [.273,1.772])cyl(s*.858,h,.06,.142,.11,brass);
        }
        cyl(0,1.368,-.092,.225,.123,brass,1);
        cyl(0,1.368,.107,.084,.389,slate,1);
        cyl(0,.462,.142,.433,.533,0xcba671);
        cyl(0,.73,.142,.398,.022,0x2a94a9);
        hoop(0,.712,.142,.443,brass);
        for(let i=0;i<12;i++){
          const a=i*2.38;
          ball(.51*cos(a),.225,.18+.48*sin(a),.096,.088,.091,i%2?emerald:0x69882a);
        }
        cyl(0,1.053,.257,.051,.608,aqua);
        for(let i=0;i<7;i++)move('sphere',aqua,t=>[.13*sin(i*4),.731+.082*Math.abs(sin(i+t*3)),.257+.096*cos(i),.037,.044,.04]);
        box(.543,1.05,-.029,.437,.526,.163,enamel);
        for(let i=0;i<8;i++)box(.372+i*.049,1.05,.067,.022,.452,.028,steel);
        for(const h of [.82,1.28])box(.544,h,.072,.434,.023,.049,brass);
        line([[.538,1.31,-.035],[.538,1.475,-.035],[1.26,1.475,-.035],[1.26,1.302,-.035]],.042,steel);
        tank(1.255,-.044,.23,1.234,steel);
        level(1.259,.216,.508,.939,aqua);
        break;
      case 'filter':
        for(const s of [-1,1]) {
          const x=s*.666;
          tank(x,-.096,.48,2.299,steel);
          box(x,1.06,.376,.44,.855,.074,slate);
          for(let i=0;i<5;i++)box(x,.776+.135*i,.414,.372,.134,.033,s<0?(i%2?oat:pine):(i%2?0x373230:0x554944));
          for(let i=0;i<7;i++)move('sphere',aqua,t=>[x+.13*sin(i*9),1.377-.66*((i/7+t*.48)%1),.449,.013,.027,.013]);
        }
        line([[-.666,.66,-.096],[0,.66,-.096],[0,2.621,-.096],[.666,2.621,-.096],[.666,2.33,-.096]],.046,brass);
        box(1.27,1.066,.02,.302,.435,.267,enamel);
        box(1.27,1.122,.16,.243,.117,.028,iron);
        for(let j=0;j<4;j++)box(1.196+.048*j,1.121,.18,.032,.058,.021,j===3?slate:aqua);
        pipe([1.27,.85,.044],[1.27,.198,.044],.044,steel);
        line([[.868,.606,-.024],[1.27,.606,-.024],[1.27,.851,-.024]],.028,brass);
        wheel(0,.813,.432,.21,red);
        pipe([-.55,.813,.348],[.55,.813,.348],.064,slate);
        break;
      case 'uv':
        bench(0,0,2.77);
        drum(0,1.218,0,.314,2.038,steel,2);
        for(const x of [-.94,.94]){
          drum(x,1.218,0,.359,.111,slate,2);
          for(let j=0;j<8;j++){
            const a=j*PI/4;
            cyl(x,1.218+.327*cos(a),.327*sin(a),.023,.159,steel,2);
          }
          box(x,.984,0,.186,.195,.497,enamel);
          drum(1.16*x,1.218,0,.092,.29,steel,2);
          union(1.19*x,1.218,0,.092,2);
        }
        box(0,1.218,.32,.87,.197,.062,enamel);
        box(0,1.218,.357,.772,.071,.033,aqua);
        pipe([.554,1.404,.137],[.554,1.51,.225],.043,steel);
        gauge(.554,1.51,.225);
        tap(-1.1,1.2,.192);
        k.beacon?.(...pt(0,1.22,.432),.32,true);
        worker('Inez',1.73,.024,'sample',false,-1);
        break;
      case 'mill': {
        const grains=kernels(k);
        box(-.38,.854,0,1.12,1.329,.76,enamel);
        turnMetal(-.38,0,[[1.48,.18],[2.029,.595],[2.195,.598],[2.195,0]],copper);
        hoop(-.38,2.19,0,.613,brass,.026);
        for(const s of [-1,1])box(-.38+s*.261,1.381,.393,.058,.278,.028,slate);
        box(-.38,1.437,.41,.453,.051,.071,steel);
        grains.pile(...pt(-.38,2.197,0),1.153,1.153,0,true,212);
        wheel(-.38,.93,.466,.433,bronze);
        cyl(-.38,.924,.339,.125,.342,steel,1);
        // Keep the cutaway grist chute clear of the mill's drive wheel.
        box(.226,.84,.339,.357,.113,.247,bronze,0,0,-.342);
        box(.303,.319,.399,.344,.25,.334,wood);
        box(.303,.453,.399,.318,.027,.306,oat);
        grains.pile(...pt(.303,.465,.399),.299,.29,0,false,83);
        for(let i=0;i<13;i++)move('sphere',i%3?oat:gold,t=>{
          const f=(t*1.91+i/13)%1;
          return [.338+.04*cos(i*5),.778-.319*f*f,.385+.057*sin(i),.021,.029,.019];
        });
        grainSacks(k)(...pt(.61,.182,-.108),.81,-.25);
        grainSacks(k)(...pt(1.052,.182,.32),.86,.16);
        cyl(.91,.416,-.31,.159,.465,oak,0,.122);
        for(let i=0;i<9;i++){
          const a=.94+.372*cos(i*2.39),h=1.76+.193*sin(i),b=-.273+.25*sin(i*2.39);
          pipe([.91,.23,-.31],[a,h+.164,b],.009,oat);
          // Alternate spikelets along the rachis. Each hull tapers into an awn.
          for(let j=0;j<12;j++){
            const t=i*2.39+j*PI,r=.031-.01*(j/12)**3,v=h-.14+j*.027;
            grains.barley(...pt(a+r*sin(t),v,b+r*cos(t)),.058,t,.46);
            pipe([a+(r+.02)*sin(t),v+.038,b+(r+.02)*cos(t)],
              [a+.083*sin(t),v+.21,b+.083*cos(t)],.0028,i%2?gold:oat);
          }
        }
        worker('Tomas',-1.79,0,'carrier',true,1,'straw');
        break;
      }
      case 'mash':
      case 'wash': {
        const grain=stop.id==='source-mash',x=grain?-1.198:0,r=grain?.373:.643,h=grain?1.06:1.491;
        for(let i=0;i<20;i++){
          const a=turn*i/20;
          box(x+r*cos(a),(.186+h)/2,r*sin(a),r*.303,h-.186,.048,i%3?oak:pine,PI/2-a);
        }
        for(const y of [.288,h-.11]){
          for(let i=0;i<16;i++){
            const a=turn*i/16,b=turn*(i+1)/16;
            pipe([x+(r+.022)*cos(a),y,(r+.022)*sin(a)],[x+(r+.022)*cos(b),y,(r+.022)*sin(b)],.034,slate);
          }
        }
        cyl(x,h-.142,0,r-.01,.044,grain?0x9a5e2b:0xb17032);
        for(let i=0;i<17;i++){
          const a=turn*i/17;
          move('sphere',i%3?oat:white,t=>[x+cos(a+t*.48)*r*.663,h-.118+.016*sin(i+t*3),sin(a+t*.48)*r*.663,.058,.029,.058]);
        }
        tap(x,.475,r+.054);
        if(grain) {
          worker('Aline',x-.58,0,'stir');
          tank(.517,-.072,.554,1.438,copper);
          line([[x+.291,.42,0],[-.257,.42,0],[-.257,1.716,0],[.517,1.716,0],[.517,1.438,0]],.047,brass);
          wheel(-.257,.739,.081,.189,red);
        } else {
          level(.529,.413,.319,1.406,juiceGold);
          bench(-1.12,0,.611);
          cyl(-1.12,1.074,0,.139,.336,copper);
          // Whisky wort bypasses the hop kettle. Its own plate cooler
          // discharges into the washback before fermentation begins.
          for(const x of [.93,1.298])box(x,.536,-.175,.062,.714,.339,slate);
          box(1.116,1.075,-.175,.459,.528,.391,iron);
          for(let i=0;i<8;i++)box(.92+i*.056,1.075,-.175,.049,.553,.406,i%2?steel:bronze);
          for(const x of [.879,1.353])box(x,1.075,-.175,.035,.624,.521,slate);
          fittings.frame(.861,1.371,.866,1.286,-.175,.229,.016);
          line([[1.499,.184,-.148],[1.499,.911,-.148],[1.299,.911,-.148]],.041,copper);
          line([[.933,1.206,-.16],[.797,1.206,-.16],[.797,1.732,-.16],[.419,1.732,-.16],[.419,1.559,-.16]],.038,brass);
          line([[1.301,1.274,-.306],[1.437,1.274,-.306],[1.437,.184,-.306]],.032,cool);
        }
        break;
      }
      case 'kettle':
        // A copper dome feeds the vapour stack. Leave the stack open
        // below its weather cowl and keep the thermowell below liquid level.
        turnMetal(-.293,0,[[.186,.492],[.218,.61],[.28,.657],[1.232,.657],[1.307,.647],
          [1.42,.602],[1.526,.512],[1.613,.374],[1.664,.212],[1.714,.131],
          [1.747,.119],[2.629,.119],[2.659,.139],[2.667,.139],[2.667,.108],[2.56,.108]],copper);
        for(const y of [.31,1.222])hoop(-.293,y,0,.676,brass);
        for(const y of [1.747,2.479])hoop(-.293,y,0,.132,bronze,.03);
        for(const s of [-1,1])cyl(-.293+s*.112,2.697,0,.014,.211,slate);
        turnMetal(-.293,0,[[2.747,0],[2.747,.219],[2.779,.219],[2.87,0]],copper);
        fittings.port(-.293,1.298,.643,.207,brass);
        gauge(-.293,.89,.668,'kettle');
        tap(-.293,.558,.654);
        // Tangential inlet returns wort at the side of the kettle.
        curved([[-.63,.55,.476],[-.862,.55,.463],[-1.07,.642,.39],
          [-1.074,1.218,.34],[-.94,1.295,.307],[-.781,1.294,.246]],.037,steel);
        union(-1.075,.909,.369,.038);
        crate(.909,.18,.003,.81,.828);
        hopCrates(k,.173)(...pt(.909,.292,.003),side);
        // A cutaway exchanger sits on a frame above the hop crate.
        for(const x of [.54,1.303]){
          box(x,.548,-.46,.065,.737,.065,slate);
          box(x,.899,-.09,.067,.071,.803,slate);
        }
        box(.92,1.171,-.071,.7,.502,.529,iron);
        for(let i=1;i<10;i++)box(.54+i*.076,1.171,-.071,.065,.52,.54,i%2?steel:slate);
        for(const x of [.54,1.3])box(x,1.171,-.071,.065,.563,.685,enamel);
        fittings.frame(.507,1.333,.961,1.38,-.071,.304,.018);
        line([[.223,.721,-.16],[.428,.721,-.16],[.428,1.302,-.16],[.565,1.302,-.16]],.043,copper);
        line([[1.285,1.329,-.166],[1.427,1.329,-.166],[1.427,.244,-.166]],.04,cool);
        line([[.571,1.036,.069],[.431,1.036,.069],[.431,.262,.069]],.033,cool);
        line([[1.301,1.021,.114],[1.396,1.021,.114],[1.396,.251,.114]],.034,brass);
        cyl(1.396,.677,.114,.048,.41,juiceGold);
        for(const h of [.47,.886])cyl(1.396,h,.114,.062,.052,steel);
        break;
      case 'ale':
        tank(.02,-.04,.639,2.35,steel,true);
        level(-.388,.495,1.071,2.04,juiceGold);
        line([[.02,2.42,-.04],[.02,2.81,-.04],[.68,2.81,-.04],[.68,2.423,-.04]],.046,brass);
        union(.02,2.582,-.04,.046);
        drum(.679,2.468,-.04,.103,.396,0x398ba5);
        for(const y of [2.279,2.651])drum(.679,y,-.04,.111,.029,steel);
        // A stay on the shoulder supports the gas lock.
        pipe([.417,2.195,-.04],[.678,2.293,-.04],.026,slate);
        for(let i=0;i<3;i++)move('sphere',white,t=>[.676,2.329+.321*((i/3+t)%1),.053,.031,.031,.031]);
        worker('Ellis',-1.76,.012,'sample',true);
        break;
      case 'bright':
        tank(0,-.03,.626,1.994,steel);
        level(.539,.463,.527,1.83,juiceGold);
        for(let i=0;i<8;i++)move('sphere',white,t=>[
          .523+.015*cos(i*4+t),.562+1.184*((t*.416+i*.341)%1),.543,.01,.013,.01]);
        for(const x of [-.929,.929]) {
          drum(x,.729,-.042,.163,1.026,slate);
          fittings.dome(x,1.24,-.042,.163,.148,slate);
          drum(x,.226,-.042,.176,.08,iron);
          drum(x,1.097,-.042,.173,.052,steel);
          pipe([x,1.097,-.042],[x*.62,1.097,-.042],.026,steel);
          line([[x,1.316,-.042],[x,1.623,-.042],[x*.58,1.623,-.042]],.04,brass);
          drum(x,1.428,-.042,.077,.102,brass);
          fittings.gauge(x,1.531,.031,.09);
          union(x*.798,1.623,-.042,.039,2);
        }
        pipe([-.665,.914,.241],[-.402,.914,.241],.045,steel);
        wheel(-.665,.914,.386,.202,red);
        break;
      case 'keg':
        box(.1,.29,0,1.13,.206,.96,slate);
        for(const x of [-1,.1,1.076]){
          const h=x===.1?.4:.184;
          // Rolled upper and lower chimes protect the valve and the base.
          turnMetal(x,0,[[h,.296],[h+.019,.323],[h+.113,.323],[h+.132,.34],
            [h+.733,.34],[h+.752,.32],[h+.776,.268],[h+.805,.11],[h+.805,0]],steel);
          for(const a of [.282,.609])hoop(x,h+a,0,.354,steel,.058);
          for(const a of [.021,.754,.967])hoop(x,h+a,0,.328,steel,.038);
          turnMetal(x,0,[[h+.758,.318],[h+.82,.318],[h+.82,.309],[h+.774,.309]],steel);
          // The two gaps under the top roll are the handholds.
          for(const a of [0,PI]){
            turnMetal(x,0,[[h+.81,.318],[h+.958,.318],[h+.958,.307],[h+.81,.307]],steel,a+.283,PI-.566);
          }
          drum(x,h+.888,0,.094,.18,steel);
          drum(x,h+.974,0,.071,.026,slate);
        }
        box(.1,1.18,-.531,.233,1.98,.182,enamel);
        box(.1,2.085,-.205,.336,.167,.859,enamel);
        // Dwell at the coupling. The filler closes before lifting clear.
        move('cylinder',brass,t=>[.1,1.818+.149*Math.max(-1,sin(2*t)*1.52),0,.109,.573,.109]);
        line([[.1,2.101,-.532],[.736,2.101,-.532],[.736,.208,-.532]],.055,steel);
        box(.1,.312,.488,.388,.133,.027,iron);
        for(let i=0;i<5;i++)box(-.025+i*.064,.314,.506,.043,.067,.014,emerald);
        gauge(.1,2.094,.218);
        break;
      case 'still':
        turnMetal(-.31,0,[[.18,.425],[.292,.57],[.586,.702],[.829,.718],[1.02,.649],[1.118,.527],[1.238,.271],[1.417,.296],[1.622,.272],[1.875,.169],[2.552,.089]],copper);
        cyl(-.31,.259,0,.593,.139,bronze);
        hoop(-.31,.814,0,.736,brass);
        for(const [h,r] of [[1.23,.294],[1.574,.314],[1.92,.187]])hoop(-.31,h,0,r,bronze,.039);
        fittings.port(-.31,.853,.69,.225,brass);
        curved([[-.31,2.524,0],[-.227,2.73,0],[.012,2.82,0],[.821,2.669,0],[1.038,2.55,0],[1.038,1.357,0]],.09,copper);
        for(const h of [1.423,2.113])cyl(1.038,h,0,.121,.062,gold);
        drum(1.038,.78,0,.287,1.198,steel);
        for(const y of [.324,1.326]){
          drum(1.038,y,0,.301,.045,slate);
          pipe([1.249,y,0],[1.459,y,0],.043,cool);
          union(1.363,y,0,.043,2);
        }
        gauge(1.038,.998,.276,'cool');
        break;
      case 'coil':{
        box(-.448,.533,0,1.131,.688,.949,enamel);
        for(const x of [-.917,.023])cyl(x,1.565,-.363,.051,1.579,brass);
        const coil=Array.from({length:61},(_,j)=>[-.448+.381*cos(j*PI/6),2.379-j*.0105,.381*sin(j*PI/6)]);
        curved([[-1.32,.771,-.05],[-1.32,2.34,-.05],[-1.05,2.636,-.1],[-.32,2.628,-.1],...coil],.046,copper);
        cyl(-1.32,.551,-.05,.093,.74,slate);
        cyl(-1.32,.897,-.05,.11,.068,gold);
        for(const h of [.251,.794])box(-.448,h,0,1.167,.052,.981,brass);
        gauge(-.438,.526,.497,'cool');
        for(const h of [1.707,2.437]){
          cyl(-.448,h,0,.466,.054,bronze);
          cyl(-.448,h+.024,0,.382,.019,cool);
        }
        for(const x of [-.794,-.092])cyl(x,1.296,.053,.038,.828,brass);
        line([[-.067,1.749,0],[.938,1.721,0],[.938,1.483,0]],.041,brass);
        bench(.938,0,.911,.781);
        for(const x of [.565,1.311])for(const z of [-.316,.316])cyl(x,1.242,z,.026,.694,brass);
        box(.938,1.601,0,.834,.083,.727,gold);
        cyl(.938,1.083,0,.157,.367,0x73b3b1);
        cyl(.938,1.276,0,.157,.022,steel);
        for(let i=0;i<4;i++)move('sphere',0xc0f6ff,t=>{
          const f=(t*1.7+i/4)%1;
          return [.938,1.476-.197*f*f,0,.013,.023,.013];
        });
        for(let i=0;i<5;i++)box(1.009,1.121-i*.038,.137,i%2?.025:.05,.009,.01,white);
        break;
      }
      case 'oak':
        for(const z of [-.381,.381])box(-.389,.302,z,2.149,.222,.192,wood);
        for(const [x,y] of [[-.989,.937],[.141,.937],[-.426,1.918]]){
          cyl(x,y,0,.48,1.106,oak,1);
          for(let i=0;i<15;i++){
            const a=turn*i/15;
            box(x+.519*cos(a),y+.519*sin(a),0,.057,.204,.913,i%3?oak:pine,0,0,a);
          }
          for(const z of [-.45,-.259,.259,.45])cyl(x,y,z,.562,.05,iron,1);
          cyl(x,y,.564,.434,.022,pine,1);
          for(let i=-2;i<=2;i++)box(x,y+i*.157,.578,.86-.141*Math.abs(i),.008,.012,wood);
          cyl(x,y-.213,.586,.065,.031,bronze,1);
        }
        worker('Luca',1.166,.021,'cellar',true,-1);
        break;
      case 'blend':
        bench(-.795,.006,1.45);
        for(let i=0;i<4;i++){
          const x=-.916+.217*i;
          cyl(x,1.051,-.156,.086,.315,[0xe09229,0xc66f20,0xab4f18,0x743418][i]);
          cyl(x,1.247,-.156,.042,.142,brass);
          cyl(x,1.336,-.156,.051,.048,wood);
        }
        cyl(-1.36,.979,0,.022,.151,steel);
        ball(-1.36,1.084,0,.072,.074,.072,juiceGold);
        tank(.713,-.095,.51,1.648,copper);
        line([[1.343,.201,-.117],[1.343,2.018,-.117],[.713,2.018,-.117],[.713,1.746,-.117]],.039,cool);
        cyl(1.343,1.399,-.117,.071,.263,steel);
        box(1.343,1.397,-.037,.188,.042,.036,red);
        worker('Esme',-1.78,0,'pour');
        break;
    }
  }
  const plaques=new T.BufferGeometry();
  plaques.setAttribute('position',new T.Float32BufferAttribute(plates,3));
  plaques.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  plaques.setIndex(indices);
  const map=paintedTexture(atlas,4);
  map.colorSpace=T.SRGBColorSpace;
  k.scene.add(new T.Mesh(plaques,new T.MeshBasicMaterial({map})));

  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(faces);
  g.computeVertexNormals();
  const equipment=new T.Mesh(g,metal);
  equipment.castShadow=equipment.receiveShadow=true;
  k.scene.add(equipment);

  // Batch matching moving parts. Moving fruit uses the same skins as the crates.
  const material=new T.MeshPhongMaterial({shininess:29}),obj=new T.Object3D();
  for(const [kind,geo,finish=material] of [
    ['box',new T.BoxGeometry()],['sphere',new T.SphereGeometry(1,8,5)],
    ['cylinder',new T.CylinderGeometry(1,1,1,10)],
    ['orange',...fruit.model('orange')],['half',...fruit.model('half')]
  ]) {
    const parts=moving[kind],batch=new T.InstancedMesh(geo,finish,parts.length);
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const update=(t,init=false)=>{
      let changed=false;
      for(let i=0;i<parts.length;i++){
        const {X,Y,Z,side,pose,c}=parts[i];
        if(!init&&(k.camera.position.x-X)**2+(k.camera.position.z-Z)**2>35**2)continue;
        const [x,y,z,w,h,d,yaw=0,pitch=0,roll=0]=pose(t);
        obj.position.set(X+x*side,Y+y,Z+z*side);
        obj.rotation.set(pitch,yaw+(side<0?PI:0),roll,'YXZ');
        obj.scale.set(w,h,d);
        obj.updateMatrix();
        batch.setMatrixAt(i,obj.matrix);
        if(init)batch.setColorAt(i,new T.Color(c));
        changed=true;
      }
      if(changed)batch.instanceMatrix.needsUpdate=true;
    };
    update(0,true);
    batch.computeBoundingSphere();
    batch.boundingSphere.radius+=1.5;
    k.scene.add(batch);
    k.tick(t=>{if(!k.state.reduced)update(t)});
  }
}
