// Re-time the existing tuck without changing the duration or the floor
// solver. The two brief slowdowns sit at the boot/shoulder and pack/boot
// support changes. The wider pack reaches those points earlier on Sippy.
// Sine coefficients fit to 60 Hz studio hip, head, wrist and ankle paths.
// All terms vanish at both ends. No previous frame or seek state is needed.
const sippy=[.01640,.03433,.00592,.02319,.00522,.00109,.00130,-.00516,.00123,-.00159];
const roma=[-.00698,.03486,.00943,.02276,.00443,-.00183,.00054,-.00351,.00080,-.00034];

export function rollPhase(t,guide){
  let u=t;
  const weights=guide?roma:sippy;
  for(let i=0;i<weights.length;i++)u+=weights[i]*Math.sin((i+1)*Math.PI*t);
  return u;
}

export function settleRoll(rig,guide){
  const hip=rig.hips.rotation;
  // The controller stores sin(pi*t) on the lateral tilt and one complete
  // eased turn on X. The latter disambiguates the two sides of the tuck.
  const tuck=Math.min(1,Math.max(0,-hip.z/.24));

  const first=Math.asin(tuck)/Math.PI;
  const u=rollPhase(hip.x>Math.PI?1-first:first,guide);
  const next=Math.sin(Math.PI*u),ratio=tuck<1e-6?1:next/tuck;
  hip.x=2*Math.PI*u*u*(3-2*u);
  hip.z=-.24*next;
  for(const node of [rig.chest,rig.head,rig.thighL,rig.thighR,rig.shinL,rig.shinR,
    rig.footL,rig.footR,rig.upperArmL,rig.upperArmR,rig.forearmL,rig.forearmR])
    node.rotation.x*=ratio;
  return u;
}

// Preserve the actual relaxed pose at entry. Both studio modes replay
// from an idle or locomotion tick, including after a seek. Never feed a
// blended tick back into the reference pose.
export function rollArms(rig){
  const arms=[rig.upperArmL,rig.upperArmR,rig.forearmL,rig.forearmR];
  const rest=arms.map(node=>node.quaternion.clone());
  return u=>{
    if(u===null){
      arms.forEach((node,i)=>rest[i].copy(node.quaternion));
    }else if(u<.18){
      const t=u/.18;
      arms.forEach((node,i)=>node.quaternion.slerp(rest[i],1-t*t*(3-2*t)));
    }
  };
}
