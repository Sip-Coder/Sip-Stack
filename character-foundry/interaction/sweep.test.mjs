import test from 'node:test';
import assert from 'node:assert/strict';
import {sweep} from './sweep.mjs';

const box=(x,y=0,w=.5)=>[x,y,0,w,.5,.5];
test('two disjoint endpoints can conceal a hit',()=>{
  const hit=sweep(box(-2),box(2),box(2),box(-2));
  assert.deepEqual(hit,{enter:.375,exit:.625,overlap:true});
  assert.equal(sweep(box(-2),box(0),box(2),box(4)),null);
});
test('resolve changing extents and initial overlap in both directions',()=>{
  const narrow=box(0),wide=box(0,0,2.5),wall=box(2);
  assert.deepEqual(sweep(narrow,wall,wide,wall),{enter:.5,exit:1,overlap:true});
  assert.deepEqual(sweep(wide,wall,narrow,wall),{enter:0,exit:.5,overlap:true});
});
test('distinguish grazing, endpoint contact and disjoint time intervals',()=>{
  const fixed=box(0);
  assert.equal(sweep(box(-2,1),fixed,box(2,1),fixed).overlap,false);
  assert.equal(sweep(box(-2),fixed,box(-1),fixed).overlap,false);
  assert.equal(sweep(box(-4,0),fixed,box(0,4),fixed),null);
  assert.throws(()=>sweep(fixed,fixed,box(NaN),fixed));
  assert.throws(()=>sweep(fixed,fixed,[,,0,1,1,1],fixed));
});
