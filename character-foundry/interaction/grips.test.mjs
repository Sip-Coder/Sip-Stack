import test from 'node:test';
import assert from 'node:assert/strict';
import {checkGrip,checkCampus,grips} from './grips.mjs';

function cycle(scene) {
  const {sites,state,seconds,hz}=grips[scene];
  return Array.from({length:Math.ceil(seconds*hz)+1},(_,i)=>{
    const t=i/hz;
    return {t,id:scene,state,visible:true,position:[0,1,.1*Math.sin(t)],
      axis:[Math.cos(t),Math.sin(t),0],gaps:Object.fromEntries(sites.map(s=>[s,0])),
      mass:8.4,share:.5,route:11.93-Math.abs((t+1)%23.86-11.93)};
  });
}
test('both editions and both grips must be observed',()=>{
  const traces=['Uni','Sip Academy'].flatMap(edition=>['apple','spoon'].map(scene=>
    ({edition,scene,rows:cycle(scene),reverse:0})));
  assert.ok(checkCampus(traces).ok);
  assert.throws(()=>checkCampus(traces.slice(1)));
  traces[0].reverse=.003;
  assert.throws(()=>checkCampus(traces));
});
for (const [scene,reason,edit] of [
  ['porter','unsupported 1-4',f=>f[100].gaps['1-4']=.001],
  ['porter','unloaded case',f=>f[2].mass=0],
  ['porter','unbalanced load',f=>f[3].share=1.01],
  ['porter','no loaded return',f=>f.forEach(x=>x.route=x.t)],
  ['apple','penetration pinky',f=>f[80].gaps.pinky=-.003],
  ['spoon','missing or replaced prop',f=>f[8].visible=false],
  ['spoon','rotation jump',f=>f[18].axis=[0,0,1]],
  ['apple','duration',f=>f.pop()]
]) test('reject '+reason,()=>{
  const rows=cycle(scene);
  assert.ok(checkGrip(scene,rows).ok);
  edit(rows);
  assert.ok(checkGrip(scene,rows).failures.some(e=>e.reason===reason));
});
