import {point,distance} from './geometry.mjs';
import {grips,checkCampus} from './grips.mjs';

// Points are measured in the prop frame with a vertical handle axis. Require
// the thumb and average finger direction to occupy opposing hemispheres.
// This is a necessary condition for these wraps, not a force closure proof.
export function opposition(points) {
  function radial(key) {
    const [x,,z]=point(points[key]);
    const r=Math.hypot(x,z);
    if (r<1e-6) throw Error('Undefined radial direction');
    return [x/r,z/r];
  }
  const [tx,tz]=radial('thumb');
  let x=0,z=0;
  for (const key of ['index','middle','ring','pinky']) {
    const [u,v]=radial(key);
    x+=u;
    z+=v;
  }
  return Math.hypot(x,z)>1e-6? (tx*x+tz*z)/Math.hypot(x,z):1;
}

export function checkMesh(traces,measured) {
  const source=checkCampus(traces);
  if (measured.length!==traces.length) throw Error('Incomplete shell capture');
  const summary={};
  const refined=traces.map(({scene,edition,actor,rows},j)=>{
    const m=measured[j];
    const key=edition+'/'+scene;
    const {sites,range:[lo,hi]}=grips[scene];
    if (m.edition!==edition || m.actor!==actor || m.scene!==scene || m.rows.length!==rows.length ||
        !(m.queries>=rows.length*sites.length*2 && m.totalMs>0 && Number.isFinite(m.totalMs)) ||
        m.triangles!==(scene==='apple'?3840:560)) throw Error('Wrong shell '+key);
    if (scene==='apple' && point(m.scale).some(x=>Math.abs(x-4.08/3.6)>1e-6))
      throw Error('Incorrect peel scale');
    const metrics=summary[key]={outside:0,inside:0,maxDifference:0,maxCosine:null,maxShift:0,nearestFlips:0,patchFrames:0,
      queries:m.queries,usPerProbe:1000*m.totalMs/m.queries,buildMs:m.buildMs};
    const refinedRows=rows.map((r,i)=>{
      const {gaps,points,patches,analytic,t}=m.rows[i];
      if (t!==r.t) throw Error('Wrong time '+t);
      for (const name of sites) {
        const d=gaps[name];
        if (!Number.isFinite(d) || analytic[name]!==r.gaps[name]) throw Error('Inconsistent sample '+name);
        if (d>hi) metrics.outside++;
        if (d<lo) metrics.inside++;
        metrics.maxDifference=Math.max(metrics.maxDifference,Math.abs(d-analytic[name]));
        metrics.maxShift=Math.max(metrics.maxShift,distance(points[name],m.rows[0].points[name]));
      }
      // The closest vertex can change between opposite sides of the same
      // pad. Keep that diagnostic separate from loaded patch opposition.
      if (opposition(points)>=0) metrics.nearestFlips++;
      if (sites.every(name=>gaps[name]<=hi)) {
        const cosine=opposition(patches);
        metrics.patchFrames++;
        metrics.maxCosine=Math.max(metrics.maxCosine??-1,cosine);
        if (cosine>=0) metrics.firstUnopposed??=t;
      }
      return {...r,gaps};
    });
    return {scene,edition,actor,rows:refinedRows,reverse:m.reverse};
  });
  const {reports}=checkCampus(refined);
  for (const [key,r] of Object.entries(reports)) {
    const m=summary[key];
    if (m.firstUnopposed!==undefined) r.failures.push({reason:'unopposed thumb',t:m.firstUnopposed});
    r.ok=r.ok && !r.failures.length && source.reports[key].ok;
    r.mesh=m;
  }
  return {ok:Object.values(reports).every(r=>r.ok),reports,refined};
}
