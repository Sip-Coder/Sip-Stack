import * as T from 'three';
import {TourPeople} from '/campus/people.js?v=carry1';
import {revision} from '/upgrades/revision.js';
import {dispose} from '/people/models.js';
import {apple,cylinder} from './geometry.mjs';
import {observe,replay} from './observe.mjs';

export async function capture(prepare) {
  // Each probe runs on its own disposable page. Observe the actual skinned
  // buffers returned to the renderer, without adding a production hook.
  let rig;
  for (const key of ['createCrew','fromMesh']) {
    const build=TourPeople[key];
    TourPeople[key]=(...args)=>rig=build(...args);
  }
  const traces=[];
  for (const base of [27,168]) for (const role of [6,0]) {
    const row=cast[base+role], fruit=role===6;
    const root=await revision(row,new AbortController().signal);
    const prop=root.getObjectByName(fruit?'Orchard apple':'Beech spoon');
    const hand=rig.groups.find(g=>g.name==='Hand R');
    const {positions}=rig;
    let body;
    root.traverseVisible(m=>{if (m.geometry?.attributes.position?.array===positions) body=m;});
    const local=new T.Matrix4(), v=new T.Vector3();
    const duration=fruit?6.58:6.9;
    const ranges=['index','middle','ring','pinky','thumb'].map((name,f)=>{
      const start=hand.vert+(fruit?209+96*f:437+144*f);
      const end=start+(fruit?(f===4?88:96):144);
      if (end>hand.to/3) throw Error('Unexpected digit layout');
      return {name,first:start+(fruit?56:0),end};
    });
    const inspect=prepare?.({prop,fruit,row,body});
    const sample=k=>{
      const t=k/60;
      root.userData.animate(t,0);
      root.updateMatrixWorld(true);
      local.copy(prop.matrixWorld).invert().multiply(body.matrixWorld);
      const gaps={};
      for (const {name,first,end} of ranges) {
        let min=Infinity;
        for (let j=first;j<end;j++) {
          v.fromArray(positions,3*j).applyMatrix4(local);
          // The beech grip is a straight 30 mm diameter section.
          if (!fruit && Math.abs(v.y)>.06) continue;
          min=Math.min(min,fruit?apple(v.toArray()):cylinder(v.toArray(),.015,.164));
        }
        gaps[name]=min;
      }
      inspect?.({k,local,positions,ranges});
      const frame=observe(root,prop,t,'hold',gaps);
      frame.visible &&= root.getObjectByName(prop.name)===prop &&
        (fruit || prop.getObjectByName('Spoon cup')?.visible===true);
      frame.axis=new T.Vector3(0,1,0).applyQuaternion(prop.quaternion).toArray();
      return frame;
    };
    const rows=Array.from({length:Math.ceil(duration*60)+1},(_,k)=>sample(k));
    traces.push({scene:fruit?'apple':'spoon',actor:row.name,edition:row.tab,
      reverse:replay(rows,sample),rows});
    dispose(root);
  }
  return traces;
}
