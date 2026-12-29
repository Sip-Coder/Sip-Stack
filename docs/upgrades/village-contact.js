import * as T from 'three';
import { tube } from '../life/forms.js';

const ease=T.MathUtils.smoothstep;

// Orient the fingers across the handle rather than solving only for an
// endpoint. Leave clearance for the curled fingertips behind each grip.
export function fitHandles(worker,name) {
  if (worker.harvest) {
    const {socket,body}=worker.harvest.hamper;
    // Replace the arch cutting through the palm with a bound upright grip
    // and a fork to either side of the basket. Leave the near rim open.
    const arch=body.children.find(m=>m.geometry?.type==='TubeGeometry');
    arch.visible=false;
    for(const s of [-1,1])
      tube(body,[[s*.161,.188,0],[s*.104,.25,.015],[s*.04,.285,.023],[0,.302,.02]],
        .009,arch.material);
    const handle=new T.Object3D();
    handle.rotation.set(-1.86,0,.32);
    handle.userData.orientPalm=true;
    socket.add(handle);
    const grip=new T.Mesh(new T.CylinderGeometry(.015,.014,.156,16),arch.material);
    grip.rotation.x=Math.PI*.5;
    handle.add(grip);
    const stop=new T.Mesh(new T.SphereGeometry(.019,16,8),arch.material);
    stop.position.z=.074;
    handle.add(stop);
    worker.harvest.handle=handle;
  } else if (name==='porter') {
    const metal=new T.MeshStandardMaterial({color:0x604331,metalness:.62,roughness:.47});
    for (const [i,handle] of worker.targets.entries()) {
      const s=worker.rig.sides[i].s;
      handle.position.set(s*.31,.207,-.095);
      handle.rotation.set(-1,0,s*.12);
      handle.userData.orientPalm=true;
      const grip=new T.Mesh(new T.CylinderGeometry(.013,.013,.14,16),metal);
      grip.rotation.x=Math.PI*.5;
      handle.add(grip);
      const plate=new T.Mesh(new T.BoxGeometry(.008,.168,.031),metal);
      plate.position.copy(handle.position);
      plate.position.x=s*.252;
      plate.rotation.x=Math.PI*.5-1;
      handle.parent.add(plate);
      for(const sign of [-1,1]) {
        const bolt=new T.Mesh(new T.CylinderGeometry(.009,.009,.077,12),metal);
        bolt.rotation.z=Math.PI*.5;
        bolt.position.set(0,0,sign*.064).applyQuaternion(handle.quaternion).add(handle.position);
        bolt.position.x-=s*.029;
        handle.parent.add(bolt);
      }
    }
  } else if(worker.wine) {
    // The glass sits diagonally across the fingers as the wrist turns.
    // Keeping the entire fist parallel to the stem through a deep sip
    // would force a near 65-degree bend toward the little finger.
    const {goal}=worker.wine;
    const pinch=new T.Object3D();
    pinch.userData.orientPalm=true;
    goal.add(pinch);
    const grasp=worker.grasp;
    const targets=[null,pinch];
    worker.grasp=()=>{
      const tilt=-goal.rotation.x-Math.PI*.5;
      pinch.rotation.x=-.075-.675*tilt-.24*ease(goal.position.y,1.1,1.45);
      grasp(targets);
    };
  }
}

// The arm solver owns a planted hand. Leading in and releasing out through
// bone rotations preserves the lengths of the upper arm and forearm.
export function reach(worker) {
  const {sides,bones}=worker.rig;
  const saved=Array.from({length:3},()=>new T.Quaternion());
  worker.reach=(targets,i,blend)=>{
    const {arm,elbow,hand}=sides[i],chain=[arm,elbow,hand];
    for(const [j,id] of chain.entries()) saved[j].copy(bones[id].quaternion);
    worker.grasp(targets);
    if(blend>=1) return;
    for(const [j,id] of chain.entries()) bones[id].quaternion.slerp(saved[j],1-blend);
    worker.rig.curl(i,.26+.54*blend);
    worker.rig.update();
  };
}

// Work at a grape cane, then deposit into the moving basket. Walk and
// reach use the same continuously planted feet through the entire pause.
export function harvest(worker) {
  const {hamper,berry,pickTarget}=worker.harvest;
  const {studioWalk}=worker.rig;
  const grips=[worker.harvest.handle,pickTarget],carry=[worker.harvest.handle,null];
  const basket=new T.Vector3(),cluster=new T.Vector3(.331,1.34,.396);
  const hand=new T.Vector3(),bunch=new T.Vector3();
  const station=new T.Group();
  worker.g.add(station,berry);
  station.name='Fruiting cane';
  const cane=new T.MeshStandardMaterial({color:0x755029,roughness:.83});
  const branch=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.58,.008,.44),new T.Vector3(.57,.78,.41),
    new T.Vector3(.52,1.33,.43),new T.Vector3(.40,1.395,.41),new T.Vector3(.30,1.399,.39)
  ]),24,.009,7),cane);
  const stalk=new T.Mesh(new T.CylinderGeometry(.003,.003,.055,8),cane);
  stalk.position.copy(cluster);
  stalk.position.y+=.029;
  station.add(branch,stalk);
  for(let j=0;j<9;j++) {
    const leaf=new T.Mesh(new T.SphereGeometry(1,10,6),
      new T.MeshStandardMaterial({color:j%2?0x63824c:0x445f2e,roughness:.81}));
    leaf.scale.set(.039,.004,.064);
    leaf.rotation.set(.29+.83*Math.sin(j),.68*j,.55*Math.cos(2*j));
    leaf.position.set(.35+.025*j,1.41-.16*(j/8)**3,.422+.051*Math.sin(j*3.54));
    station.add(leaf);
  }
  const all=[];
  station.traverse(n=>{if(n.material)all.push(n.material)});
  for(const mat of all) mat.transparent=true;
  for(const bead of berry.children) {
    bead.material.transparent=true;
    // Position the stem at the pinch and let the bunch hang under gravity.
    bead.position.y-=.009;
  }
  worker.harvest.perform=(t,phase)=>{
    const p=phase.pause;
    const lift=ease(p,.018,.209)*(1-ease(p,.76,.986));
    const drop=ease(p,.285,.634)*(1-ease(p,.762,1));
    studioWalk.reach=lift;
    studioWalk.drop=drop;
    worker.dynamics.load(2.4,-.2,1,.29);
    worker.pose(t,'walk');
    hamper.settle();
    hamper.body.getWorldPosition(basket);
    worker.g.worldToLocal(basket);
    basket.x+=.071;
    basket.y+=.329;
    basket.z+=.08;
    pickTarget.position.copy(cluster).lerp(basket,drop);
    pickTarget.position.y+=.105*Math.sin(Math.PI*drop);
    if (lift) worker.reach(grips,1,lift);
    else worker.grasp(carry);
    const travel=phase.distance-Math.round(phase.distance/3.72)*3.72;
    const visibility=1-ease(Math.abs(travel),.085,.43);
    station.visible=visibility>0;
    station.position.z=-travel/worker.g.scale.y;
    for(const mat of all) mat.opacity=visibility;
    const release=ease(p,.65,.779);
    berry.visible=station.visible && release<1;
    berry.children[0].material.opacity=visibility;
    if(!berry.visible) return;
    bunch.copy(cluster).add(station.position);
    worker.palms[1].getWorldPosition(hand);
    worker.g.worldToLocal(hand);
    berry.position.copy(bunch).lerp(hand,ease(p,.181,.221));
    berry.position.y-=.156*release*release;
    if(release) worker.rig.curl(1,.78-.63*ease(p,.63,.69));
  };
}

// Intersect horizontal planes with the bowl. For a given inclination,
// integrate the filled circular segments to conserve the serving volume.
export function levelWine({liquid,profile,goal}) {
  const radius=y=>{
    let j=4;
    while(j<profile.length-1 && profile[j][1]<y) j++;
    const [a,low]=profile[j-1],[b,high]=profile[j];
    return T.MathUtils.lerp(a,b,(y-low)/(high-low))-.001;
  };
  const floor=.087;
  const heights=Array.from({length:72},(_,i)=>floor+(i+.5)*(.187-floor)/72);
  const radii=heights.map(radius);
  function volume(level,tilt) {
    let total=0;
    for(let i=0;i<heights.length;i++) {
      const r=radii[i],s=T.MathUtils.clamp((level-heights[i])/(tilt*r),-1,1);
      total+=r*r*(Math.acos(-s)+s*Math.sqrt(1-s*s));
    }
    return total;
  }
  const serving=volume(.157,.0001);
  const levels=Array.from({length:33},(_,j)=>{
    const tilt=Math.max(.0001,Math.tan(.75*j/32));
    let lo=.14,hi=.187-.028*tilt;
    for(let k=0;k<13;k++) {
      const h=(lo+hi)/2;
      if(volume(h,tilt)<serving) lo=h;
      else hi=h;
    }
    return (lo+hi)/2;
  });
  const {geometry}=liquid;
  const p=geometry.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  // Keep the two lower rings. The top ring follows the liquid plane.
  const normal=new T.Vector3();
  return ()=>{
    const angle=-goal.rotation.x-Math.PI*.5;
    const fraction=T.MathUtils.clamp(angle*32/.75,0,32);
    const n=Math.min(31,Math.floor(fraction));
    const height=T.MathUtils.lerp(levels[n],levels[n+1],fraction-n);
    normal.set(0,1,0).applyQuaternion(goal.quaternion.clone().multiply(liquid.parent.quaternion).invert());
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12,s=Math.sin(a),c=Math.cos(a);
      const slope=(normal.x*s+normal.z*c)/normal.y;
      let y=height;
      for(let k=0;k<6;k++) y=height-radius(y)*slope;
      const r=radius(y);
      p.setXYZ(i+48,r*s,y,r*c);
    }
    p.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}
