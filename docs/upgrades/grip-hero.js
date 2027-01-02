// Human Idle studies. Vessel profiles adapted from Sip-Stack #210.
// Local Z follows the row of knuckles, +X points into the right palm.
import * as T from 'three';
import {heroFits} from './grip-poses.js';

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

const holds={
  sippy:[
    {side:'R',build:wineGlass,...heroFits['wine-glass-stem']},
    {side:'L',build:pen,...heroFits['pen-tripod']}
  ],
  roma:[
    {side:'R',build:mug,...heroFits['mug-handle']},
    {side:'L',build:bottle,...heroFits['bottle-neck-carry']}
  ]
};

// The left scan is already flexed. Reconstruct each link from its bind
// direction so the authored angle doesn't get added to the scan's curl.
function chain(path,angles){
  const at=path[0].clone();
  let angle=0;
  return [0,4,6].map((k,i)=>{
    const start=path[k],end=path[i ? k+2 : 4];
    const dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy);
    angle+=T.MathUtils.degToRad(angles[i]);
    const turn=angle-Math.atan2(dx,dy);
    const link={start,target:at.clone(),x:dx/length,y:dy/length,
      from:[-6,-4,-3][i],to:[7,4,3][i],
      c:Math.cos(turn),s:Math.sin(turn)};
    at.x+=length*Math.sin(angle);
    at.y+=length*Math.cos(angle);
    return link;
  });
}

function gripTarget(mesh,{side,curl,thumb}){
  const g=mesh.geometry,p=g.attributes.position.clone(),sign=side==='R'?1:-1;
  const paths=mesh.userData.sections.map(rows=>rows.map(([x,y,z])=>new T.Vector3(sign*x,-y,z).multiplyScalar(.1)));
  const fingers=curl.map((angles,i)=>chain(paths[i+1],angles));
  const shift=new T.Vector3(...thumb),v=new T.Vector3(),posed=v.clone(),mean=v.clone();
  const ramp=T.MathUtils.smoothstep;
  for(let i=0;i<p.count;i++){
    v.set(sign*p.getX(i),-p.getY(i),p.getZ(i)).multiplyScalar(1000);
    if(v.y<=13)continue;
    mean.setScalar(0);
    let total=0,thumbDistance=Infinity,fingerDistance=Infinity;
    for(const [d,path] of paths.entries()){
      let distance=Infinity;
      for(const point of path)distance=Math.min(distance,v.distanceToSquared(point));
      if(d===0)thumbDistance=Math.sqrt(distance);
      else fingerDistance=Math.min(fingerDistance,Math.sqrt(distance));
      const w=Math.exp(-distance/16);
      if(!w)continue;
      posed.copy(v);
      if(d)for(const link of fingers[d-1]){
        const {start,target,x,y,c,s}=link;
        const u=v.x-start.x,t=v.y-start.y;
        const blend=ramp(u*x+t*y,link.from,link.to);
        posed.x+=blend*(target.x+c*u+s*t-posed.x);
        posed.y+=blend*(target.y-s*u+c*t-posed.y);
      }
      mean.addScaledVector(posed,w);
      total+=w;
    }
    if(!total)continue;
    // The first web is continuous with both the thumb and the index.
    // Spread opposition across that saddle without pulling the heel or
    // creating a sharp crease where the two nearest centre lines swap.
    const opposition=ramp(fingerDistance-thumbDistance,-10,11)
      *(1-ramp(thumbDistance,8,24))*ramp(v.y,17,48);
    mean.divideScalar(total).addScaledVector(shift,opposition);
    p.setXYZ(i,sign*mean.x/1000,-mean.y/1000,mean.z/1000);
  }
  const shape=new T.BufferGeometry().setIndex(g.index).setAttribute('position',p);
  shape.computeVertexNormals();
  g.morphAttributes.position.push(p);
  g.morphAttributes.normal.push(shape.attributes.normal);
  mesh.morphTargetInfluences.push(0);
}

function placeProp(rig,spec){
  const {side,build,scale,origin:[x,y,z],tilt:[a,b]}=spec;
  const hand=rig['hand'+side],mesh=hand.getObjectByName(side==='R'?'Right hand':'Left hand');
  gripTarget(mesh,spec);
  const prop=build(),sign=side==='R'?1:-1;
  const across=new T.Vector3(Math.cos(a),0,-sign*Math.sin(a));
  const shaft=new T.Vector3(sign*Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b));
  prop.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across,shaft,across.clone().cross(shaft)));
  prop.scale.setScalar(scale);
  prop.position.set(sign*x,-y,0).addScaledVector(shaft,z).multiplyScalar(.001);
  prop.visible=false;
  hand.add(prop);
  return {hand,mesh,prop,side,level:prop.quaternion.clone().invert()};
}

function upright(rig,{hand,mesh,side,level}){
  const arm=rig['upperArm'+side],fore=rig['forearm'+side];
  arm.rotation.z=side==='R'?-.16:.16;
  arm.rotation.x=-.12;
  fore.rotation.x=-1.34;
  fore.updateWorldMatrix(true,false);
  hand.quaternion.copy(fore.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(level);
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
