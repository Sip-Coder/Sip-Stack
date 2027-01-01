import * as T from 'three';
import {dispose} from '../people/models.js';
import {herd} from './campus-herd.js';
import {waterfowl} from './campus-waterfowl.js';
import {pollinator} from './campus-pollinators.js';
import {swallow} from './campus-fauna.js';
import {campusRiver} from './campus-river.js';
import {lagotto} from './garden-lagotto.js';
import {gardenInsect} from './garden-insects.js';
import {troutPortrait} from './garden-trout.js';
import {gardenBird} from './garden-birds.js';

import {coat} from './equip-coat.js';
import {animalFooting} from './equip-animal-motion.js';

const {sin,cos,PI} = Math;
const pulse = x => Math.max(0,cos(x)) ** 12;

// Equip stores independent transforms in model space. Rotate a set of
// related parts about a landmark on the first part, given in bind space.
// This keeps eyes, ears and markings registered when the skull turns.
function hinge(bones, indices, x,y,z) {
  const parts = indices.map(i => bones[i]);
  const [anchor] = parts;
  const pivot = new T.Vector3(), q = new T.Quaternion(), angles = new T.Euler();
  return (pitch,yaw,roll) => {
    pivot.set(x,y,z).multiply(anchor.scale).applyQuaternion(anchor.quaternion).add(anchor.position);
    q.setFromEuler(angles.set(pitch,yaw,roll));
    for (const part of parts) {
      part.position.sub(pivot).applyQuaternion(q).add(pivot);
      part.quaternion.premultiply(q);
    }
  };
}

function equip(root,id) {
  const surface=coat(root,id), motion=equipGesture(root,id), step=animalFooting(root,id);
  return t=>{motion(t);step?.(t);surface(t);};
}

function equipGesture(root,id) {
  const b = root.skeleton.bones;
  if (id < 3) {
    const butterfly = id === 2;
    const bank = butterfly ? 5 : id ? 3 : 2;
    // The primaries trail the armwing. Rotate the entire pair at the
    // shoulder before adding the wrist sweep, and steer with the tail.
    const wings = [-1,1].map((side,i) => {
      const j = 1 + i * (butterfly ? 2 : 3);
      const flap = hinge(b,[j,j+1],side*(butterfly ? .003 : .011),.004,0);
      const tip = hinge(b,[j+1],side*(butterfly ? .004 : .085),.005,0);
      const tail = !butterfly && hinge(b,[j+2],0,.002,-.051);
      return (t,turn) => {
        const beat = t * (butterfly ? 20 : id ? 14 : 6);
        flap(.06*cos(beat),0,side*.14*sin(beat) + turn*.06);
        tip(.08*sin(beat),side*.105*cos(beat-.57),side*.095*sin(beat-.8));
        if (tail) tail(.12*cos(t*bank),turn*.21,0);
      };
    });
    return t => {
      const turn = sin(bank*t);
      root.rotation.set(.084*cos(bank*t),.09*turn,-.16*turn);
      for (const wing of wings) wing(t,turn);
    };
  }
  if (id < 5) {
    const head = hinge(b,[1],0,.13,.036), tail = hinge(b,[2],0,.123,-.076);
    return t => {
      const turn = .32 * sin(3*t) + .16 * cos(7*t+id);
      head(-.095 * pulse(4*t),turn,-.17*sin(3*t));
      tail(.21 * sin(6*t),-.4*turn,0);
    };
  }
  if (id === 5) {
    const head = hinge(b,[2,3,4,5,12],0,.255,.205);
    const ear = hinge(b,[5],-.05,.334,.226);
    const tail = hinge(b,[24,23,22,21,20,19],0,.26,-.217);
    const tip = hinge(b,[21,20,19],0,.26,-.395);
    return t => {
      head(-.087*pulse(3*t),.22*sin(2*t),.078*sin(3*t));
      ear(-.32*pulse(5*t),0,.13*cos(3*t));
      tail(.18*sin(2*t),-.18*cos(2*t),0);
      tip(.15*sin(4*t-.77),.28*cos(3*t-.95),0);
    };
  }
  if (id === 6) {
    const head = hinge(b,[14,15,16,17,18,19,20,21],0,1.27,1.28);
    const jaw = hinge(b,[17],0,1.16,1.39);
    const ear = hinge(b,[20,21],.125,1.34,1.29);
    const tail = hinge(b,[22,23],0,1.357,-.882);
    return t => {
      head(-.08*pulse(3*t),.105*sin(3*t),.061*cos(4*t));
      jaw(.034+.032*sin(14*t),.045*cos(14*t),0);
      ear(.095*cos(7*t),.27*pulse(5*t),.33*pulse(8*t));
      tail(0,0,.22*cos(6*t));
    };
  }
  if (id < 9) {
    const head = hinge(b,[2,3,4,5,6,9],0,.20,.09);
    const a = hinge(b,[6],-.03,.27,.084), c = hinge(b,[9],.03,.27,.084);
    const nose = hinge(b,[5],0,.21,.212);
    return t => {
      head(-.088*pulse(4*t),.198*sin(2*t),.055*cos(3*t));
      a(.22*pulse(6*t),0,.13+.09*cos(5*t));
      c(-.18*pulse(5*t),0,-.1-.13*cos(4*t));
      nose(.24*sin(29*t),0,0);
    };
  }
  const neck = hinge(b,[1,2],0,.118,.107), tail = hinge(b,[3],0,.13,-.195);
  return t => {
    root.rotation.set(.035*sin(8*t),.11*sin(3*t),.062*cos(8*t));
    neck(-.084*pulse(4*t),.26*cos(3*t+.41),0);
    tail(.127*sin(7*t),.21*cos(12*t),0);
  };
}

// Release only the second actor's outgoing geometry. Some of the
// smaller campus studies retain the bind pose or original wing paint.
function clearStudy(root) {
  for (const part of root.children) dispose(part);
  root.clear();
}

function performance(root,row) {
  const {name,tab}=row;
  if (tab==='Sip Equip') {
    const {animate,duration}=root.userData;
    const id=Number(row.image.match(/fauna-(\d+)/)[1]);
    const adjust=equip(root,id);
    // The rust songbird and grey rabbit reuse the other colourways'
    // feeding tracks. Vary their pauses without moving the loop seam
    // between the recorded bones and the procedural eyes, ears and feet.
    const offset=id===4?.23:id===8?.37:0;
    return (t,dt)=>{
      if(offset)t+=duration*(offset+.021*sin(t*2*PI/duration));
      animate(t,dt);
      adjust(t*2*PI/duration);
    };
  }
  if (tab==='Astra' || tab==='Village') {
    if (tab==='Village' && root.userData.action==='Flight and perching')
      return gardenBird(root,name);
    clearStudy(root);
    if (name==='Lagotto') return lagotto(root);
    if (name==='Trout') return troutPortrait(root);
    if (name==='Barn swallow') return gardenBird(root,name);
    return gardenInsect(root,name);
  }
  const id=Number(row.image.match(/-w(\d+)/)[1]);
  if(id<8)return herd(root,root.children[0],id);
  if(id>=19)return pollinator(root,id);
  if(id>=14)return campusRiver(root,id);
  clearStudy(root);
  return id===13 ? swallow(root) : waterfowl(root,id);
}

export function naturalMotion(root,row) {
  const pose=performance(root,row);
  // The academy reuses the Uni studies. Stagger their clocks without
  // changing gait periods, even when the viewer seeks directly to a pose.
  const offset=row.tab==='Sip Academy'
    ? 1.37+(Number(row.image.match(/-w(\d+)/)[1])*2.71)%7 : 0;
  root.userData.animate=offset ? (t,dt)=>pose(t+offset,dt) : pose;
  root.userData.animate(0,0);
  root.updateMatrixWorld(true);
  return root;
}
