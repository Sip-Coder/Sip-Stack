// A narrow replacement experiment. Change only the vertical position of a
// released cluster before the authored roll. This is not a reskinned replay.
export function freeDrop(rows) {
  const trial=structuredClone(rows), release=trial[265];
  if (release.t!==2.65 || !(release.floor>0)) throw Error('Missing picker release');
  for (const r of trial.slice(266,274)) {
    const floor=Math.max(0,release.floor-4.905*(r.t-release.t)**2);
    r.boxes[0][1]+=floor-r.floor;
    r.floor=floor;
  }
  return trial;
}

// Normalized inventory. A unit here means one authored pour, not a litre.
// Level planes must be horizontal. Interpolate the receiver within each
// time step and find the first downward crossing of each moving plane.
function crossing(rows,i,height) {
  const source=rows[i];
  const plane=j=>rows[j].glass[1]+height(rows[j]);
  if (source.start[1]<plane(i)) throw Error('Release below receiving plane');
  for (let j=i+1;j<rows.length;j++) {
    const a=rows[j-1], b=rows[j], dt=b.t-a.t;
    if (!(dt>0)) throw Error('Invalid receiver clock');
    const speed=(plane(j)-plane(j-1))/dt;
    const level=plane(j-1)+speed*(source.t-a.t);
    // Relative motion can have a past crossing. Use the larger root.
    const discriminant=speed*speed+19.62*(source.start[1]-level);
    if (discriminant<0) continue;
    const t=source.t+(-speed+Math.sqrt(discriminant))/9.81;
    if (t<a.t-1e-10 || t>b.t+1e-10) continue;
    const mix=k=>a.glass[k]+(b.glass[k]-a.glass[k])*(t-a.t)/dt;
    return {t,offset:Math.hypot(source.start[0]-mix(0),source.start[2]-mix(2))};
  }
  throw Error('No impact within observed receiver motion');
}

export function parcels({rows,profile}) {
  const [rim,radius]=profile[1].at(-1);
  const streamRadius=Math.max(...profile[2].map(r=>r[1]));
  const releases=[];
  for (let i=0;i<rows.length-1;i++) {
    const r=rows[i];
    if (r.state!=='pour') continue;
    if (!(r.gaps.axis<0)) throw Error('Bottle is not tipped');
    const lip=crossing(rows,i,()=>rim);
    const impact=crossing(rows,i,f=>f.level);
    const amount=(rows[i+1].t-r.t)*r.scale[0]**2;
    if (!(amount>0) || impact.t<lip.t) throw Error('Invalid parcel');
    releases.push({t:r.t,amount,rim:lip.t,arrival:impact.t,
      margin:radius-lip.offset-streamRadius*r.scale[0]});
  }
  if (!releases.length) throw Error('No releases');
  const total=releases.reduce((a,b)=>a+b.amount,0);
  const ledger=rows.map(({t})=>{
    const line={t,source:0,flight:0,received:0,spill:0};
    for (const p of releases) {
      const key=t<p.t?'source':t<p.rim?'flight':p.margin<0?'spill':t<p.arrival?'flight':'received';
      line[key]+=p.amount/total;
    }
    return line;
  });
  return {releases,ledger};
}
