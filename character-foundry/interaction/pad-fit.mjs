// Disposable Apple trial. Keep the palm and first two rings fixed. Use a
// single prop-space correction per digit for the complete hold and replay.
import {distance,point} from './geometry.mjs';

export function correction(p,nearest,gap,max=.00125) {
  point(p);
  point(nearest);
  if (!Number.isFinite(gap) || !Number.isFinite(max) || max<0) throw Error('Invalid fit parameters');
  if (gap<-.0001) throw Error('Existing penetration');
  if (gap<=.00032) return [0,0,0];
  if (Math.abs(distance(p,nearest)-gap)>1e-7) throw Error('Unmatched shell target');
  const step=gap-.00020;
  if (step>max) throw Error('Pad correction exceeds budget');
  return p.map((x,i)=>(nearest[i]-x)*step/gap);
}

export function influence(row) {
  if (!Number.isInteger(row) || row<0) throw Error('Invalid digit ring');
  const u=Math.min(1,Math.max(0,(row-1)/6));
  return u*u*(3-2*u);
}

// This trial never writes to the observed mesh. Signed queries use the same
// transformed peel as the baseline. Guard proximal contact and mesh strain.
export function appleTrial({signed,tree,body,vector,patch}) {
  const report={shifts:{},samples:0,reverse:0,maxStrain:0,rows:[]};
  const prev=[],next=[],edges=[];
  let intersects;
  const p=vector(),q=vector();
  function sample({k,local,positions,ranges},points,gaps) {
    const start=ranges[0].first-56-209;
    const end=ranges.at(-1).end;
    if (!report.samples) {
      if (end-start!==681 || k!==0) throw Error('Unexpected apple hand');
      for (const {name} of ranges) {
        const nearest=tree.closestPointToPoint(p.fromArray(points[name])).point;
        report.shifts[name]=correction(points[name],nearest.toArray(),gaps[name]);
      }
      for (let i=start;i<end;i++) {
        prev.push(vector());
        next.push(vector());
      }
      const index=body.geometry.index.array;
      const moving=new Set(),faces=[];
      for (const {name,first,end:last} of ranges) {
        if (Math.hypot(...report.shifts[name])===0) continue;
        for (let j=first-40;j<last;j++) moving.add(j);
      }
      for (let i=0;i<index.length;i+=3) {
        if (moving.has(index[i]) || moving.has(index[i+1]) || moving.has(index[i+2])) {
          for (let j=0;j<3;j++) {
            const id=index[i+j]-start;
            if (id<0 || id>=681) throw Error('Incomplete finger patch');
            faces.push(id);
          }
        }
        for (let j=0;j<3;j++) {
          const a=index[i+j],b=index[i+(j+1)%3];
          if (a>=start && a<end && b>=start && b<end && a!==b)
            edges.push([a-start,b-start]);
        }
      }
      report.movingTriangles=faces.length/3;
      intersects=faces.length?patch(faces):()=>false;
      if (!edges.length) throw Error('No digit edges');
    }
    report.samples++;
    for(let j=start;j<end;j++) {
      const v=prev[j-start].fromArray(positions,j*3).applyMatrix4(local);
      next[j-start].copy(v);
    }
    const after={};
    let proximal=Infinity;
    for (const {name,first,end:last} of ranges) {
      let best=Infinity;
      q.fromArray(report.shifts[name]);
      for(let j=first-56;j<last;j++) {
        const row=Math.floor((j-first+56)/8);
        const v=next[j-start].addScaledVector(q,influence(row));
        const d=signed(v);
        if (j>=first) best=Math.min(best,d);
        else proximal=Math.min(proximal,d);
      }
      after[name]=best;
    }
    let palm=Infinity;
    for(let i=0;i<209;i++) palm=Math.min(palm,signed(next[i]));
    for (const [a,b] of edges) {
      const before=prev[a].distanceTo(prev[b]);
      const now=next[a].distanceTo(next[b]);
      if (before>.0001) report.maxStrain=Math.max(report.maxStrain,Math.abs(now/before-1));
      else if (Math.abs(now-before)>.00001) throw Error('Split seam');
    }
    const values={...after,palm,proximal,crossing:Number(intersects(next))};
    if (report.rows[k]) {
      for (const name in values)
        report.reverse=Math.max(report.reverse,Math.abs(values[name]-report.rows[k][name]));
    } else report.rows[k]=values;
  }
  return {sample,report};
}
