import {distance,point,reach} from './geometry.mjs';

const delta = (a,b)=>a.map((v,i)=>v-b[i]);
const along = (v,axis,s)=>v.map((n,i)=>n+axis[i]*s);
const dot = (a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);

// Fixed-length two-link IK. The pole is a point on the desired bend side.
// Return an explicit rejection rather than stretching limbs or moving the prop.
export function fitArm({root,wrist,upper,fore,pole,minBend=0,maxBend=Math.PI}) {
  point(pole);
  const error=reach(root,wrist,upper,fore);
  if (!(0<=minBend && minBend<=maxBend && maxBend<=Math.PI)) throw Error('Invalid elbow interval');
  if (error>1e-9) return {ok:false,reason:'reach',error};
  const d=distance(root,wrist);
  if (d<1e-9) return {ok:false,reason:'coincident target'};
  const axis=delta(wrist,root).map(v=>v/d);
  const projection=(d*d+upper*upper-fore*fore)/(2*d);
  const radius=Math.sqrt(Math.max(0,upper*upper-projection*projection));
  const bend=Math.acos(Math.min(1,Math.max(-1,(d*d-upper*upper-fore*fore)/(2*upper*fore))));
  if (bend<minBend || bend>maxBend) return {ok:false,reason:'joint limit',bend};
  const offset=delta(pole,root);
  const radial=along(offset,axis,-dot(offset,axis));
  const length=Math.hypot(...radial);
  if (length<1e-9 && radius>1e-8) return {ok:false,reason:'ambiguous pole'};
  const elbow=along(along(root,axis,projection),radial,radius/(length||1));
  return {ok:true,elbow,bend};
}

// One fixed grip orientation. Each pad contributes a world-space translation
// to align its current point with its assigned surface site. The weighted
// least-squares offset is accepted only if *every* pad remains in tolerance.
export function fitGrip(pads,maxShift) {
  if (!pads.length || !Number.isFinite(maxShift) || maxShift<0) throw Error('Invalid fit');
  let weight=0, sum=[0,0,0];
  for (const {from,to,weight:w=1,tolerance} of pads) {
    if (!(Number.isFinite(w) && w>0 && Number.isFinite(tolerance) && tolerance>=0))
      throw Error('Invalid pad constraint');
    sum=along(sum,delta(point(to),point(from)),w);
    weight+=w;
  }
  const shift=sum.map(v=>v/weight);
  const errors=pads.map(({from,to})=>distance(along(from,shift,1),to));
  const ok=Math.hypot(...shift)<=maxShift && errors.every((e,i)=>e<=pads[i].tolerance);
  return {ok,shift,errors};
}
