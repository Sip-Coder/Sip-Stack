// Human Idle studies. Vessel profiles adapted from Sip-Stack #210.
// Local Z follows the row of knuckles, +X points into the right palm.
import * as T from 'three';
import {gripPose} from './grip-poses.js';

function lathe(points, color, extras = {}) {
  const geo = new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), 28);
  return new T.Mesh(geo, new T.MeshStandardMaterial({color, roughness: 0.28, ...extras}));
}

function wineGlass() {
  const g = new T.Group();
  g.name = 'Grip wine glass';
  const glass = {transparent: true, opacity: 0.28, roughness: 0.08, depthWrite: false};
  g.add(lathe([[0, -0.076], [0.032, -0.076], [0.033, -0.073], [0.006, -0.066],
    [0.0056, 0.062], [0.028, 0.072], [0.036, 0.118], [0.034, 0.124], [0, 0.124]], 0xc5e4ea, glass));
  const wine = lathe([[0, 0.076], [0.027, 0.079], [0.031, 0.108], [0, 0.108]], 0x7a1830,
    {transparent: true, opacity: 0.82, roughness: 0.18});
  g.add(wine);
  return g;
}

function mug() {
  const g = new T.Group();
  g.name = 'Grip mug';
  g.add(lathe([[0, -0.042], [0.034, -0.042], [0.036, -0.038], [0.038, 0.040],
    [0.036, 0.044], [0.032, 0.044], [0.032, -0.036], [0, -0.036]], 0xf3efe4, {roughness: 0.42}));
  // The long part of the handle lies on the grip axis.
  const path=new T.CatmullRomCurve3([[-.034,.036],[-.084,.052],[-.092,.043],
    [-.092,.03],[-.092,0],[-.092,-.03],[-.092,-.043],[-.084,-.052],[-.034,-.036]].map(([x,y])=>new T.Vector3(x,y,0)));
  const handle=new T.Mesh(new T.TubeGeometry(path,40,.005,12,false),g.children[0].material);
  handle.name='Mug handle';
  g.add(handle);
  for(const child of g.children)child.position.x=.092;
  const coffee = lathe([[0, 0.028], [0.031, 0.028], [0.031, 0.034], [0, 0.034]], 0x4a2a18, {roughness: 0.35});
  coffee.position.x=.092;
  g.add(coffee);
  return g;
}

function pen() {
  const g = new T.Group();
  g.name = 'Grip pen';
  const body = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.132, 14),
    new T.MeshStandardMaterial({color: 0x1d3d62, roughness: 0.34}));
  const tip = new T.Mesh(new T.ConeGeometry(0.004, 0.016, 12),
    new T.MeshStandardMaterial({color: 0xc9c2b0, metalness: 0.4, roughness: 0.28}));
  tip.position.y = -0.074;
  tip.rotation.x = Math.PI;
  g.add(body, tip);
  return g;
}

function bottle() {
  const g = new T.Group();
  g.name = 'Grip bottle';
  g.add(lathe([[0, -0.11], [0.036, -0.11], [0.037, -0.10], [0.037, -0.006],
    [0.015, 0.046], [0.015, 0.175], [0.016, 0.182], [0, 0.182]], 0x1d4a32,
    {transparent: true, opacity: 0.72, roughness: 0.16}));
  return g;
}

// Contact axis (x, y), profile scale, bend gain, thumb pad translation.
// Heights and widths use the same normalized standing height as the scan.
const holds={
  sippy:[
    ['R','wine-glass-stem',wineGlass,.0154,-.052,.56,.61,[-.005,-.004,-.004]],
    ['L','pen-tripod',pen,-.032,-.058,.7,.29,[-.0125,-.003,-.004]]
  ],
  roma:[
    ['R','mug-handle',mug,.0155,-.055,.76,.38,[-.0024,-.009,-.004]],
    ['L','bottle-neck-carry',bottle,-.0235,-.057,.55,.24,[-.005,-.015,-.022]]
  ]
};

function gripTarget(mesh,id,gain,thumbShift){
  const pose=gripPose(id),g=mesh.geometry,p=g.attributes.position.clone();
  const {hinges,sections}=mesh.userData;
  const paths=sections.map(rows=>rows.map(r=>new T.Vector3().fromArray(r).multiplyScalar(.0001)));
  const [index,middle,release]={
    'wine-glass-stem':[.001,.0006,-.004],
    'mug-handle':[.00135,.001,-.004],
    'pen-tripod':[0,-.0008,0],
    'bottle-neck-carry':[0,-.001,.003]
  }[id];
  const angles=Object.values(pose.fingers).map(({mcp,pip,dip})=>
    [mcp,pip,dip].map(angle=>T.MathUtils.degToRad(angle)*gain));
  const shift=new T.Vector3(...thumbShift),q=new T.Vector3(),v=q.clone(),mean=v.clone();
  const ramp=T.MathUtils.smoothstep;
  // Blend by proximity to the five scanned centre lines. Avoid hard
  // partitions across a welded web or along the side of a bent finger.
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    if(v.y>-.013)continue;
    mean.set(0,0,0);
    let total=0;
    for(const [d,path] of paths.entries()){
      let distance=Infinity;
      for(const point of path)distance=Math.min(distance,v.distanceToSquared(point));
      const w=Math.exp(-distance/.000036);
      q.copy(v);
      if(d){
        hinges(q,d-1,...angles[d-1].map(angle=>angle*(d===4?.39:1)));
        // Roll the supporting little finger clear of the shaft and
        // seat the active pads with a continuous blend across the web.
        const pad=d===4?release:d===1?index:d===2?middle:0;
        q.x+=pad*ramp(-v.y,.036,.055);
      }
      else q.addScaledVector(shift,ramp(-q.y,.018,.048));
      mean.addScaledVector(q,w);
      total+=w;
    }
    if(total>0)v.lerp(mean.divideScalar(total),ramp(-v.y,.013,.034));
    p.setXYZ(i,v.x,v.y,v.z);
  }
  const shape=new T.BufferGeometry().setIndex(g.index).setAttribute('position',p);
  shape.computeVertexNormals();
  g.morphAttributes.position.push(p);
  g.morphAttributes.normal.push(shape.attributes.normal);
  mesh.morphTargetInfluences.push(0);
}

function placeProp(rig,[side,id,build,x,y,scale,gain,shift]){
  const hand=rig['hand'+side],mesh=hand.getObjectByName(side==='R'?'Right hand':'Left hand');
  gripTarget(mesh,id,gain,shift);
  const prop=build();
  prop.scale.setScalar(scale);
  prop.rotation.x=Math.PI/2;
  prop.position.set(x,y,id==='bottle-neck-carry'?-.061:0);
  prop.visible=false;
  hand.add(prop);
  return {hand,mesh,prop,side};
}

function upright(rig,{hand,mesh,side}){
  const arm=rig['upperArm'+side],fore=rig['forearm'+side];
  arm.rotation.z=side==='R'?-.16:.16;
  arm.rotation.x=-.12;
  fore.rotation.x=-1.34;
  fore.updateWorldMatrix(true,false);
  hand.quaternion.copy(fore.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2));
  const weights=mesh.morphTargetInfluences;
  weights.fill(0);
  weights[weights.length-1]=1;
}

// Only an explicit Idle selection owns props. A pause inside Sequence
// must never replace a gesture or pop a glass into a running hand.
export function attachHeroHolds(track){
  const select=track.userData.selectAction;
  track.children[0].userData.bindHolds(rig=>{
    const items=holds[rig.name].map(spec=>placeProp(rig,spec));
    const hold=()=>items.forEach(item=>upright(rig,item));
    track.userData.selectAction=mode=>{
      const active=mode==='Idle';
      rig.idleHold=active?hold:null;
      for(const {prop,mesh} of items){
        prop.visible=active;
        const weights=mesh.morphTargetInfluences;
        weights[weights.length-1]=0;
      }
      select(mode);
    };
  });
}
