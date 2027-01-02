import * as T from 'three';
import {staggerFingers} from './hero-hands.js';
import {explorerLimb} from '../characters/human-exterior.js';
import {shell} from '../characters/sippy-tailoring.js';

// Register the leather to the same cross sections as the knit. The
// forearm is not round. Turning the whole strap about the elbow axis
// would leave a gap at the wrist and bury the other side of the band.
export function fitWatch(rig) {
  const strap=rig.garments.surfaces.watch[0], dial=strap.parent.children[1];
  const elbow=rig.anatomy.joints.forearmL;
  const angle=Math.PI/2-.30;
  const at=(y,a,rise)=>explorerLimb(rig,'L',false,[Math.sin(a),y,Math.cos(a)],rise,.176,.143)
    .map((v,i)=>v-elbow.getComponent(i));
  strap.geometry=shell(6,48,(v,u,inner)=>{
    const lip=.00032*Math.sin(Math.PI*v);
    return at(-.3135+.012*v,u*Math.PI*2,inner?.00691:.00822+lip);
  },true);
  dial.rotation.y=angle;
  dial.position.fromArray(at(-.3075,angle,.01045));
  return dial;
}

// The scanned hand is curled. Let the fingers uncurl at the knuckles
// during the check, less on the ulnar side. Keep the wrist ring and
// nail beds on the same surface.
export function easeHand(hand) {
  const mesh=hand.getObjectByName('Left hand');
  const p=mesh.geometry.attributes.position.clone();
  const ramp=T.MathUtils.smoothstep;
  const v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const thumb=ramp(z,.017,.020)*(1-ramp(-y,.060,.067));
    const finger=ramp(z,-.029,.013);
    const f=T.MathUtils.clamp(Math.round(1-z/.0125),0,3);
    // Extend only partway from the curled scan. No overshoot on the
    // terminal hinge when the index leads the wrist check.
    const w=(1-thumb)*(.62+.38*finger);
    mesh.userData.hinges(v.set(x,y,z),f,-.255*w,-.18*w);
    const opening=thumb*ramp(-y,.022,.053);
    p.setXYZ(i,v.x+.0026*opening,v.y,v.z+.0021*opening+.07*w*z*ramp(-y,.045,.062));
  }
  const pose=staggerFingers(mesh,p,.035,.31,.665,.925);
  return (frame,grip)=>{
    const u=frame.emote;
    pose(u,.42-.36*grip,.61+.055*ramp(u,.22,.36)-.09*ramp(u,.45,.63));
  };
}
