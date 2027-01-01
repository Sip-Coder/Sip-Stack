import {point} from './geometry.mjs';
import {grips} from './grips.mjs';

// Geometric screen only. Tests do not approve the trial for production.
export function assessFit({rows,samples,reverse,maxStrain,movingTriangles,shifts}) {
  if (rows.length!==396 || samples!==792 || !Number.isInteger(movingTriangles) ||
      movingTriangles<=0 || ![reverse,maxStrain].every(x=>Number.isFinite(x)&&x>=0))
    throw Error('Incomplete apple trial');
  const {sites,range:[lo,hi]}=grips.apple;
  const shift=Object.fromEntries(sites.map(k=>[k,Math.hypot(...point(shifts[k]))]));
  const bounds={};
  for (const name of [...sites,'palm','proximal','crossing']) {
    const values=rows.map(r=>r[name]);
    if (!values.every(Number.isFinite)) throw Error('Missing trial observation '+name);
    bounds[name]={min:Math.min(...values),max:Math.max(...values)};
  }
  const ok=reverse<1e-5 && maxStrain<=.05 &&
    bounds.palm.min>=lo && bounds.proximal.min>=lo &&
    rows.every(r=>r.crossing===0) &&
    sites.every(k=>shift[k]<=.00125 && bounds[k].min>=lo && bounds[k].max<=hi);
  return {ok,shift,bounds,maxStrain,movingTriangles,reverse,samples};
}
