import {audit} from './audit.mjs';

function cadence(data,count) {
  if (!(Number.isFinite(data.reverse) && data.reverse>=0 && data.reverse<1e-5) ||
      data.rows.length!==count || data.rows.some((f,i)=>f.t!==i/60))
    throw Error('Incomplete 60 Hz capture or unstable replay');
}

export function checkVat(data) {
  cadence(data,463);
  const hold=['hand0','hand1'];
  const phase=(next,...extra)=>({next:[next],support:hold,require:[...hold,'overlap',...extra]});
  const result=audit({
    start:'rest',end:'rest',maxSpeed:.6,maxStep:1/60,
    limits:{hand0:[0,.0005],hand1:[0,.0005],overlap:[0,.0005],
      recovery:[0,.0001],depth:[.08,.12],error:[0,.0005]},
    states:{rest:phase('lower','recovery'),lower:phase('press'),
      press:phase('withdraw','error','depth'),withdraw:phase('rest')}
  },data.rows);
  const presses=[0,0];
  for (const [i,r] of data.rows.entries()) {
    if (r.state!=='press') continue;
    if (!Number.isInteger(r.hits) || r.hits<=0) throw Error('Missing tooth samples at '+r.t);
    presses[Math.floor(i/231)]+=r.hits;
  }
  if (presses.some(n=>n<500)) result.failures.push({reason:'missing press',presses});
  return {...result,presses,ok:result.failures.length===0};
}

// A service prop must transfer support through a dual-contact state.
// Do not require a closed pinky during release, but record its early opening.
function service(rows,base,pad) {
  const bottle=base==='bottleBase';
  const grip=bottle?[-.002,.002]:[-.001,.0015];
  const states={
    held:{support:[pad],require:[pad],next:['both']},
    both:{support:[pad,base],require:[pad,base],next:['held','parked']},
    parked:{support:[base],require:[base],next:['both']}
  };
  const trace=rows.map(r=>{
    const d=r.gaps[pad], table=r.gaps[base];
    if (![d,table,r.gaps[pad+'Pinky']].every(Number.isFinite)) throw Error('Missing service observation');
    // Negative interpenetration stays in the relevant contact state so
    // the lower bound is enforced even during a transfer.
    const state=table>.0005?'held':d<=grip[1]?'both':'parked';
    return {...r,state,position:bottle?r.position:r.glass,id:bottle?r.id:r.glassId};
  });
  const result=audit({start:'held',end:'held',maxStep:1/60,maxSpeed:.85,
    limits:{[pad]:grip,[base]:[-.0005,.0005]},states},trace);
  const parked=trace.filter(r=>r.state==='parked');
  if (!parked.length) result.failures.push({reason:'never parked'});
  result.ok=!result.failures.length;
  result.earlyPinky=trace.filter(r=>r.state==='held' && r.gaps[pad+'Pinky']>grip[1]).map(r=>r.t);
  return result;
}

export function checkHost(data) {
  const {rows,profile,duration}=data;
  if (!(duration>13 && duration<14 && data.tiles>0)) throw Error('Wrong service layout');
  cadence(data,Math.floor(duration*60)+1);
  const bottle=service(rows,'bottleBase','label'), glass=service(rows,'glassBase','stem');
  const [rim,radius]=profile[1].at(-1);
  const [jetBottom,jetTop]=profile[2];
  if (!(rim>.18 && rim<.21 && radius>.02 && radius<.04 &&
        jetBottom[0]===-1 && jetTop[0]===0)) throw Error('Unknown glass or stream');
  const faults=new Map(), disconnected=[];
  let phase='ready', active=0, hits=0, maxLip=0, minMargin=Infinity, firstHit,lastHit;
  for (const [i,r] of rows.entries()) {
    const {lip,axis,impact,offset}=r.gaps;
    const fail=reason=>{if (!faults.has(reason)) faults.set(reason,{reason,t:r.t});};
    if (![lip,axis,impact,offset,r.level,r.fill,...r.scale,...r.start].every(Number.isFinite))
      throw Error('Invalid jet data');
    const pouring=r.scale[0]>.001 && r.scale[1]>.0001;
    if (r.level>rim) fail('overflow');
    if (pouring) {
      active++;
      if (phase==='done') fail('unexpected restart');
      if (phase==='ready') phase='start';
      maxLip=Math.max(maxLip,lip);
      if (lip>.001) fail('detached stream');
      if (axis>=0 || r.start[1]<=r.glass[1]+rim) fail('uphill pour');
      const margin=radius-offset-Math.max(jetBottom[1],jetTop[1])*r.scale[0];
      minMargin=Math.min(minMargin,margin);
      if (margin<=0) fail('missed rim');
      if (Math.abs(impact)<=.001) {
        if (phase==='tail') fail('broken stream');
        phase='wet';
        hits++;
        firstHit??=r.t;
        lastHit=r.t;
      } else if (phase==='wet') phase='tail';
      if (impact<-.002) fail('submerged jet');
    } else if (phase!=='ready') phase='done';
    // Measured moving splash surface. Avoid treating sub-40 micron
    // interpolation noise as a transfer. This is not a volume estimate.
    if (i && r.level-rows[i-1].level>.00004 && (!pouring || Math.abs(impact)>.001))
      disconnected.push(r.t);
    if (!pouring && r.fill<rows[Math.max(i-1,0)].fill-.001) fail('unexplained drain');
  }
  if (hits<60 || phase!=='done') faults.set('cycle',{reason:'missing pour or cutoff'});
  if (disconnected.length) faults.set('fill',{reason:'rise without impact',t:disconnected[0],count:disconnected.length});
  const failures=[...faults.values()];
  return {ok:bottle.ok && glass.ok && !failures.length,count:rows.length,active,hits,
    firstHit,lastHit,maxLip,minMargin,failures,bottle,glass};
}
