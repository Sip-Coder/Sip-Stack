import test from 'node:test';
import assert from 'node:assert/strict';
import {fitArm,fitGrip} from './fit.mjs';
import {distance} from './geometry.mjs';

const arm={root:[0,0,0],wrist:[.5,0,0],upper:.316,fore:.282,pole:[0,-1,0]};
test('arm preserves lengths and authored bend side through a reach',()=>{
  for (let k=0;k<=100;k++) {
    const wrist=[.3+k*.0028,.04,.07];
    const {ok,elbow}=fitArm({...arm,wrist});
    assert.ok(ok && elbow[1]<0);
    assert.ok(Math.abs(distance(elbow,arm.root)-arm.upper)<1e-9);
    assert.ok(Math.abs(distance(elbow,wrist)-arm.fore)<1e-9);
  }
});
test('unreachable, folded, straight-pole and limited solves reject',()=>{
  assert.equal(fitArm({...arm,wrist:[.8,0,0]}).reason,'reach');
  assert.equal(fitArm({...arm,wrist:[.01,0,0]}).reason,'reach');
  assert.equal(fitArm({...arm,pole:[1,0,0]}).reason,'ambiguous pole');
  assert.equal(fitArm({...arm,maxBend:.01}).reason,'joint limit');
});
test('a weighted pinch corrects small drift but cannot hide a lost pad',()=>{
  const pads=[{from:[0,0,0],to:[.001,0,0],weight:3,tolerance:.0003},
    {from:[.08,0,0],to:[.0812,0,0],tolerance:.0003}];
  const fit=fitGrip(pads,.002);
  assert.ok(fit.ok && Math.abs(fit.shift[0]-.00105)<1e-9);
  assert.ok(!fitGrip(pads,.0002).ok);
  pads[1].to[0]=.09;
  assert.ok(!fitGrip(pads,.01).ok);
});
