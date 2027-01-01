// Mutation controls on copies of *real* observations. Assert the specific
// diagnostic, including for interactions that already have other problems.
import assert from 'node:assert/strict';
import {evidence} from './evidence.mjs';
import {checks} from './checks.mjs';
import {shellEvidence} from './shell-evidence.mjs';
import {checkMesh} from './mesh-check.mjs';

const captures=evidence();
const controls=[];
function reject(scene,label,reason,change,select=r=>r) {
  const original=captures[scene].data;
  const has=r=>select(r).failures.some(f=>f.reason===reason);
  assert(!has(checks[scene](original)),'Control needs a clean signal for '+reason);
  const copy=structuredClone(original);
  change(copy);
  const result=checks[scene](copy);
  assert(!result.ok && has(result),'Missed '+label);
  controls.push({scene,label,reason});
}

reject('porter','one-frame prop loss','missing or replaced prop',a=>a[70].visible=false);
reject('porter','unsupported hand','unsupported 1-4',a=>a[800].gaps['1-4']=.01);
reject('porter','mass disappears','unloaded case',a=>a[333].mass=0);
reject('porter','center outside support','unbalanced load',a=>a[399].share=-.1);
reject('vat','hand leaves shaft','unsupported hand1',a=>a.rows[120].gaps.hand1=.04);
reject('vat','tool teleports','teleport',a=>a.rows[50].position[0]+=1);
reject('host','missed glass','missed rim',a=>a.rows[80].gaps.offset=.1);
reject('host','uphill wine','uphill pour',a=>a.rows[80].gaps.axis=.2);
reject('host','spout disconnect','detached stream',a=>a.rows[80].gaps.lip=.01);
reject('host','unexplained bottle swap','missing or replaced prop',
  a=>a.rows[77].id='replacement',r=>r.bottle);
reject('picker','berry through lug','penetration wall',a=>a[250].wall=-.01);
reject('picker','lost stem','unsupported stem',a=>a[220].stem=.04);
assert.throws(()=>{
  const copy=structuredClone(captures.picker.data);
  copy[80].arm.wrist[0]+=3;
  checks.picker(copy);
},/Unsolvable picker arm/);
controls.push({scene:'picker',label:'impossible reach',reason:'Unsolvable picker arm'});

for (const edition of ['Uni','Sip Academy']) {
  const spoon=r=>r.reports[edition+'/spoon'];
  reject('campus',edition+' spoon through index','penetration index',
    a=>a.find(c=>c.edition===edition && c.scene==='spoon').rows[25].gaps.index=-.005,spoon);
  const {measurements,reports}=shellEvidence(captures.campus);
  const key=edition+'/apple';
  const reason='penetration middle';
  assert(!reports[key].failures.some(f=>f.reason===reason));
  measurements.find(c=>c.edition===edition && c.scene==='apple').rows[45].gaps.middle=-.01;
  const result=checkMesh(captures.campus.data,measurements);
  assert(result.reports[key].failures.some(f=>f.reason===reason));
  controls.push({scene:key,label:'deep peel intrusion',reason});
}
console.log(JSON.stringify(controls,null,2));
