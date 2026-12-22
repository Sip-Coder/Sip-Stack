import {steepCrops} from './steep-crops.js';
import {orchard} from './orchard.js';
import {kernels} from './kernels.js';
import {packedProduct,wrapper} from './packages.js';

// Two outdoor teaching lines. Shared stops let the same harvest or filler
// appear in multiple tours without duplicating either the machinery or crew.
const stop=(id,name,x,z,role,action,gear,watch)=>({id:'leaf-'+id,name,x,z,role,action,gear,watch});
export const infusionStops=[
  stop('cherry','Coffee cherries',22.5,-26,'Coffee picker',
    'Pickers select ripe red cherries. The crew sorts the fruit and skims floating debris at reception. Most cherries contain two seeds, the future coffee beans.',
    'Arabica plants, picking basket, flotation tank','Compare the green and red cherries on the same branch.'),
  stop('pulp','Coffee pulper',26,-26,'Mill operator',
    'The pulper removes skin and pulp. A friction rotor rubs away the sticky mucilage before washing. A thin parchment layer still covers each seed.',
    'Feed hopper, drum pulper, friction rotor, wash trough','Follow the hopper down to the drum and the two separate outlets.'),
  stop('dry','Drying racks',29.5,-26,'Drying attendant',
    'A rake spreads the washed coffee in a thin bed. Even drying helps the parchment coffee keep during storage.',
    'Raised mesh bed, travelling rake, moisture meter','Look for the rake reversing at the edge of the bed.'),
  stop('hull','Green coffee mill',29.5,-21,'Green coffee grader',
    'A huller removes dry parchment. The mill separates stones, grades green beans by size and removes visible defects before roasting.',
    'Huller, destoner, sizing screen, inspection belt','Find the pale parchment and the green beans beneath the mill.'),
  stop('roast','Drum roaster',26,-21,'Coffee roaster',
    'The rotating drum heats the beans evenly. The roaster checks their colour, then cools them on a stirred tray.',
    'Roast drum, sight glass, exhaust stack, cooling tray','Watch the brass drum turn above the dark beans.'),
  stop('bag','Coffee packing',22.5,-21,'Coffee packer',
    'The packer weighs the beans and seals them in valve bags. A one-way valve lets gas escape while limiting air entry.',
    'Weigh hopper, bag sealer, valve bags','Spot the round valve above the cream label.'),
  stop('tips','Tea garden',38.5,-26,'Tea picker',
    'Pickers gather the bud and young leaves from the top of each bush. Tender tips give the tea a consistent starting material.',
    'Tea bushes, picking basket, sorting board','Find the pale new shoots above the darker leaves.'),
  stop('roll','Black tea rollers',42,-26,'Tea maker',
    'Air moves through the withering rack to soften the leaves. Rolling bruises them so oxidation can develop the copper colour and aroma of black tea.',
    'Withering rack, rolling drum, oxidation trays','Compare green leaves on the rack with copper leaves at the outlet.'),
  stop('tea-pack','Tea dryer & packer',45.5,-26,'Tea packer',
    'Hot air stops oxidation. Screens grade the dry leaves. The kitchen takes loose tea in a covered bin while the shop portion goes into sealed pouches.',
    'Hot-air dryer, grading screen, loose-tea bin, pouch sealer','Look for the leaf chute above the pouches. It diverts loose tea for the kitchen.'),
  stop('steep','Tea kitchen',45.5,-21,'Tea brewer',
    'The brewer weighs tea and sugar and makes sweet tea. A strainer holds back the leaves. The liquid passes through a cooler on its way to the cellar.',
    'Jacketed kettle, strainer, cooling coil','Watch the paddle move through the amber tea.'),
  stop('culture','Kombucha cellar',42,-21,'Cellar attendant',
    'A mixed culture changes sweet tea into a tart drink. The cellar team draws a sample and checks acidity and alcohol against the batch specification.',
    'Fermenter, sampling valve, pH meter, alcohol analyser','Follow the sampling tap down from the gauge. Compare the sample tubes beside the meter.'),
  stop('cold','Kombucha filling',38.5,-21,'Bottling operator',
    'This line screens out coarse solids and adds carbonation. The team fills and seals pressure-rated bottles, checks labels and keeps this live drink refrigerated.',
    'Coarse filter, carbonation vessel, chilled filler, capper, cold storage','Compare the open bottles entering the filler with the capped ones leaving it.'),
  stop('citrus','Citrus & ginger',54.5,10,'Produce grader',
    'The grader checks harvested citrus and ginger for damage. Washing and sorting help keep the juice clean and consistent.',
    'Citrus tree, ginger bed, wash and sort tray','Look for ginger rhizomes beside the bright fruit.'),
  stop('peas','Yellow peas',58,10,'Pulse grower',
    'At harvest a combine separates the mature seeds from the crop. The grader checks the dry peas, then a cleaner removes stones and chaff before milling.',
    'Pea trellis, seed basket, grading screen','Compare the vines and pods with the yellow seeds on the tray.'),
  stop('guarana','Guarana vines',61,10,'Seed grader',
    'The red fruit splits to expose a dark seed partly wrapped in white tissue called an aril. That gives the fruit its eye-like appearance. The supplier processes the seeds and reports the caffeine content of the extract.',
    'Guarana trellis, fruit tray, extract sample','Find the dark seeds inside the split red fruit.'),
  stop('press','Citrus press',54.5,17,'Juice operator',
    'A reamer extracts juice from citrus halves. Separately, screws lift sliced ginger against the flow of water. The crew filters the ginger extract before blending.',
    'Citrus reamer, ginger slicer, countercurrent extractor, filter','Compare the reamer under the fruit with the two rising screws that carry the ginger.'),
  stop('mill','Pea protein mill',58,17,'Milling technician',
    'The dehuller removes the seed coats. A mill grinds the kernels, then moving air separates the fine protein-rich flour from coarser starch-rich particles.',
    'Dehuller, pin mill, air classifier, collection bins','Trace the outlet duct from the mill to the tall separator.'),
  stop('dose','Extract dosing',61,17,'Ingredient technician',
    'The technician checks the caffeine report for this lot and verifies the weighed portion. A pump sends the measured extract to the premix vessel.',
    'Sealed extract reservoir, metering pump, scale','Watch the pump stroke alongside the small amber reservoir.'),
  stop('blend','Blending station',65.5,17,'Blend operator',
    'The crew runs one recipe at a time. Citrus meets filtered ginger extract, guarana premix meets prepared water, or pea flour hydrates before homogenization.',
    'Jacketed blending tank, mixer drive, transfer pump','Look for the rotating drive and the return pipe above the tank.'),
  stop('heat','Heat exchanger',69.5,17,'Process technician',
    'This teaching model shows indirect heating, a holding section and cooling. Each recipe needs a validated process. The shake follows an ultra-high temperature route.',
    'Plate heat exchanger, holding tube, gauges, cooling section','Trace the copper inlet, the bends in the holding tube and the blue cooling circuit.'),
  stop('fill','Bottle line',69.5,10,'Filling technician',
    'These bottles represent three different lines. The shake requires aseptic filling, the citrus blend uses a protected filler, and the guarana drink uses a still-drink filler.',
    'Filling head, capper, wraparound labeller','Watch an open bottle pause under the head, then follow its cap and label to the end of the belt.'),
  stop('case','Case packing',65.5,10,'Dispatch packer',
    'The crew checks product labels, groups the bottles, then closes and marks each case. The citrus blend and this pea shake leave in chilled transport.',
    'Case conveyor, tape head, lot printer','Follow the cartons under the tape head and look for the batch mark.')
];
const line=(...stops)=>stops.map(id=>'leaf-'+id);
const teaLine=line('tips','roll','tea-pack');
const finish=line('blend','heat','fill','case');
export const infusionRoutes={
  coffee:line('cherry','pulp','dry','hull','roast','bag'),
  tea:teaLine,
  kombucha:[...teaLine,...line('steep','culture','cold')],
  health:[...line('citrus','press'),...finish],
  protein:[...line('peas','mill'),...finish],
  energy:[...line('guarana','dose'),...finish]
};

const {PI,sin,cos}=Math;
const brass=0xe3ac49,copper=0xbf622e,bronze=0x87512f,iron=0x193538,
  silver=0xc1cfd0,slate=0x57787a,white=0xffe7bd,oak=0xac6934,walnut=0x643b29,
  red=0xc12f20,leaf=0x447933,maize=0xffc23a,tea=0x9b4620;
const crops=new Set(['cherry','tips','citrus','guarana','peas']);

// A local pivot binds each group of moving parts. Repeated geometry
// shares a draw, including cut fruit and printed packaging.
function machinery(k){
  const T=k.THREE, material=new T.MeshLambertMaterial();
  const shapes={
    box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,12),
    bead:new T.SphereGeometry(1,6,4)
  };
  const parts={box:[],round:[],bead:[]}, finishes={}, motors=[];
  function motor(base,update){
    const pivot=new T.Object3D();
    base.add(pivot);
    motors.push({base,pivot,update});
    function part(kind,x,y,z,w,h,d,color,rz=0,rx=0){
      const child=new T.Object3D();
      child.position.set(x,y,z);child.scale.set(w,h,d);child.rotation.set(rx,0,rz);
      child.updateMatrix();
      pivot.add(child);parts[kind].push({child,color});
    }
    return {
      pivot,box:(...args)=>part('box',...args),
      disk:(x,y,z,r,h,c,rx=0)=>part('round',x,y,z,r,h,r,c,0,rx),
      bead:(x,y,z,r,c)=>part('bead',x,y,z,r,r,r,c),
      model:([shape,finish],x,y,z,w,h=w,d=w,rx=0)=>{
        const id='model'+shape.id;
        parts[id]??=[];shapes[id]=shape;finishes[id]=finish;
        part(id,x,y,z,w,h,d,null,0,rx);
      }
    };
  }
  function install(){
    const draws=Object.keys(parts).map(id=>{
      const list=parts[id], mesh=new T.InstancedMesh(shapes[id],finishes[id]??material,list.length);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if(!finishes[id])list.forEach(({color},i)=>mesh.setColorAt(i,new T.Color(color)));
      k.scene.add(mesh);
      return {mesh,list};
    });
    function frame(t){
      for(const {base,pivot,update} of motors){
        update(pivot,t);pivot.updateMatrix();
        pivot.matrixWorld.multiplyMatrices(base.matrixWorld,pivot.matrix);
      }
      for(const {list,mesh} of draws){
        list.forEach(({child},i)=>{
          child.matrixWorld.multiplyMatrices(child.parent.matrixWorld,child.matrix);
          mesh.setMatrixAt(i,child.matrixWorld);
        });
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
    frame(0);
    for(const {mesh} of draws){
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius+=3;
    }
    let paused=true;
    k.tick(t=>{
      if(paused&&k.state.reduced)return;
      paused=k.state.reduced;
      frame(paused?0:t);
    });
  }
  return {motor,install};
}

// Keep the open mouth, closure and label separate on the working filler.
// The printed layer uses the same artwork and lot as the delivered unit.
function bottleStock(k,cold){
  const T=k.THREE;
  const glass=new T.MeshPhongMaterial({shininess:48,specular:0x7f734e});
  const shape=new T.LatheGeometry([[0,.012],[.069,0],[.084,0],[.09,.01],
    [.09,.022],[.088,.027],[.088,.245],[.09,.25],[.09,.263],[.085,.274],
    [.051,.311],[.038,.331],[.038,.351],[.044,.352],[.044,.358],[.038,.358],
    [.038,.38],[.043,.381],[.043,.39],[.032,.39],[.032,.335],[0,.331]]
    .map(p=>new T.Vector2(...p)),24);
  const band=new T.CylinderGeometry(.089,.089,.164,32,1,true,-PI);
  const uv=band.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,(132+298*uv.getY(i))/768);
  // Sample the plain band under the label for the body, retaining its
  // highlights before the paper reaches the bottle.
  const body=shape.attributes;
  for(let i=0;i<body.uv.count;i++)body.uv.setY(i,.083+.082*body.position.getY(i));
  const labels={};
  let current='';
  const print=new T.MeshPhongMaterial({shininess:22,specular:0x1e1b19});
  function update(){
    const course=k.state.study?.current;
    const id=cold?'kombucha':course==='protein'||course==='energy'?course:'health';
    if(id===current)return;
    current=id;
    labels[id]??=wrapper(T,id,384).map;
    glass.map=print.map=labels[id];
  }
  update();
  if(!cold)k.tick(update);
  return {body:[shape,glass],print:[band,print]};
}

export function infusions(k,hardware){
  const {THREE:T}=k, motion=machinery(k);
  const crop=steepCrops(k),fruit=orchard(k),{pea}=kernels(k);
  const glass=new T.MeshPhongMaterial({color:0xb7e5e2,opacity:.26,transparent:true,
    depthWrite:false,specular:0xb9dbda,shininess:50});
  const vial=new T.LatheGeometry([[.01,0],[.89,0],[1,.114],[1,3.11],[.9,3.24],
    [.628,3.36],[.605,3.58],[.675,3.61],[.675,3.72],[.51,3.72],[.51,3.46]]
    .map(p=>new T.Vector2(...p)),18);
  let seed=31959;
  const random=()=> (seed=Math.imul(16807,seed)>>>0)/4294967296;
  for(const stop of infusionStops){
    const {x,z}=stop, id=stop.id.slice(5), y=k.ground(x,z);
    // Each pair of workbenches faces across the clear centre aisle. The
    // short side carries the worker so both feet sit on the same contour.
    const north=z===-26||z===10, sign=north?1:-1, angle=north?0:PI;
    const accent=z<0?0x1d6651:0x23627d;
    const base=new T.Object3D();base.position.set(x,y,z);base.rotation.y=angle;base.updateMatrixWorld();
    const m=fn=>motion.motor(base,fn);
    const pt=(u,h,v)=>[x+sign*u,y+h,z+sign*v];
    const sample=(name,u,h,v,size,yaw=0,pitch=0,roll=0)=>crop(name,...pt(u,h,v),size,yaw+angle,pitch,roll);
    const {drum:shell,frame,union,port,gauge}=hardware.site(sign,pt);
    const box=(u,h,v,b,d,l,c)=>k.box(...pt(u,h,v),b,d,l,c);
    const cyl=(u,h,v,r,d,c,rx=0,n=12)=>k.cyl(...pt(u,h,v),r,r,d,c,n,rx,angle);
    const ball=(u,h,v,a,b,d,c)=>k.ball(...pt(u,h,v),a,b,d,c,6);
    const pipe=(a,b,r,c)=>k.rod(pt(...a),pt(...b),r,c,7);
    const ring=(u,h,v,r,c)=>cyl(u,h,v,r,.041,c);
    // A rolled glass lip sits above the liquid line. Leave the cellar
    // samples uncapped for testing and seal the incoming ingredients.
    function bottle(u,h,v,r,c,sealed=true){
      k.mesh(vial,glass,...pt(u,h,v),0,0,0,r);
      cyl(u,h+r*1.46,v,r*.93,r*2.68,c,0,18);
      cyl(u,h+r*2.815,v,r*.939,r*.03,c===tea?0xcf7d34:c,0,18);
      for(let j=0;j<4;j++)box(u-r*.41,h+r*(1+j*.45),v+r*.936,
        r*(j%2?.315:.493),r*.069,r*.061,white);
      if(sealed){
        cyl(u,h+r*3.622,v,r*.748,r*.61,brass,0,18);
        cyl(u,h+r*3.427,v,r*.76,r*.052,bronze,0,18);
      }
    }
    const hopper=(u,h,v,r,c)=>{
      k.cyl(...pt(u,h,v),r,r*.33,.33,c);
      ring(u,h+.16,v,r+.02,brass);
      cyl(u,h+.184,v,r-.034,.012,walnut);
    };
    k.block(x,z,id==='case'?2.71:2.46,1.16);
    const plant=crops.has(id);
    const worker=plant?'sort':({steep:'stir',culture:'sample',dose:'pour',press:'sample',hull:'sort',case:'book'})[id];
    const left=worker?-.65:-1.2,mid=(left+1.2)/2,wide=1.2-left;
    if(worker){
      const job={name:stop.role,x:x-sign*(id==='case'?1.16:.91),z,role:worker,yaw:sign*PI/2,
        hat:plant?'straw':'cap',apron:accent};
      if(k.addWorker)k.addWorker(job);
      else (k.workers??=[]).push(job);
    }
    // Anchored hardwood frame with enamel drawer fronts, brass bolts and
    // adjustable feet where the northern garden slopes up to the library.
    for(const u of [left+.09,1.11])for(const v of [-.446,.446]){
      const foot=k.ground(x+sign*u,z+sign*v)-y-.05;
      box(u,(foot+.83)/2,v,.113,.83-foot,.113,plant?walnut:iron);
      box(u,foot+.119,v,.14,.13,.14,brass);
    }
    box(mid,.426,0,wide-.055,.093,1.01,walnut);
    for(const h of [.783,.853])box(mid,h,0,wide,h===.783?.069:.092,1.124,h===.783?brass:plant?oak:silver);
    for(const f of [-1,1]){
      box(mid,.6,.48*f,wide-.12,.31,.052,accent);
      for(const u of [left+.187,1.01]){
        ball(u,.607,.515*f,.036,.036,.023,brass);
      }
      for(const h of [.472,.732])box(mid,h,.509*f,wide-.174,.017,.019,brass);
      for(const s of [-1,1]){
        const edge=mid+.18*s;
        pipe([edge,.6,.495*f],[edge,.6,.565*f],.024,brass);
        pipe([mid,.6,.565*f],[edge,.6,.565*f],.021,brass);
      }
    }
    // Small transfers use the same instanced buffers as the moving tools.
    function stream(a,b,kind,count=6,r=.021){
      const solid=typeof kind==='string';
      for(let j=0;j<count;j++){
        const item=m((p,t)=>{
          const f=(j/count+t*1.21)%1;
          p.position.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f*f,a[2]+(b[2]-a[2])*f);
          p.scale.setScalar(Math.min(1,f*11,(1-f)*13));
          if(solid)p.rotation.set(4*f,2.4*j,6*f);
        });
        if(solid)item.model(crop.model(kind),0,0,0,r);
        else item.bead(0,0,0,r,kind);
      }
    }
    function capsule(u,h,v,r,yaw){
      sample('guarana',u,h,v,r,yaw);
      sample('seed',u+.61*r*sin(yaw),h+.07*r,v+.61*r*cos(yaw),r,yaw);
    }
    function blade(u,h,v,a,r,name='leaf'){
      const growing=plant&&h>1.15;
      const lift=growing?(name==='tip'?.46:-.24)+.29*sin(a*2):.077*sin(a*2);
      sample(name,u,h,v,r,-a,(growing?.57:.21)*sin(a*3),lift);
    }
    // The board below the worker’s hands shows the crop at picking or
    // grading size. Pair a cut sample with whole oranges in the rinse tray.
    if(plant||id==='hull'){
      box(-.357,.909,0,.53,.025,.662,white);
      if(id==='cherry'||id==='citrus'){
        box(-.357,.929,0,.521,.018,.657,0x65a6ad);
        for(const side of [-1,1]){
          box(-.357,.944,.324*side,.534,.095,.028,silver);
          box(-.357+side*.26,.944,0,.022,.095,.663,silver);
        }
        for(let i=0;i<3;i++)blade(-.261,.941,.24-i*.192,.92*i,.104);
      }
      if(id==='citrus'){
        for(const side of [-1,1]){
          fruit.orange(...pt(-.484,1.016,.192*side),.081,.5*side);
          fruit.orange(...pt(-.288,1.016,.211*side),.081,side);
        }
        fruit.half(...pt(-.478,1.014,0),.081,-.2,.54);
        fruit.ginger(...pt(-.231,.998,0),.123,1.44);
      }else if(id==='peas'){
        for(let i=0;i<36;i++){
          const u=-.555+.078*(i%6)+.006*sin(i),v=.088*Math.floor(i/6)-.257+.011*cos(i);
          pea(...pt(u,.956,v),.032+.004*sin(i),i,.36*sin(i),i*.41);
        }
        // Pair a full pod with a split one so the seed spacing is visible.
        box(-.357,.909,.405,.53,.025,.147,white);
        sample('pod',-.55,.958,.272,.351,.101,0,PI/2);
        sample('split',-.578,.922,.395,.421);
        for(let i=0;i<6;i++)pea(...pt(-.528+.064*i,.945,.394),.031,i,.2*i);
      }else for(let i=0;i<12;i++){
        const u=-.52+i%3*.157,v=Math.floor(i/3)*.15-.219;
        if(id==='tips')blade(u,.926,v,.76*i,.135,i%2?'leaf':'tip');
        if(id==='guarana')capsule(u,.975,v,.057,.51*sin(i));
        if(id==='cherry')sample(i%5?'cherry':'unripe',u,.986,v,.048,i,.42*i,.29);
        if(id==='hull')sample('green',u,.946,v,.059,i*2.4,.35*cos(i));
      }
    }
    function plot(){
      const hanging=[];
      const trellis=id==='guarana'||id==='peas';
      box(.561,1,0,1.13,.22,1.052,oak);
      box(.561,1.112,0,1.073,.034,.99,walnut);
      for(const h of [.94,1.077])box(.56,h,0,1.155,.032,1.073,bronze);
      if(trellis){
        for(const u of [.105,1.01])box(u,1.681,-.072,.048,1.26,.044,walnut);
        for(let i=0;i<5;i++)box(.557,1.28+i*.243,-.071,1.055,.037,.032,oak);
      }
      for(let j=0;j<3;j++){
        const base=.24+j*.31, v=j===1?.14:-.166;
        const height=id==='tips'?.54:.87+random()*.24;
        const trunk=trellis?.015:.027;
        pipe([base,1.1,v],[base,1.13+height,v],trunk,trellis?leaf:walnut);
        for(let i=0;i<4;i++)blade(base,1.13+height,v,i*1.57+j,.19,i%2?'leaf':'tip');
        for(let i=0;i<11;i++){
          const a=i*2.4+j,b=1.17+height*(.21+.065*i),r=.132+random()*.124;
          const u=base+cos(a)*r,d=v+sin(a)*r;
          pipe([base,b-.07,v],[u,b,d],.009,leaf);
          for(let s=-1;s<=1;s++){
            if(id==='cherry'&&s===0)continue;
            blade(u,b,d,a+s*1.15,.186+random()*.129,i>8?'tip':'leaf');
          }
          if(id==='tips'||id==='citrus')blade(u,b,d,a+.43,.26,i>6?'tip':'leaf');
          if(id==='tips'){
            // Folded upright bud nestled between the last two leaves.
            if(i>7)sample('tip',u,b,d,.122,-a,0,1.24);
          }else if(id==='cherry'){
            // Short pedicels cluster at leaf axils. Cherries on one
            // branch can be green, turning, or fully ripe together.
            for(let t=0;t<3;t++){
              const theta=a+t*2.094;
              const px=u+.051*cos(theta),pz=d+.051*sin(theta);
              pipe([u,b,d],[px,b-.048,pz],.004,leaf);
              sample((i+j+t)%5?'cherry':'unripe',px,b-.052,pz,.04,theta,.31*cos(theta),.29*sin(theta));
            }
          }else if(!(i%2)){
            if(id==='peas')sample('pod',u,b,d,.258,a,0,.32*sin(i));
            if(id==='citrus'&&hanging.every(([x,y,z])=>Math.hypot(x-u,y-b,z-d)>.166)){
              hanging.push([u,b,d]);
              fruit.orange(...pt(u,b-.077,d),.081,a);
            }
            if(id==='guarana')capsule(u,b-.061,d,.073,.68*sin(a));
          }
        }
      }
      if(id==='citrus'){
        for(let i=0;i<3;i++)fruit.ginger(...pt(.253+.285*i,1.192,.362),.129,.15*sin(i));
        for(let i=0;i<3;i++)fruit.slice(...pt(-.528+.117*i,.933,.431),.069,.2*i,.07*i);
      }
      if(id==='guarana'){
        // A separate, sealed sample represents what actually arrives.
        bottle(-.12,.9,.43,.091,tea);
        for(let n=0;n<3;n++)sample('seed',-.52+n*.115,.93,.418,.056,n,n*.77);
      }
      if(id==='tips'){
        k.cyl(...pt(-.359,1.004,.426),.17,.142,.21,oak);
        for(const h of [.947,1.047,1.105])cyl(-.359,h,.426,.164,.013,walnut);
        for(let i=0;i<7;i++)blade(-.359,1.116,.426,i*.898,.141,'tip');
      }
    }

    function flywheel(u,h,v,r,speed=1.6){
      shell(u,h,v,r,.056,bronze,1);
      cyl(u,h,v+.03,r*.89,.026,iron,PI/2,16);
      const wheel=m((p,t)=>{p.position.set(u,h,v+.059);p.rotation.z=t*speed});
      wheel.disk(0,0,.022,.076,.074,brass,PI/2);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        wheel.box(r*.44*cos(a),r*.44*sin(a),0,r*.86,.038,.032,copper,a);
        wheel.bead(r*.8*cos(a),r*.8*sin(a),.021,.024,brass);
        ball(u+r*.946*cos(a),h+r*.946*sin(a),v+.032,.016,.016,.016,brass);
      }
    }
    function tray(u,h,v,width,depth,kind){
      box(u,h,v,width,.068,depth,oak);
      for(const s of [-1,1]){
        box(u+s*width*.5,h+.057,v,.034,.126,depth+.04,bronze);
        box(u,h+.019,v+s*depth*.5,width,.05,.034,bronze);
      }
      const leafTray=id==='roll';
      const cols=Math.floor(width/(leafTray?.097:.083)),rows=Math.floor(depth/(leafTray?.067:.073));
      for(let j=0;j<cols*rows;j++){
        const a=u+((j%cols+.5)/cols-.5)*(width-.026)+.012*sin(j*3);
        const b=v+((Math.floor(j/cols)+.5)/rows-.5)*(depth-.017)+.011*cos(j*4);
        const yaw=j*2.402+(random()-.5)*1.11;
        if(leafTray){
          const r=.12+.044*random(),height=h+.041+(j%3)*.006;
          blade(a-r*cos(yaw)/2,height,b-r*sin(yaw)/2,yaw,r,kind);
        }else{
          const r=.034+random()*.009;
          const lift=kind==='cherry'?.042:kind==='husk'?.009:.017;
          sample(kind,a,h+.034+lift+random()*.006,b,r,yaw,(j%9?0:PI)+.32*sin(j),.11*cos(j));
        }
      }
    }
    function beanBed(u,h,v,r,kind,count){
      for(let i=0;i<count;i++){
        const a=2.4*i,t=Math.sqrt((i+.5)/count),d=r*t;
        sample(kind,u+cos(a)*d,h+.014*(1-t*t),v+sin(a)*d,.038+.005*sin(i),
          a*1.63,(i%9?0:PI)+.28*sin(i*1.7),.14*cos(i));
      }
    }
    function drum(){
      const roast=id==='roast', roll=id==='roll', mill=id==='mill',hull=id==='hull';
      const u=hull?.489:roll?.45:mill?-.5:.19,h=1.465;
      box(u,1.143,-.162,.91,.49,.68,accent);
      shell(u,h,-.05,.429,.734,roast?copper:slate,1);
      for(const v of [-.415,.312])shell(u,h,v,.456,.06,brass,1);
      flywheel(u,h,.37,roll?.253:roast?.204:.325,roll?.86:roast?1.54:3.1);
      if(roll||roast)for(let i=0;i<20;i++){
        const a=i*PI/10;
        ball(u+.379*cos(a),h+.379*sin(a),.352,.022,.022,.021,bronze);
      }
      hopper(u,2.018,-.121,.32,roast?copper:accent);
      gauge(u+.294,h+.262,.37,.104,roast?'roast':'speed');
      if(hull||roast)beanBed(u,2.22,-.121,.237,hull?'parchment':'green',38);
      if(roll)for(let j=0;j<17;j++)blade(u,2.217+.012*sin(j),-.121,2.4*j,.164+random()*.091);
      if(roast){
        // Sight glass and wooden sample trier sit on the stationary face
        // around the drive. A chute goes from the lower door to the cooler.
        port(u-.218,h+.207,.37,.094,bronze);
        shell(u-.297,h-.04,.418,.056,.166,silver,1);
        cyl(u-.297,h-.04,.536,.04,.126,walnut,PI/2);
        ball(u-.297,h-.04,.603,.047,.047,.047,walnut);
        shell(-.874,1.057,0,.317,.29,slate);
        shell(-.874,1.186,0,.325,.034,silver);
        k.box(...pt(-.384,1.331,.265),.586,.028,.19,silver,angle,0,.258);
        for(const v of [.174,.356])k.box(...pt(-.384,1.37,v),.586,.073,.019,slate,angle,0,.258);
        cyl(-.874,1.203,0,.302,.025,walnut);
        beanBed(-.874,1.225,0,.261,'roast',55);
        const rake=m((p,t)=>{p.position.set(-.874,1.245,0);p.rotation.y=t});
        rake.box(0,0,0,.57,.035,.035,brass);
        rake.box(0,0,0,.035,.035,.57,brass);
        pipe([u,1.59,-.15],[1.045,1.59,-.15],.096,copper);
        shell(1.045,1.596,-.15,.111,1.354,copper);
        cyl(1.045,2.279,-.15,.092,.015,iron);
        for(const h of [1,1.805,2.269])ring(1.045,h,-.15,.143,brass);
        for(const s of [-1,1])pipe([u+s*.34,1.224,.282],[u+s*.34,1.224,.527],.035,walnut);
        pipe([u-.36,1.224,.527],[u+.36,1.224,.527],.033,brass);
      }else if(mill){
        shell(.574,1.653,0,.286,.747,silver);
        for(const h of [1.425,1.953])shell(.574,h,0,.292,.021,slate);
        k.cyl(...pt(.574,1.106,0),.286,.094,.39,slate);
        pipe([u,1.632,-.112],[.573,1.76,-.112],.087,slate);
        for(const h of [1.312,2.036])ring(.574,h,0,.293,brass);
        for(const a of [.181,.936]){
          const shade=a<.5?0xe4bc79:0xffecd6;
          box(a,1.011,.281,.364,.216,.402,accent);
          box(a,1.12,.281,.318,.025,.356,shade);
          sample(a<.5?'coarse':'fine',a,1.139,.302,.142,.9);
          pipe([.574,1.451,.221],[a,1.332,.309],.05,silver);
          // A narrow falling curtain breaks into grains near the mound.
          cyl(a,1.27,.309,.013,.132,shade,0,7);
          for(let j=0;j<3;j++)stream([a,1.327,.309],[a+.035*cos(j*2),1.196,.309+.033*sin(j*2)],shade,11,.005);
        }
        // A shallow dehulling stage sits above the fine mill.
        cyl(u,2.318,-.121,.227,.247,slate,PI/2);
        flywheel(u,2.318,.011,.181,1.6);
      }else if(roll){
        for(const a of [-1.057,-.163])box(a,1.311,-.26,.054,.867,.061,walnut);
        for(let j=0;j<3;j++)tray(-.63,.963+j*.316,0,.92,.81,['dried','withered','leaf'][j]);
        box(-.637,1.677,-.302,.056,.476,.058,iron);
        cyl(-.637,1.921,-.289,.219,.111,slate,PI/2);
        const fan=m((p,t)=>{p.position.set(-.637,1.921,-.209);p.rotation.z=3*t});
        for(let i=0;i<3;i++)fan.box(0,0,0,.338,.055,.015,silver,PI*i/3);
        fan.disk(0,0,.018,.041,.038,brass,PI/2);
        for(let j=-2;j<=2;j++)box(-.637+.068*j,1.921,-.158,.008,.327,.014,iron);
      }else if(hull){
        tray(.119,1,.31,.497,.344,'green');
        tray(.915,1,.311,.387,.347,'husk');
        // Sieved beans and paler hulls leave in separate trays.
        for(let j=0;j<7;j++)box(-.087+j*.07,1.096,.312,.008,.015,.338,slate);
        stream([.223,1.292,.361],[.083,1.115,.336],'green',6,.031);
        stream([.793,1.262,.332],[.937,1.091,.338],'husk',4,.03);
      }else{
        for(const s of [-1,1]){
          tray(u+s*.673,.96,0,.61,.844,s<0?'cherry':'parchment');
          if(s<0){
            pipe([u,1.274,0],[u-.646,1.133,0],.078,copper);
            stream([u-.569,1.16,.057],[u-.696,1.013,.142],'cherry',4,.027);
          }
        }
        // The smaller friction rotor strips mucilage before the wash channel.
        cyl(.886,1.527,-.158,.184,.581,silver);
        for(const h of [1.247,1.818])ring(.886,h,-.158,.19,brass);
        const rub=m((p,t)=>{p.position.set(.886,1.829,-.158);p.rotation.y=4*t});
        rub.box(0,0,0,.287,.04,.051,accent);
        pipe([.516,1.579,-.14],[.886,1.579,-.14],.058,copper);
        pipe([.886,1.284,-.085],[.886,1.236,.219],.057,silver);
        box(.886,.999,0,.547,.02,.782,0x7caeb3);
        stream([.886,1.236,.219],[.886,1.023,.27],'parchment',6,.036);
        for(let i=0;i<15;i++){
          const a=2.4*i,r=.231*Math.sqrt(random());
          sample('cherry',u+r*cos(a),2.221,-.121+r*sin(a),.048,a,.4*i);
        }
      }
    }
    function dry(){
      tray(0,.946,0,2.142,.973,'parchment');
      for(let i=1;i<9;i++)box(-1.07+i*.213,.988,0,.015,.01,.965,bronze);
      for(const v of [-.48,.48])pipe([-1.07,1.152,v],[1.07,1.152,v],.031,brass);
      const rake=m((p,t)=>p.position.set(.92*sin(t*1.42),1.139,0));
      rake.box(0,0,0,.09,.08,1.05,accent);
      for(let i=-5;i<=5;i++)rake.box(0,-.076,.075*i,.027,.124,.036,silver);
      gauge(.96,1.186,.497,.108,'moisture');
    }
    function vat(){
      const brew=id==='steep',blend=id==='blend',u=blend?-.272:.61;
      const r=blend?.503:.392,top=brew?1.56:2.013;
      shell(u,(top+.92)/2,0,r,top-.92,brew?copper:silver);
      for(const h of [.945,1.158,top])shell(u,h,0,r+.012,.031,brew?brass:slate);
      for(const d of [-1,1])cyl(u+d*r*.61,.912,.216,.037,.046,slate);
      if(blend){
        shell(u,top+.121,0,r*.48,.21,slate);
        for(let j=0;j<12;j++){
          const a=j*PI/6;
          k.box(...pt(u+r*.49*sin(a),top+.112,r*.49*cos(a)),.022,.145,.049,silver,angle+a);
        }
      }
      gauge(u,top-.196,r,.108,brew?'hot':'cool');
      pipe([u,1.182,r-.012],[u,1.182,r+.118],.032,silver);
      union(u,1.182,r+.051,.032,1);
      cyl(u,1.135,r+.118,.035,.137,silver);
      cyl(u,1.221,r+.118,.012,.081,iron);
      box(u,1.264,r+.118,.14,.018,.027,red);
      if(brew){
        const bowl=[[.213,.895],[.281,.937],[.29,1.046],[.302,1.065],[.27,1.065],[.25,.96]];
        k.mesh(new T.LatheGeometry(bowl.map(p=>new T.Vector2(...p)),24),copper,...pt(-.33,0,0));
        cyl(-.33,.956,0,.255,.03,tea);
        const swirl=m((p,t)=>{p.position.set(-.33,.973,0);p.rotation.y=1.37*t});
        for(let i=0;i<22;i++){
          const r=.209+random()*.023;
          swirl.bead(r*sin(i*1.63),0,r*cos(i*1.63),.005+random()*.011,brass);
        }
        shell(.612,1.79,0,.204,.45,slate);
        for(let j=0;j<5;j++)ring(.612,1.605+.091*j,0,.237,copper);
        pipe([.612,1.95,0],[.612,1.95,.38],.038,brass);
        pipe([.612,1.95,.38],[.612,1.63,.38],.038,brass);
        // Removable tea strainer and a separate cooling circuit.
        pipe([.232,1.374,-.067],[.017,1.374,-.067],.033,brass);
        k.cyl(...pt(.017,1.267,-.067),.142,.096,.166,silver);
        for(let i=0;i<11;i++)blade(.016,1.37,-.063,i*2.4,.093,'dried');
        box(1.058,1.208,-.19,.229,.509,.308,iron);
        for(let i=0;i<5;i++)box(.96+i*.049,1.208,-.19,.036,.536,.328,i%2?slate:silver);
        pipe([1.143,1.309,-.17],[1.143,1.309,.159],.031,0x228fb2);
        pipe([.017,1.194,-.067],[.017,1.072,-.067],.026,copper);
        pipe([.017,1.072,-.067],[.96,1.072,-.067],.026,copper);
      }else if(blend){
        const drive=m((p,t)=>{p.position.set(u,2.231,0);p.rotation.y=3.3*t});
        drive.box(0,0,0,.503,.077,.095,brass);
        drive.disk(0,0,0,.094,.136,iron);
        shell(.712,1.253,0,.262,.632,slate,1);
        flywheel(.712,1.253,.33,.25,2.8);
        pipe([.712,1.19,0],[.712,2.114,0],.062,copper);
        pipe([.712,2.114,0],[u,2.114,0],.062,copper);
        hopper(-.931,1.782,-.078,.207,slate);
        sample('fine',-.931,1.977,-.078,.172);
        pipe([-.931,1.621,-.078],[-.931,1.302,-.078],.049,iron);
        pipe([-.931,1.302,-.078],[u,1.302,-.078],.049,iron);
        gauge(-.931,1.476,.015,.098);
        union(.712,1.729,0,.062);
        union(.229,2.114,0,.062,2);
        for(const [i,c] of [[0,maize],[1,tea],[2,white]]){
          bottle(.354+i*.153,.902,.422,.064,c);
        }
      }else{
        // A breathable woven cover and retaining band distinguish this
        // open-air tea vessel from the sealed conditioning tank downstream.
        cyl(u,top+.041,0,r+.015,.073,white,0,24);
        cyl(u,top+.021,0,r+.022,.029,accent,0,24);
        for(let n=-4;n<=4;n++){
          const d=n*.079,w=2*Math.sqrt(r*r-d*d);
          box(u+d,top+.08,0,.008,.006,w,0xbca484);
          box(u,top+.08,d,w,.006,.008,0xbca484);
        }
        box(-.255,.957,.195,.584,.104,.46,walnut);
        for(const a of [-.42,-.286,-.152])bottle(a,1.011,.18,.056,tea,false);
        box(-.112,1.247,-.165,.338,.562,.163,accent);
        box(-.112,1.348,-.075,.262,.156,.024,0xd9dbab);
        for(let j=0;j<4;j++)box(-.195+j*.055,1.331,-.056,.028,.039+.021*j,.009,iron);
        for(const side of [-1,1])cyl(-.112+side*.074,1.134,-.067,.03,.024,brass,PI/2);
      }
    }
    function press(){
      box(.479,1.025,0,1.087,.241,.829,accent);
      for(const u of [.041,.921]){
        shell(u,1.596,0,.044,1.11);
        for(const y of [1.174,2.064])cyl(u,y,0,.075,.061,slate,0,6);
      }
      shell(.48,1.965,0,.095,.217,slate);
      shell(.48,1.3,0,.358,.299,bronze);
      ring(.48,1.46,0,.373,brass);
      // The citrus head lowers a prepared half onto a ribbed reamer.
      k.cyl(...pt(.48,1.527,0),.039,.159,.151,silver);
      const cone=m((p,t)=>{p.position.set(.48,1.517,0);p.rotation.y=t*2.4});
      for(let j=0;j<6;j++)for(let l=0;l<3;l++){
        const r=.126-l*.026;
        cone.bead(r*cos(j*PI/3),-.026+.032*l,r*sin(j*PI/3),.021,brass);
      }
      for(let i=0;i<6;i++){
        const a=i*PI/3;
        fruit.half(...pt(.48+.243*cos(a),1.511,.243*sin(a)),.072,angle+a,.176);
      }
      box(.478,1.964,0,1.082,.157,.286,iron);
      const a=m((p,t)=>p.position.set(.48,1.761+.105*cos(2.4*t),0));
      a.disk(0,0,0,.329,.068,silver);
      a.disk(0,.248,0,.071,.522,brass);
      a.model(fruit.model('half',1),0,-.131,0,.163,.125,.163,PI);
      box(-.313,1.015,.228,.457,.227,.461,slate);
      box(-.313,1.139,.228,.422,.019,.413,0xef9c2c);
      pipe([.48,1.289,0],[-.213,1.266,.221],.033,copper);
      stream([-.213,1.266,.221],[-.221,1.138,.243],maize);
      // Short teaching section through the neighbouring ginger extractor.
      for(const v of [-.428,-.175]){
        pipe([-.568,1.247,v],[-.111,1.614,v],.025,bronze);
        pipe([-.571,.94,v],[-.568,1.252,v],.02,slate);
        pipe([-.114,.94,v],[-.111,1.614,v],.02,slate);
      }
      for(const v of [-.36,-.254]){
        const auger=m((p,t)=>{
          p.position.set(-.339,1.456,v);
          p.rotation.set(0,t*2.54,-.891,'ZYX');
        });
        auger.disk(0,0,0,.021,.604,silver);
        for(let i=0;i<21;i++)auger.bead(.036*cos(i),-.244+.024*i,.036*sin(i),.022,brass);
      }
      for(let j=0;j<4;j++)fruit.slice(...pt(-.557,1.272+.03*j,-.307),.069,angle+.71*j,.045);
      pipe([-.548,1.259,-.305],[-.564,1.229,-.215],.027,bronze);
      cyl(-.564,1.151,-.215,.069,.149,silver);
      cyl(-.564,.988,-.215,.073,.153,tea);
    }
    function dose(){
      bottle(-.49,.9,0,.069,tea,false);
      cyl(.763,1.382,-.062,.272,.862,tea);
      for(const h of [.99,1.77])ring(.763,h,-.062,.302,brass);
      box(.763,1.448,.217,.28,.351,.02,white);
      box(.04,.971,0,.519,.141,.54,slate);
      pipe([.036,1.456,0],[.764,1.456,0],.041,brass);
      cyl(.031,1.342,0,.086,.579,silver);
      const a=m((p,t)=>p.position.set(.031,1.75+.091*sin(3.1*t),0));
      a.disk(0,0,0,.047,.372,brass);
      a.disk(0,.169,0,.128,.057,accent);
      pipe([.035,1.254,0],[.035,1.254,.198],.03,silver);
      gauge(.035,1.254,.198,.113);
      union(.333,1.456,0,.041,2);
      box(.046,1.031,.273,.278,.092,.03,iron);
      for(let i=0;i<4;i++)box(-.049+i*.061,1.029,.294,.033,.033,.011,maize);
      box(.759,1.402,.236,.199,.014,.015,tea);
      for(let j=0;j<4;j++)box(.689+j*.046,1.337,.236,.028,.032+.018*j,.012,accent);
      capsule(.759,1.52,.241,.079,0);
    }
    function heat(){
      box(.168,1.461,0,1.242,.89,.661,iron);
      for(let i=0;i<16;i++)box(-.415+i*.078,1.461,0,.057,.92,.678,i%2?slate:silver);
      for(const s of [-1,1]){
        const u=s*.684+.168;
        box(u,1.451,0,.131,1.096,.83,accent);
        for(const h of [1.091,1.844])pipe([u,h,.351],[u,h,.537],.066,s>0?0x2487bf:copper);
        gauge(u,1.51,.424,.102,s<0?'hot':'cold');
      }
      frame(-.5815,.9175,1.221,1.72,0,.378,.023);
      shell(-.944,1.161,0,.231,.562,slate,1);
      flywheel(-.944,1.161,.302,.208,3);
      // Return bends extend the product path above the heating plates.
      for(let j=0;j<4;j++){
        const h=2.024+j*.108;
        pipe([-.412,h,0],[.771,h,0],.038,silver);
        const side=j%2?-.412:.771;
        if(j<3)pipe([side,h,0],[side,h+.108,0],.039,brass);
      }
      pipe([-.412,2.024,0],[-.412,1.84,0],.039,copper);
      pipe([-.412,2.348,0],[-.584,2.348,0],.039,silver);
      pipe([-.584,2.348,0],[-.584,1.827,0],.039,silver);
      pipe([.92,1.844,.5],[1.072,1.844,.5],.045,0x2487bf);
      pipe([1.072,1.844,.5],[1.072,1.091,.5],.045,0x2487bf);
      pipe([1.072,1.091,.5],[.92,1.091,.5],.045,0x2487bf);
    }

    function pack(){
      const bag=id==='bag'||id==='tea-pack',crate=id==='case';
      const pouch=bag?packedProduct(T,id==='bag'?'coffee':'tea',384):null;
      const bottle=bag||crate?null:bottleStock(k,id==='cold');
      box(mid,1,0,wide,.184,.655,slate);
      box(mid,1.085,0,wide,.038,.61,iron);
      for(const side of [-1,1]){
        for(let i=0;i<9;i++)cyl(left+.122+i*(wide-.244)/8,.993,.34*side,.07,.056,brass,PI/2,8);
      }
      box(mid,1.486,-.341,.138,1.162,.117,accent);
      box(mid,1.926,-.066,.329,.16,.639,accent);
      if(bag)hopper(mid,2.137,0,.267,copper);
      else if(crate)cyl(mid,2.044,0,.207,.153,brass,PI/2);
      else{
        cyl(mid,2.118,0,.204,.29,silver);
        ring(mid,2.254,0,.224,brass);
      }
      if(id==='tea-pack'){
        // Leaf enters above the belt. The split chute keeps the kitchen
        // supply loose while finished retail packs pass beneath the bin.
        box(-.952,1.863,-.095,.446,.664,.575,bronze);
        for(let j=0;j<6;j++)box(-.952,1.672+.074*j,.203,.371,.034,.043,walnut);
        for(const u of [-1.113,-.796])box(u,1.253,-.412,.063,.713,.078,slate);
        for(const v of [-.23,.096])pipe([-.737,2.166,v],[-.273,2.139,v],.019,slate);
        for(let j=0;j<8;j++)box(-.704+.061*j,2.139,-.069,.019,.019,.337,silver);
        for(let j=0;j<6;j++)blade(-.717+j*.079,2.153,-.115,j*.69,.081,'dried');
        for(let i=0;i<19;i++)blade(0,2.35,0,2.4*i,.164+random()*.047,'dried');
        pipe([.17,2.171,-.036],[.763,1.984,-.036],.082,copper);
        box(.783,1.678,-.057,.412,.294,.352,accent);
        box(.783,1.828,-.057,.423,.026,.387,brass);
        box(.783,1.841,-.057,.265,.018,.24,walnut);
        box(.783,1.274,-.416,.092,.747,.103,slate);
        box(.783,1.568,-.218,.093,.084,.412,slate);
        stream([.765,1.949,-.036],[.785,1.844,-.048],'dried',5,.042);
      }
      if(id==='bag'){
        box(-.412,1.715,-.213,.345,.261,.106,accent);
        box(-.412,1.725,-.15,.291,.166,.027,white);
        for(let n=0;n<4;n++)box(-.506+.063*n,1.721,-.131,.029,.071,.014,slate);
        pipe([-.414,1.765,-.216],[-.017,1.814,-.216],.027,iron);
        beanBed(0,2.336,0,.198,'roast',34);
      }
      if(id==='cold'){
        // The screen and conditioning vessel sit behind the cold filler.
        for(const [u,r,c] of [[-1.01,.113,slate],[-.593,.212,silver]]){
          cyl(u,1.73,-.291,r,.512,c);
          for(const h of [1.488,1.958])ring(u,h,-.291,r+.02,brass);
          cyl(u,1.276,-.436,.039,.681,iron);
        }
        for(let j=0;j<4;j++)cyl(-1.01,1.614+.064*j,-.291,.116,.019,silver);
        gauge(-.594,1.756,-.081,.114);
        pipe([-1.01,1.946,-.291],[-.594,1.946,-.291],.034,slate);
        pipe([-.594,1.85,-.291],[0,2.093,-.104],.04,0x277e9b);
      }
      // Intermittent indexer. The ram travels only while the belt is stopped.
      const cycle=t=>(t*.73)%1, count=crate?3:5,pitch=wide/count;
      if(!bag&&!crate){
        // A wraparound label unwinds only after the closure seats.
        cyl(.538,1.345,-.237,.125,.44,slate);
        cyl(.538,1.345,-.237,.142,.213,white);
        cyl(.894,1.318,-.246,.111,.42,bronze);
        box(.715,1.287,-.127,.373,.132,.02,white);
        const roller=m((p,t)=>{p.position.set(.539,1.577,-.235);p.rotation.y=-t*2.8});
        roller.box(0,0,0,.19,.022,.035,brass);
      }
      const head=m((p,t)=>{
        const f=cycle(t),stroke=f<.54?sin(PI*f/.54)**2:0;
        p.position.set(mid,1.712-(bag?.17:.13)*stroke,0);
      });
      head.disk(0,.126,0,.054,.475,silver);
      head.box(0,-.023,0,crate?.29:.152,.153,.21,copper);
      for(let i=0;i<count;i++){
        const a=m((p,t)=>{
          const f=Math.max(0,(cycle(t)-.54)/.46),step=f*f*(3-2*f);
          const progress=(i+.5+step)%count;
          p.position.set(left+pitch*progress,1.105,0);
          p.scale.setScalar(Math.min(1,progress*3,(count-progress)*3));
        });
        if(bag||crate){
          const w=crate?.43:.277,b=crate?.375:.337,d=crate?.397:.16;
          if(bag)a.model([pouch.geometry,pouch.material],0,0,0,w/.142,b/.234,d/.084);
          else{
            a.box(0,b*.5,0,w,b-.006,d,oak);
            for(const side of [-1,1]){
              a.box(0,b-.003,side*d*.251,w,.008,d*.49,0xc6894d);
              a.box(side*(w*.5-.023),b*.5,d*.5,.026,b,.003,0xdba36a);
            }
          }
          const seal=m((p,t)=>{
            p.position.copy(a.pivot.position);
            const done=p.position.x>mid+.01||(p.position.x>=mid-.001&&cycle(t)>.31);
            p.scale.setScalar(done?a.pivot.scale.x:0);
          });
          if(crate){
            seal.box(0,b+.005,0,w,.009,.095,0xd49554);
            seal.box(0,.224,d*.5+.008,.236,.134,.014,white);
            for(let j=-6;j<=6;j++)seal.box(j*.014,.232,d*.5+.018,j%2?.009:.005,.071,.007,walnut);
            seal.box(0,.181,d*.5+.018,.144,.009,.007,accent);
          }else{
            seal.box(0,b-.01,0,w+.003,.011,.02,brass);
          }
        }else{
          a.model(bottle.body,0,0,0,1);
          const label=m(p=>{
            p.position.copy(a.pivot.position);
            p.scale.setScalar(p.position.x>mid+.366?a.pivot.scale.x:0);
          });
          label.model(bottle.print,0,.145,0,1);
          // The cap leaves the head as the sealed bottle starts moving.
          const cap=m((p,t)=>{
            p.position.copy(a.pivot.position);p.position.y+=.39;
            const sealed=a.pivot.position.x>mid+.012||(a.pivot.position.x>=mid-1e-6&&cycle(t)>.27);
            p.scale.setScalar(sealed?a.pivot.scale.x:0);
          });
          cap.disk(0,-.009,0,.048,.041,brass);
          cap.disk(0,-.034,0,.046,.006,bronze);
          cap.disk(0,.013,0,.044,.005,white);
        }
      }
    }
    if(plant)plot();
    else if(['pulp','hull','roast','roll','mill'].includes(id))drum();
    else if(id==='dry')dry();
    else if(['steep','culture','blend'].includes(id))vat();
    else if(id==='press')press();
    else if(id==='dose')dose();
    else if(id==='heat')heat();
    else pack();
  }
  motion.install();
}
