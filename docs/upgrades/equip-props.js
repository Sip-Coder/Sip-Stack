import {tastingLevel,decanter,latteFlow} from './equip-service-liquid.js';
import {harvest} from './equip-harvest.js';
import {instrument,sampleLiquid} from './equip-samples.js';
import * as T from 'three';

const walnut = 0x643e2b, oak = 0xb97a47, brass = 0xdfaa60, enamel = 0x1a4947;
const iron = 0x303b40, ivory = 0xffecc3;

// The clips store contact points in metres, in the same space as the
// character. Batch each rigid assembly so the set costs one draw per part.
function assembly(parent, name, build) {
  const positions = [], normals = [], colors = [], indices = [];
  const color = new T.Color();
  function add(geometry, paint, x, y, z) {
    color.set(paint);
    geometry.translate(x,y,z);
    const {position, normal} = geometry.attributes;
    const start = positions.length / 3;
    positions.push(...position.array);
    normals.push(...normal.array);
    for (let i=0;i<position.count;i++) colors.push(color.r,color.g,color.b);
    for (const n of geometry.index.array) indices.push(start+n);
    geometry.dispose();
  }
  const box = (c,w,h,d,x,y,z) => add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const round = (c,r,h,x,y,z,base=r) => add(new T.CylinderGeometry(r,base,h,24),c,x,y,z);
  build(box,round,add);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}));
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function table(box,round,y,z,depth,width,post=z) {
  box(walnut,width,.026,depth,0,y-.022,z);
  box(oak,width+.003,.009,depth+.003,0,y-.0045,z);
  box(brass,width-.012,.004,depth-.012,0,y-.035,z);
  if (y > .9) {
    // Keep the silhouette and weight shift visible between the supports.
    for (const side of [-1,1]) {
      const x=side*(width/2-.041);
      round(iron,.018,y-.032,x,(y-.032)/2,post,.022);
      round(brass,.021,.014,x,y-.067,post);
      box(iron,.056,.024,depth,x,.012,post);
    }
    return;
  }
  round(iron,.036,y-.04,0,(y-.04)/2,post,.044);
  round(brass,.046,.017,0,y-.076,post);
  round(iron,.075,.059,0,.05,post,.121);
  round(iron,.18,.024,0,.012,post,.2);
}

function cafe(root,reading) {
  assembly(root,reading ? 'Reading corner' : 'Coffee chair',(box,round) => {
    // Chair pad and work surface register to the seated hips and fingertips.
    box(walnut,.5,.04,.428,0,.459,.056);
    box(enamel,.496,.05,.425,0,.503,.056);
    for (const s of [-1,1]) {
      for (const z of [-.128,.237]) {
        round(walnut,.024,.44,s*.21,.22,z,.017);
        round(brass,.018,.025,s*.21,.013,z);
      }
      round(walnut,.018,.44,s*.21,.69,-.137);
    }
    box(walnut,.46,.147,.039,0,.849,-.145);
    box(oak,.448,.01,.04,0,.91,-.145);
    if (reading) {
      table(box,round,.785,.542,.428,.818,.7);
      box(enamel,.406,.009,.284,0,.7895,.535);
      box(walnut,.014,.013,.285,0,.797,.535);
      for (const s of [-1,1]) {
        const x=.1*s;
        // Leave 0.1 mm above the paper for the printed strips.
        box(ivory,.188,.01155,.267,x,.799775,.535);
        box(enamel,.146,.0007,.01,x,.8053,.642);
        for (let i=0;i<12;i++) {
          const end = i%4===3;
          box(iron,end ? .084 : .145,.0007,.003,x+(end ? .03 : 0),.8053,.615-.016*i);
        }
      }
      box(0xb44834,.014,.001,.069,-.016,.8054,.416);
    }
  });
}

export function cafeTable(root) {
  assembly(root,'Shared café table',(box,round)=>{
    // Two slim trestles leave room for the seated guests' feet.
    box(walnut,.783,.026,.662,0,.763,.233);
    box(oak,.786,.009,.665,0,.7805,.233);
    box(brass,.771,.004,.65,0,.75,.233);
    for (const s of [-1,1]) {
      const z=.213+s*.279;
      round(iron,.022,.75,0,.375,z,.026);
      box(iron,.46,.022,.043,0,.011,z);
      round(brass,.027,.01,0,.064,z);
      const x=.19*s;
      round(ivory,.073,.009,x,.79,.464);
      round(enamel,.047,.079,x,.833,.464,.034);
      round(brass,.048,.004,x,.87,.464);
      round(0x573425,.042,.002,x,.873,.464);
      box(enamel,.034,.012,.014,x+.053*s,.854,.464);
      box(enamel,.034,.012,.014,x+.053*s,.82,.464);
      box(enamel,.012,.038,.014,x+.068*s,.837,.464);
    }
  });
}

function gongfu(root,sides) {
  const xs = [-.143,0,.143];
  assembly(root,'Slatted tea tray',(box,round,add) => {
    table(box,round,1.018,.65,.41,.615);
    box(iron,.594,.02,.39,0,1.028,.65);
    for (let i=-5;i<=5;i++) box(walnut,.594,.016,.031,0,1.046,.65+i*.035);
    for (const x of xs) {
      // Hollow porcelain, with a glazed waist stripe and a gilded lip.
      const profile=[[0,0],[.021,0],[.034,.007],[.039,.024],[.039,.0275],
        [.037,.029],[.0316,.026],[.0316,.006],[0,.006]];
      add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48),ivory,x,1.054,.762);
      add(new T.CylinderGeometry(.03565,.0346,.0032,48,1,true),enamel,x,1.0644,.762);
      add(new T.CylinderGeometry(.0392,.0392,.0018,48,1,true),brass,x,1.0802,.762);
    }
  });
  const levels=xs.map(x=>{
    const level=assembly(root,'Tea level',(_,round)=>round(0xb45e20,.0315,.0163,0,0,0));
    level.material.roughness=.24;
    level.position.set(x,1.06,.762);
    return level;
  });
  return decanter(root,sides,levels);
}

export function serviceSetting(root, action, seated, waist, sides) {
  if (seated) cafe(root,action==='Follow a line of text');
  else if (action==='Decant and serve gongfu tea') return gongfu(root,sides);
  else if (action==='Steam milk and pour latte art') {
    assembly(root,'Espresso counter',(b,r)=>table(b,r,.998,.576,.43,.795));
    return latteFlow(root);
  } else if (waist>=4) {
    // Bone zero is the fixed tray under the service stations. Some clips
    // include a projecting tap or hose behind it.
    const y = root.skeleton.bones[0].position.y;
    if (action==='Work the flight taps') {
      // Trim the remote line to the edge of this freestanding console.
      const {position,skinIndex}=root.geometry.attributes;
      for (let i=0;i<position.count;i++) {
        if (skinIndex.getX(i)===0 && position.getZ(i)>1.5) position.setZ(i,.673);
      }
    }
    assembly(root,'Service counter',(b,r)=>table(b,r,y,.549,.292,.661));
    if(action==='Pour wine by the stem'){
      const [,,,wine,jet,splash]=root.skeleton.bones;
      // The exported reset scales the wine about the FOOT of the glass.
      // Isolate its contiguous triangles so the same envelope can fade
      // the contents in place without fading the glass or counter.
      const g=root.geometry, group=g.groups[0], end=group.start+group.count;
      const liquid=i=>g.attributes.skinIndex.getX(g.index.getX(i))===3;
      let start=group.start;
      while(start<end && !liquid(start))start++;
      let stop=start;
      while(stop<end && liquid(stop))stop++;
      if(start===end || start%3 || stop%3)throw Error('Missing wine surface');
      const material=root.material[group.materialIndex].clone();
      material.transparent=true;
      material.depthWrite=false;
      const slot=root.material.push(material)-1;
      group.count=start-group.start;
      const contents={start,count:stop-start,materialIndex:group.materialIndex};
      g.groups.splice(1,0,contents);
      g.addGroup(stop,end-stop,group.materialIndex);
      // The clip also animates the liquid vertices independently of the
      // bone. Sample the settled glass once, even on a first seek to reset.
      const position=g.attributes.position;
      const vertices=new Set(g.index.array.subarray(start,stop));
      root.userData.animate(8.5);
      const settled=Array.from(vertices,i=>[i,new T.Vector3().fromBufferAttribute(position,i)]);
      root.userData.animate(0);
      return time=>{
        // Retain the original opaque draw and fill animation until reset.
        const reset=time>=8.5 && wine.scale.x<1;
        contents.materialIndex=reset?slot:group.materialIndex;
        if(reset){
          for(const [i,v] of settled)position.setXYZ(i,v.x,v.y,v.z);
          position.needsUpdate=true;
          root.material[slot].opacity=wine.scale.x;
          wine.scale.setScalar(1);
        }
        // The stream grows down from the lip. Wait for its endpoint to
        // reach the surface, including the last frames of shutoff.
        const depth=splash.position.y-(jet.position.y-jet.scale.y);
        splash.scale.multiplyScalar(T.MathUtils.smoothstep(depth,0,.00045));
      };
    }
    if(action==='Pour a tasting flight')return tastingLevel(root);
  }
}

// The original cup has a supporting palm underneath. A tool wants a
// closed grip. Put the proximal fingers in front of the shaft, wrap the
// distal fingers around it and oppose the thumb on the near side.
const gripOffset = new T.Vector3();
const gripFrame = new T.Quaternion(), gripTurn = new T.Quaternion();
const shaft = new T.Vector3(0,1,0);
const tiltAxis = new T.Vector3(1,0,0);
const zAxis = new T.Vector3(0,0,1);
const palmAngle = new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
function grasp({grip,sign}, target, x, y, angle=0) {
  gripFrame.copy(target.quaternion).multiply(gripTurn.setFromAxisAngle(zAxis,angle));
  // Turn the grip around the cylindrical shaft, leaving the tool axis fixed.
  gripFrame.multiply(gripTurn.setFromAxisAngle(shaft,-sign*(angle ? -.35 : .84)));
  const [hand,fingers,thumb]=grip;
  hand.position.set(x,y,0).multiply(target.scale).applyQuaternion(target.quaternion).add(target.position);
  fingers.position.set(.033*sign,0,.027);
  thumb.position.set(.029*sign,.023,-.037);
  for (const part of [fingers,thumb]) {
    part.position.multiply(target.scale).applyQuaternion(gripFrame).add(hand.position);
  }
  // Seat the palm against the handle before solving the forearm. The
  // cooper's driver is wider than the probe and the tapered mallet haft.
  const handle=target.name==='Hoop driver' ? .021 : angle ? .01815 : .017;
  const inset=handle+.0168;
  hand.userData.shaftRadius=handle;
  hand.userData.gripOffset=inset;
  // The offset to the grip centre is 19 mm along the palm. Pitch the
  // wrist about that point and keep the finger targets on the shaft.
  // The hoop driver is held low, with the other arm raised for the tap.
  const pitch=target.name==='Hoop driver' ? -.076 : .286;
  hand.position.add(gripOffset.set(inset*sign,-.019*Math.sin(pitch),-.019*Math.cos(pitch))
    .multiply(target.scale).applyQuaternion(gripFrame));
  hand.quaternion.copy(gripFrame).multiply(palmAngle);
  (hand.userData.shaftFrame ||= new T.Quaternion()).copy(hand.quaternion);
  hand.quaternion.multiply(gripTurn.setFromAxisAngle(tiltAxis,-pitch));
  fingers.quaternion.copy(hand.quaternion).multiply(gripTurn.setFromAxisAngle(zAxis,-sign*1.29));
  thumb.quaternion.copy(hand.quaternion).multiply(gripTurn.setFromAxisAngle(zAxis,-sign*.65));
}

export function cooperTools(root, held, sides) {
  // Discard the tasting cup's triangles only. Keep the original skin and
  // vertex order intact for the per-vertex textile and facial finishes.
  const {index,attributes:{skinIndex,skinWeight}}=root.geometry;
  for (let i=0;i<index.count;i+=3) {
    const v=index.getX(i);
    if (skinIndex.getX(v)===0 && skinWeight.getX(v)===1) {
      index.setX(i+1,v);
      index.setX(i+2,v);
    }
  }
  const barrel=assembly(root,'Oak barrel',(box,round,add)=>{
    // Bulging staves between two end hoops.
    for (let i=0;i<20;i++) {
      const angle=i*Math.PI/10;
      const shape = new T.LatheGeometry([
        new T.Vector2(.21,0), new T.Vector2(.247,.19), new T.Vector2(.263,.44),
        new T.Vector2(.247,.69), new T.Vector2(.21,.88)
      ],2,angle,.309);
      add(shape,[0xa76231,0x92532d,0xb46d39][i%3],0,0,0);
    }
    round(walnut,.21,.88,0,.44,0);
    round(oak,.221,.022,0,.876,0);
    for (let i=-3;i<=3;i++) {
      const z=i*.054;
      box(walnut,2*Math.sqrt(.203**2-z**2),.0015,.003,0,.887,z);
    }
    for (const dir of [-1,1]) {
      add(new T.CylinderGeometry(.222,.222,.047,32,1,true),iron,0,.44+.426*dir,0);
      round(iron,.255,.044,0,.44+.247*dir,0);
      add(new T.CylinderGeometry(.223,.223,.004,32,1,true),brass,0,.44+.439*dir,0);
    }
  });
  const driver=assembly(root,'Hoop driver',(box,round)=>{
    round(iron,.014,.197,0,.099,0);
    round(walnut,.021,.101,0,.103,0);
    round(brass,.022,.011,0,.159,0);
    round(iron,.026,.025,0,.195,0);
    box(iron,.051,.018,.019,0,.009,0);
  });
  const mallet=assembly(root,'Cooper’s mallet',(box,round,add)=>{
    add(new T.CylinderGeometry(.019,.015,.33,12).rotateZ(Math.PI/2),walnut,-.118,0,0);
    round(oak,.054,.144,0,0,0);
    for (const side of [-1,1]) round(iron,.055,.013,0,.052*side,0);
  });
  const scale=held.scale.y;
  for (const part of [barrel,driver,mallet]) part.scale.setScalar(scale);
  barrel.position.set(.04*scale,0,.601*scale);
  driver.position.set(.04*scale,.8895*scale,.383*scale);
  root.userData.upgradeAction='Tap the hoop into place';
  return cycle => {
    // Cock the wrist slowly, strike the iron quickly and rebound. Use
    // a short pause after the third tap to inspect the seating.
    const t = (cycle / (Math.PI*2) % 1 + 1) % 1;
    const phase = Math.min(3,t*4);
    const stroke = phase%1;
    const lift = T.MathUtils.smoothstep(stroke,0,.66)*(1-T.MathUtils.smoothstep(stroke,.67,1));
    const rebound = Math.sin(Math.min(1,stroke*5)*Math.PI)*.025;
    const height=.194*lift+rebound;
    mallet.position.copy(driver.position);
    mallet.position.y+=(.2075+.072+height)*scale;
    mallet.position.x-=.052*lift*scale;
    mallet.rotation.z=.65*lift;
    grasp(sides[0],mallet,-.204,0,-Math.PI/2);
    grasp(sides[1],driver,0,.098);
    return lift;
  };
}

export function sampleTask(root,row,held,toolHand) {
  const [line,station]=row.location.split(' · ');
  if (row.role==='Grower') {
    root.userData.upgradeAction='Check the incoming '+harvest(held,line);
    return;
  }
  const quality=station==='Quality';
  const stir=station==='Process';
  const equipment=quality||stir?instrument(root,quality,assembly):null;
  sampleLiquid(root,held,line,equipment);
  if (!equipment) {
    root.userData.upgradeAction=station==='Intake' ? 'Check the incoming sample'
      : /Barista|Tea specialist|Brewer/.test(row.role) ? 'Check the aroma' : 'Check the sample in the light';
    return;
  }
  // A narrow digital probe waits for the reading. A longer mixing rod
  // sweeps the inner wall. Both exit vertically before moving to the side.
  root.userData.upgradeAction=quality ? 'Test the sample with a probe' : 'Stir the sample';
  const {tool}=equipment;
  // Ease into a short sweep on carbonated samples, a more deliberate
  // stroke on thick mixes and a longer stir on coffee. Start and finish
  // with the paddle upright so the wrist never stirs empty air.
  const gentle=/Carbonated|Kombucha|Brewery|Tea/.test(line);
  const thick=/Protein|dairy|Milk/.test(line);
  const turns=gentle?1.25:thick?1.75:line==='Coffee'?2.75:2.25;
  const reach=gentle?.008:thick?.013:.011;
  const drag=thick?.28:.10;
  return cycle => {
    const t=.5+.5*Math.cos(cycle+.42);
    const out=T.MathUtils.smoothstep(t,.44,.87);
    const slide=T.MathUtils.smoothstep(t,.87,1);
    const travel=(cycle+.42)%(2*Math.PI);
    const engaged=stir ? 1-T.MathUtils.smoothstep(out,0,.54) : 0;
    const phase=turns*2*Math.PI*T.MathUtils.smoothstep(travel,1.22,5.06);
    const radius=reach*engaged*(.92+.08*Math.cos(phase));
    tool.position.set(.083*slide+radius*Math.cos(phase),-.008+.103*out+
      .003*engaged*Math.sin(phase),.87*radius*Math.sin(phase));
    tool.position.multiply(held.scale).applyQuaternion(held.quaternion).add(held.position);
    tool.quaternion.copy(held.quaternion);
    tool.scale.copy(held.scale);
    if (stir) {
      const lean=engaged*(gentle?.061:thick?.121:.102);
      tool.rotateX(lean*Math.sin(phase+drag));
      tool.rotateZ(-lean*Math.cos(phase+drag));
    }
    grasp(toolHand,tool,0,.14);
  };
}
