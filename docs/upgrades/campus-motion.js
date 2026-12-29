// Second performances for the campus cast. The original tool paths and
// recordings are the constraints: move the shoulders first, then solve both
// elbows against the same contacts. Units are metres here, cm in the rig.
import {fitCostume} from './campus-tailoring.js';
import {workstation} from './campus-props.js';

const {sin,cos,PI} = Math;
function ease(x) {
  x = Math.min(1, Math.max(0, x));
  return x*x*(3-2*x);
}
function freeArm(side,t,offer) {
  // Relax the digits during the return, leading the gesture with the elbow.
  const beat = sin(t*1.73+side);
  return {free:true, lift:-.127+.052*beat+.43*offer,
    spread:.174+.041*cos(t)+.12*offer, bend:.39+.068*sin(1.73*t+side-.46)+1.14*offer,
    drift:.025-.39*offer, roll:side*(.14+1.16*offer),
    wave:.043*sin(2*t+side), open:.114+.57*offer};
}
function elbows(pose, load, pour) {
  // As a hand crosses centre, swing that elbow outside the rib cage.
  for (const [key,side] of [['left',1],['right',-1]]) {
    const point = pose[key];
    if (!Array.isArray(point) || pose.pole?.[key]) continue;
    const cross = ease((.19-side*point[0])/.24);
    const high = ease((point[1]-1.16)/.24);
    const spread = .61+.41*cross+.14*high+(load ? .075 : 0);
    pose.pole ??= {};
    pose.pole[key] = pour && side<0 ? [-.69,-.83,-.34] : [side*spread,-1,-.44-.12*high];
  }
}

// Preserve the two-hand constraint when pitching the ledger and lifting
// the crate. The book tilts to reveal the page to its reader.
function lift(actor,pose,t,book) {
  const effort = .5+.5*cos(1.32*t);
  const angle = book ? .47+.14*sin(1.32*t-.32) : 0;
  const rise = book ? .041+.062*effort : .036*effort;
  const reach = book ? .038 : -.018*effort;
  actor.tool.rotation.x = angle;
  actor.tool.position.y += rise;
  actor.tool.position.z += reach;
  for (const key of ['left','right']) {
    pose[key][1] += rise;
    pose[key][2] += reach;
    pose.grip[key].axis = [0,cos(angle),sin(angle)];
  }
  pose.look = book ? [.073*sin(2.1*t),1.215+.9*ease(2*effort-1),.55] : [.11*sin(t),1.31,1.13];
}

export function campusStudy(id,member,spec) {
  const job = member.job || spec.job;
  const loaded = ['carrier','server','stir','bartender'].includes(job);
  const speaking = spec.seated || spec.stall || ['welcome','host','vendor','sommelier'].includes(job);
  const bias = id%2 ? -1 : 1;
  const offset = id*2.39996; // independent timing for repeated jobs
  let actor, tailoring, station;

  // Active only after the wardrobe, face and accessories have been fitted.
  // The callback also runs during construction of the neutral mesh.
  spec.studioPose = (mesh,time,walk,cycle,action) => {
    if (!actor) return;
    tailoring ??= fitCostume(mesh,actor);
    const phase = 2*PI*cycle;
    const t = time+offset;
    const beat = sin(1.18*t);
    const attention = ease(.51+.64*cos(.97*t-.3));
    const nod = speaking ? .084*sin(4.12*t)*attention : .033*sin(1.61*t+.33);
    const check = sin(.95*t+.37);
    // Lead with the eyes and release the loaded shoulder on the recovery.
    let shoulder = bias*.093 + .081*beat;
    let bank = -.036*bias+.029*sin(1.18*t+.64);
    if (walk) {
      const effort = loaded || spec.grips ? .34 : 1;
      shoulder = effort*.075*cos(phase-.86);
      bank = effort*.023*sin(phase-.31);
    } else if (job==='stir') {
      shoulder = .094+.127*cos(1.58*(time-actor.phase)-.34);
      bank = -.055*sin(1.58*(time-actor.phase));
    } else if (job==='pour') {
      shoulder = .055+.102*sin(time*1.14-.34);
      bank = .036+.023*sin(time*1.14);
    } else if (job==='bartender') {
      shoulder = .16*sin(1.56*time)+.045*sin(12*time-.48);
      bank = .038*cos(2*time);
    } else if (job==='carrier' || job==='book') {
      shoulder *= .55;
      bank *= .56;
    } else if (job==='welcome' || spec.stall) {
      shoulder = .07+.11*(action?.right?.lift || 0)-.11*(action?.left?.lift || 0);
    }
    tailoring(t,phase,attention,speaking,action,walk);
    // A carried guide and its hand share a pivot. Pendulum arms get a
    // relaxed elbow instead, lagging the shoulder turn on each step.
    return {shoulder,bank,nod,
      carry:spec.reader ? .169*attention+.039*sin(1.55*t) : 0,
      swing:.073*walk*cos(phase-.76)+.031*sin(1.24*t),
      elbow:-.146-.04*sin(1.47*t)-.041*walk*cos(phase-.86),
      tilt:-.52*bank+.05*check,
      turn:(spec.reader ? .055 : walk ? .147 : .082)*check-.39*shoulder};
  };

  return (a,time,pose) => {
    actor = a;
    station ??= workstation(actor,job,spec,id);
    if (!pose) return;
    const t = time+offset;
    const pulse = .5+.5*sin(t*1.26), request = ease(1.34*pulse-.31);
    if (spec.museum) {
      // Scan the page in short bursts and glance back at the route.
      pose.studyArt = (spec.reader ? .19+.68*request : .065+.76*request)*(a.walk ? .44 : 1);
      return;
    }
    if (spec.seated) {
      pose.look = [bias*.37+.18*cos(t),1.61+.03*sin(1.7*t),1.24];
      pose.right[1] += .059*request;
      pose.right[0] -= .054*(1-request);
      pose.left[0] += .024*sin(t);
    } else if (spec.stall || job==='welcome') {
      if (actor.spoon) {
        pose.left ??= freeArm(1,t,request);
        pose.right[1] += .037*request;
        actor.spoon.position.fromArray(pose.right);
      }
      for (const arm of [pose.left,pose.right]) if (arm?.free) {
        arm.spread += .093;
        arm.bend += .097*request;
        arm.wave += .069*sin(time*5.2)*arm.open;
      }
    } else if (job==='carrier' || job==='book') {
      lift(a,pose,t,job==='book');
    } else if (a.glasses || a.samples) {
      const glasses = a.glasses || a.samples;
      for (const [i,hand] of [pose.right,pose.left].entries()) {
        const show = i ? request : 1-request;
        hand[1] += .093*show;
        hand[2] += .04*show;
        hand[0] += (i ? 1 : -1)*.061*(1-show);
        glasses[i].position.fromArray(hand);
      }
      const dx = pose.left[1]-pose.right[1];
      pose.look = [.16*Math.tanh(12*dx),1.302,.46];
    } else if (job==='pour') {
      pose.left = [.128+.048*(1-request),1.028+.03*request,.389];
      a.stream.scale.y = (a.tool.position.y-1.028)/.215;
    } else if (job==='vendor' || job==='sommelier') {
      // As the right hand presents a drink, turn the other palm upwards
      // and bring it under the base. Withdraw it as the bottle lowers.
      const show = ease((pose.right[1]-1.19)/.114);
      const [x,y,z] = pose.right;
      const gap = member.prop==='cup' ? .089 : .134;
      pose.left = [.174+(x-.147)*show,1.055+(y-gap-1.055)*show,.304+(z-.311)*show];
      pose.grip.left = {axis:[.66,.67*(1-show),.75]};
    } else if (job==='host') {
      pose.left = freeArm(1,t,request);
    } else if (!job && id<31) {
      pose.left = freeArm(1,t,bias>0 ? .74*request : 0);
      pose.right = freeArm(-1,t,bias<0 ? .74*request : 0);
    }
    const bend = job==='carrier' ? .108+.032*cos(t*1.32) :
      job==='pour' ? .07+.051*sin(time*1.14+.26) :
      job==='stir' ? .041+.032*cos(3.16*(time-a.phase)+.46) :
      job==='sort' ? .041+.037*cos(time*2.28) :
      spec.seated ? .045+.084*request : .037+.031*request;
    const balance = a.walk ? 0 : spec.seated ? .012 : loaded ? .015 : .023;
    pose.sway = (pose.sway || 0) + balance*sin(t*1.26-.36);
    pose.bend = (pose.bend || 0) + (a.walk ? .013 : bend);
    station(pose,time);
    elbows(pose,loaded,job==='pour');
  };
}
