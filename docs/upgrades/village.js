import {villageChain} from './village-collar.js';
import {applyVillageHatHair} from './village-hat-hair.js';
import {fitVillageProportions} from './village-proportions.js';
import {carryWalk} from './village-walk.js';
import {terraceMotion,harborPose} from './village-harbor.js';
import * as T from 'three';
import {freeFingers} from './village-fingers.js';
import { sculptHands, wrapHandle, railSlide } from './village-hands.js';
import { feelStaves, rowBoat, fitSeat } from './village-craft.js';
import { punchDown } from './village-vat.js';
import { villageModel } from '../people/village-live.js';
import { tailorVillage } from './village-tailoring.js';
import { portrait, conversation } from './village-portrait.js';
import { harvest, reach, levelWine, fitHandles } from './village-contact.js';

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
      // Recess the post under the inner edge so fingers can slide past.
      post.scale.set(.006,.9*motion.unit,.006);
      post.position.copy(rail.position);
      post.position.x-=f.dz*f.side*.0075;
      post.position.y -= post.scale.y*.5;
    }
  };
}

// Move the grip point to the space enclosed by the fingers. The original
// socket lies inside the palm, so handles would visibly pass through it.
function hands(worker,name) {
  const {rig,palms}=worker;
  const {sides,bones}=rig;
  const slim=/taster/.test(name), handsOn=/cooper|stair-walker/.test(name);
  for(const [i,side] of sides.entries()) {
    if(handsOn) continue;
    if(slim) palms[i].position.set(-side.s*.033,-.084,-.006);
    else if(name==='porter'||(worker.harvest && !i)) palms[i].position.set(-side.s*.032,-.079,.008);
    else palms[i].position.set(-side.s*.03,-.078,.008);
  }
  const joints=worker.harvest && sides[1].fingers.flat();
  const relaxed=joints?.map(()=>new T.Quaternion());
  rig.curl=(i,amount)=>{
    const {s,fingers}=sides[i];
    const grip=amount>.8, change=grip ? 0 : 1;
    const harvest=worker.harvest && i===1;
    const f=harvest ? Math.min(.37,amount) : grip ? (handsOn ? .49 : slim ? .94 : .85) : amount;
    // Resting fingers fold successively towards the heel of the palm.
    // The thumb opposes the index before the distal phalanx flexes.
    for(let digit=0;digit<4;digit++) {
      const [mcp,pip,dip]=fingers[digit];
      const bend=f*(.94+.072*digit);
      const spread=change*(digit-1.5)*(.069-.13*f);
      bones[mcp].rotation.set(spread,0,-s*.99*bend);
      bones[pip].rotation.set(0,0,-s*1.28*bend);
      bones[dip].rotation.set(0,0,-s*.78*bend);
    }
    const [base,mid,tip]=fingers[4];
    // Bring the base toward the index, then let the thumb tip follow
    // without folding through the middle finger during a pinch.
    bones[base].rotation.set(.015+.43*f,-s*(.16+.19*f),-s*(.05+.37*f));
    bones[mid].rotation.set(.12+.074*f,-s*.26*f,-s*.075*f);
    bones[tip].rotation.set(.05+.18*f,-s*.18*f,-s*.15*f);
    if(harvest && amount>.37) {
      // Make room for a cluster between the thumb and the curling pads.
      const grasp=T.MathUtils.smoothstep(amount,.37,.777);
      for(const [j,id] of joints.entries()) relaxed[j].copy(bones[id].quaternion);
      wrapHandle(rig,1,true,.1);
      for(const [j,id] of joints.entries()) bones[id].quaternion.slerp(relaxed[j],1-grasp);
    }
  };
}

function performance(root,row,paired=false) {
  const {worker} = root.userData;
  worker.tiers[0][0].userData.villageImage=row.image;
  delete root.userData.worker;
  const rig = worker.rig;
  const {bones,hip,chest,spine,head,sides} = rig;
  const phase = row.name.length*1.236;
  const name=row.image.split('cast-')[1].split('.')[0];
  const guest=rig.style==='scarf';
  const carrier=name==='porter'||worker.harvest;
  hands(worker,name);
  fitHandles(worker,name);
  reach(worker);
  if(worker.motion?.tread) railSlide(worker);
  if(worker.harvest) {
    harvest(worker);
    root.userData.upgradeAction='Pick from the vine and drop into the basket';
  }
  tailorVillage(worker,row);
  sculptHands(worker);
  // Finish topology-sensitive glove and palm work in the authored bind first.
  fitVillageProportions(worker);
  const articulate=freeFingers(worker,name);
  const animateFace=portrait(worker,row,paired);
  if(['harvester','cellar-worker','oarsman','pier-hand'].includes(name)) applyVillageHatHair(root);
  const animateWine=worker.wine && levelWine(worker.wine);
  // Set the sitting bones slightly aft of the thwart centre. At the end
  // of the pull the handles should finish just in front of the hips.
  if(name==='oarsman') {
    worker.g.position.x-=.041;
    rowBoat(worker);
  }
  const inspect=name==='cooper' && feelStaves(worker);
  const harbor=name==='terrace-taster'||name==='pier-hand';
  const motion=worker.rake ? punchDown(worker) : harbor&&worker.wine ?
    terraceMotion(worker,root.userData.animate) : root.userData.animate;
  const chain=villageChain(rig);
  if(worker.rake) root.userData.upgradeAction='Punch down the floating grape skins';
  root.userData.animate=t=>{
    // Linger at either end of the stave sweep. Move the sockets, wrists
    // and pads on the same clock, leaving breathing and blinks independent.
    const sweep=inspect ? t+.42*Math.sin(2*(1.34*t+.35))/2.68 : t;
    chain.reset();
    motion(sweep);
    if(inspect) inspect(sweep);
    if(carrier) {
      const load=rig.studioWalk.lift*Math.sin(rig.studioWalk.cycle*2*Math.PI);
      wrapHandle(rig,0,!!worker.harvest,.5+.5*load);
      if(!worker.harvest) wrapHandle(rig,1,false,.5-.5*load);
    }
    articulate?.(t);
    if(!paired) animateFace(t);
    chain.pose();
    animateWine?.();
  };
  fieldWatch(rig);
  if (worker.motion?.tread) stairStudy(root,worker);

  const upcoming=new T.Vector3(),next=new T.Vector3();
  // Work *before* the plant and grasp solvers. Their fixed targets stay
  // authoritative while the ribcage and pelvis share the effort.
  if (!worker.rake) rig.studioPose = (time,action,work,sway,walking,stairs) => {
    if(worker.motion?.tread) {
      // Release the tread gaze and shoulder restraint as the hand leaves
      // the rail. Otherwise the landing resets the head in a single frame.
      const contact=worker.motion.contact;
      bones[spine].rotation.x*=contact;
      const angle=bones[head].rotation;
      const path=worker.motion,step=path.step+2.3;
      path.point(Math.floor(step),upcoming);
      path.point(Math.floor(step)+1,next);
      upcoming.lerp(next,step%1).sub(worker.g.position);
      const turn=Math.atan2(upcoming.x,upcoming.z)-path.yaw;
      angle.x=.055+contact*(path.direction<0?.43:.29);
      angle.y=.33*Math.sin(turn)+.032*Math.cos(time*.57);
      for(const {arm,s} of sides) bones[arm].rotation.x=-s*(.31-.13*contact)*Math.cos(Math.PI*worker.motion.step);
    }
    const glance = Math.tanh(2.4*Math.sin(time*.84+phase));
    const speaking = action==='talk', sorting = action==='inspect' || action==='pick';
    const rowing = action==='row', loaded = action==='carry', tasting = action==='taste';
    if(inspect) {
      // Feel the grain with both hands. Shift the weight into the hand
      // reaching farther and lower the eyes onto the next stave.
      const slide=1.34*time+.35, pressure=Math.cos(slide);
      const follow=Math.tanh(2.1*Math.sin(slide));
      bones[hip].position.x=.025*Math.sin(slide-.09);
      bones[hip].position.y-=.021+.006*pressure;
      bones[hip].position.z=.021;
      bones[spine].rotation.x=.229+.028*pressure;
      bones[chest].rotation.set(.071,-.052*follow,-.024*follow);
      bones[head].rotation.set(.327-.023*pressure,.23*follow,.024*follow);
      for(const [i,{hand,s}] of sides.entries()) {
        // Ease the wrist back to leave room for the fingertip arch.
        const extension=.307-.024*Math.cos(1.34*time+.7*i);
        bones[hand].rotation.set(-.269+.018*Math.sin(slide+i*.7),-s*(1.20+.042*pressure),s*extension);
      }
      return;
    }
    if(rowing) {
      // The lock sends the handle aft during the drive. Lead it with
      // the back, keep the hips on the seat and let the eyes stay level.
      const stroke=worker.stroke.phase;
      // Send the hands away before folding forward. Both oars load
      // together, so only a small steering turn remains under pressure.
      const recovery=T.MathUtils.smoothstep(-Math.cos(stroke),0,.7);
      const pull=Math.sin(stroke+.22-.31*recovery);
      const pitch=-.07-.245*pull;
      bones[hip].position.set(.004*glance,.873,0);
      bones[hip].rotation.set(.23*pitch,.013*glance,.012*sway);
      bones[spine].rotation.x=.59*pitch;
      bones[chest].rotation.set(.18*pitch+.022*Math.cos(stroke),-(.012+.022*recovery)*glance,-.012*sway);
      bones[head].rotation.x=.055-.75*pitch;
      // Look across the water on alternate sides during recovery.
      // The eyes lead the neck into the turn and return to the horizon.
      const look=t=>Math.tanh(4*Math.sin(t/3-.23))*T.MathUtils.smoothstep(-Math.cos(2*t/3),.77,.997);
      bones[head].rotation.y=.086*glance+.46*look(time);
      worker.courseGlance=look(time+.094);
      return;
    }
    if(harbor)return harborPose(worker,time,conversation(time,guest),sway);
    const line=speaking && conversation(time,guest);
    const toward=guest?1:-1;
    const effort = sorting ? work : 0;
    const shift = walking ? .012*sway : speaking ?
      .015*glance + toward*(.016*line.point-.012*line.nod) : .019*glance - .012*effort;
    bones[hip].position.x += shift;
    bones[hip].position.y -= .024*Math.max(0,effort);
    bones[spine].rotation.x += loaded ? .024 : .065*effort;
    if (loaded) bones[head].rotation.x += .082*(1+glance);
    if(worker.harvest) {
      const {reach=0,drop=0}=rig.studioWalk;
      bones[spine].rotation.x+=reach*.108;
      bones[chest].rotation.y+=reach*(.094-.21*drop);
      bones[head].rotation.y+=reach*(.27-.43*drop);
      bones[head].rotation.x+=reach*(.20+.16*drop);
    }
    bones[chest].rotation.y += sorting ? -.13*work : speaking ?
      toward*(.091+.065*line.point)+.025*glance : -.047*sway;
    bones[chest].rotation.z += -1.62*shift + (speaking ? .035*work : .011);
    bones[head].rotation.z -= bones[chest].rotation.z*.76;
    if (speaking) {
      bones[spine].rotation.x=.024*line.speak+.055*line.nod-.032*line.smile;
      bones[head].rotation.x=.117*line.nod-.045*line.smile+.024*Math.sin(6.1*time)*line.speak;
      bones[head].rotation.y=toward*(.19+.051*glance);
      bones[head].rotation.z+=toward*(.056*line.smile+.025*line.point);
      // The shorter guest lifts her chin. The taller neighbour meets her
      // eye line while listening, then glances down to make a point.
      // The eyes arrive first. Only then turn toward the other guest’s
      // leading hand. Let the chest rise before taking the next turn.
      bones[head].rotation.x+=-.13*toward+.04*line.point+.125*line.follow-.032*line.inhale;
      bones[head].rotation.y+=toward*(.055-.10*line.point-.137*line.follow);
      bones[head].rotation.z+=toward*(.041*line.acknowledge-.023*line.follow);
      bones[hip].position.y+=.0031*line.inhale;
      bones[chest].rotation.x-=.021*line.inhale;
      bones[spine].rotation.x+=.033*line.follow+.032*line.receive;
      bones[head].rotation.x+=.084*line.receive;
    } else if (!worker.motion?.tread && !stairs) {
      bones[head].rotation.y += .05*glance;
      bones[head].rotation.x += tasting ? .15*Math.cos(time*1.23)
        : sorting ? .082*work : .019*Math.cos(time*1.8);
    }
    for (const [i,{arm,elbow,hand,s}] of sides.entries()) {
      if (speaking) {
        const lead=guest?i===0:i===1;
        const gesture=lead?line.point:.27*line.speak;
        const elbowBeat=lead ? conversation(time-.09,guest).point : gesture;
        const lift=lead?line.speak:0;
        bones[arm].rotation.set(-.036-.44*gesture+.045*s*sway,
          -s*.15*gesture, s*(.055+.14*gesture));
        bones[elbow].rotation.x=-.235-.47*lift-.51*elbowBeat;
        bones[hand].rotation.set(-.04-.108*elbowBeat,s*(.17+.97*elbowBeat),
          s*(.06+.12*elbowBeat));
        if(lead) {
          // Lift into view just before speaking. The wrist stays soft
          // until the index or open palm completes the gesture.
          bones[arm].rotation.x-=.071*line.inhale;
          bones[elbow].rotation.x-=.26*line.inhale;
          bones[hand].rotation.y+=s*.16*line.inhale;
          const turn=guest?line.point:line.emphasize;
          bones[hand].rotation.y+=s*(guest?.13:-.22)*turn;
        }
      } else {
        bones[arm].rotation.z+=s*.036;
        bones[elbow].rotation.x-=walking && !loaded ? .12+.08*s*sway : .045;
        bones[hand].rotation.z+=s*.052;
        rig.curl(i,.26+.073*s*sway);
      }
    }
  };
  if(paired || name==='oarsman') {
    // Keep cloth simulation running, but leave the directed weight shift
    // intact. Rewinding clears the crowd balance spring mid-gesture.
    const simulate=worker.dynamics.pose;
    const center=new T.Vector3();
    const joints=[bones[hip],bones[chest],bones[head]];
    const angles=joints.map(()=>new T.Quaternion());
    worker.dynamics.pose=(t,action)=>{
      center.copy(bones[hip].position);
      joints.forEach((joint,i)=>angles[i].copy(joint.quaternion));
      simulate(t,action);
      bones[hip].position.copy(center);
      joints.forEach((joint,i)=>joint.quaternion.copy(angles[i]));
    };
  }
  if(carrier) carryWalk(worker);
  root.userData.animate(0);
  if(name==='oarsman') fitSeat(worker);
  return {animateFace,head:bones[head],gesture:worker.wine?.liquid.parent??bones[sides[guest?0:1].fingers[0][0]]};
}

// Build the other study directly to avoid recursively pairing studies.
// The siblings have independent motion and garment state but share time.
export function villageStudy(root,row) {
  const harbor=/cast-(pier-hand|terrace-taster)\./.test(row.image);
  const paired=harbor||/cast-(cantina-guest|talk)\./.test(row.image);
  const subject=performance(root,row,paired);
  if(!paired) return;
  const guest=/cantina-guest|terrace-taster/.test(row.image);
  const side=guest ? -1:1;
  const otherRow=harbor?{
    ...row, name:guest?'Pier hand':'Terrace taster',
    image:'portraits/cast-'+(guest?'pier-hand':'terrace-taster')+'.webp'
  }:{
    ...row, name:guest?'Cantina neighbors':'Cantina guest',
    image:'portraits/cast-'+(guest?'talk':'cantina-guest')+'.webp'
  };
  const opposite=villageModel(otherRow,true);
  const partner=performance(opposite,otherRow,true);
  const primary=new T.Group();
  primary.add(...root.children);
  root.add(primary,opposite);
  for(const [actor,s] of [[primary,side],[opposite,-side]]) {
    actor.position.x=s*.37;
    actor.rotation.y=-s*(harbor?1.009:.94);
  }
  const own=root.userData.animate;
  root.userData.duetSide=side;
  root.userData.portraitEyes=out=>subject.head.localToWorld(out.set(0,.113,.083));
  root.userData.upgradeAction=harbor?'Taste and discuss the wine':'Cantina conversation';
  root.userData.animate=t=>{
    own(t);
    opposite.userData.animate(t);
    // Solve gaze after both body poses, including the listener’s nod.
    subject.animateFace(t,partner.head,partner.gesture);
    partner.animateFace(t,subject.head,subject.gesture);
  };
  root.userData.animate(0);
}
