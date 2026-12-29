// Second performances for the campus cast. The original tool paths and
// recordings are the constraints: move the shoulders first, then solve both
// elbows against the same contacts. Units are metres here, cm in the rig.
import {seat,conversation,respond,seatedSupport} from './campus-conversation.js';
import {expression} from './campus-expression.js';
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

// Pitch the ledger around the two hand grips.
function ledger(actor,pose,t) {
  const effort = .5+.5*cos(1.32*t);
  const angle = .47+.14*sin(1.32*t-.32);
  const rise = .041+.062*effort;
  const reach = .038;
  actor.tool.rotation.x = angle;
  actor.tool.position.y += rise;
  actor.tool.position.z += reach;
  for (const key of ['left','right']) {
    pose[key][1] += rise;
    pose[key][2] += reach;
    pose.grip[key].axis = [0,cos(angle),sin(angle)];
  }
  pose.look = [.073*sin(2.1*t),1.215+.9*ease(2*effort-1),.55];
}

export function campusStudy(id,member,spec) {
  const job = member.job || spec.job;
  const loaded = ['carrier','server','stir','bartender'].includes(job);
  const speaking = spec.seated || spec.stall || ['welcome','host','vendor','sommelier'].includes(job);
  const bias = id%2 ? -1 : 1;
  const offset = id*2.39996; // independent timing for repeated jobs
  const strolling = member.walk && !job;
  const pace = .91+.052*(id%4);
  const strides = 4+id%3;
  const arrival = strides/pace+.46;
  const pause = spec.reader ? 2.54 : 1.15+.2*(id%5);
  const place = spec.seated && seat(id);
  let actor, tailoring, station, exchange, contact, face, target;

  // Active only after the wardrobe, face and accessories have been fitted.
  // The callback also runs during construction of the neutral mesh.
  spec.studioPose = (mesh,time,walk,cycle,action) => {
    if (!actor) return;
    tailoring ??= fitCostume(mesh,actor);
    if (!face) {
      face=expression(mesh,actor,id);
      if(place) {
        contact=seatedSupport(mesh,actor.rig,place);
        actor.poseLegs=contact.settle;
      }
    }
    // Clamp downward pitch continuously across the waist-bend threshold.
    // Keep the real target for the pupils after the clamped head turn.
    if (action?.look && target && !spec.museum) {
      const [x,y,z]=target, bend=action.bend||0;
      const h=(spec.man?1.65:1.58)-.097*bend;
      const gaze=(job==='sample'?.25:.302)+.138*ease((bend-.045)/.12)+.026*sin(.92*time);
      const low=h-gaze*Math.hypot(x,Math.max(.12,z-.55*bend));
      action.look[1]=Math.max(low,Math.min(h+.18*Math.max(.12,z-.55*bend),y));
    }
    const phase = 2*PI*cycle;
    const t = time+offset;
    const beat = sin(1.18*t);
    const attention = ease(.51+.64*cos(.97*t-.3));
    const reaction = exchange || {
      voice:speaking ? ease(2.8*(attention-.4)):0,
      listen:speaking ? .41*(1-attention):0,
      emphasis:attention*(speaking?1:.43)
    };
    face(time,reaction,target,spec.reader ? (action?.studyArt ?? 1-walk):0);
    const check = sin(.95*t+.37);
    tailoring(t,phase,action,walk);
    if(exchange) {
      // A listening lean, then open the working shoulder for a response.
      // Aim the neck smoothly through the handover even at the steepest
      // gaze, which would otherwise hit the tour's neck limit abruptly.
      const {listen,nod,chin,emphasis,echo}=exchange;
      const side=place.side;
      const settle=.021*sin(.97*t+.13);
      const angle=side*(-.665+.665*chin)+settle;
      const pitch=(spec.man?.068:place.partner>84?-.079:0)*(1-chin)+
        (spec.man?.779:.724)*chin+.091*nod-.045*emphasis+.019*beat;
      const shoulder=-side*(.069+.061*listen-.094*emphasis+.076*echo)+.051*check;
      const bank=.039*side*(listen-emphasis)+.018*beat;
      contact.solve(action,shoulder,bank,time);
      // The source rig normally follows a fixed point on the horizon.
      // Remove its idle scan while the partner is the object of attention.
      return {shoulder,bank,
        turn:angle-.083*sin(.82*time)-.53*shoulder+.029*sin(.79*time)+(spec.man?.016:.087),
        nod:pitch-.046-.031*sin(1.39*time+.64)-.86*action.bend,
        tilt:side*(.046*listen-.029*emphasis)+.025*check};
    }
    const nod = speaking ? .084*sin(4.12*t)*attention : .033*sin(1.61*t+.33);
    const study = strolling && !spec.reader ? 1-walk : 0;
    // Lead with the eyes and release the loaded shoulder on the recovery.
    let shoulder = bias*.093 + .081*beat;
    let bank = -.036*bias+.029*sin(1.18*t+.64);
    if (job==='stir') {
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
    if (walk) {
      const effort = loaded || spec.grips ? .34 : 1;
      shoulder += walk*(effort*.075*cos(phase-.86)-shoulder);
      bank += walk*(effort*.023*sin(phase-.31)-bank);
    }
    // A carried guide and its hand share a pivot. Pendulum arms get a
    // relaxed elbow instead, lagging the shoulder turn on each step.
    return {shoulder,bank,nod,
      carry:spec.reader ? .169*attention+.039*sin(1.55*t) : 0,
      swing:.073*walk*cos(phase-.76)+.031*sin(1.24*t),
      elbow:-.146-.04*sin(1.47*t)-.041*walk*cos(phase-.86),
      tilt:-.52*bank+.05*check,
      turn:(spec.reader ? .055 : .082+.065*walk)*check-.39*shoulder+bias*.32*study};
  };

  return (a,time,pose) => {
    actor = a;
    target = null;
    station ??= workstation(actor,job,spec,id);
    if (strolling) {
      // Ease down over the final step to read or look around. Integrate a
      // trapezoidal speed curve so the foot phase stops at a whole stride.
      const t = (time+offset)%(arrival+pause);
      const a0 = Math.min(t,arrival), left = arrival-a0;
      const ramp = .46;
      a.walk = Math.min(1,a0/ramp,left/ramp);
      a.cycle = a0<ramp ? pace*a0*a0/(2*ramp) :
        left<ramp ? strides-pace*left*left/(2*ramp) : pace*(a0-ramp/2);
    }
    if (!pose) return;
    const t = time+offset;
    const pulse = .5+.5*sin(t*1.26), request = ease(1.34*pulse-.31);
    if (spec.museum) {
      // Scan the page in short bursts and glance back at the route.
      pose.studyArt = (spec.reader ? .26+.6*request : .065+.76*request)*(1-.56*a.walk);
      return;
    }
    if (place) {
      exchange=conversation(place,time);
      respond(pose,exchange,time,place);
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
    } else if (job==='book') {
      ledger(a,pose,t);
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
    const bend = job==='pour' ? .07+.051*sin(time*1.14+.26) :
      job==='stir' ? .041+.032*cos(3.16*(time-a.phase)+.46) :
      spec.seated ? .045+.084*request : .037+.031*request;
    const balance = a.walk ? 0 : spec.seated ? .012 : loaded ? .015 : .023;
    pose.sway = (pose.sway || 0) + balance*sin(t*1.26-.36);
    pose.bend = (pose.bend || 0) + (a.walk ? .013 : bend);
    station(pose,time);
    target=pose.look;
    elbows(pose,loaded,job==='pour');
  };
}
