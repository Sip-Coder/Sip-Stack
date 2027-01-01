// Opt-in offline microbenchmark. Production never imports the WASM bindings.
import {evidence} from './evidence.mjs';
import {statSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {cpus} from 'node:os';
import assert from 'node:assert/strict';
import {sweep} from './sweep.mjs';
import {separation,orientedBox} from './geometry.mjs';

const source = new URL('./.bench/node_modules/@dimforge/rapier3d-compat/rapier.mjs',import.meta.url);
const start = performance.now();
const {default:R} = await import(source);
await R.init();
const initMs = performance.now()-start;
assert.equal(R.version(),'0.19.3');
const rows = evidence(['picker']).picker.data;
assert.equal(rows.length,531);
const vector = ([x,y,z]) => ({x,y,z});
const identity = {x:0,y:0,z:0,w:1};
function pair(a,b) {
  for (const v of [a,b]) assert.ok(v.length===6 && v.every(Number.isFinite) && v.slice(3).every(n=>n>0));
  const x = new R.Cuboid(...a.slice(3)), y = new R.Cuboid(...b.slice(3));
  const p = vector(a), q = vector(b);
  return {
    analytic:()=>separation(a,b)<=0,
    rapier:()=>x.intersectsShape(p,identity,y,q,identity)
  };
}

// Rotating handle proxy with pad centers alternately inside, near and far.
// These are controlled samples, not observations from the production rig.
function rotated(k) {
  const angle = k*Math.PI/180;
  const q = [0,0,Math.sin(angle/2),Math.cos(angle/2)];
  const extent = [.12,.016,.012], radius = .007;
  const p = [.085,.008+.008*(k%7),.003];
  const world = [p[0]*Math.cos(angle)-p[1]*Math.sin(angle),
    p[0]*Math.sin(angle)+p[1]*Math.cos(angle),p[2]];
  const sdf = orientedBox([0,0,0],extent,q);
  const handle = new R.Cuboid(...extent), pad = new R.Ball(radius);
  const pos = vector(world), origin = vector([0,0,0]), rotation = {...vector(q),w:q[3]};
  const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
  const aabb = [0,0,0,c*extent[0]+s*extent[1],s*extent[0]+c*extent[1],extent[2]];
  return {
    analytic:()=>sdf(world)<=radius,
    rapier:()=>handle.intersectsShape(origin,rotation,pad,pos,identity),
    broad:()=>separation(aabb,[...world,radius,radius,radius])<=0
  };
}
// Fixed-size tools sweep past a moving support. All endpoints are clear.
// Alternate crossings and near misses. The velocity unit is metres/step.
function crossing(i) {
  const y=i%2?.024:.008, shift=.002*(i%9);
  const a=[-.07,y,0,.008,.006,.01], b=[shift,0,0,.01,.01,.03];
  const c=[.07,y,0,...a.slice(3)], d=[shift-.01,0,0,...b.slice(3)];
  const tool=new R.Cuboid(...a.slice(3)), support=new R.Cuboid(...b.slice(3));
  const from=vector(a), base=vector(b), va=vector([.14,0,0]), vb=vector([-.01,0,0]);
  const cast=()=>tool.castShape(from,identity,va,support,base,identity,vb,0,1,true);
  assert.ok(separation(a,b)>0 && separation(c,d)>0);
  const t=sweep(a,b,c,d)?.enter;
  const rapier=cast()?.time_of_impact;
  assert.equal(t!==undefined,i%2===0);
  assert.equal(t!==undefined,rapier!==undefined);
  return {analytic:()=>sweep(a,b,c,d)!==null,rapier:()=>cast()!=null,
    error:t===undefined?0:Math.abs(t-rapier)};
}

function measure(cases) {
  const truth = cases.map(c=>c.rapier());
  assert.deepEqual(cases.map(c=>c.analytic()),truth);
  const hits = truth.filter(Boolean).length;
  const times = {analytic:[],rapier:[]};
  const repeats = 20;
  for (let round=0;round<19;round++) {
    for (const key of round%2 ? ['analytic','rapier'] : ['rapier','analytic']) {
      let count = 0;
      const then = performance.now();
      for (let n=0;n<repeats;n++) for (const c of cases) count+=Number(c[key]());
      const ns = (performance.now()-then)*1e6/(cases.length*repeats);
      assert.equal(count,hits*repeats);
      if (round>=4) times[key].push(ns);
    }
  }
  for (const key in times) {
    const sorted = times[key].sort((a,b)=>a-b);
    times[key] = {medianNs:Math.round(sorted[7]),maxNs:Math.round(sorted.at(-1))};
  }
  return {samples:cases.length,hits,disagreements:0,...times};
}
const crossings=rows.map((_,i)=>crossing(i));
const actual = rows.map(({boxes})=>pair(...boxes));
const synthetic = rows.map((_,i)=>rotated(i));
const control = rows.map(({boxes:[a,b]})=>pair(a,[...a.slice(0,3),...b.slice(3)]));
assert.ok(control.every(c=>c.analytic() && c.rapier()));
assert.ok(synthetic.some(c=>c.analytic()) && synthetic.some(c=>!c.analytic()));
console.log(JSON.stringify({node:process.version,cpu:cpus()[0].model,rapier:R.version(),
  moduleBytes:statSync(source).size,initMs:+initMs.toFixed(2),positiveControls:control.length,
  picker:measure(actual),rotating:measure(synthetic),
  crossing:{...measure(crossings),maxStepError:Math.max(...crossings.map(c=>c.error))},
  broadFalsePositives:synthetic.filter(c=>c.broad()&&!c.rapier()).length},null,2));
