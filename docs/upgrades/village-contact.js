import * as T from 'three';
import { tube, Sections } from '../life/forms.js';

const ease=T.MathUtils.smoothstep;

// A wine stem crosses a different part of each pad as the hand tilts.
// Fitted poses, from cradling to drinking, constrained by the
// stem, bowl and foot in wrist space. Each row contains the socket (mm),
// spread + three bends for I/M/R/L, three XYZ rotations for the
// opposing thumb, then the wrist yaw (radians) that lets the glass
// foot pass outside the palm. Bone lengths stay constant.
const hold=[
  [
    -42.1361, -86.5846, 4.9926,
    0.2779, 0.6909, 0.9974, 0.6689,
    0.259, 0.7527, 1.1366, 0.4703,
    0.1675, 0.9624, 0.7534, 0.7265,
    -0.1078, 0.5183, 1.0047, 0.6287,
    0.7377, 0.038, -0.4445, 0.0755, -0.1168, -0.1785, 0.0903, -0.0236, -0.3074, -0.074
  ],
  [
    -43.782, -82.8241, 7.3677,
    0.2726, 0.7278, 0.8991, 0.5982,
    0.2602, 0.837, 1.0773, 0.52,
    0.1945, 1.075, 0.7264, 0.7128,
    -0.1005, 0.5978, 1.0595, 0.6242,
    0.6943, 0.0119, -0.4729, 0.0432, -0.0905, -0.1386, 0.1084, -0.0866, -0.2279, -0.0903
  ],
  [
    -45.1124, -81.483, 9.3161,
    0.2801, 0.7355, 0.7906, 0.5354,
    0.2637, 0.8685, 1.0223, 0.5531,
    0.1957, 1.1503, 0.6756, 0.7017,
    -0.068, 0.6582, 1.1118, 0.6469,
    0.6692, -0.0123, -0.4684, 0.0124, -0.0691, -0.0917, 0.1133, -0.0553, -0.1615, -0.1226
  ],
  [
    -46.511, -81.1039, 10.987,
    0.2945, 0.7048, 0.6947, 0.4741,
    0.2808, 0.8726, 0.9755, 0.5616,
    0.1935, 1.2061, 0.6423, 0.6921,
    -0.0489, 0.7163, 1.1693, 0.6814,
    0.6576, -0.0391, -0.4585, -0.015, -0.0677, -0.0664, 0.1173, -0.0443, -0.1303, -0.1241
  ],
  [
    -47.2185, -84.3331, 14.2494,
    0.2886, 0.5703, 0.6726, 0.4303,
    0.2741, 0.8235, 0.9623, 0.5356,
    0.1884, 1.1905, 0.6764, 0.675,
    -0.0383, 0.7588, 1.2235, 0.7129,
    0.6506, -0.01, -0.4249, 0.007, -0.0652, -0.074, 0.1767, -0.0732, -0.14, -0.1506
  ],
  [
    -49.0965, -88.0905, 15.8808,
    0.3037, 0.3852, 0.7464, 0.3967,
    0.2851, 0.7565, 0.9194, 0.4864,
    0.1818, 1.1418, 0.7183, 0.6501,
    -0.02, 0.78, 1.26, 0.73,
    0.6568, -0.0374, -0.3866, 0.0694, -0.1391, -0.0941, 0.2714, -0.1377, -0.1412, -0.173
  ]
];

function stemGrip(worker,pinch) {
  const {bones,sides}=worker.rig;
  const fingers=sides[1].fingers;
  const grasp=worker.grasp,targets=[null,pinch];
  const {goal}=worker.wine;
  const apron=worker.rig.style==='apron',roll=goal.rotation.z;
  const head=bones[worker.rig.head],offset=new T.Vector3(),anchor=new T.Vector3();
  worker.grasp=()=>{
    const tilt=-goal.rotation.x-Math.PI*.5;
    if(apron) {
      // Carry the bowl above the apron rather than letting the wrist
      // fall into a deep bend between sips. Blend out before lip contact.
      const rest=1-ease(goal.position.y,1.125,1.38);
      goal.position.x-=.022*rest;
      goal.position.y+=.043*rest;
      goal.position.z-=.025*rest;
      goal.rotation.z=roll+.224*rest;
    }
    const angle=.075+.675*tilt+.24*ease(goal.position.y,1.1,1.45);
    // Meet the lower lip on the new portrait instead of the old head's
    // nominal contact, which was a couple of millimetres in front of it.
    head.localToWorld(offset.set(0,.039,.0936));
    head.localToWorld(anchor.set(0,.04,.095));
    worker.g.worldToLocal(offset);
    worker.g.worldToLocal(anchor);
    goal.position.addScaledVector(offset.sub(anchor),ease(tilt,.24,.62));
    pinch.rotation.x=-angle;
    const last=hold.length-1;
    const f=T.MathUtils.clamp((angle-.075)*last/.742,0,last);
    const i=Math.min(last-1,Math.floor(f)),t=f-i;
    const a=hold[Math.max(0,i-1)],b=hold[i],c=hold[i+1],d=hold[Math.min(last,i+2)];
    function sample(k) {
      return T.MathUtils.lerp(b[k],c[k],t*t*(3-2*t))+
        .5*t*(1-t)*((1-t)*(c[k]-a[k])-t*(d[k]-b[k]));
    }
    pinch.rotation.y=sample(28);
    worker.palms[1].position.set(sample(0),sample(1),sample(2)).multiplyScalar(.001);
    grasp(targets);
    for(let finger=0;finger<4;finger++) {
      const [base,middle,tip]=fingers[finger],k=3+4*finger;
      // The shorter index needs another two degrees of stem clearance.
      bones[base].rotation.set(sample(k),0,-sample(k+1)+(finger===0?.038:0));
      bones[middle].rotation.z=-sample(k+2);
      bones[tip].rotation.z=-sample(k+3);
    }
    for(const [j,id] of fingers[4].entries()){
      const k=19+j*3;
      bones[id].rotation.set(sample(k),sample(k+1),sample(k+2));
    }
  };
}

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
    stemGrip(worker,pinch);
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
    // Acquire the cane as it comes into view. Hold through the stop
    // until the picking gesture takes over, then look into the basket.
    const toCane=(1+Math.floor(phase.distance/3.72+1e-9))*3.72-phase.distance;
    studioWalk.preview=phase.moving ? 1-ease(toCane,0,.42) : 1-ease(p,.018,.209);
    studioWalk.trackBunch=phase.moving ? 1-ease(toCane,.16,.43) : 1-ease(p,.65,.779);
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
    // Keep the hand open as the berries finish falling and the arm
    // withdraws. The next reach starts from a relaxed hand.
    if(lift) worker.rig.curl(1,.15+.63*ease(p,.133,.218)*(1-ease(p,.63,.717)));
    // The pause resets on departure while the picked cane is still
    // in view. Only the next approaching cane has a fresh bunch.
    berry.visible=station.visible && release<1 && (!phase.moving || travel<0);
    berry.children[0].material.opacity=visibility;
    if(!berry.visible) return;
    bunch.copy(cluster).add(station.position);
    worker.palms[1].getWorldPosition(hand);
    worker.g.worldToLocal(hand);
    berry.position.copy(bunch).lerp(hand,ease(p,.181,.221));
    berry.position.y-=.156*release*release;
  };
}

// A transparent shell, polished foot and rolled lip. Fresnel makes the
// edge bright in profile without hiding the wine in the centre of the bowl.
function crystal(liquid,profile) {
  const shell=liquid.parent.children.find(m=>m.geometry?.type==='LatheGeometry');
  shell.geometry.dispose();
  // A 58 mm foot and a fine taper, fitted to the two hand sizes.
  const section=[[.0001,.0004],[.028,.0004],[.029,.0015],[.029,.0035],[.028,.0045],
    [.012,.007],[.006,.009],[.00415,.013],[.00365,.079],...profile.slice(4),
    [.0284,.1874],[.0279,.1868]];
  shell.geometry=new T.LatheGeometry(section.map(([r,y])=>new T.Vector2(r,y)),64);
  const material=shell.material;
  material.opacity=.19;
  material.roughness=.095;
  material.customProgramCacheKey=()=> 'stemware';
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float glancing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      diffuseColor.a+=.58*glancing;
      outgoingLight+=vec3(.41,.48,.47)*glancing;
      #include <opaque_fragment>
    `);
  };
  const rim=new T.Mesh(new T.TorusGeometry(.0286,.00063,8,64),material);
  rim.position.y=.187;
  rim.rotation.x=Math.PI*.5;
  liquid.parent.add(rim);

  // Give the liquid side its own unrounded meniscus normal. The last ring
  // repeats the edge for a flat cap, independent of the bowl-wall normals.
  const fill=new Sections(),rows=[];
  for(let i=0;i<=10;i++)rows.push([.086+.006*i,.022,.022]);
  fill.loft(rows,'#76243b',48);
  liquid.geometry.dispose();
  liquid.geometry=fill.geometry();
  liquid.material=new T.MeshStandardMaterial({roughness:.22,vertexColors:true});
  const {color}=liquid.geometry.attributes;
  for(let i=0;i<color.count;i++){
    const f=Math.floor(i/48)/10;
    color.setXYZ(i,.091+.184*f**3,.002+.012*f,.009+.031*f*f);
  }
}

// Intersect horizontal planes with the bowl. For a given inclination,
// integrate the filled circular segments to conserve the serving volume.
export function levelWine({liquid,profile,goal}) {
  crystal(liquid,profile);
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
  // At peak tilt the free surface just reaches the inner lip.
  const maxSlope=Math.tan(.75);
  const serving=volume(.187-.028*maxSlope,maxSlope);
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
  // Fit the curved walls beneath the moving liquid plane, including the
  // maximum girth of the bowl and the taper back toward its rim.
  const normal=new T.Vector3(),q=new T.Quaternion();
  return ()=>{
    const angle=-goal.rotation.x-Math.PI*.5;
    const fraction=T.MathUtils.clamp(angle*32/.75,0,32);
    const n=Math.min(31,Math.floor(fraction));
    const height=T.MathUtils.lerp(levels[n],levels[n+1],fraction-n);
    normal.set(0,1,0).applyQuaternion(q.copy(goal.quaternion).multiply(liquid.parent.quaternion).invert());
    for(let i=0;i<48;i++) {
      const a=i*Math.PI/24,s=Math.sin(a),c=Math.cos(a);
      const slope=(normal.x*s+normal.z*c)/normal.y;
      let y=height;
      for(let k=0;k<6;k++) y=height-radius(y)*slope;
      for(let j=0;j<=10;j++){
        const h=T.MathUtils.lerp(floor,y,Math.min(j/9,1));
        const r=radius(h);
        p.setXYZ(i+48*j,r*s,h,r*c);
      }
    }
    p.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}
