import {shopFront} from './shop-front.js';
import {order} from './order.js';
import {orchard} from './orchard.js';
import {packedProduct,wrapper} from './packages.js';
import {serviceDrink} from './drinkware.js';
// Three drinks made side by side. Cases from every faculty meet on the west quay.
const stop=(id,name,x,z,role,action,gear,watch)=>({id:'trade-'+id,name,x,z,role,action,gear,watch});
export const commerceStops=[
  stop('lime','Lime sorting',52.5,26,'Produce buyer',
    'The buyer inspects the rinsed limes for damage. On a separate line, a membrane separates the water for blending from a stream of concentrate.',
    'Sorting bench, rinse sink, water filter','Compare the yellow and green fruit beside the rinse sink.'),
  stop('ream','Citrus press',56.5,26,'Juice operator',
    'The operator halves each lime. The press holds the cut face against a ridged cone that works the pulp while leaving the bitter rind behind. Seeds collect on the mesh.',
    'Citrus reamer, screen, catch vessel','Follow the stream from the press into the jug.'),
  stop('blend','Syrup & chill',60.5,26,'Soda blender',
    'The blender combines measured lime juice, water and syrup, then chills the base. Cold liquid holds more dissolved carbon dioxide.',
    'Blending tank, syrup measure, cooling coil','Find the amber syrup measure and the blue cooling bands on the tank.'),
  stop('spark','Carbonation',64.5,26,'Carbonation operator',
    'The operator feeds food-grade carbon dioxide into the chilled blend. The dial shows vessel pressure. A sample from the closed line tells the analyst how much gas dissolved.',
    'Carbonator, food-grade CO₂ supply, pressure gauge','Look for rising bubbles in the inspection column.'),
  stop('apple','Apple grading',52.5,31,'Orchard grader',
    'The grader sorts washed cider apples by condition and flavor. The blend brings together sweetness, acidity and the grip of tannins.',
    'Grading bench, orchard crates, rinse sink','Follow the rinse water into the sink beside the grading bench.'),
  stop('crush','Mill & press',56.5,31,'Cider press operator',
    'The mill breaks the apples into pulp, then the press squeezes out the juice. The slatted basket retains the solids while the juice drains into the collector.',
    'Fruit mill, basket press, juice tray','Find the slats under the press plate and the juice outlet below.'),
  stop('cider','Cider tank',60.5,31,'Cider maker',
    'The vent lets gas escape as the cider ferments. The maker compares density readings over time and lets suspended solids settle before the transfer.',
    'Closed tank, vent, sample valve, hydrometer','Follow the curved vent to the catch pot. Find the amber liquid above the dark sediment in the level gauge.'),
  stop('clear','Cider polishing',64.5,31,'Cellar hand',
    'Racking leaves the heavy sediment behind. The crew runs the cider through sheets held between the filter plates, then tastes a sample for apple aroma and a dry finish.',
    'Plate filter, transfer line, sample glass','Compare the amber sample with the stack of filter plates.'),
  stop('flor','Flor de jamaica',52.5,36,'Regional ingredient specialist',
    'The specialist selects dried hibiscus calyces for a Mexican agua fresca. These red cups surround the seed pod and give the drink its color.',
    'Ingredient trays, scale, origin cards','Find the deep red calyces on the weighing pan.'),
  stop('steep','Hibiscus kettle',56.5,36,'Agua fresca maker',
    'The maker stirs the calyces through hot water so they wet evenly. The water turns red as pigments and tart organic acids pass into it.',
    'Infusion kettle, stirring paddle','Follow the paddle through the red infusion.'),
  stop('strain','Strain & cool',60.5,36,'Beverage operator',
    'The mesh catches softened pieces before they reach the cooler. The infusion and coolant flow through separate channels, exchanging heat through metal plates.',
    'Straining basket, plate cooler, chilled tank, thermometer','Trace the path from the wide strainer to the blue cooling line.'),
  stop('taste','Recipe tasting',64.5,36,'Regional beverage specialist',
    'The specialist compares trial pours with different amounts of water and syrup. After tasting, the team scales up the selected blend and records the recipe for the next batch.',
    'Sample cups, syrup measure, mixing vessel, tasting notes','Compare the three shades of ruby on the tasting tray.'),
  stop('release','Quality bench',69.7,27,'Quality analyst',
    'The analyst measures dissolved gas in the soda, density and alcohol in the cider, and dissolved solids in the hibiscus drink. Lots outside their recipe limits stay on hold.',
    'Sample rack, density and alcohol meter, refractometer, dissolved gas meter','Match the sample colors to the three production bays.'),
  stop('fill','Filling line',69.7,34.4,'Packaging technician',
    'The soda gets a counterpressure fill to keep its sparkle, while the other two drinks use the still filler. The technician checks seals and fill levels, marks the lot and sends cases to cold storage.',
    'Dual-mode filler, capper, labeller, lot coder, case packer','Watch each bottle fill, receive a cap, then pass between the label rollers.'),
  stop('dispatch','Dispatch dock',-41.6,32.1,'Dispatch coordinator',
    'The coordinator matches each lot code to the order and records what leaves the producer. Chilled goods need a temperature check before loading.',
    'Pallet, case scanner, shipping manifest','Look for the scanner beam crossing the case labels.'),
  stop('receiving','Distributor',-36,32.1,'Receiving supervisor',
    'The distributor checks condition, quantities and any required temperature on arrival. The team records the lot and splits the shipment between restaurant and shop orders.',
    'Delivery van, receiving ledger, temperature probe','Find the two orders marked in different colors by the van.'),
  stop('sommelier','Restaurant service',20.55,31.55,'Beverage steward',
    'The steward checks the restaurant order, serving temperature and glassware. After explaining a pairing to the guest, the steward pours a measured serving.',
    'Service table, stemware, bottle cooler','Watch the steward tip the bottle toward the glass.'),
  stop('retail','Bottle shop',-29.2,32.1,'Retail specialist',
    'The shop receives its share of the lot in sealed packs. Inside, compare the aisle signs with the labels on the shelves. Which drinks need the cooler along the back wall?',
    'Aisle signs, shelf labels, glass-door coolers, checkout','Find the aisle for this drink. Look for the package size and storage instructions.')
];
const ids=(...names)=>names.map(name=>'trade-'+name);
const checked=(...line)=>ids(...line,'release','fill');
export const commerceRoutes={
  carbonated:checked('lime','ream','blend','spark'),
  fermented:checked('apple','crush','cider','clear'),
  regional:checked('flor','steep','strain','taste'),
  finish:ids('dispatch','receiving','retail','sommelier')
};

export function commerce(k,hardware){
  const {box,cyl,ball,rod,block,THREE:T}=k, pi=Math.PI, sides=[-1,1];
  const oak=0x9d5832,wood=0x603623,brass=0xd49a44,cream=0xffe6b2,ivory=0xfff6d9,
    steel=0xa9c7c9,rim=0x577780,iron=0x26383b,teal=0x176561,copper=0xb65d32,
    lime=0x8ab448,amber=0xeaa333,ruby=0x9c2644,cold=0x4099ac,glass=0xc7e5e6;
  const light=new T.MeshBasicMaterial({color:0xffdb86});
  const workers=k.workers??=[];
  const {drum,dome,union,frame,gauge}=hardware.site();
  const north=hardware.site(-1);
  const staff=(name,x,z,role,apron,yaw=pi,hat)=>workers.push({name,x,z,role,apron,yaw,hat});
  function post(x,z,h){
    block(x,z,.18,.18);
    box(x,h/2,z,.16,h,.16,wood);
    for(const y of [.16,h-.2]){
      box(x,y,z,.23,.31,.23,teal);
      box(x,y+.15,z,.24,.04,.24,brass);
    }
  }
  function canopy(x,z,width,accent){
    const h=3.12;
    for(const d of sides){
      const v=z+d*1.25;
      box(x,h,v,width,.21,.16,wood);
      box(x,h-.1,v,width+.04,.045,.18,brass);
      for(const u of width>8?[x-width/2+.25,x,x+width/2-.25]:[x-width/2+.25,x+width/2-.25]){
        post(u,v,h);
        for(const s of sides)if(Math.abs(u+s*.6-x)<width/2)
          rod([u,h-.67,v],[u+s*.6,h-.07,v],.068,oak);
      }
      box(x,h+.39,z+d*.8,width+.36,.12,1.72,accent,0,d*.31);
      box(x,h+.14,z+d*1.6,width+.39,.15,.09,brass);
      const count=Math.round(width/1.3);
      for(let i=0;i<=count;i++){
        const u=x+width*(i/count-.5);
        box(u,h+.46,z+d*.8,.055,.032,1.73,cream,0,d*.31);
        if(i%3===1){
          cyl(u,h-.27,v,.046,.15,.13,brass);
          ball(u,h-.37,v,.09,.12,.09,light);
          k.quayGlow?.(u,h-.38,v,.93,.42);
        }
      }
    }
    box(x,h+.68,z,width+.44,.13,.18,brass);
  }
  function bench(x,z,w=2.7,d=1.04,c=teal){
    block(x,z,w,d);
    box(x,.44,z,w-.16,.86,d-.16,c);
    box(x,.855,z,w,.09,d,cream);
    for(const v of sides){
      box(x,.71,z+v*(d/2-.072),w-.15,.045,.028,brass);
      box(x,.12,z+v*(d/2-.072),w-.15,.13,.03,wood);
      for(const u of [-.43,0,.43])box(x+w*u,.43,z+v*(d/2-.07),.07,.48,.05,oak);
    }
  }
  const harvest=orchard(k);
  function goblet(x,y,z,c){
    const sample=serviceDrink(k,'sample',c);
    sample.position.set(x,y,z);k.scene.add(sample);
    k.tick(()=>{
      const range=k.state.quality==='light'?25:40;
      sample.visible=k.camera.position.distanceToSquared(sample.position)<range*range;
    });
  }
  function sheet(x,y,z){
    box(x,y+.012,z,.4,.024,.28,ivory);
    for(let i=0;i<4;i++)box(x,y+.025,z+i*.05-.09,.29,.003,.012,rim);
    box(x+.148,y+.036,z,.016,.018,.22,copper,.3);
  }
  // The production aisles on both sides must show legible instruments.
  function dial(x,y,z,offset,scale='bar'){
    gauge(x,y,z+offset,.142,scale);
    north.gauge(x,y,z-offset,.142,scale);
  }
  function pipe(points,r=.033,c=brass){
    points.forEach((p,i)=>{
      if(i)rod(points[i-1],p,r,c);
      if(i&&i<points.length-1)ball(...p,r*1.35,r*1.35,r*1.35,c);
    });
  }
  // Narrow service aisles run the length of the three production lines.
  for(const [z,c] of [[26,teal],[31,0xad532e],[36,0x872941]]){
    canopy(58.5,z,15.4,c);
    for(const u of [52.5,56.5,60.5,64.5]){
      box(u,.016,z,3.19,.032,1.85,0xc69b70);
      for(const d of sides)box(u,.038,z+d*.86,3,.014,.048,c);
    }
  }
  for(const v of [27,34.4])canopy(69.7,v,4.4,teal);

  function sorting(z){
    const x=52.5;
    bench(x,z,2.72,1.04,z===31?copper:teal);
    box(x-.82,.922,z,.83,.059,.74,steel);
    box(x-.82,.952,z,.71,.012,.62,cold);
    pipe([[x-.82,.92,z+.39],[x-.82,1.37,z+.39],[x-.82,1.37,z],[x-.82,1.23,z]],.025,rim);
    cyl(x-1.17,1.11,z+.39,.079,.079,.42,ivory);
    // A spray head and a drained pan make the wash separate from product water.
    cyl(x-.82,1.218,z,.075,.075,.034,rim);
    for(let j=-1;j<=1;j++)rod([x-.82+.033*j,1.2,z],[x-.82+.083*j,.958,z],.006,glass);
    for(const d of sides){
      box(x-.82,.976,z+d*.341,.81,.052,.034,rim);
      box(x-.82+d*.389,.976,z,.032,.052,.69,rim);
    }
    if(z===26) {
      for(let j=0;j<2;j++){
        const u=x-1.17+.158*j;
        cyl(u,1.491,z+.39,.066,.066,.366,steel);
        for(const y of [1.321,1.644])cyl(u,y,z+.39,.072,.072,.04,cold);
      }
      pipe([[x-1.17,1.67,z+.39],[x-1.17,1.76,z+.39],[x-1.012,1.76,z+.39],[x-1.012,1.67,z+.39]],.015,teal);
      pipe([[x-1.012,1.31,z+.39],[x-1.012,1.24,z+.39],[x-1.012,.91,z+.39]],.019,teal);
    }
    for(const d of sides)box(x+.42,.96,z+d*.41,1.58,.125,.035,oak);
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const a=2.4*i+4.1*j,u=x-.22+i*.245+.012*Math.sin(a),v=z-.28+j*.28+.015*Math.cos(a);
      const ripe=(i+2*j)%5===0;
      if(z===31)harvest.apple(u,.998,v,.106,ripe,a);
      else if((i===1&&j===0)||(i===4&&j===2))harvest.limeHalf(u,.997,v,.097,.22,(j-1)*.93);
      else harvest.lime(u,1.005,v,.093,a,ripe);
    }
  }
  sorting(26);
  sorting(31);
  staff('Orchard grader',52.77,31.78,'sort',teal,pi,'cap');

  // Reamer and adjacent cider press. The collectors sit below the outlets.
  function press(z,fruit){
    const x=56.5;
    block(x,z,2.66,1.23);
    box(x,.34,z,1.53,.68,1.13,teal);
    drum(x,.712,z,.64,.086);
    for(const s of sides){
      drum(x+s*.65,.798,z,.103,.083,steel);
      cyl(x+s*.65,2.282,z,.089,.089,.064,steel,6);
    }
    for(const d of sides)box(x+d*.65,1.48,z,.11,1.5,.11,rim);
    box(x,2.16,z,1.52,.19,.38,rim);
    cyl(x,2.31,z,.173,.173,.21,teal);
    cyl(x,2.431,z,.16,.16,.038,brass);
    for(let i=-2;i<=2;i++)box(x+.062*i,2.455,z,.024,.034,.154,rim);
    if(fruit===amber){
      cyl(x,1.15,z,.49,.49,.8,wood);
      for(let i=0;i<16;i++){
        const a=i*pi/8;
        box(x+.49*Math.sin(a),1.15,z+.49*Math.cos(a),.164,.78,.065,oak,a);
      }
      for(const y of [.85,1.43])cyl(x,y,z,.533,.533,.052,iron);
      box(x-.98,.69,z,.46,1.38,.72,copper);
      // The fruit rests inside an open mill hopper above its rollers.
      const lip=[[.205,1.374],[.409,1.85],[.418,1.86],[.418,1.874],[.395,1.874],
        [.394,1.852],[.187,1.374],[.205,1.374]];
      k.mesh(new T.LatheGeometry(lip.map(p=>new T.Vector2(...p)),32),rim,x-.98,0,z);
      cyl(x-.98,1.384,z,.185,.185,.02,iron,24);
      for(let i=0;i<15;i++){
        const n=i<3?3:6,j=i<3?i:(i-3)%6,a=j*2*pi/n+(i<9?0:.53);
        const r=i<3?.125:i<9?.199:.247;
        harvest.apple(x-.98+r*Math.sin(a),i<3?1.54:i<9?1.692:1.845,z+r*Math.cos(a),.097,i%3===1,a);
      }
      harvest.apple(x-.98,1.775,z,.108,false,.76);
      for(const d of sides){
        cyl(x-.98,1.142,z+.394*d,.158,.158,.094,iron,12,pi/2);
        cyl(x-.98,1.142,z+.456*d,.079,.079,.044,brass,12,pi/2);
        box(x-.98,.825,z+.369*d,.27,.17,.026,cream);
        for(let i=0;i<5;i++)box(x-1.072+i*.046,.825,z+.388*d,.018,.107,.012,iron);
      }
    }else{
      drum(x,.92,z,.515,.34);
      cyl(x,1.242,z,.032,.32,.332,cream);
      harvest.limeHalf(x,1.241,z,.349,0,pi);
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        rod([x+.317*Math.cos(a),1.088,z+.317*Math.sin(a)],[x+.123*Math.cos(a),1.318,z+.123*Math.sin(a)],.018,ivory);
      }
      // A sieve spans the catch vessel directly under the outlet.
      for(let j=-4;j<=4;j++){
        const w=.49*Math.sqrt(1-(j/5)**2);
        box(x+1.06+j*.05,.464,z,.011,.009,w,rim);
        box(x+1.06,.466,z+j*.05,w,.009,.011,rim);
      }
      for(let j=0;j<5;j++)ball(x+1.06+.121*Math.cos(4*j),.481,z+.126*Math.sin(4*j),.017,.013,.029,ivory);
      for(let i=0;i<14;i++)ball(x+.516*Math.sin(i*pi/7),.94,z+.516*Math.cos(i*pi/7),.026,.029,.026,rim);
    }
    rod([x+.46,.756,z],[x+1.06,.64,z],.075,steel);
    drum(x+1.06,.22,z,.278,.44);
    cyl(x+1.06,.444,z,.249,.249,.017,fruit);
    for(const d of sides){
      box(x+1.06,.241,z+d*.274,.084,.317,.014,rim);
      for(let i=0;i<5;i++)box(x+1.06,.135+.053*i,z+d*.284,i%2?.037:.068,.008,.012,cream);
    }
  }
  press(26,0xe1c955);
  press(31,amber);

  function tank(x,z,c,chill=false){
    block(x,z,2.44,1.4);
    for(const d of sides)for(const s of sides){
      cyl(x+d*.38,.25,z+s*.38,.049,.049,.5,steel);
      cyl(x+d*.38,.02,z+s*.38,.075,.075,.04,rim);
    }
    drum(x,1.12,z,.641,1.44);
    dome(x,1.824,z,.641,.23);
    dome(x,.427,z,.641,.111);
    drum(x,2.07,z,.203,.116,rim);
    drum(x,2.111,z,.217,.027);
    for(const y of [.46,1.77])drum(x,y,z,.653,.049,rim);
    if(chill){
      for(let i=0;i<5;i++)drum(x,.72+i*.187,z,.655,.046,cold);
      // Supply and return stubs connect the jacket to the blue riser.
      pipe([[x+.594,.72,z],[x+.727,.72,z],[x+.727,1.468,z],[x+.594,1.468,z]],.029,cold);
      for(const y of [.841,1.354])union(x+.727,y,z,.029);
    }
    pipe([[x,.55,z],[x,.55,z-.8],[x,.4,z-.8]]);
    pipe([[x,.55,z],[x,.55,z+.8],[x,.4,z+.8]]);
    for(const d of sides){
      box(x,1.21,z+d*.661,.17,.97,.062,rim);
      box(x,1.175,z+d*.695,.079,.798,.03,c);
      for(const y of [.788,1.569])cyl(x,y,z+d*.681,.058,.058,.047,steel);
      for(let i=0;i<9;i++)box(x+.061,.849+i*.085,z+d*.7,i%2?.02:.04,.009,.029,ivory);
      box(x,.676,z+d*.799,.16,.032,.047,ruby);
      cyl(x,.612,z+d*.799,.019,.019,.126,brass);
      union(x,.55,z+d*.704,.033,1);
    }
    dial(x,1.824,z,.665,chill?'cold':c===amber?'cool':'bar');
  }
  tank(60.5,26,lime,true);
  tank(60.5,31,amber);
  tank(60.5,36,ruby,true);
  tank(64.5,26,cold);
  cyl(59.58,.271,26,.124,.124,.542,rim);
  cyl(59.58,1.05,26,.24,.24,1.22,teal);
  cyl(59.58,1.68,26,.26,.26,.055,amber);
  // Stirrer, graduated syrup gauge and separate metered feed to the tank.
  cyl(59.58,1.812,26,.025,.025,.23,steel);
  cyl(59.58,1.961,26,.12,.12,.164,iron);
  pipe([[59.58,2.04,26],[59.58,2.134,26],[59.965,2.134,26],[59.965,1.49,26]],.032,steel);
  for(const d of sides){
    box(59.58,1.061,26+d*.24,.097,.865,.02,ivory);
    box(59.58,.991,26+d*.256,.057,.696,.019,amber);
    for(let i=0;i<8;i++)box(59.54,.679+i*.099,26+d*.278,.042,.011,.01,iron);
    box(60.5,.863,31+d*.716,.077,.148,.013,0x864324);
  }
  // Compact plate cooler beside the strainer. Separate runs lead from
  // the basket and back into the blue-banded cold holding tank.
  box(59.698,1.032,36,.451,.738,.637,iron);
  for(let i=0;i<9;i++)box(59.49+i*.052,1.032,36,.035,.764,.65,i%2?steel:rim);
  box(59.7,.595,36,.518,.1,.68,teal);
  for(const d of sides){
    box(59.7,.309,36+d*.24,.372,.496,.069,iron);
    box(59.698+d*.243,1.032,36,.046,.808,.778,teal);
  }
  frame(59.432,59.964,.749,1.314,36,.355,.018);
  pipe([[60.19,2.31,36],[59.69,2.31,36],[59.69,1.402,36]],.032,rim);
  pipe([[59.917,.866,36],[60.144,.866,36]],.037,steel);
  pipe([[59.5,1.403,36.226],[59.5,1.58,36.226],[60.104,1.58,36.226]],.032,cold);
  pipe([[59.58,.49,26],[59.58,.31,26],[60.5,.31,26],[60.5,.58,26]]);
  pipe([[60.5,2,31],[60.5,2.54,31],[61.54,2.54,31],[61.54,.59,31]],.058,steel);
  cyl(61.54,.35,31,.183,.183,.7,teal);
  cyl(60.5,2.33,36,.49,.245,.407,copper);
  cyl(60.5,2.54,36,.45,.45,.028,ruby);
  for(let j=-6;j<=6;j++){
    const w=.918*Math.sqrt(1-(j/7)**2);
    box(60.5+j*.065,2.566,36,.01,.011,w,steel);
    box(60.5,2.566,36+j*.065,w,.011,.01,steel);
  }
  const {geometry:calyx,material:crimson}=hibiscus(T);
  for(let i=0;i<11;i++)k.mesh(calyx,crimson,60.5+.313*Math.cos(2.4*i),2.591,
    36+.279*Math.sin(2.4*i),i*2.4,i*1.17,0,.042);
  drum(63.5,.81,26,.2,1.62,teal);
  dome(63.5,1.59,26,.2,.19,teal);
  drum(63.5,.089,26,.215,.054,rim);
  drum(63.5,1.192,26,.215,.062,steel);
  rod([63.671,1.192,26],[63.99,1.192,26],.036,steel);
  cyl(63.5,1.8,26,.092,.092,.13,brass);
  pipe([[63.5,1.86,26],[63.5,2.36,26],[64.5,2.36,26],[64.5,2.08,26]]);
  dial(63.5,1.98,26,.049);
  union(63.991,2.36,26,.033,2);

  bench(64.5,31);
  for(const x of [63.405,64.915])box(x,1.253,31,.089,.705,.815,teal);
  frame(63.36,64.96,1.021,1.481,31,.367,.019);
  // Screw and fixed support apply pressure across the stacked sheets.
  box(65.221,1.254,31,.083,.707,.109,teal);
  drum(65.112,1.341,31,.049,.381,steel,2);
  for(let j=0;j<6;j++)cyl(64.981+.035*j,1.341,31,.057,.057,.013,iron,8,0,0,pi/2);
  rod([65.309,1.341,30.791],[65.309,1.341,31.209],.023,brass);
  box(64.16,1.245,31,1.43,.677,.632,iron);
  for(let i=0;i<11;i++)box(63.51+.13*i,1.245,31,.116,.69,.65,i%2?rim:ivory);
  pipe([[64.83,1.41,31],[65.45,1.41,31],[65.45,1.26,31]]);
  goblet(65.45,.9,31,amber);
  staff('Cider taster',65.54,30.03,'sample',copper,0);

  bench(52.5,36,2.7,1.04,ruby);
  cyl(53.12,1.07,36,.18,.18,.34,teal);
  dial(53.12,1.084,36,.184,'mass');
  cyl(53.12,1.28,36,.292,.292,.092,brass);
  box(52,.96,36,.98,.12,.77,wood);
  for(let i=0;i<34;i++){
    const tray=i<17,p=i*2.4,r=Math.sqrt(i%17)*(tray?.073:.051),size=(tray?.079:.06)+.005*Math.cos(p);
    const u=tray?52:53.12,y=(tray?1.02:1.326)+size*.79;
    k.mesh(calyx,crimson,u+r*Math.sin(p)*(tray?1.39:1),y,36+r*Math.cos(p),p,1.08*Math.sin(p),i*.57,size);
  }
  sheet(53.585,.9,36);
  block(56.5,36,1.04,1.04);
  cyl(56.5,.206,36,.4,.4,.412,iron);
  drum(56.5,.627,36,.493,.614,copper);
  for(const h of [.37,.832])drum(56.5,h,36,.504,.041,brass);
  cyl(56.5,.937,36,.469,.469,.014,ruby);
  // Open rim above the liquid, with handles outside the paddle stroke.
  for(let i=0;i<16;i++){
    const a=i*pi/8,x=56.5+.47*Math.sin(a),z=36+.47*Math.cos(a);
    box(x,.98,z,.191,.146,.047,copper,a);
    box(x,1.044,z,.209,.043,.083,brass,a);
  }
  for(const d of sides)pipe([[56.5+d*.46,.892,35.86],[56.5+d*.63,.892,35.86],
    [56.5+d*.63,.892,36.14],[56.5+d*.46,.892,36.14]],.037,wood);
  staff('Agua fresca maker',56.5,36.58,'stir',ruby);
  bench(64.5,36,2.7,1.04,ruby);
  box(64.36,.936,36,.94,.067,.45,wood);
  for(const [u,c] of [[64.09,0x6e1c39],[64.36,ruby],[64.63,0xd25161]])goblet(u,.971,36,c);
  sheet(65.35,.9,36);
  drum(63.516,1.251,36,.277,.697);
  for(const y of [.956,1.558])drum(63.516,y,36,.289,.055,rim);
  cyl(63.516,1.605,36,.242,.242,.018,ruby);
  cyl(63.516,1.764,36,.023,.023,.318,iron);
  cyl(63.516,1.947,36,.101,.101,.137,teal);
  pipe([[63.516,2.018,36],[63.31,2.018,36],[63.31,1.574,36]],.022,rim);
  for(const d of sides){
    box(63.516,1.274,36+d*.282,.051,.402,.016,ruby);
    const u=63.924,v=36+d*.285;
    cyl(u,1.069,v,.083,.083,.32,d===1?amber:cold);
    cyl(u,1.247,v,.089,.089,.035,brass);
    for(let j=0;j<5;j++)box(u,.983+j*.042,v+d*.084,j%2?.04:.075,.008,.014,ivory);
    pipe([[u,1.269,v],[u,1.766,v],[63.59,1.766,36+d*.136],[63.59,1.622,36+d*.136]],.015,rim);
  }

  // A shared quality laboratory and dual-mode bottle line.
  bench(69.7,27,3.55);
  const clear=new T.MeshPhongMaterial({color:glass,transparent:true,opacity:.27,depthWrite:false,shininess:76});
  for(let j=0;j<3;j++){
    const x=68.41+j*.3;
    cyl(x,1.249,27,.097,.097,.52,clear,20);
    cyl(x,1.166,27,.089,.089,.35,[lime,amber,ruby][j],20);
    cyl(x,1.509,27,.106,.106,.015,steel,20);
    cyl(x,1.523,27,.032,.032,.18,iron);
    for(const d of sides)for(let i=0;i<13;i++){
      box(x,1.035+i*.034,27+d*.097,i%4?.028:.066,.005,.005,i<10?ivory:rim);
    }
  }
  box(68.71,.947,27,1,.095,.37,rim);
  box(69.76,1.01,27,.6,.22,.63,cold);
  box(69.87,1.18,27,.41,.21,.32,ivory);
  rod([69.74,1.26,27],[69.46,1.53,27],.078,iron);
  dial(70.6,1.451,27,.048);
  cyl(70.6,1.11,27,.13,.13,.42,copper);
  sheet(71.15,.9,27);
  // Twin channels distinguish a density reading from the alcohol result.
  box(68.588,1.116,26.654,.815,.418,.218,teal);
  for(const u of [68.393,68.78]){
    box(u,1.155,26.533,.282,.145,.024,iron);
    for(let j=0;j<4;j++)box(u-.085+j*.053,1.141,26.517,.026,.031+.019*j,.015,light);
    cyl(u,1.409,26.665,.045,.045,.184,amber);
    cyl(u,1.501,26.665,.051,.051,.041,rim);
  }
  pipe([[70.562,1.28,27],[70.362,1.28,27],[70.362,1.477,27],[70.6,1.477,27]],.023,teal);
  staff('Quality analyst',69.23,27.86,'sample',teal);
  bench(69.7,34.4,3.54,.94,rim);
  box(69.7,.93,34.4,3.54,.06,.51,iron);
  for(const v of sides){
    box(69.7,.99,34.4+v*.263,3.52,.12,.046,steel);
    for(const x of [68.98,70.4])cyl(x,1.43,34.4+v*.33,.059,.059,1.06,iron);
  }
  box(69.7,2,34.4,1.77,.24,.8,teal);
  for(const u of [-.52,0,.52]){
    cyl(69.7+u,1.738,34.4,.125,.125,.3,steel);

    for(const v of sides)ball(69.7+u,2,34.4+v*.404,.042,.042,.042,light);
  }
  // Three stations share an indexed conveyor. Guide rollers leave the
  // bottle lane clear, with the coder and label feed downstream of the cap.
  drum(69.163,2.334,34.4,.314,.457);
  cyl(69.163,2.563,34.4,.324,.324,.061,teal);
  pipe([[69.163,2.591,34.4],[69.163,2.772,34.4],[68.669,2.772,34.4],[68.669,1.374,34.68]],.038,rim);
  dial(69.163,2.355,34.4,.338);
  union(68.871,2.772,34.4,.038,2);
  for(const d of sides){
    cyl(70.74,1.111,34.4+d*.18,.088,.088,.30,rim);
    cyl(70.74,1.113,34.4+d*.18,.092,.092,.142,cream);
    box(70.979,1.181,34.4+d*.221,.132,.267,.123,teal);
    box(70.979,1.134,34.4+d*.152,.073,.071,.024,light);
  }
  // A carton waiting at the end stop hides the conveyor's return loop.
  for(const d of sides){
    box(71.277,1.203,34.4+.206*d,.341,.42,.018,0xc78a51);
    box(71.277,1.458,34.4+.238*d,.341,.122,.016,0xd8a469,0,d*.51);
    box(71.277,1.197,34.4+.219*d,.243,.126,.008,ivory);
    for(let i=0;i<8;i++)box(71.198+i*.022,1.197,34.4+.225*d,i%3?.009:.016,.079,.005,iron);
  }
  box(71.458,1.202,34.4,.019,.422,.418,0xc78a51);
  // Each case carries an order band and a lot label that can be read from the aisle.
  function carton(x,y,z,band){
    box(x,y+.226,z,.744,.45,.564,0xc78a51);
    box(x,y+.227,z,.11,.46,.57,band);
    for(const d of sides){
      box(x+.18,y+.252,z+d*.287,.252,.155,.014,ivory);
      for(let i=0;i<6;i++)box(x+.102+.028*i,y+.252,z+d*.295,i%2?.012:.022,.094,.005,iron);
    }
  }
  function pallet(x,z,n){
    block(x,z,2.56,1.34);
    for(const u of [-1.1,0,1.1])box(x+u,.074,z,.18,.148,1.3,wood);
    box(x,.171,z,2.56,.052,1.32,oak);
    for(let i=0;i<n;i++)for(const d of sides)for(const u of [-.8,0,.8])
      carton(x+u,.199+i*.458,z+d*.306,d===1?teal:ruby);
  }
  // Keep the packed cases clear of the approach to the bottle line.
  pallet(69.7,36.8,2);
  canopy(-41.6,32.1,4.34,teal);
  pallet(-41.6,32.1,3);
  box(-41.6,1.82,32.1,2.6,.136,.49,teal);
  for(const d of sides)box(-41.6+1.24*d,.918,32.1,.078,1.84,.12,rim);
  for(const d of sides){
    box(-41.6,1.695,32.1+.36*d,.49,.138,.37,iron);
    box(-41.6,1.662,32.1+.555*d,.33,.055,.028,light);
  }
  staff('Shipping clerk',-39.62,31.83,'carrier',teal,pi*.84,'cap');

  // Local delivery van with a raised cargo shutter and two visible orders.
  const truck=-36,zv=34.26;
  block(truck,zv,5.18,2.02);
  box(truck,.54,zv,5.02,.35,1.77,iron);
  box(truck-.86,1.6,zv,3.46,2.07,1.96,cream);
  box(truck-.86,2.64,zv,3.52,.16,2.02,teal);
  box(truck-.86,1.57,zv-.99,3.19,1.57,.067,wood);
  box(truck-.86,1.182,zv-1.025,3.16,.74,.07,0x43281b);
  for(let j=0;j<6;j++)box(truck-.86,1.666+j*.12,zv-1.029,3.19,.104,.065,teal);
  box(truck-.86,.785,zv-1.112,3.24,.1,.95,steel);
  block(truck-.86,zv-1.26,3.23,.59);
  for(const u of [-1.99,-1.24,-.49,.26])carton(truck+u,.838,zv-1.226,u<-1?ruby:teal);
  box(truck+1.735,1.02,zv,1.72,1.06,1.78,teal);
  box(truck+1.548,1.82,zv,1.37,.767,1.69,0x355965);
  box(truck+1.548,2.24,zv,1.49,.129,1.83,cream);
  for(const u of [.899,2.206])for(const s of sides)box(truck+u,1.83,zv+s*.83,.086,.77,.086,teal);
  for(const s of sides){
    for(const u of [-1.73,1.819]){
      const v=zv+s*.891;
      cyl(truck+u,.433,v,.433,.433,.265,iron,12,pi/2);
      cyl(truck+u,.433,v+s*.098,.27,.27,.124,cream,12,pi/2);
      cyl(truck+u,.433,v+s*.172,.116,.116,.062,brass,12,pi/2);
    }
    box(truck+1.55,1.838,zv+s*.858,.049,.696,.036,teal);
    pipe([[truck+2.16,1.64,zv+s*.87],[truck+2.16,1.64,zv+s*1.068],[truck+2.16,1.789,zv+s*1.068]],.023,iron);
    box(truck+2.16,1.812,zv+s*1.068,.063,.215,.129,steel);
    ball(truck+2.59,.988,zv+s*.611,.067,.145,.145,light);
    box(truck+1.226,1.325,zv+s*.902,.216,.052,.049,brass);
  }
  for(const y of [.889,2.331])box(truck-.86,y,zv+.984,3.42,.108,.027,teal);
  box(truck-.86,1.609,zv+.984,.751,.751,.029,brass,0,0,pi/4);
  box(truck-.86,1.609,zv+1,.598,.598,.031,teal,0,0,pi/4);
  for(let j=0;j<6;j++)ball(truck-.86+[-.128,0,.128,-.064,.064,0][j],j<3?1.678:j<5?1.562:1.451,zv+1.016,.061,.061,.029,cream);
  box(truck+2.603,.868,zv,.043,.47,.78,rim);
  for(let i=0;i<6;i++)box(truck+2.63,.686+i*.071,zv,.046,.032,.75,steel);
  bench(-36,32.1,2.69,.908);
  sheet(-36,.9,32.1);
  staff('Receiving supervisor',-34.21,31.98,'book',copper,-pi*.61,'cap');
  for(const s of sides)carton(-36+s*.832,.901,32.1,s===1?teal:ruby);
  box(-36.13,.978,32.312,.25,.13,.107,cold);
  rod([-36.02,.973,32.313],[-35.59,.98,32.313],.013,iron);

  const shop=commerceStops.find(s=>s.id==='trade-retail');
  shopFront(k,shop);
  staff(shop.role,shop.x-1.72,shop.z-.84,'book',ruby,.81*pi);

  // The east-facing counter sits between the bistro tables and the west
  // awning of Sunset Terrace. The pour follows the steward's wrist.
  const {x:tx,z:tz}=commerceStops.find(s=>s.id==='trade-sommelier');
  block(tx,tz,.94,2.46);
  box(tx,.405,tz,.81,.8,2.32,wood);
  box(tx,.811,tz,.949,.171,2.48,ivory);
  box(tx,.901,tz,.947,.011,.754,ruby);
  for(const side of sides){
    box(tx+side*.41,.418,tz,.051,.593,2.28,teal);
    for(const y of [.12,.707])box(tx+side*.43,y,tz,.045,.042,2.32,brass);
    for(const u of [-1.122,1.122])box(tx+side*.43,.412,tz+u,.049,.626,.049,brass);
  }
  order(k,tx,tz);
  const trim=new T.TorusGeometry(.219,.0024,5,36);
  for(const u of [-.81,.81]){
    cyl(tx+.15,.924,tz+u,.226,.169,.047,ivory,36);
    cyl(tx+.15,.95,tz+u,.173,.173,.014,0xfff8e5,36);
    k.mesh(trim,brass,tx+.15,.948,tz+u,0,pi/2);
    for(const d of sides){
      const z=tz+u+d*.281;
      box(tx+.224,.911,z,.176,.013,.024,steel);
      box(tx+.116,.913,z,.054,.009,.015,rim);
      if(d<0)box(tx+.026,.913,z,.128,.008,.034,steel);
      else{
        box(tx+.082,.913,z,.022,.009,.045,steel);
        for(let i=0;i<4;i++)box(tx+.034,.913,z-.018+i*.012,.075,.008,.006,steel);
      }
    }
  }
  // Water stays on ice opposite the featured order.
  const {geometry:bottle,material:label}=packedProduct(T,'water',384);
  const bx=tx-.25,bz=tz-.81;
  cyl(bx,1.056,bz,.162,.122,.307,steel,24);
  cyl(bx,1.207,bz,.167,.167,.015,rim,24);
  k.mesh(bottle,label,bx,1.08,bz,pi/2,0,0,1.52);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    box(bx+.114*Math.cos(a),1.222,bz+.114*Math.sin(a),.059,.051,.058,
      i%3?0xcbe6ed:0xe5fcfb,a*.73,a*.37,a);
  }
  staff('Beverage steward',tx-.73,tz,'pour',ruby,pi/2);

  // Local animation batches. Each set is one draw, culled outside its workshop.
  function motion(geometry,n,x,z,update,{material,tint}={}){
    const m=new T.InstancedMesh(geometry,material??new T.MeshLambertMaterial(),n);
    const o=new T.Object3D();
    m.position.set(x,0,z);
    m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    k.scene.add(m);
    let first=true,prev=-1,lastTint;
    const set=(i,u,y,v,w,h,d,c,yaw=0,tilt=0)=>{
      o.rotation.set(tilt,yaw,0);
      o.position.set(u,y,v);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);
      if(first)m.setColorAt(i,new T.Color(c));
    };
    k.tick(t=>{
      const p=k.camera.position;
      m.visible=(p.x-x)**2+(p.z-z)**2<28*28;
      if(!m.visible)return;
      const elapsed=k.state.reduced?0:t, current=tint?.();
      if(prev===elapsed&&current===lastTint)return;
      if(current!==lastTint)first=true;
      prev=elapsed;lastTint=current;update(elapsed,set,current);
      if(first)m.instanceColor.needsUpdate=true;
      first=false;
      m.instanceMatrix.needsUpdate=true;
    });
  }
  motion(new T.BoxGeometry(),2,-41.6,32.1,(t,set)=>{
    for(let i=0;i<2;i++)set(i,0,.941+.544*Math.sin(2.9*t),(i-.5)*1.239,2.29,.024,.017,0xff2e28);
  });
  motion(new T.SphereGeometry(1,6,4),14,64.5,26,(t,set)=>{
    for(let i=0;i<14;i++)set(i,.021*Math.sin(i*23),.821+(t*.39+i*.223)%.684,(i%2-.5)*1.42,.014,.02,.014,ivory);
  });
  motion(calyx,23,56.5,36,(t,set)=>{
    for(let i=0;i<23;i++){
      const a=i*2.38+t*.82,r=.154+i*.011;
      set(i,r*Math.cos(a),.948+.007*Math.sin(a*4),r*Math.sin(a),.035,.025,.031,i%3?0xfcd0ca:0xffffff,a,Math.sin(a));
    }
  },{material:crimson});
  // Both press plates meet the fruit before liquid reaches the collector.
  // The shaft slides through a fixed bush and the jet tapers on release.
  motion(new T.CylinderGeometry(1,1,1,16),6,56.5,26,(t,set)=>{
    for(let j=0;j<2;j++){
      const stroke=Math.min(1,.79+.55*Math.cos(t*2.6+j*2.7));
      const y=(j?1.602:1.662)+(1-stroke)*.263;
      const radius=.002+.022*Math.max(0,(stroke-.71)/.29);
      set(3*j,0,y,j*5,.467,.105,.467,rim);
      set(3*j+1,0,(2.24+y)/2,j*5,.083,2.24-y,.083,brass);
      set(3*j+2,1.06,.537,j*5,radius,stroke>.71?.186:.001,radius,j?amber:0xe1c955);
    }
  });
  // Retained calyces circle the screen while the comparison batch mixes.
  motion(calyx,18,60.5,36,(t,set)=>{
    for(let i=0;i<18;i++){
      const j=i%9, strainer=i<9;
      const a=t*(strainer?.69:1.46)+i*2.399;
      const r=strainer?.141+.007*j:.163;
      set(i,(strainer?0:3.016)+r*Math.cos(a),(strainer?2.583:1.618)+.008*Math.sin(a*4),r*Math.sin(a),
        strainer?.04:.016,.021,.025,strainer?0xf3c3ca:0xffffff,a,i*.73);
    }
  },{material:crimson});
  // Keep the beverage and glass on the same carrier. A pressure collar
  // closes around the neck only on the soda run. Labels follow the cap.
  const shades={fermented:amber,regional:ruby};
  const drink=()=>shades[k.state.study?.current]??lime;
  const lane=(t,carrier)=>{
    const phase=t*.7,f=phase%1,s=Math.max(0,(f-.57)/.43);
    const step=Math.floor(phase)+s*s*(3-2*s);
    for(let i=0;i<6;i++)carrier(i,((i+step)%6-3)*.52,f);
  };
  const profile=[[0,0],[.068,0],[.082,.009],[.082,.239],[.071,.259],[.037,.294],[.037,.366],[.042,.369],[.042,.388],[.034,.389]];
  const shell=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16);
  motion(shell,6,69.7,34.4,(t,set)=>{
    lane(t,(i,u)=>set(i,u,.961,0,1,1,1,0xb9e9f2));
  },{material:new T.MeshPhongMaterial({transparent:true,opacity:.37,depthWrite:false,shininess:62})});
  // A single sleeve batch follows the travelling bottles. Swap its map
  // only when the selected production line changes.
  const sleeve=new T.CylinderGeometry(.084,.084,.103,24,1,true);
  const uv=sleeve.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,(137+288*uv.getY(i))/768);
  const print=wrapper(T,'carbonated',384);
  let active=lime;
  motion(sleeve,6,69.7,34.4,(t,set,liquid)=>{
    if(active!==liquid){
      print.map.dispose();
      print.map=wrapper(T,liquid===lime?'carbonated':liquid===amber?'fermented':'regional',384).map;
      active=liquid;
    }
    lane(t,(i,u,f)=>{
      const labelled=u>1.041||u>=1.039&&f>.19;
      const scale=labelled?1:0;
      set(i,u,1.076,0,scale,scale,scale,0xffffff);
    });
  },{tint:drink,material:print});
  motion(new T.CylinderGeometry(1,1,1,12),30,69.7,34.4,(t,set,liquid)=>{
    const phase=(t*.7)%1;
    const stroke=Math.min(1,Math.sin(Math.min(1,phase/.57)*pi)*1.38);
    lane(t,(i,u,f)=>{
      const progress=u<-.001?0:u>.001?1:Math.min(1,Math.max(0,(f-.13)/.28));
      const h=.001+.239*Math.min(1,progress/.88);
      const shoulder=Math.max(0,Math.min(1,(progress-.88)/.064));
      const neck=Math.max(0,(progress-.944)/.056);
      const baseRadius=progress>0?.076:.001,bodyRadius=shoulder>0?.052:.001,neckRadius=neck>0?.032:.001;
      set(18+i,u,1.206+shoulder*.015,0,bodyRadius,.001+.03*shoulder,bodyRadius,liquid);
      set(24+i,u,1.236+neck*.021,0,neckRadius,.001+.042*neck,neckRadius,liquid);
      const capped=u>.521||u>=.519&&f>=.25;
      set(i*2,u,.967+h/2,0,baseRadius,h,baseRadius,liquid);
      set(i*2+1,u,capped?1.348:1.082,0,capped?.046:.001,.041,capped?.046:.001,brass);
    });
    for(let j=0;j<3;j++)set(12+j,(j-1)*.52,1.506-stroke*.055,0,.05,.21,.05,brass);
    const flow=phase>.125&&phase<.416;
    set(15,0,1.175,0,flow?.019:.001,flow?.356:.001,flow?.019:.001,liquid);
    set(16,0,1.464-stroke*.102,0,.072,liquid===lime?.088:.009,.072,rim);
    const seal=phase<.25?.046:.001;
    set(17,.52,1.482-.136*stroke,0,seal,phase<.25?.043:.001,seal,brass);
  },{tint:drink});
}

// Roselle calyx. The red cup flares into five pleated, tapering sepals.
// One hollow mesh is shared by the dry trays, scale, kettle and strainer.
function hibiscus(T){
  const position=[],color=[],index=[],n=40;
  const tones=[0x340823,0x75142e,0xc12f41,0x971039,0xd52b47,0xfa6554];
  const {PI,sin,cos}=Math;
  for(let j=0;j<tones.length;j++){
    const base=new T.Color(tones[j]);
    for(let i=0;i<n;i++){
      const u=i*2*PI/n,a=u+.11*j+.13*sin(u*3);
      const fold=cos(5*u),ridge=(fold+1)/2,wrinkle=.054*sin(14*u+j*.74);
      const r=[.018,.49,.75,.71,.66,.54+.38*ridge][j]*(1+.17*fold+wrinkle);
      const y=[-.86,-.66,-.26,.03,.25+.24*ridge,.37+.75*ridge][j]+wrinkle+.07*cos(u*3);
      position.push(r*cos(a),y,r*sin(a));
      const shadow=.76+.24*fold+.13*sin(15*u);
      color.push(base.r*shadow,base.g*shadow,base.b*shadow);
      if(!j)continue;
      const p=j*n+i,q=j*n+(i+1)%n;
      index.push(p-n,p,q,q,q-n,p-n);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geometry.setIndex(index);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:8,specular:0x28131c});
  material.userData.fineDetail=true;
  return {geometry,material};
}
