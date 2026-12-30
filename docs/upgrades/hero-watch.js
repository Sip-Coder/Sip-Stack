import * as T from 'three';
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
  const g=mesh.geometry, posed=g.clone();
  const p=posed.attributes.position;
  const ramp=T.MathUtils.smoothstep;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const thumb=ramp(z,.017,.020)*(1-ramp(-y,.060,.067));
    const finger=ramp(z,-.029,.013);
    const dx=x+.006,dy=y+.047-.006*(1-finger);
    const w=ramp(-dy,-.006,.012)*(1-thumb);
    const angle=w*(.245+.233*finger);
    const opening=thumb*ramp(-y,.022,.053);
    p.setXYZ(i,x+dx*(Math.cos(angle)-1)-dy*Math.sin(angle)+.0026*opening,
      y+dy*(Math.cos(angle)-1)+dx*Math.sin(angle),
      z+.0021*opening+.07*w*z);
  }
  posed.computeVertexNormals();
  g.morphAttributes.position=[p];
  g.morphAttributes.normal=[posed.attributes.normal];
  g.computeBoundingSphere();
  mesh.updateMorphTargets();
  return (frame,grip)=>{
    const u=frame.emote;
    const settle=ramp(u,.035,.31)*(1-ramp(u,.665,.925));
    const loose=.42-.36*grip;
    mesh.morphTargetInfluences[0]=T.MathUtils.lerp(loose,.61+.06*Math.sin(10*u),settle);
  };
}
