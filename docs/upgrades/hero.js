import {humminRobotHands} from './hummin-hands.js';
import {servoHands} from './servo-hands.js';
import {explorerHands} from './hero-hands.js';
import {easeHand} from './hero-watch.js';
import {explorerFace} from './explorer-face.js';
import {gesture,openPalm} from './hero-performance.js';
import {heroTailoring} from './hero-tailoring.js';
import {breath, followGaze, idleWeight, lifeGain} from './hero-life.js';

// The controller rebuilds the joint rotations at each fixed tick. Add the
// performance here, before cloth, hair, optical displays and face posing.
export function heroStudy(rig) {
  heroTailoring(rig);
  const robot = rig.name === 'hummin', roma = rig.name === 'roma';
  // Settle the shoulders away from the jaw and ease the neckline. The
  // measured elbow and wrist offsets remain the same through each stride.
  let rest;
  if (robot) {
    const contact=servoHands(rig);
    const hands=rig.humminWristL ? humminRobotHands(rig) : null;
    // Placeholder hand stays on the wrist socket at rest. During the bow the
    // longer forearm would drive that hand through the grape bib, so ease it
    // back along the socket without changing the hand mesh.
    rig.gloveContact=frame=>{
      contact(frame);
      rig.handR.position.z=0;
      if(frame.emote<0) return hands?.(frame);
      // Placeholder hand stays on the socket. The longer forearm and the
      // refit pockets would otherwise drive the glove through the apron.
      // These offsets keep the sampled hold inside the 1.25 mm window.
      const keys=[
        [0.35,0],[0.389,0.004],[0.421,-0.0288],[0.429,-0.0336],[0.437,-0.0376],
        [0.444,-0.0398],[0.46,-0.0435],[0.50,-0.0463],[0.56,-0.0463],[0.62,-0.0452],
        [0.643,-0.0438],[0.66,-0.0416],[0.667,-0.0394],[0.675,-0.0375],
        [0.683,-0.0341],[0.69,-0.0312],[0.706,-0.0251],[0.714,-0.0232],
        [0.722,-0.0176],[0.73,-0.0102],[0.738,-.0015],[0.75,0],
      ];
      const u=frame.emote;
      let z=0;
      if(u<=keys[0][0]) z=keys[0][1];
      else if(u>=keys[keys.length-1][0]) z=keys[keys.length-1][1];
      else for(let i=1;i<keys.length;i++){
        if(u<=keys[i][0]){
          const t=(u-keys[i-1][0])/(keys[i][0]-keys[i-1][0]);
          z=keys[i-1][1]+(keys[i][1]-keys[i-1][1])*t;
          break;
        }
      }
      rig.handR.position.z=z;
      hands?.(frame);
    };
  }
  else {
    explorerFace(rig);
    rest=explorerHands(rig);
    rig.head.position.y += roma ? .007 : .005;
    rig.root.userData.yoke = rig.chest.matrixWorld;
    rig.head.traverse(node => { node.userData.aboveCollar = true; });
  }
  const fingers=roma ? openPalm(rig.handL.getObjectByName('Left hand')) : !robot && easeHand(rig.handL);
  const beads=roma && rig.handL.getObjectByName('Roma handL');
  const handedness = roma ? -1 : 1;
  const {sin,cos,PI} = Math;
  const lifeId=robot?3:roma?2:1;
  rig.studioIdle=(frame,sway)=>idleWeight(frame,sway,null,rig,lifeId,robot);
  return (frame,t) => {
    if (rest) {
      const grip=rest(frame,t);
      fingers(frame,grip);
      if(beads){
        // A little axial play at the turn, bounded by the cuff clearance.
        const u=frame.emote;
        beads.position.y=-.0029+(u<0?0:.00042*sin(PI*u)**2*sin(27*u-.74));
      }
      // Leave space at the belt and cargo pockets as the arms swing.
      const walk=Math.min(1,frame.speed/1.35);
      rig.upperArmR.rotation.z-=roma ? .106+.018*walk : .081;
      rig.upperArmL.rotation.z+=roma ? .098+.036*walk : .05;
    }
    if (!robot) attention(frame,t,roma);
    if (frame.state==='jump'||frame.state==='roll'){
      rig.watchFocus?.(0);
      rig.settleCollar?.(rig.head.rotation.x);
    }
    if (frame.state === 'roll') return; // preserve the tuck and ground hull
    const run = Math.min(1,frame.speed / 3.6);
    const moving = Math.min(1,frame.speed / 1.25);
    const free = frame.emote < 0 ? 1 : 1 - Math.sin(frame.emote * Math.PI) ** 2;
    const idle = (frame.emote < 0 && frame.speed < 0.08 ? 1 : 0) * (1 - moving);
    const p = frame.phase;
    const look = t * .8 + (robot ? 1.5 : roma ? 3.7 : .4);
    const glance = Math.tanh(2.9 * sin(look)) * (.19 - .12*moving) * free * (1 - idle);
    if (frame.state === 'jump') {
      rig.forearmL.rotation.x -= .18;
      // Clear the pouch while dipping into the jump.
      if (roma) rig.upperArmR.rotation.z-=.036;
      rig.forearmR.rotation.x += .12;
      rig.head.rotation.x -= Math.atan(frame.vy * .1) * .23;
      return;
    }
    // Counterturn follows the planted foot. A glance leads the shoulder
    // and the head compensates for lateral roll during each footfall.
    const drive = cos(p - .28) * moving;
    rig.chest.rotation.y += drive * (.066 - .018 * run) + .19*glance;
    rig.chest.rotation.z += .032 * sin(p-.18) * moving + .033 * handedness * (1-moving);
    rig.chest.rotation.z -= .48 * rig.hips.rotation.z;
    rig.head.rotation.z -= rig.chest.rotation.z * .72;
    rig.head.rotation.y += glance - drive * .076;
    rig.head.rotation.x += (.031*sin(look*1.74) * (1-idle) + .018 * cos(2*p)*moving) * free;
    if (idle) {
      const gain = lifeGain();
      // motion.js already applied the shared sine breath and idle head yaw.
      rig.chest.rotation.x -= 0.007 * frame.breath;
      rig.head.rotation.y -= 0.052 * (1 - Math.min(frame.speed, 1)) * sin(frame.time * 0.73);
      if (!robot) {
        // The restored eyes in attention() lead this turn by 160 ms.
        rig.head.rotation.y += gain * Math.tanh(2.9 * sin(look)) * .19;
        rig.head.rotation.x += gain * .031 * sin(look*1.74);
        const b = breath(t, lifeId);
        rig.chest.rotation.x += 0.0072 * (b - 0.5) * 2 * gain;
        rig.upperArmL.rotation.z += 0.011 * (b - 0.5) * 2 * gain;
        rig.upperArmR.rotation.z -= 0.010 * (b - 0.5) * 2 * gain;
      } else {
        const head = followGaze(t, 13, true);
        rig.head.rotation.y += head.yaw;
        rig.head.rotation.x += head.pitch;
        rig.head.rotation.z += head.tilt;
        rig.chest.rotation.y += 0.012 * head.yaw;
      }
    }
    for (const side of ['L','R']) {
      const s = side === 'L' ? 1 : -1;
      const arm = rig['upperArm'+side], forearm = rig['forearm'+side];
      const hand = rig['hand'+side];
      const open = (robot ? .05 : .034) + .024 * (1 + s*handedness);
      arm.rotation.z += s * (open + .028 * moving * cos(p*2)) * free;
      arm.rotation.x += (.06 * handedness + .055*s*drive) * free;
      forearm.rotation.x -= (.19 + .09*s*handedness + .12*s*sin(p-.5)*moving) * (1-.72*run) * free;
      hand.rotation.y += s * (.15 + .085 * sin(p-.54)*moving) * free;
      hand.rotation.z -= s * (.056 + .04*cos(look*2.3)) * free;
      // As pace builds, recover the elbow under the chest and let the
      // forearm follow the upper arm. Avoid a straight punch on every step.
      const race=Math.max(0,(run-.34)/.66);
      arm.rotation.x += race*(.14-.11*s*cos(p-.13))+.043*moving*s*sin(p);
      // With the elbow bent, turn across the chest only once the hand
      // passes the vest. Keep the return swing outside the hip pouch.
      const lead=Math.max(0,-s*drive);
      arm.rotation.y -= s*race*(robot ? .09+.08*(1-s*cos(p)) : (roma?-.1:-.088)+.335*lead*lead);
      forearm.rotation.x -= race*(.16-.13*s*cos(p-.22));
      hand.rotation.x += .084*moving*s*sin(p-.61);
    }
    gesture(rig,frame);
  };
}

// Eyes acquire the target a fraction of a second before the neck. A rise
// in the brows precedes recognition, a smile lingers after the glance.
// Absolute time keeps all controls, pauses and single steps reproducible.
function attention(frame,t,roma) {
  const {sin,cos,PI,exp,tanh,max}=Math;
  const phase=t*(roma?1.062:.961)+(roma?1.86:0);
  const clock=phase%12.1;
  const smooth=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
  function ease(x,a,b) {
    const u=smooth(x,a,b);
    return u*u*(3-2*u);
  }
  const beat=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
  const blink=u=>beat(u,0,.075,.089,.214);
  const emote=frame.emote, wave=emote<0?0:sin(PI*emote);
  const sprint=frame.state==='run'?1:0;
  const flight=frame.state==='jump'?1:0;
  const braced=frame.state==='roll'?1:0;
  const see=beat(clock,1.15,1.5,2.6,3.6)+beat(clock,7.22,7.67,8.38,9.4);
  const respond=beat(clock,1.56,2.26,3.38,4.7)+beat(clock,7.59,8.28,9.47,10.41);
  const glance=tanh(3.1*sin(.8*(t+.16)+(roma?3.7:.4)));
  const exert=frame.speed>0?Math.min(1,frame.speed/3.6):0;
  // Let the upper lid cover the top of the iris at rest. Open briefly
  // on recognition, then gather the lower lid into the returning smile.
  const settle=(roma?.276:.183)+.016*sin(phase*1.3);
  const squint=settle*(1-.78*see)+.064*exert+.136*respond+.35*braced;
  const blinkCue=max(blink(clock-1.02),blink(clock-4.71),blink(clock-7.13),blink(clock-10.1));
  frame.faceCue={
    studioBlink:blinkCue,
    wink:emote<0?0:exp(-(((emote-(roma?.57:.86))/(roma?.068:.049))**2)),
    smile:max(.145+.05*sin(phase*1.67)+.38*respond,.81*wave,.17+.15*sprint+.043*cos(frame.phase*2)),
    focus:max(.23*exert+.29*braced,roma?0:.6*wave**4),
    surprise:.15*see+.22*flight,
    squint, browLift:.42*see+.3*wave+.13*sin(phase*1.2),
    asymmetry:.17*glance*see+.11*wave,
    gazeX:glance*(.62-.31*exert)*(1-wave)+.49*wave,
    gazeY:.112*sin(phase*1.89)-.14*exert-.72*wave+.23*see
  };
}
