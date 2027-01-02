import {uncovered,dressHair} from './campus-full-groom.js';
import {fitCampusBind} from './campus-proportions.js';
import {wristBlend} from './joint-blend.js';
// Second performances for the campus cast. The original tool paths and
// recordings are the constraints: move the shoulders first, then solve both
// elbows against the same contacts. Units are metres here, cm in the rig.
import {reception} from './campus-host.js';
import {present} from './campus-sommeliers.js';
import {terrace} from './campus-terrace.js';
import {vendor} from './campus-market.js';
import {seat,conversation,respond,seatedSupport} from './campus-conversation.js';
import {expression} from './campus-expression.js';
import {neckwear} from './campus-neckwear.js';
import {fitCostume} from './campus-tailoring.js';
import {campusAttention} from './campus-attention.js';
import {freeHands} from './campus-fingers.js';
import {fitPage} from './campus-page.js';
import {walkingFit} from './campus-walk-fit.js';
import {armFit} from './campus-walkwear.js';
import {groundedSteps} from './visitor-stride.js';
import {delivery} from './campus-crates.js';
import {cupping} from './campus-cupping.js';
import {transaction,isShop} from './campus-checkout.js';
import {stockroom,shopJobs} from './campus-stockroom.js';
import {workingJoints} from './campus-joints.js';
import {records} from './campus-records.js';
import {guidePerformance} from './campus-welcome.js';
import {restingStudent} from './campus-resting.js';
import {cellarStudy} from './campus-cellar.js';
import {vat} from './campus-vats.js';
import {kitchen} from './campus-kitchen.js';
import {workstation} from './campus-props.js';
import {applyLife,weightShift,breath} from './campus-life.js';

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
function elbows(pose, load) {
  // As a hand crosses centre, swing that elbow outside the rib cage.
  for (const [key,side] of [['left',1],['right',-1]]) {
    const point = pose[key];
    if (!Array.isArray(point) || pose.pole?.[key]) continue;
    const cross = ease((.19-side*point[0])/.24);
    const high = ease((point[1]-1.16)/.24);
    const spread = .61+.41*cross+.14*high+(load ? .075 : 0);
    pose.pole ??= {};
    pose.pole[key] = [side*spread,-1,-.44-.12*high];
  }
}

export function campusStudy(id,member,spec) {
  if (spec.neckwear==='bow' || spec.neckwear==='ribbon') spec.studioNeckwear=neckwear(spec,id);
  spec.studioBlend=wristBlend;
  const job = member.job || spec.job;
  const loaded = job==='stir';
  const dining = [87,88,89,90,104].includes(id);
  const speaking = spec.seated || spec.stall || job==='welcome';
  const bias = id%2 ? -1 : 1;
  const offset = id*2.39996; // independent timing for repeated jobs
  const strolling = member.walk && !job;
  const guides = id>=31 && id<=33;
  const desk = [61,67,68,83].includes(id);
  const gallery = spec.museum && id<31;
  const pedestrian = strolling || gallery;
  const attend = pedestrian && campusAttention(id,spec);
  const pace = .91+.052*(id%4);
  const strides = 4+id%3;
  const arrival = strolling ? strides/pace+.46 : 0;
  const pause = !strolling ? 6+.14*(id%4) : spec.reader ? 4.25 : 1.15+.2*(id%5);
  let progress = 0, hands, shiftGrip, supports;
  if (pedestrian) {
    const length = (spec.man ? 96 : 91)+(13*id%8)-(spec.reader ? 5 : 0)-(spec.pack ? 3 : 0);
    const track = (spec.pack ? 8.15 : 7.04)+.17*(id*5%7);
    const clearance = 3.65+.152*(id*7%8);
    spec.studioStep = (m,_,walk,lateral,bank,twist,study,lean) => {
      // The classic rig wraps the phase at every stride. Keep the full
      // distance so a direct seek can identify the launch and final step.
      const c = strolling ? actor.cycle : 0;
      const stop = Math.sin(PI*progress)**2;
      const settle = (spec.reader ? .91 : bias)*stop*(spec.pack ? 1.4 : 2.08);
      const sway = lateral*(.88+.07*(id%5)) + settle;
      const support = groundedSteps(m,c,walk,sway,bank,twist,stop,lean,
        strides,length,track,clearance,spec.pack);
      supports=support.feet;
      return Object.assign(support,armFit(m,id,walk,c,stop));
    };
  }
  const place = spec.seated && seat(id);
  let guide, service, inspection, transfer, shop;
  let actor, tailoring, station, exchange, contact, face, target;

  // Active only after the wardrobe, face and accessories have been fitted.
  // The callback also runs during construction of the neutral mesh.
  const perform = (mesh,time,walk,cycle,action) => {
    if (!actor) return;
    const live=variant=>applyLife(id,time,walk,variant);
    if (!tailoring) {
      if (gallery && spec.reader) shiftGrip=fitPage(mesh,actor,id);
      tailoring = fitCostume(mesh,actor,id,pedestrian);
    }
    if (!face) {
      actor.body.userData.proportionFit=fitCampusBind(mesh);
      face=expression(mesh,actor,id);
      if(strolling) {
        const fit=walkingFit(mesh,actor);
        actor.poseLegs=()=>fit(supports);
      }
      shop?.linkEyes(mesh,actor.afterPose);
      if (place || shop || shopJobs[id] || desk || dining || id===98 || ['sort','cellar','carrier','sample','pour','vendor','sommelier'].includes(job) || (job==='stir' && id!==2))
        workingJoints(mesh,actor);
      if(place) {
        contact=seatedSupport(mesh,actor,place);
        actor.poseLegs=contact.settle;
      }
    }
    if (guides || desk || id===98) {
      guide ??= (id===98 ? reception : desk ? records : guidePerformance)(mesh,actor,id);
      tailoring(time,0,action,0);
      return live(guide(time,action,face));
    }
    if (station?.serve) {
      tailoring(time,0,action,0);
      return live(station.serve(mesh,time,action,face));
    }
    if (station?.grade) {
      tailoring(time,0,action,0);
      return live(station.grade(mesh,time,action,face));
    }
    if (transfer) {
      tailoring(time+offset,2*PI*transfer.cycle,action,transfer.walk);
      return live(transfer.animate(mesh,action,time,face));
    }
    if (shop) {
      tailoring(time+offset,0,action,0);
      return live(shop.animate(mesh,action,time,face));
    }
    if (inspection) {
      tailoring(time+offset,0,action,0);
      return live(inspection.animate(mesh,action,time,face));
    }
    // Clamp downward pitch continuously across the waist-bend threshold.
    // Keep the real target for the pupils after the clamped head turn.
    if (action?.look && target && !spec.museum) {
      const [x,y,z]=target, bend=action.bend||0;
      const h=(spec.man?1.65:1.58)-.097*bend;
      const gaze=.302+.138*ease((bend-.045)/.12)+.026*sin(.92*time);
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
    if (service) {
      tailoring(t,phase,action,walk);
      return live(service.perform(mesh,action,face,time));
    }
    if (!pedestrian) face(time,reaction,target,spec.reader ? (action?.studyArt ?? 1-walk):0);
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
      return live({shoulder,bank,
        turn:angle-.083*sin(.82*time)-.53*shoulder+.029*sin(.79*time)+(spec.man?.016:.087),
        nod:pitch-.046-.031*sin(1.39*time+.64)-.86*action.bend,
        tilt:side*(.046*listen-.029*emphasis)+.025*check});
    }
    const nod = speaking ? .084*sin(4.12*t)*attention : .033*sin(1.61*t+.33);
    const study = strolling && !spec.reader ? 1-walk : 0;
    // Lead with the eyes and release the loaded shoulder on the recovery.
    let shoulder = bias*.093 + .081*beat;
    let bank = -.036*bias+.029*sin(1.18*t+.64);
    if (job==='welcome' || spec.stall) {
      shoulder = .07+.11*(action?.right?.lift || 0)-.11*(action?.left?.lift || 0);
    }
    if (walk) {
      const effort = loaded || spec.grips ? .34 : 1;
      shoulder += walk*(effort*.075*cos(phase-.86)-shoulder);
      bank += walk*(effort*.023*sin(phase-.31)-bank);
    }
    let swing=.073*walk*cos(phase-.76)+.031*sin(1.24*t);
    let elbow=-.146-.04*sin(1.47*t)-.041*walk*cos(phase-.86);
    if (pedestrian) {
      // A turn of the chest follows the change of attention. A pack
      // shortens the swing. The arms settle after the last footfall.
      const settle=sin(PI*progress)**2, side=id%4<2?1:-1;
      const shift=sin(PI*ease((progress-.08)/.86))**2;
      shoulder+=side*shift*(spec.reader ? .065 : .109);
      const tempo=(id*13%17)/16;
      swing+=walk*((.047*tempo-.039-(spec.pack?.036:0))*cos(phase-.64)
        +.021*sin(2*phase-.42))+.037*side*shift;
      elbow-=.054*tempo+.066*settle+.036*walk*sin(phase-.47);
      // The walking rig already supplies opposing arm swing and elbow
      // lag. Apron wearers have empty hands, so keep a softer bend and
      // let their own stride lead instead of doubling the effort.
      if (strolling && spec.apron && !spec.museum) {
        shoulder *= 1-.62*walk;
        swing *= .26;
        elbow *= .23;
      }
      shiftGrip?.(progress);
    }
    const attune = attend && attend({mesh,actor,t,time,walk,phase,progress,shoulder,bank});
    if (attune?.studyArt != null && action) action.studyArt = attune.studyArt;
    if (pedestrian) face(time,reaction,target,spec.reader ? (action?.studyArt ?? 1-walk):0,attune?.attention);
    // A carried guide and its hand share a pivot. Pendulum arms get a
    // relaxed elbow instead, lagging the shoulder turn on each step.
    return live({shoulder,bank,nod:attune?.nod ?? nod,
      localTurn:attune?.localTurn, localNod:attune?.localNod,
      carry:attune?.carry ?? (spec.reader ? .169*attention+.039*sin(1.55*t) : 0),
      swing,elbow,
      tilt:attune?.tilt ?? (-.52*bank+.05*check),
      turn:attune?.turn ?? ((spec.reader ? .055 : .082+.065*walk)*check-.39*shoulder+bias*.32*study)});
  };

  let base;
  spec.studioPose=(mesh,time,walk,cycle,action)=>{
    if(!actor&&spec.hat)base=mesh;
    const performance=perform(mesh,time,walk,cycle,action);
    if(actor && !place) {
      // Capture the final openness of the gesture after the role has set
      // its arm targets. Seated hands have a separate table support solver.
      hands ??= freeHands(mesh,actor,id,pedestrian,action);
      hands(time,walk,cycle,progress,action);
    }
    return performance;
  };

  return (a,time,pose) => {
    if(base){
      dressHair(a,base,uncovered(spec));
      base=null;
    }
    actor = a;
    target = null;
    // Weight and breath land on the pose before the legs and seated supports.
    if (pose && !a.walk) {
      const seated=!!place;
      pose.sway=(pose.sway||0)+(seated?.45:1)*weightShift(time,id);
      pose.bend=(pose.bend||0)+(seated?.004:.006)*(breath(time,id)-.5);
    }
    if (guides || desk || id===98) return;
    if (job==='sommelier') {
      station ??= present(a,id);
      station(pose,time);
      return;
    }
    if (job==='vendor') {
      inspection ??= vendor(a,id);
      inspection.move(pose,time);
      return;
    }
    if (dining || job==='carrier') {
      transfer ??= dining ? terrace(a,id) : delivery(a,id);
      transfer.move(pose,time);
      return;
    }
    if (isShop(id)) {
      shop ??= transaction(a,id);
      shop.move(pose,time);
      return;
    }
    if (shopJobs[id]) {
      inspection ??= stockroom(a,id);
      inspection.move(pose,time);
      return;
    }
    if (job==='cellar' || id===5 || id===6 || id===8) {
      inspection ??= job==='cellar' ? cellarStudy(a,id) : restingStudent(a,id);
      inspection.move(pose,time);
      return;
    }
    station ??= workstation(actor,job,spec,id);
    if (pedestrian) {
      a.body.userData.studioTiming ??= {arrival,pause,pace,strides,offset:offset+a.phase};
      const elapsed = (time+offset)%(arrival+pause);
      progress = Math.max(0,elapsed-arrival)/pause;
    }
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
    if (id<=2 || job==='stir' || job==='sample') {
      service ??= id<=2 ? kitchen(a,id) : job==='sample' ? cupping(a,id) : vat(a,id);
      service.move(pose,time);
      elbows(pose,loaded);
      return;
    }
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
    } else if (!job && id<31) {
      pose.left = freeArm(1,t,bias>0 ? .74*request : 0);
      pose.right = freeArm(-1,t,bias<0 ? .74*request : 0);
    }
    const bend = spec.seated ? .045+.084*request : .037+.031*request;
    const balance = a.walk ? 0 : spec.seated ? .012 : loaded ? .015 : .023;
    pose.sway = (pose.sway || 0) + balance*sin(t*1.26-.36);
    pose.bend = (pose.bend || 0) + (a.walk ? .013 : bend);
    station(pose,time);
    target=pose.look;
    elbows(pose,loaded);
  };
}
