import test from 'node:test';
import assert from 'node:assert/strict';
import {parcels,freeDrop} from './release.mjs';
import {landing} from './geometry.mjs';

function pour(speed=0) {
  return {profile:[[],[[.1,.03]],[[-1,.003],[0,.004]]],
    rows:Array.from({length:60},(_,i)=>({
      t:i/60,state:i<6?'pour':'dry',gaps:{axis:-.4},start:[0,.3,0],
      level:.04,glass:[i*speed/60,0,0],scale:[1,.26,1]
    }))};
}
test('receiver moves during flight, inventory accounts for spills',()=>{
  for (const speed of [0,.5]) {
    const {ledger,releases}=parcels(pour(speed));
    assert.equal(releases.length,6);
    assert.ok(Math.abs(releases[0].arrival-landing([0,.3,0],[0,0,0],.04).time)<1e-10);
    assert.ok(ledger[7].flight>.99);
    assert.ok(ledger.every(r=>Math.abs(1-r.source-r.flight-r.received-r.spill)<1e-10));
    assert.ok(ledger.at(-1)[speed?'spill':'received']>.99);
  }
});
test('a raised receiver shortens flight and an uphill pour rejects',()=>{
  const data=pour();
  data.rows.forEach(r=>r.glass[1]=.1*r.t);
  const p=parcels(data).releases[0];
  assert.ok(Math.abs(.3-4.905*p.arrival**2-.1*p.arrival-.04)<1e-10);
  data.rows[2].gaps.axis=0;
  assert.throws(()=>parcels(data));
});
test('drop leaves source trace and subsequent rolling phase intact',()=>{
  const rows=Array.from({length:280},(_,i)=>({t:i/100,floor:.012,boxes:[[0,.1,0]]}));
  const result=freeDrop(rows);
  assert.deepEqual(rows[265],result[265]);
  assert.equal(rows[270].floor,.012);
  assert.equal(result[270].floor,0);
  assert.deepEqual(rows.slice(274),result.slice(274));
});
