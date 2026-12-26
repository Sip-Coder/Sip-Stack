import {paintContext,paintedTexture} from './surface-texture.js';
import {court,spokes} from './world.js';

const {PI,sin,cos}=Math;
const brass=0xe3aa52,oak=0x513021,teal=0x174842,stone=0xe4c28e;
const buildings={
  cask:['Brewhouse','Cask Guild','Enter brewhouse'],
  source:['Source Hall','Source Guild','Enter Source Hall'],
  energy:['Garden Laboratory','Energy Guild','Enter laboratory'],
  culture:['Sunset Terrace','Culture Guild','Enter restaurant'],
  market:['Terrace Market','Sunset Terrace','Enter market'],
  clocktower:['Clocktower Hall','University Court','Enter clocktower'],
  mill:['Watermill','Headwaters','Enter watermill'],
  library:['Globe Archives','Globe Library','Enter archives']
};

// All enamel nameplates share one texture and one draw, even on the
// multi-door buildings. The lettering stays fixed to the timber.
function enamel(k){
  const T=k.THREE, canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=1024;
  const pen=paintContext(canvas), names=Object.keys(buildings);
  names.forEach((id,i)=>{
    pen.save();pen.translate(0,128*i);
    pen.fillStyle='#103c39';pen.fillRect(0,0,512,128);
    pen.strokeStyle='#e6ae59';pen.lineWidth=5;pen.strokeRect(9,9,494,110);
    pen.lineWidth=1.5;pen.strokeRect(16,16,480,96);
    for(const x of [30,482]){
      pen.beginPath();pen.moveTo(x,54);pen.lineTo(x+6,64);
      pen.lineTo(x,74);pen.lineTo(x-6,64);pen.closePath();
      pen.fillStyle='#f9d48c';pen.fill();
    }
    pen.font='bold 52px Georgia,serif';pen.textAlign='center';pen.textBaseline='middle';
    pen.fillStyle='#fff0bc';pen.fillText(buildings[id][0],256,66,418);
    pen.restore();
  });
  const pos=[],uv=[],faces=[];
  function add(id,x,y,z,a,w){
    const i=names.indexOf(id), n=pos.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      pos.push(x+(u-.5)*w*cos(a),y+(v-.5)*w/4,z-(u-.5)*w*sin(a));
      uv.push(.006+u*.988,1-(i+.98-.96*v)/8);
    }
    faces.push(n,n+1,n+2,n,n+2,n+3);
  }
  function finish(){
    const map=paintedTexture(canvas,4);
    map.colorSpace=T.SRGBColorSpace;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(faces);
    const signs=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
    signs.name='Campus enamel door plates';
    k.scene.add(signs);
  }
  return {add,finish};
}

function entrances(k){
  const {box}=k,plates=enamel(k),main={};
  const glow=new k.THREE.MeshBasicMaterial({color:0xffdf97});
  // Local +Z is out of the door. The surveyed return points sit on the
  // walkable side of the threshold, clear of benches and quest targets.
  function door(enter,x,y,z,exitX,exitZ,a=0,panel=false,upper=false){
    const [name,kind,action]=buildings[enter];
    const nx=sin(a),nz=cos(a),side=Math.abs(nx)>.5;
    const outside={x:exitX,z:exitZ,yaw:side?-PI/2:a?0:PI,pitch:-.08};
    const market=enter==='market';
    const room={name,kind,action:upper?'Enter studio':action,enter:market?'culture':enter,market,outside,upper};
    main[enter]??=room;
    const at=(u,h,v)=>[x+nz*u+nx*v,y+h,z-nx*u+nz*v];
    function piece(u,h,v,w,t,d,c){box(...at(u,h,v),w,t,d,c,a)}
    // The archive and mill have new oak leaves. Elsewhere preserve the
    // existing arched fanlights, brass handles and headroom.
    if(panel){
      piece(0,1.49,0,2.12,2.98,.2,oak);
      piece(0,2.98,.04,2.28,.16,.26,brass);
      for(const hand of [-1,1]){
        piece(hand*.48,1.42,.11,.94,2.8,.065,teal);
        piece(hand*.48,1.7,.151,.69,1.4,.025,brass);
        piece(hand*.48,1.7,.169,.623,1.333,.02,oak);
        piece(hand*.48,.53,.151,.69,.6,.035,oak);
        piece(hand*.142,1.12,.194,.042,.37,.07,brass);
        piece(hand*1.017,1.5,.117,.085,2.93,.164,stone);
      }
    }
    // A single plaque serves the three adjacent doors below the rose.
    if(enter!=='clocktower'||x===54||panel){
      const height=panel?2.655:upper?2:2.23;
      piece(0,height,.213,1.81,.469,.087,brass);
      plates.add(enter,...at(0,height,.262),a,1.778);
    }
    piece(0,.112,.213,1.78,.038,.081,glow);
    k.discover({...room,x:x+.125*nx,y:y+1.45,z:z+.125*nz,
      w:side?.46:1.94,h:2.9,d:side?1.94:.46});
  }
  // Register the principal door before the other entrances and walls.
  // The cellar arch and the infusion counter remain dedicated quest stops.
  door('cask',-35,2,-.86,-35,.54);
  for(const x of [-44.2,-41.8,-28.4])door('cask',x,2,-1,x,.44);
  for(const x of [-32,-47,-20])door('source',x,4,-50,x,-48.5);
  for(const x of [61,53,71])door('energy',x,0,-3,x,-1.65);
  door('energy',49.95,4.05,-10.5,48,-10.5,-PI/2,false,true);
  door('culture',37.305,0,33.84,37.305,32.5,PI);
  door('market',26.355,0,33.84,26.355,32.85,PI);
  for(const x of [54,51.04,56.96])door('clocktower',x,3,-40,x,-38.5);
  door('clocktower',40.66,3,-39.32,40.66,-38,0,true);
  k.block(40.66,-39.59,5.4,.52);
  k.block(40.66,-39.25,2.21,.36);
  // The reading room and its north-wall survey remain open. The archive
  // door occupies the east bookcase between two upright posts.
  door('library',26.2,3,-44.8,24.8,-44,-PI/2,true);

  // The mill is just beyond the walking boundary. Extend its timber porch
  // back to the bank, keeping its whole footprint north of z = -68.
  box(14.1,3.93,-69.4,2.93,4.36,2.59,stone);
  for(const h of [3.02,5.89,6.21])box(14.1,h,-69.4,3.08,.13,2.71,oak);
  for(const s of [-1,1]){
    box(14.1+s*1.346,4.61,-68.13,.21,3.27,.2,oak);
    box(14.1+s*.815,6.63,-69.4,1.86,.16,3.08,0x94472d,0,0,-s*.485);
    box(14.1+s*.81,6.55,-67.91,1.83,.14,.14,oak,0,0,-s*.485);
  }
  for(let j=-6;j<=6;j++){
    const h=.71-.107*Math.abs(j);
    box(14.1+j*.212,6.23+h/2,-68.1,.216,h,.14,teal);
  }
  door('mill',14.1,3,-68.095,14.1,-66.8,0,true);
  plates.finish();

  // Facades also work from across the street. These bounds never become
  // proximity prompts, so passing a wall cannot displace a nearer lesson.
  function wall(id,x,y,z,w,h,d){
    k.discover({...main[id],facade:true,x,y,z,w,h,d});
  }
  wall('cask',-34,7.05,-8,24,10.1,13.94);
  wall('cask',-35,14.6,-8,10.3,6.2,14);
  wall('source',-35,7.96,-56,36,7.92,12);
  wall('energy',62,4.6,-9,24,9.2,12);
  wall('energy',61,11.1,-9,5.34,4.8,5.34);
  wall('culture',30,4.36,39,26,8.72,10);
  wall('culture',30,10.97,39,7.2,5.15,7.2);
  wall('clocktower',54,9.1,-48.22,34,12.2,15.54);
  wall('clocktower',54,14,-48,9.16,10,16);
  wall('clocktower',40.66,18.7,-42.26,5.42,31.4,5.42);
  wall('mill',14.1,4.6,-74.5,11,9.38,8);
  wall('mill',14.1,4.4,-69.43,2.98,4.66,2.64);
}

export function landmarks(k){
  entrances(k);
  waterways(k);
  schools(k);
  marketStreet(k);
}

// Keep large sightseeing targets out of the proximity list. In particular,
// picking a bridge means looking at its actual masonry below eye level.
function note(k,kind,name,action,detail,boxes,facade=true){
  for(const [x,y,z,w,h,d] of boxes)
    k.discover({x,y,z,w,h,d,kind,name,action,detail,facade});
}

function waterways(k){
  const river='Valley waterways';
  note(k,river,'Headwaters','Trace the falls',
    'Count the three drops. Air bubbles make the falling water look white. You need a water quality test to know whether it can go into a drink.',
    [[-3,2.6,-80.6,11.4,8.5,5.8],[1,10.9,-91,15,9,8],[-3,23,-104,13.5,16,8.6]]);
  note(k,river,'Mill wheel','Study wheel',
    'Follow the narrow channel above the wheel. Water fills the buckets on one side, turning the axle that carries power into the mill.',
    [[4.96,1.89,-71.59,6.31,6.31,1.7]]);
  note(k,river,'River bend','Follow current',
    'The river divides around Compass Court. Watch the ripples near a bridge pier and compare them with the smoother water in the middle of the channel.',
    [[0,-1.7,-50.5,17.6,.26,44],[0,-1.7,36,17.6,.26,51],
     ...[-1,1].map(s=>[14.5*s,-1.7,court.z,4.9,.26,11])]);
  note(k,river,'Stone outfall','Inspect channel',
    'Look through the bars under the east bank. This smaller channel drains into the main current. A change in colour downstream gives you a place to start tracing the water.',
    [[8.85,-.84,8.6,1.76,1.88,2.81]]);
  note(k,'University square','Compass Court','Read compass',
    'Find north in the stone inlay. The headwaters lie upstream to the north, the vines grow on the west slope and the glasshouse stands on the east bank.',
    [[0,court.deck,court.z,14,.07,14]]);
  note(k,'University square','Brass armillary','Study rings',
    'An armillary sphere uses rings to mark circles in the sky. Look for a second set of rings around the globe above the library.',
    [[0,court.deck+1.4,court.z,1.1,1.18,1.1]]);
  const stairs=[],lanterns=[];
  for(const {x,z} of spokes){
    for(const r of [12.6,14.55,16.54]){
      const u=r*x,v=court.z+r*z;
      stairs.push([u,k.ground(u,v)-.23,v,3.48,.62,3.48]);
    }
    for(const s of [-1,1]){
      const u=17.69*x-s*2.25*z,v=court.z+17.69*z+s*2.25*x;
      lanterns.push([u,k.ground(u,v)+1,v,.69,2,.69]);
    }
  }
  note(k,'University square','Six stair bridges','Study steps',
    'Trace one line of steps from the court to the bank. The heights change with the slope on that side of the river, while all six landings share the same level at the court.',stairs);
  note(k,'University square','Landing lanterns','Inspect lantern',
    'Look across the water at dusk. The lamps occur in pairs at each stair bridge, so you can follow an entrance even when the paving is hard to see.',lanterns);
  for(const [z,name,detail] of [
    [-29,'North bridge','Look upstream for the falls. Follow the west end of the arch toward Source Hall, where the water school compares samples from the valley.'],
    [16,'Flower bridge','Compare the upstream face of the bridge with its downstream face. Water curling away from a pier can carry fine sediment surprisingly far.'],
    [43,'South bridge','The highest point of this crossing is in the middle. The curved stone arch transfers the weight of the deck out to solid ground at both banks.']
  ]){
    const stones=[];
    for(const x of [-9,-6,-3,0,3,6,9])stones.push([x,k.ground(x,z)-.54,z,3,1.27,4.68]);
    note(k,river,name,'Study bridge',detail,stones);
  }
  note(k,'East quay','Clinker boats','Inspect boats',
    'Look for the narrow overlapping planks along the hull. They form a light, stiff shell. A broad middle section leaves room for cargo between the tapered ends.',
    [23,32].map(z=>[7,-1.31,z,1.94,.93,6.35]));
  note(k,'East quay','Mooring posts','Study mooring',
    'Follow the lines from the bow and stern to the metal posts. Two lines stop a boat swinging across the quay as the current changes.',
    [19.73,26.27,28.73,35.27].map(z=>[9.34,.234,z,.43,.51,.43]));
}

function schools(k){
  // These two buildings are open to walkers. Target only walls, pillars
  // and transoms so a ray through an open arch still reaches the room.
  const drum=[];
  for(let i=1;i<20;i++){
    const a=PI*i/10;
    drum.push([23+9.46*sin(a),7.56,-46+9.46*cos(a),.72+2.84*Math.abs(cos(a)),9.25,.72+2.84*Math.abs(sin(a))]);
  }
  drum.push([23,10.4,-36.5,3.4,5,.66],[23,15.6,-46,14,5.3,14]);
  note(k,'University Court','Globe Library','Explore library',
    'Enter the open south arch. The atlas lies on the reading desk, the wall map faces the door and a brass plate marks the entrance to the archives in the east bookcase.',drum);
  note(k,'Globe Library','Globe and telescope','Read the globe',
    'Follow the east–west lines on the globe. Two coffee farms can share a latitude yet have different growing temperatures because one sits much higher than the other.',
    [[23,21.86,-46,9.5,9.78,9.5],[29,21.9,-41.18,6.84,4,2.44]]);
  note(k,'Globe Library','Wall survey','Read survey',
    'Compare the bends on this north-facing map with the view from Flower bridge. Contour lines close together mark a steeper slope, where runoff can carry soil toward a drain.',
    [[23,5.45,-47.42,3.13,2.35,.17]],false);
  note(k,'Globe Library','Reading room shelves','Browse shelves',
    'A field notebook records where and when a sample was taken. Compare that with a map to see which hillside or tributary could have influenced it.',
    [[19.32,5.12,-42.71,.67,4.21,9.85],[26.68,5.12,-40.82,.67,4.21,5.7]]);
  const glass=[];
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      glass.push([34+side*9,3.51,s*16,11.9,7,.3],[34+s*15,3.51,side*9.55,.3,7,12.9]);
    }
    glass.push([34,7.18,s*16,6,3.05,.37],[34+15*s,6.64,0,.37,2.58,6]);
  }
  note(k,'Steep Guild','Botanical glasshouse','Study glasshouse',
    'Four open arches connect the garden to the river, library, laboratory and terrace. Step inside and climb the north stair to compare the sunlit canopy with the shaded beds.',glass);
  note(k,'Source Guild','Orchard wall','Study branches',
    'The gardener trains these branches flat against the wall. This shape, called an espalier, brings fruit into the light along a narrow path.',
    [[-37.68,5.81,-49.65,8.31,2.87,.63]],false);
  note(k,'Source Guild','Twin silos','Compare silos',
    'The rounded caps shed rain. Keeping stored grain dry helps preserve its quality between harvest and milling.',
    [[-38,14.1,-59,4.2,7.8,4.2],[-33,14.1,-59,4.2,7.8,4.2]]);
  note(k,'Dairy meadow','Pasture gate','Inspect pasture',
    'Look for the brass bands on the gateposts. Moving cattle between fenced plots gives grazed grass time to recover.',
    [[-57.6,-44.36],[-57.6,-41.98],[-64.8,-39.6],[-62.4,-39.6]].map(([x,z])=>[x,k.ground(x,z)+.62,z,.28,1.24,.28]));
  note(k,'Dairy meadow','Water trough','Inspect trough',
    'Follow the short pipe to the float. When the water level drops, a float valve can admit more water. A full trough still needs regular cleaning.',
    [[-59.1,k.ground(-59.1,-54.7)+.51,-54.7,1.13,1.23,3.55]],false);
  note(k,'Dairy meadow','Hay shelter','Inspect shelter',
    'The tiles keep rain off the bales while the open sides let air move through. Dry hay gives the herd a supply of forage when pasture growth slows.',
    [[-68.5,k.ground(-68.5,-47)+1.47,-46.85,3.52,3.26,4.72]],false);
  const planters=[];
  for(const side of [-1,1])for(const deg of [54,62,83,96,127]){
    const a=deg*PI/180,r=court.basin+1;
    const x=side*r*sin(a),z=court.z-r*cos(a);
    planters.push([x,k.ground(x,z)+.53,z,1.58,1.16,1.58]);
  }
  note(k,'Court gardens','Riverside planters','Study planting',
    'Notice where the clipped borders give way to flowers. Blooms along the banks offer visiting insects a stop between the orchard and the glasshouse.',planters);
  note(k,'Cask Guild','Harvest pergola','Study pergola',
    'Follow a woody trunk up a post. The vine spreads across the beams, and its curling tendrils help new shoots hold on. The leaves shade the sorting tables and keep picked grapes cooler.',
    [[-39.77,k.ground(-42,10.3)+3.14,10.19,16.58,.53,2.62]]);
}

function marketStreet(k){
  note(k,'Welcome road','University gate','Read the arch',
    'Find the little sphere above the gold lettering, then look for its larger twin in Compass Court. The two mark the walk from the gate to the centre of campus.',
    [[-12.25,4.87,46.8,4.9,1.65,.94],[-14.97,2.07,46.8,1.05,4.14,1.05],[-9.53,2.07,46.8,1.05,4.14,1.05]]);
  note(k,'Welcome road','Riverside stall','Study the stall',
    'Look at the narrow counter under the striped roof. With only a few steps between preparation and service, a cold drink has less time to warm up.',
    [[-17.5,3.45,29,5.76,1.14,5.03],[-19.78,1.37,29,.42,2.76,4.31]]);
  for(const [x,z,name,detail] of [
    [46,21.5,'Orchard Press','Compare apple, pear and citrus. A citrus reamer opens juice sacs inside the rind. A press squeezes pulp after apples or pears have been crushed.'],
    [46,25.65,'Meadow & Stem','Compare a tightly closed bud with an open flower. Flowering stage can change fragrance. Only flowers grown and identified for culinary use belong in a drink.'],
    [46.9,34.6,'River Bakery','The browning of a bread crust gives it toasted aromas. Look for a related toasted note in roasted coffee or kilned malt.'],
    [-24.5,35.9,'Lemon & Honey','The flowers bees visit influence the aroma of honey. Compare two honeys in the same lemon drink to isolate that difference.']
  ])note(k,'Riverside market',name,'Visit stall',detail,[[x,1.55,z,2.4,3.1,3.89]],false);
  note(k,'Merchant row','Dispatch dock','Study dock',
    'A shipping manifest connects a delivery to its batch. Matching the code at the loading bay and at the shop makes a shipment traceable.',
    [[-41.6,3.46,32.1,4.71,.69,3.2]]);
  k.discover({name:'Bottle shop',kind:'Merchant row',enter:'shop',action:'Enter shop',
    x:-29.2,y:1.26,z:32.1,w:2.24,h:2.51,d:.22,
    outside:{x:-29.2,z:29,yaw:-1.52,pitch:.02}});
  const tables=[];
  for(const z of [26.4,30.5,34.6,38.7]){
    tables.push([13.75,.5,z,2.18,1.01,1.29]);
    if(z<32)tables.push([17.78,.5,z,2.18,1.01,1.29]);
  }
  note(k,'Sunset Terrace','Quayside tables','Study terrace',
    'Compare the tables in sun and shade. A cold sparkling drink loses dissolved gas as it warms, so a shaded seat can help it hold its fizz.',tables,false);
  note(k,'Culture Guild','Soda garden','Compare roofs',
    'Three coloured awnings mark three different drinks. Follow each row from its fruit or flowers toward the quality bench where the lines meet.',
    [26,31,36].map(z=>[58.5,3.46,z,15.79,.69,3.25]));
}
