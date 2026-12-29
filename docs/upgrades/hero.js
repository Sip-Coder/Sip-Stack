import {heroTailoring} from './hero-tailoring.js';

// The controller rebuilds the joint rotations at each fixed tick. Add the
// performance here, before cloth, hair, optical displays and face posing.
export function heroStudy(rig) {
  heroTailoring(rig);
  const robot = rig.name === 'hummin', roma = rig.name === 'roma';
  // Settle the shoulders away from the jaw and ease the neckline. The
  // measured elbow and wrist offsets remain the same through each stride.
  if (!robot) {
    rig.head.position.y += roma ? .007 : .005;
    if (!roma) {
      // Fold the hood away from the jaw as the head turns. Keep the
      // raised back and the thickness between the two fabric layers.
      for (const piece of rig.garments.surfaces.hood) {
        const p = piece.geometry.attributes.position;
        for (let i=0; i<p.count; ++i) {
          const front = Math.min(1,Math.max(0,(p.getZ(i)-.014)/.075));
          p.setY(i,p.getY(i)-.042*front);
        }
        piece.geometry.computeVertexNormals();
      }
    }
    rig.root.userData.yoke = rig.chest.matrixWorld;
    rig.head.traverse(node => { node.userData.aboveCollar = true; });
  }
  const handedness = roma ? -1 : 1;
  const {sin,cos} = Math;
  return (frame,t) => {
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
    }
  };
}
