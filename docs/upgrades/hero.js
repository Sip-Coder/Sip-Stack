import {servoHands} from './servo-hands.js';
import {easeHand} from './hero-watch.js';
import {explorerFace} from './explorer-face.js';
import {gesture,openPalm} from './hero-performance.js';
import {heroTailoring} from './hero-tailoring.js';
import {makeBlinker, makeSaccades} from './hero-life.js';
import {humminVisor} from './hero-visor.js';
import {fitHumminAnatomy} from './hero-anatomy.js';
import {humminRobotHands} from './hummin-hands.js';

// The controller rebuilds the joint rotations at each fixed tick. Add the
// performance here, before cloth, hair, optical displays and face posing.
export function heroStudy(rig) {
  const robot = rig.name === 'hummin', roma = rig.name === 'roma';
  if (robot) fitHumminAnatomy(rig);
  heroTailoring(rig);
  // Settle the shoulders away from the jaw and ease the neckline. The
  // measured elbow and wrist offsets remain the same through each stride.
  if (robot) {
    const contact=servoHands(rig);
    const hands=humminRobotHands(rig);
    // Placeholder hand stays on the wrist socket at rest. During the bow the
    // longer forearm would drive that hand through the grape bib, so ease it
    // back along the socket without changing the hand mesh.
    rig.gloveContact=frame=>{
      contact(frame);
      rig.handR.position.z=0;
      if(frame.emote>=0){
        const bow=Math.sin(Math.PI*frame.emote);
        const edge=(u,a,b)=>{const t=Math.min(1,Math.max(0,(u-a)/(b-a))); return t*t*(3-2*t);};
        const hold=edge(frame.emote,.36,.43)*(1-edge(frame.emote,.69,.76));
        // Hold offsets stay inside the 1.25 mm contact window. The approach
        // pulls farther back so the shorter placeholder hand clears the bib.
        const holdZ=frame.emote<.49 ? -.0129 : frame.emote<.58 ? -.01415 : frame.emote<.65 ? -.01335 : -.01245;
        rig.handR.position.z=((1-hold)*-.022*bow)+hold*holdZ;
      }
      hands(frame);
      // The replacement hands sit on the sockets, so they follow the same
      // bow ease as the hidden placeholder.
      for (const side of ['L','R']) {
        const mount=rig['humminWrist'+side]?.getObjectByName('humminHandMount'+side);
        if (mount) mount.position.z = side==='R' ? rig.handR.position.z : 0;
      }
    };
    humminVisor(rig);
  }
  else {
    explorerFace(rig);
    rig.head.position.y += roma ? .007 : .005;
    rig.root.userData.yoke = rig.chest.matrixWorld;
    rig.head.traverse(node => { node.userData.aboveCollar = true; });
  }
  const fingers=roma ? openPalm(rig.handL.getObjectByName('Left hand')) : !robot && easeHand(rig.handL);
  const handedness = roma ? -1 : 1;
  const {sin,cos} = Math;
  const blinker=makeBlinker(robot?11:roma?5:2);
  const saccade=makeSaccades(robot?13:roma?7:3);
  let lastTime=-1;
  return (frame,t) => {
    if (t<=lastTime) {
      blinker.value(0);
    }
    lastTime=t;
    if (fingers) fingers(frame);
    if (!robot) attention(frame,t,roma,blinker,saccade);
    else humminAttention(rig,frame,t,blinker,saccade);
    if (frame.state==='jump'||frame.state==='roll'){
      rig.watchFocus?.(0);
      rig.settleCollar?.(rig.head.rotation.x);
    }
    if (frame.state === 'roll') return; // preserve the tuck and ground hull
    const run = Math.min(1,frame.speed / 3.6);
    const moving = Math.min(1,frame.speed / 1.25);
    const free = frame.emote < 0 ? 1 : 1 - Math.sin(frame.emote * Math.PI) ** 2;
    const p = frame.phase;
    const look = t * .8 + (robot ? 1.5 : roma ? 3.7 : .4);
    const glance = Math.tanh(2.9 * sin(look)) * (.19 - .12*moving) * free;
    if (frame.state === 'jump') {
      rig.forearmL.rotation.x -= .18;
      rig.forearmR.rotation.x += .12;
      rig.head.rotation.x -= Math.atan(frame.vy * .1) * .23;
      return;
    }
    // Counterturn follows the planted foot. A glance leads the shoulder
    // and the head compensates for lateral roll during each footfall.
    const drive = cos(p - .28) * moving;
    rig.chest.rotation.y += drive * (.066 - .018 * run) + .19*glance;
    rig.chest.rotation.z += .032 * sin(p-.18) * moving + .033 * handedness * (1-moving);
    rig.head.rotation.z -= rig.chest.rotation.z * .72;
    rig.head.rotation.y += glance - drive * .076;
    rig.head.rotation.x += (.031*sin(look*1.74) + .018 * cos(2*p)*moving) * free;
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
      arm.rotation.y -= s*race*(.09+.08*(1-s*cos(p)));
      forearm.rotation.x -= race*(.16-.13*s*cos(p-.22));
      hand.rotation.x += .084*moving*s*sin(p-.61);
    }
    gesture(rig,frame);
  };
}

// Eyes acquire the target a fraction of a second before the neck. A rise
// in the brows precedes recognition, a smile lingers after the glance.
// Absolute time keeps all controls, pauses and single steps reproducible.
function attention(frame,t,roma,blinker,saccade) {
  const {sin,cos,PI,exp,tanh,max}=Math;
  const phase=t*(roma?1.062:.961)+(roma?1.86:0);
  const clock=phase%12.1;
  const smooth=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
  function ease(x,a,b) {
    const u=smooth(x,a,b);
    return u*u*(3-2*u);
  }
  const beat=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
  const emote=frame.emote, wave=emote<0?0:sin(PI*emote);
  const sprint=frame.state==='run'?1:0;
  const flight=frame.state==='jump'?1:0;
  const braced=frame.state==='roll'?1:0;
  const see=beat(clock,1.15,1.5,2.6,3.6)+beat(clock,7.22,7.67,8.38,9.4);
  const respond=beat(clock,1.56,2.26,3.38,4.7)+beat(clock,7.59,8.28,9.47,10.41);
  const glance=tanh(3.1*sin(.8*(t+.16)+(roma?3.7:.4)));
  const exert=frame.speed>0?Math.min(1,frame.speed/3.6):0;
  const look=saccade.step(t,.32*(1-.55*exert));
  if(saccade.jumped) blinker.trigger(t);
  const authored=Math.max(wave,see*.85);
  // Let the upper lid cover the top of the iris at rest. Open briefly
  // on recognition, then gather the lower lid into the returning smile.
  // Rest lids stay open enough for sclera to show beside the iris.
  const settle=(roma?.028:.0)+.008*sin(phase*1.3);
  const squint=settle*(1-.78*see)+.064*exert+.136*respond+.35*braced;
  const blinkCue=max(blinker.value(t), see>.55?blinker.value(t):0);
  frame.faceCue={
    studioBlink:blinkCue,
    wink:emote<0?0:exp(-(((emote-(roma?.57:.86))/(roma?.068:.049))**2)),
    smile:max(.145+.05*sin(phase*1.67)+.38*respond,.81*wave,.17+.15*sprint+.043*cos(frame.phase*2)),
    focus:max(.23*exert+.29*braced,roma?0:.6*wave**4),
    surprise:.15*see+.22*flight,
    squint, browLift:.42*see+.3*wave+.13*sin(phase*1.2),
    asymmetry:.17*glance*see+.11*wave,
    gazeX:authored*(glance*(.62-.31*exert)*(1-wave)+.49*wave)+(1-authored)*look.x,
    gazeY:authored*(.112*sin(phase*1.89)-.14*exert-.72*wave+.23*see)+(1-authored)*look.y
  };
}

function humminAttention(rig,frame,t,blinker,saccade) {
  const face=rig.humminFace;
  if(!face)return;
  const look=saccade.step(t,.28);
  if(saccade.jumped) blinker.trigger(t);
  face.blink.value=blinker.value(t);
  const hold=frame.emote<0?0:Math.sin(Math.PI*frame.emote);
  face.gaze.value.set(look.x*(1-hold), look.y*(1-hold));
}
