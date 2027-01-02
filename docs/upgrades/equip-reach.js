import {Vector3,MathUtils} from 'three';
import {freeLength} from './hand-proportions.js';

// Work on the skinned sections, after the welded web and the grip pose
// but before the nails. The centre line turns at the two folding joints.
export function fitReach(start,touch,hand){
  const vec=()=>new Vector3();
  const path=Array.from({length:4},()=>Array.from({length:12},vec));
  const v=vec(),move=vec(),normal=vec(),scratch=vec(),before=vec(),trial=vec();
  const outward=vec(),axis=vec();
  const length=p=>p[0].distanceTo(p[3])+p[3].distanceTo(p[6])+p[6].distanceTo(p[11]);
  // Slide around the prop instead of through it. Use the local surface
  // normal at the nearest pad, retaining clearance under a loaded grip.
  function slide(p){
    const gap=touch.distance(p),e=.00001;
    const trialGap=touch.distance(trial.copy(p).add(move));
    if(gap>.005 && trialGap>.00012)return;
    const weight=1-MathUtils.smoothstep(gap,.0005,.005);
    const desired=Math.max(.00012,MathUtils.lerp(trialGap,gap,weight));
    for(let n=0;n<2;n++){
      const d=touch.distance(trial);
      if(Math.abs(desired-d)<.000002)break;
      for(const axis of ['x','y','z']){
        scratch.copy(trial);
        scratch[axis]+=e;
        normal[axis]=touch.distance(scratch)-d;
      }
      trial.addScaledVector(normal.normalize(),desired-d);
    }
    move.subVectors(trial,p);
  }
  return (buffer,normals,pressure)=>{
    outward.set(0,-1,0).applyQuaternion(hand.quaternion);
    function center(point,first){
      point.setScalar(0);
      for(let j=0;j<12;j++)point.add(v.fromArray(buffer,3*(first+j)));
      point.divideScalar(12);
    }
    for(const [f,p] of path.entries())for(let k=0;k<12;k++)center(p[k],start+144*f+12*k);
    // Estimate one middle reach from all three long fingers. The little
    // finger doubles back in several source poses and biases that estimate.
    const middle=(length(path[2])+length(path[1])/freeLength[2]+length(path[3])/freeLength[0])/3;
    for(const [f,p] of path.entries()){
      const target=middle*freeLength[3-f];
      for(let pass=0;pass<6;pass++){
        const scale=target/length(p)-1;
        if(pass>0&&Math.abs(scale)<.001)break;
        for(let k=1;k<12;k++){
          const first=start+144*f+12*k;
          move.subVectors(p[k],p[0]).multiplyScalar(scale);
          // Blend the intermediate sections along each bone. The
          // exported buried first segment otherwise doubles back.
          if(pass===0&&k<3)move.add(before.lerpVectors(p[0],p[3],k===1?.38:.72)
            .sub(p[k]).multiplyScalar(1+scale));
          before.copy(move);
          for(let j=0;j<12;j++){
            const i=first+j;
            v.fromArray(buffer,3*i);
            move.copy(before);
            if(k===1){
              // Exit the web on its distal side before curling. The
              // barista folds back across the web during the dial turn.
              axis.subVectors(v,p[0]);
              const depth=axis.dot(outward)+move.dot(outward);
              const floor=.0035*hand.scale.y;
              if(depth<floor)move.addScaledVector(outward,floor-depth);
            }
            slide(v);
            v.add(move).toArray(buffer,3*i);
            pressure[i]=touch.load(v);
          }
          center(p[k],first);
        }
      }
    }
  };
}
