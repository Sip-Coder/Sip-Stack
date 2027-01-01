import {audit} from './audit.mjs';
import {distance} from './geometry.mjs';

const digits=['index','middle','ring','pinky','thumb'];
const handles=[0,1].flatMap(s=>digits.map((_,f)=>s+'-'+f));

// Existing production checks use 0.32 mm on the apple, 0.40 mm on the
// spoon and allow greater compression on the crate's padded handles.
export const grips={
  apple:{sites:digits,range:[-.0001,.00032],speed:1,seconds:6.58,hz:60,state:'hold'},
  spoon:{sites:digits,range:[-.0001,.0004],speed:1,seconds:6.9,hz:60,state:'hold'},
  porter:{sites:handles,range:[-.0022,.0008],speed:2,seconds:36,hz:30,state:'carry'}
};

export function checkGrip(scene,rows) {
  const {sites,range,speed,seconds,hz,state}=grips[scene];
  const spec={
    start:state,end:state,maxSpeed:speed,maxStep:1/hz,
    limits:Object.fromEntries(sites.map(name=>[name,range])),
    states:{[state]:{support:sites,require:sites,next:[]}}
  };
  const result=audit(spec,rows);
  const seen=new Set();
  const reject=(reason,t,value)=>{
    if (!seen.has(reason)) result.failures.push({reason,t,value});
    seen.add(reason);
  };
  if (rows.length!==Math.ceil(seconds*hz)+1 || rows[0].t!==0 || rows.at(-1).t<seconds)
    reject('duration',rows.at(-1).t,rows.length);
  let travel=0, turn=0;
  for (const [i,r] of rows.entries()) {
    travel=Math.max(travel,distance(r.position,rows[0].position));
    if (scene==='porter') {
      if (r.mass!==8.4) reject('unloaded case',r.t,r.mass);
      if (!(r.share>0 && r.share<1)) reject('unbalanced load',r.t,r.share);
      if (!Number.isFinite(r.route)) reject('missing route',r.t,r.route);
    } else {
      if (Math.abs(Math.hypot(...r.axis)-1)>1e-5) reject('invalid axis',r.t,r.axis);
      if (i && distance(r.axis,rows[i-1].axis)>.2) reject('rotation jump',r.t,r.axis);
      turn=Math.max(turn,distance(r.axis,rows[0].axis));
    }
  }
  if (scene==='porter') {
    const route=rows.map(r=>r.route);
    const peak=Math.max(...route);
    const remaining=route.slice(route.indexOf(peak));
    const low=Math.min(...remaining);
    if (!(peak>11.92 && peak-route[0]>10 && low<.01 && route.at(-1)-low>.25))
      reject('no loaded return',0,peak);
  } else if (travel<.05 || turn<.1) reject('frozen inspection',0,{travel,turn});
  result.travel=travel;
  result.ok=!result.failures.length;
  return result;
}

export function checkCampus(traces) {
  const required=new Set(['Uni','Sip Academy'].flatMap(tab=>['apple','spoon'].map(s=>tab+'/'+s)));
  const reports={};
  for (const {edition,scene,actor,reverse,rows} of traces) {
    const key=edition+'/'+scene;
    if (!required.delete(key) || !(Number.isFinite(reverse) && reverse>=0 && reverse<1e-5))
      throw Error('Unexpected or unstable replay '+key);
    reports[key]={actor,reverse,...checkGrip(scene,rows)};
  }
  if (required.size) throw Error('Incomplete campus roster');
  return {ok:Object.values(reports).every(r=>r.ok),reports};
}
