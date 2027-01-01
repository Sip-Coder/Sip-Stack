import {distance,point,reach} from './geometry.mjs';

// Every state declares required contacts, support and legal successors.
// A gap is the closest signed distance for one named pad or support patch.
export function audit(spec,frames) {
  const {states,start,end,maxSpeed,maxStep,limits} = spec;
  if (![maxSpeed,maxStep].every(n => Number.isFinite(n) && n>0) ||
      !Object.hasOwn(states,start) || !Object.hasOwn(states,end)) throw Error('Invalid trace policy');
  for (const [name,s] of Object.entries(states)) {
    if (!s.next.every(n => Object.hasOwn(states,n)) ||
        !s.require.every(n => Object.hasOwn(limits,n)) ||
        (!s.support.length && !s.flight) || !s.support.every(n => s.require.includes(n)))
      throw Error('Invalid state '+name);
  }
  for (const [key,range] of Object.entries(limits)) {
    if (range.length!==2 || !range.every(Number.isFinite) || range[0]>range[1])
      throw Error('Invalid limits '+key);
  }
  if (!Array.isArray(frames) || frames.length<2) throw Error('Missing trace');
  const failures = new Map(), extrema = Object.create(null);
  let previous, launch;
  for (const [i,f] of frames.entries()) {
    const fail = (reason,value=null) => {
      if (!failures.has(reason)) failures.set(reason,{reason,i,t:f.t,value});
    };
    if (!Object.hasOwn(states,f.state) || !Number.isFinite(f.t)) throw Error('Invalid frame '+i);
    const state = states[f.state];
    point(f.position);
    if (f.visible!==true || !f.id || f.id!==frames[0].id) fail('missing or replaced prop');
    if (!previous && f.state!==start) fail('initial state');
    if (previous) {
      const dt = f.t-previous.t;
      if (dt<=0 || dt>maxStep+1e-9) fail('sampling',dt);
      if (distance(f.position,previous.position)>maxSpeed*dt+1e-8) fail('teleport');
      if (f.state!==previous.state && !states[previous.state].next.includes(f.state))
        fail('transfer');
    }
    for (const key of state.require) {
      const gap = f.gaps?.[key], [lo,hi] = limits[key];
      if (!Number.isFinite(gap)) { fail('missing '+key); continue; }
      const e = extrema[key] ??= {min:Infinity,max:-Infinity};
      if (gap<e.min) Object.assign(e,{min:gap,minTime:f.t});
      if (gap>e.max) Object.assign(e,{max:gap,maxTime:f.t});
      if (gap<lo) fail('penetration '+key,gap);
      if (gap>hi) fail((state.support.includes(key)?'unsupported ':'gap ')+key,gap);
    }
    for (const side of state.arms??[]) {
      const a = f.arms?.[side];
      if (!a) { fail('missing arm '+side); continue; }
      const error = reach(a.root,a.wrist,a.upper,a.fore);
      if (error>1e-5) fail('reach '+side,error);
    }
    // Compare every flight sample to the release, so drift cannot accumulate.
    if (state.flight && !launch) {
      if (!previous) throw Error('Flight requires a release frame');
      launch = {...previous,velocity:point(previous.velocity)};
    }
    if (launch) {
      const dt = f.t-launch.t;
      const expected = launch.position.map((x,k) =>
        x+dt*launch.velocity[k]-(k===1?4.905*dt*dt:0));
      if (distance(expected,f.position)>.003) fail('ballistic path',distance(expected,f.position));
      if (!state.flight) launch = null;
    }
    previous = f;
  }
  if (previous.state!==end) failures.set('end',{reason:'incomplete',t:previous.t});
  return {ok:!failures.size,count:frames.length,failures:[...failures.values()],extrema};
}
