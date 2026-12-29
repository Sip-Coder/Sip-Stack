import * as T from 'three';
import { SCENE_M } from '../life/scale.js';
import { worker } from '../life/people.js';
import { peopleNav } from '../life/nav.js';
import { stairWalk } from '../life/stair-walk.js';
import { villageStairs } from '../life/stairs.js';
import { pickingTask, carryingTask, workRoute } from '../life/village.js';
import { cutter, tastingGlass } from '../life/harbor.js';
import { cellarRake } from '../life/tasks.js';
import { flock } from '../life/birds.js';
import { trout, insects } from '../life/wildlife.js';
import { cellar } from '../assets/sip-creek-cellar.js';
import { seeded } from '../assets/sip-creek-land.js';

const jobs = {
  harvester: [0, 'Harvester', 'Walk and pick grapes'],
  porter: [1, 'Porter', 'Carry case and return'],
  taster: [2, 'Taster', 'Taste wine'],
  'cellar-worker': [3, 'Cellar worker', 'Work the rake'],
  'stair-walker': [4, 'Stair walker', 'Climb and descend'],
  oarsman: [5, 'Oarsman', 'Row'],
  'cantina-guest': [6, 'Cantina guest', 'Conversation'],
  talk: [7, 'talk', 'Conversation'],
  'pier-hand': [7, 'Pier hand', 'Conversation'],
  'terrace-taster': [6, 'Terrace taster', 'Taste wine'],
};

function wildlife(name,upgraded) {
  const group = new T.Group();
  if (['swallow','songbird','kingfisher','gull'].includes(name)) {
    // Keep the path in scene coordinates for banking, landing and takeoff.
    const fly = flock(group, {sceneKey:'village', kind:name, count:1,
      center:[0,2,0], radii:[2,2], perch:[1,1,2]});
    const bird = group.children[0];
    group.userData.action = 'Flight and perching';
    group.userData.animate = t => {
      fly(t + 10);
      group.position.copy(bird.position).negate();
    };
  } else {
    const fish = name === 'trout';
    const update = fish ? trout(group,1,0,0,()=>0,1,'creek',.35)
      : insects(group,name,1,[0,1,0],[.1,.1,.1],'creek',upgraded);
    const matrix = new T.Matrix4();
    group.userData.action = fish ? 'Swim' : 'Flight';
    group.userData.animate = t => {
      update(t + .42, false, true);
      // Center each instance while keeping the original shader clock and roll.
      for (const mesh of group.children) {
        if (!mesh.isInstancedMesh) continue;
        mesh.getMatrixAt(0,matrix);
        mesh.setMatrixAt(0,matrix.setPosition(0,0,0));
        mesh.frustumCulled = false;
      }
    };
  }
  group.userData.animate(0);
  return group;
}

function stairs(group, actor, upgraded) {
  const nav = peopleNav(group);
  for (let i = 0; i < 4; i++) {
    nav.surface('terrace', -10, 2, -1.5-i*3, 1.5-i*3, 1.05+i*2);
  }
  // Generate the six tread and handrail profiles without displaying the hill.
  villageStairs(new T.Group(), nav);
  const step = stairWalk(group, nav, actor, upgraded);
  return t => {
    nav.begin(t);
    step(t + 1.5);
    group.position.copy(actor.g.position).negate();
  };
}

function task(name, group, actor, scene, upgraded) {
  if (name === 'stair-walker') return stairs(group, actor, upgraded);
  if (name === 'harvester' || name === 'porter') {
    const picking = name === 'harvester';
    const task = picking ? pickingTask(actor) : carryingTask(actor, upgraded ? .44 : .50);
    const length = picking ? 3.72 : 11.93;
    const clock = workRoute(length, (picking ? 1.20 : 1.18)*SCENE_M.village, picking ? 3 : .40, upgraded);
    // Settle on the same support leg at both ends, independent of frame rate.
    const stride = length / (picking ? 6 : 19);
    if (upgraded) {
      actor.rig.studioWalk = {stride:stride / actor.g.scale.y};
      if (picking) actor.harvest = task;
    }
    return t => {
      const phase = clock(t + (picking ? 6.5 : 1));
      if (upgraded) {
        const cycles = phase.distance / stride;
        // Begin with the supporting ankle under the hip. Set the trailing
        // heel down before each hold and ease it off the floor on departure.
        actor.rig.studioWalk.cycle = cycles + .23;
        const end = length * Math.round(phase.distance / length);
        actor.rig.studioWalk.lift = T.MathUtils.smoothstep(Math.abs(phase.distance - end), 0, .14*stride);
      }
      actor.g.position.z = phase.distance;
      group.position.z = -actor.g.position.z;
      if (actor.harvest?.perform) actor.harvest.perform(t,phase);
      else if (picking) task.pick(t,phase);
      // The isolated porter has no landing or receiving worker. Keep both
      // hands supporting a real case through the rest and departure.
      else task.carry(t,upgraded || phase.forward);
    };
  }
  if (name === 'taster' || name === 'terrace-taster') {
    const sip = tastingGlass(actor,scene,upgraded);
    return t => {
      actor.dynamics.load(.31,.16,1.28,.23);
      actor.pose(t,'taste');
      sip(t);
    };
  }
  if (name === 'cellar-worker') {
    const shaft = new T.Mesh(new T.CylinderGeometry(.017,.021,.92,10),
      new T.MeshStandardMaterial({color:'#785c44'}));
    if (upgraded) actor.rake = shaft;
    const rake = cellarRake(actor,shaft);
    return t => {
      actor.dynamics.load(1.1,0,1.17,.31);
      actor.pose(t,'inspect');
      rake(t);
    };
  }
  if (name === 'oarsman') {
    const boat = cutter('#f4f1ea','#914c2c');
    group.add(boat.root);
    boat.root.add(actor.g);
    actor.g.rotation.y = Math.PI / 2;
    actor.g.position.copy(boat.seat);
    actor.g.position.y -= (actor.hip.position.y - .07) * actor.g.scale.y;
    boat.root.rotation.y = -Math.PI/2;
    const grips = [boat.grips[1], boat.grips[0]];
    return t => {
      boat.stroke(t,true);
      actor.dynamics.load(2.2,0,1.1,.22);
      actor.pose(t,'row',boat.deckHeight);
      actor.grasp(grips);
    };
  }
  return t => actor.pose(t,'talk');
}

export function villageModel(row, upgraded = false) {
  const name = row.image.split('/').pop().slice(5,-5);
  if (row.kind === 'Wildlife') return wildlife(name,upgraded);
  const group = new T.Group();
  let actor, update;
  if (name === 'cooper') {
    const wood = new T.MeshStandardMaterial({color:'#a56d45',roughness:.8,vertexColors:true});
    const {cooper, touchStaves, nav} = cellar(group, wood, seeded(17), true);
    actor = cooper;
    group.userData.action = 'Inspect barrel staves';
    update = t => {
      nav.begin(t);
      actor.pose(t,'inspect',nav.floor);
      touchStaves(t);
    };
  } else {
    const [variant, job, action] = jobs[name];
    const scene = ['pier-hand','terrace-taster'].includes(name) ? 'tidelight' : 'village';
    actor = worker(group,variant,SCENE_M[scene],job,!upgraded && name === 'talk');
    group.userData.action = action;
    update = task(name,group,actor,scene,upgraded);
  }
  if (upgraded) actor.rig.portrait = {};
  actor.setLOD(0);
  if (upgraded) group.userData.worker = actor;
  group.userData.animate = t => {
    update(t);
    // Solving one grasp releases the opposite hand. Let the idle fingers
    // relax rather than holding a flat palm through a sip or a step.
    if (upgraded && actor.targets.includes(null) && actor.targets.some(Boolean)) {
      actor.rig.curl(actor.targets.indexOf(null),.28+.035*Math.sin(t*2));
    }
    actor.dynamics.finish();
  };
  group.userData.animate(0);
  return group;
}
