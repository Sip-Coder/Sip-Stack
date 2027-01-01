import {test} from 'node:test';
import assert from 'node:assert/strict';
import {opposition,checkMesh} from './mesh-check.mjs';
import {grips} from './grips.mjs';

const points={index:[0,.03,.015],middle:[0,.01,.015],ring:[0,-.01,.015],
  pinky:[0,-.03,.015],thumb:[0,.02,-.015]};
test('an opposed thumb must straddle the shaft with the other pads',()=>{
  assert.equal(opposition(points),-1);
  assert.equal(opposition({...points,thumb:points.middle}),1);
  assert.throws(()=>opposition({...points,thumb:[0,.01,0]}));
});

function fixture() {
  const traces=[],measured=[];
  for (const scene of ['apple','spoon']) for (const edition of ['Uni','Sip Academy']) {
    const {sites,seconds}=grips[scene];
    const actor=scene==='apple'?'Pia':'Chef Leo';
    const gaps=Object.fromEntries(sites.map(key=>[key,.0002]));
    const rows=Array.from({length:Math.ceil(seconds*60)+1},(_,i)=>{
      const t=i/60;
      return {t,id:'prop',visible:true,state:'hold',position:[t*.04,0,0],
        axis:[Math.sin(t),Math.cos(t),0],gaps};
    });
    traces.push({scene,edition,actor,rows,reverse:0});
    measured.push({scene,edition,actor,reverse:0,scale:Array(3).fill(4.08/3.6),
      triangles:scene==='apple'?3840:560,queries:100000,totalMs:100,buildMs:2,
      rows:rows.map(({t})=>({t,gaps:{...gaps},analytic:{...gaps},points,patches:points,faces:{}}))});
  }
  return {traces,measured};
}

test('a good proxy cannot hide daylight or excessive shell penetration',()=>{
  const {traces,measured}=fixture();
  assert.equal(checkMesh(traces,measured).ok,true);
  const {gaps}=measured[0].rows[15];
  gaps.pinky=.0012;
  gaps.middle=-.0004;
  const result=checkMesh(traces,measured);
  assert.equal(result.ok,false);
  const {mesh}=result.reports['Uni/apple'];
  assert.equal(mesh.outside,1);
  assert.equal(mesh.inside,1);
});

test('reject replay divergence, mismatched time, proxy or peel scale',()=>{
  for (const change of [m=>m.reverse=.01,m=>m.rows[8].t=7,
    m=>m.rows[0].analytic.index=0,m=>m.scale[1]=1]) {
    const {traces,measured}=fixture();
    change(measured[0]);
    assert.throws(()=>checkMesh(traces,measured));
  }
});

test('opposition follows contact patches through changes of nearest vertex',()=>{
  const {traces,measured}=fixture();
  const r=measured[2].rows[100];
  r.points={...points,thumb:points.index};
  const first=checkMesh(traces,measured);
  assert.equal(first.ok,true);
  assert.equal(first.reports['Uni/spoon'].mesh.nearestFlips,1);
  r.patches=r.points;
  assert.equal(checkMesh(traces,measured).ok,false);
  delete r.patches;
  assert.throws(()=>checkMesh(traces,measured));
});
