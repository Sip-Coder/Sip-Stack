import test from 'node:test';
import assert from 'node:assert/strict';
import {fitArm} from './fit.mjs';
import {checkPicker} from './picker-check.mjs';

// Unit fixture, with a continuous second bunch and a 90 ms free fall.
function trace() {
  const arm={root:[0,1,0],wrist:[0,.75,0],upper:.316,fore:.282,pole:[1,0,0]};
  arm.pole=fitArm(arm).elbow;
  return Array.from({length:531},(_,i)=>{
    const t = i/100, elapsed = Math.max(0,t-2.65);
    const floor = Math.max(0,4.905*(.09**2-elapsed**2));
    const boxes = [[0,.3655+floor,0,.05,.05,.05],[.25,.4,0,.05,.05,.05]];
    return {t,boxes:i===530?boxes.reverse():boxes,count:200,wall:.01,stem:i>=310?.04:0,floor,
      arm};
  });
}
test('picker follows physical identity through slot swap',()=>{
  assert.ok(checkPicker(trace()).ok);
});
for (const [reason,edit] of [
  ['inventory discontinuity',r=>r[266].boxes[1][0]+=1],
  ['ballistic path',r=>r[270].boxes[0][1]+=.005],
  ['penetration other',r=>r[272].boxes[1][0]=0],
  ['penetration wall',r=>r[276].wall=-.001],
  ['unsupported stem',r=>r[210].stem=.01],
  ['unsupported floor',r=>r[279].floor=.04],
  ['missing or replaced prop',r=>r[310].count=0]
]) test('picker rejects '+reason,()=>{
  const rows = trace();
  edit(rows);
  assert.ok(checkPicker(rows).failures.some(f=>f.reason===reason));
});

test('reject crossing between two clear 10 ms samples',()=>{
  const rows=trace();
  for (const [i,r] of rows.entries()) {
    const [a,b]=i===530?[r.boxes[1],r.boxes[0]]:r.boxes;
    a[3]=b[3]=.002;
    b[0]=i<200?-.006:.006;
  }
  const r=checkPicker(rows);
  assert.equal(r.swept,530);
  assert.deepEqual(r.unresolved,[]);
  assert.deepEqual(r.failures.map(f=>f.reason),['swept overlap']);
  assert.ok(r.failures[0].t>1.99 && r.failures[0].t<2);
});
