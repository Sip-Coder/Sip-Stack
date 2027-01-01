import test from 'node:test';
import assert from 'node:assert/strict';
import {apple,box,capsule,cylinder,landing,orientedBox,reach,separation} from './geometry.mjs';
import {audit} from './audit.mjs';

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('metres, signs and corners',()=>{
  close(box(0,0,0,1,2,3),-1);
  close(separation([0,0,0,1,1,1],[5,6,0,1,1,1]),5);
  close(separation([0,0,0,1,1,1],[2,0,0,1,1,1]),0);
  close(cylinder([4,5,0],1,2),5);
  close(apple([.0408,0,0]),0);
  close(capsule([0,0,0],[0,0,0],[0,0,0],.01),-.01);
  close(capsule([4,5,0],[0,0,0],[0,2,0],1),4);
  const q = Math.SQRT1_2;
  close(orientedBox([1,0,0],[1,2,3],[0,0,q,q])([4,0,0]),1);
  assert.throws(()=>orientedBox([0,0,0],[1,1,1],[0,0,0,0]));
  assert.throws(()=>apple([0,NaN,0]));
});
test('two-link annulus and descending flight',()=>{
  close(reach([0,0,0],[0,0,0],.32,.28),.04);
  close(reach([0,0,0],[.5,0,0],.32,.28),-.1);
  const hit = landing([0,4.905,0],[.2,0,0],0);
  close(hit.time,1);
  close(hit.point[0],.2);
  assert.throws(()=>landing([0,0,0],[0,0,0],1));
});

// A supported handoff has a short dual-contact interval. Both pads matter.
const spec = {start:'carry',end:'rest',maxStep:.02,maxSpeed:2,
  limits:{left:[-.002,.001],right:[-.002,.001],table:[-.001,.001]},
  states:{
    carry:{require:['left','right'],support:['left','right'],arms:['left'],next:['place']},
    place:{require:['left','right','table'],support:['table'],next:['rest']},
    rest:{require:['table'],support:['table'],next:[]}
  }};
const frames = () => ['carry','place','rest'].map((state,i)=>({
  state,t:i*.02,id:'case',visible:true,position:[0,0,0],gaps:{left:0,right:0,table:0},
  arms:{left:{root:[0,0,0],wrist:[.54,0,0],upper:.32,fore:.28}}
}));
test('supported transfer',()=>assert.ok(audit(spec,frames()).ok));
for (const [reason,mutate] of [
  ['unsupported left',f=>f[0].gaps.left=.004],
  ['penetration right',f=>f[0].gaps.right=-.009],
  ['missing or replaced prop',f=>f[1].visible=false],
  ['missing or replaced prop',f=>f[2].id='other'],
  ['transfer',f=>f[1].state='rest'],
  ['gap left',f=>f[1].gaps.left=.05],
  ['missing table',f=>f[1].gaps.table=NaN],
  ['reach left',f=>f[0].arms.left.wrist[0]=.8],
  ['sampling',f=>f[1].t=.04],
  ['teleport',f=>f[2].position[0]=.9],
  ['incomplete',f=>f.pop()]
]) test('reject '+reason,()=>{
  const trace = frames();
  mutate(trace);
  const result = audit(spec,trace);
  assert.ok(!result.ok && result.failures.some(e=>e.reason===reason));
});
test('explicit airborne phase must follow release velocity and gravity',()=>{
  const trace = frames();
  trace[0].velocity = [0,0,0];
  trace[1].state = 'drop';
  const flight = {...spec,states:{...spec.states,carry:{...spec.states.carry,next:['drop']},
    drop:{flight:true,next:['rest'],require:[],support:[]}}};
  for (const f of trace) f.position[1] = -4.905*f.t*f.t;
  assert.ok(audit(flight,trace).ok);
  trace[2].position[1] = 0;
  assert.equal(audit(flight,trace).failures[0].reason,'ballistic path');
});
