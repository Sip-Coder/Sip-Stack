import * as T from 'three';
import { tailorVillage } from './village-tailoring.js';

// The watch and its winding crown follow the forearm, leaving the wrist
// independent. The dial sits on the back of the arm, opposite the palm.
function fieldWatch({bones, sides}) {
  const {elbow,hand,s} = sides[1];
  const band = new T.Group();
  const axis = bones[hand].position.clone();
  band.position.copy(axis).multiplyScalar(.82);
  band.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),axis.normalize());
  bones[elbow].add(band);
  const leather = new T.MeshStandardMaterial({color:0x643e29,roughness:.73});
  leather.userData.surfaceDetail = {kind:'leather'};
  const brass = new T.MeshStandardMaterial({color:0xe7b978,roughness:.34,metalness:.69});
  const dial = new T.MeshStandardMaterial({color:0x193933,roughness:.46,metalness:.37});
  function part(geometry, material, x, y=0, z=0) {
    const m = new T.Mesh(geometry,material);
    m.position.set(x,y,z);
    band.add(m);
    return m;
  }
  part(new T.CylinderGeometry(.036,.034,.023,20),leather,0);
  for (const i of [-1,1])
    part(new T.CylinderGeometry(.0356+.0008*i,.0356+.0008*i,.0015,20),brass,0,.008*i);
  part(new T.CylinderGeometry(.019,.019,.008,24),brass,.035*s).rotation.z = Math.PI/2;
  part(new T.CylinderGeometry(.016,.016,.002,24),dial,.039*s).rotation.z = Math.PI/2;
  part(new T.BoxGeometry(.001,.013,.0016),brass,.0406*s,.006);
  part(new T.BoxGeometry(.001,.0016,.011),brass,.0406*s,0,.005);
  part(new T.CylinderGeometry(.003,.003,.004,8),brass,.035*s,0,.02).rotation.x = Math.PI/2;
}

// Show the working stretch of the flight so the hand and feet have visible
// contacts without putting a building between the viewer and the walker.
function stairStudy(root, worker) {
  const advance = root.userData.animate;
  const motion = worker.motion;
  const stone = new T.BoxGeometry();
  const metal = new T.CylinderGeometry(1,1,1,16);
  const up = new T.Vector3(0,1,0), slope = new T.Vector3();
  const parts = Array.from({length:6}, () => {
    const step = new T.Mesh(stone,new T.MeshStandardMaterial({
      color:0xaa9984,roughness:.87,transparent:true
    }));
    const rail = new T.Mesh(metal,new T.MeshStandardMaterial({
      color:0xb7834a,roughness:.43,metalness:.42,transparent:true
    }));
    const post = new T.Mesh(metal,rail.material);
    root.add(step,rail,post);
    return {step,rail,post};
  });
  root.userData.animate = t => {
    advance(t);
    for (let i=0; i<parts.length; i++) {
      const {step,rail,post} = parts[i];
      const n = Math.floor(motion.step) + i - 2;
      const tread = motion.tread(n);
      step.visible = rail.visible = post.visible = !!tread;
      if (!tread) continue;
      const f = tread.flight;
      const index = tread.index-1;
      const fade = 1-T.MathUtils.smoothstep(Math.abs(n-motion.step),1.35,3);
      step.material.opacity = .63*fade;
      rail.material.opacity = fade;
      motion.point(n,step.position);
      step.position.y -= .014;
      step.scale.set(f.width,.028,f.pitch*.94);
      slope.subVectors(f.railEnd,f.railStart).divideScalar(f.treads.length);
      rail.position.copy(f.railStart).addScaledVector(slope,index+.5);
      rail.scale.set(f.railRadius,slope.length()+.0001,f.railRadius);
      rail.quaternion.setFromUnitVectors(up,slope.normalize());
      post.visible = index % 2 === 0;
      post.scale.set(.01,.9*motion.unit,.01);
      post.position.copy(rail.position);
      post.position.y -= post.scale.y*.5;
    }
  };
}

function rakeHead(shaft) {
  const iron = new T.MeshStandardMaterial({color:0xa99d85,metalness:.6,roughness:.4});
  const bar = new T.Mesh(new T.BoxGeometry(.34,.034,.033),iron);
  bar.position.y = -.46;
  shaft.add(bar);
  const tooth = new T.BoxGeometry(.013,.076,.014);
  for (let i=-4; i<=4; i++) {
    const tine = new T.Mesh(tooth,iron);
    tine.position.set(i*.039,-.043,.012);
    tine.rotation.x = -.27;
    bar.add(tine);
  }
}

export function villageStudy(root,row) {
  const {worker} = root.userData;
  delete root.userData.worker;
  const rig = worker.rig;
  const {bones,hip,chest,spine,head,sides} = rig;
  const phase = row.name.length*1.236;
  tailorVillage(worker,row);
  fieldWatch(rig);
  if (worker.motion?.tread) stairStudy(root,worker);
  const dock = row.image.endsWith('cast-pier-hand.webp');
  if (worker.rake) rakeHead(worker.rake);
  // Work *before* the plant and grasp solvers. Their fixed targets stay
  // authoritative while the ribcage and pelvis share the effort.
  rig.studioPose = (time,action,work,sway,walking,stairs) => {
    const glance = Math.tanh(2.4*Math.sin(time*.84+phase));
    const speaking = action==='talk', sorting = action==='inspect' || action==='pick';
    const rowing = action==='row', loaded = action==='carry', tasting = action==='taste';
    const effort = worker.rake ? .5+.5*Math.cos(time*1.65-.3)
      : sorting ? work : rowing ? Math.sin(time*2-.42) : 0;
    const shift = walking ? .012*sway : .019*glance - .012*effort;
    bones[hip].position.x += shift;
    bones[hip].position.y -= .024*Math.max(0,effort);
    bones[spine].rotation.x += loaded ? .024 : .065*effort;
    if (loaded) bones[head].rotation.x += .082*(1+glance);
    if (worker.rake) {
      bones[spine].rotation.x = .105 + .144*effort;
      bones[hip].position.z -= .035*effort;
    }
    bones[chest].rotation.y += sorting ? -.13*work : speaking ? .13*glance : -.047*sway;
    bones[chest].rotation.z += -1.62*shift + (speaking ? .035*work : .011);
    bones[head].rotation.z -= bones[chest].rotation.z*.76;
    if (!stairs) {
      bones[head].rotation.y += speaking ? -.19 + .15*glance : .05*glance;
      bones[head].rotation.x += speaking ? .075*Math.sin(3.6*time+phase)*work
        : tasting ? -.13*work : sorting ? .082*work : .019*Math.cos(time*1.8);
    }
    for (const [i,{arm,elbow,hand,s}] of sides.entries()) {
      const gesture = speaking && i;
      bones[arm].rotation.z += s*(gesture ? .11*work : .036);
      bones[elbow].rotation.x -= gesture ? .14*work : walking && !loaded ? .12+.08*s*sway : .045;
      bones[hand].rotation.z += s*(gesture ? .19*work : .052);
      if (gesture) bones[hand].rotation.y += .64*work;
      if (dock && gesture) {
        const signal = T.MathUtils.smoothstep(Math.cos(time*1.4),-.5,.58);
        bones[arm].rotation.z += .73*signal;
        bones[arm].rotation.x -= .9*signal;
        bones[hand].rotation.z += .28*signal*Math.sin(time*7);
        bones[head].rotation.y += .53*signal;
      }
      rig.curl(i,gesture ? .26-.19*work : .26+.073*s*sway);
    }
  };
  root.userData.animate(0);
}
