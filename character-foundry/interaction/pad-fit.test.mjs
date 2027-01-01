import {test} from 'node:test';
import assert from 'node:assert/strict';
import {correction,influence} from './pad-fit.mjs';

test('local fit moves only an unsupported digit along its shell projection',()=>{
  const d=correction([.041,0,0],[.040,0,0],.001);
  assert.ok(Math.abs(d[0]+.0008)<1e-10);
  assert.equal(Math.hypot(d[1],d[2]),0);
  assert.deepEqual(correction([.04,0,0],[.04,0,0],-.00003),[0,0,0]);
  assert.throws(()=>correction([0,0,0],[0,0,0],-.001));
  assert.throws(()=>correction([.042,0,0],[.04,0,0],.002));
  assert.throws(()=>correction([.041,0,0],[.039,0,0],.001));
});
test('pin proximal ring and keep distal pad translation rigid',()=>{
  assert.equal(influence(0),0);
  assert.equal(influence(1),0);
  for (let i=2;i<=7;i++) assert.ok(influence(i)>influence(i-1));
  for (let i=7;i<12;i++) assert.equal(influence(i),1);
  assert.throws(()=>influence(-1));
});

import {assessFit} from './fit-check.mjs';
test('trial rejects crossings, proximal intrusion, stretch and unstable replay',()=>{
  const sites=['index','middle','ring','pinky','thumb'];
  const trial={samples:792,reverse:0,movingTriangles:630,maxStrain:.03,
    shifts:Object.fromEntries(sites.map(k=>[k,[0,0,.0002]])),
    rows:Array.from({length:396},()=>({palm:.001,proximal:.002,crossing:0,
      ...Object.fromEntries(sites.map(k=>[k,.0002]))}))};
  assert.equal(assessFit(trial).ok,true);
  for(const breakFit of [t=>t.rows[50].crossing=1,t=>t.rows[90].proximal=-.001,
      t=>t.maxStrain=.1,t=>t.reverse=.02,t=>t.rows[120].index=.0006]) {
    const candidate=structuredClone(trial);
    breakFit(candidate);
    assert.equal(assessFit(candidate).ok,false);
  }
  trial.rows.pop();
  assert.throws(()=>assessFit(trial));
});
