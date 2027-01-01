import * as T from 'three';
import {villageModel} from '/people/village-live.js';
import {villageStudy} from '/upgrades/village.js';
import {observe,rendered} from './observe.mjs';

export async function capture() {
  const row=cast.find(r=>r.tab==='Village' && r.name==='Porter');
  const root=villageModel(row,true), w=root.userData.worker;
  villageStudy(root,row);
  const body=w.tiers[0][0], skin=body.geometry.attributes.skinIndex;
  const pads=w.rig.sides.map(s=>s.fingers.map(chain=>{
    const vertices=[];
    for (let i=0;i<skin.count;i++) if (chain.includes(skin.getX(i))) vertices.push(i);
    return vertices;
  }));
  const v=new T.Vector3(), local=new T.Matrix4();
  let mass, crate;
  const load=w.dynamics.load;
  w.dynamics.load=(kg,...args)=>{ mass=kg; return load(kg,...args); };
  const rows=[];
  // This gait carries history. Advance continuously through both reversals.
  for (let i=0;i<=1080;i++) {
    const t=i/30;
    mass=undefined;
    root.userData.animate(t,1/30);
    root.updateMatrixWorld(true);
    crate??=w.targets[0].parent;
    const gaps={}, sockets=[];
    for (const [side,digits] of pads.entries()) {
      const socket=w.targets[side];
      const grip=socket.children.find(c=>c.geometry?.type==='CylinderGeometry');
      if (socket.parent!==crate || !rendered(grip,root)) throw Error('Detached handle at '+t);
      sockets.push(socket.getWorldPosition(new T.Vector3()));
      const {radiusTop,radiusBottom,height}=grip.geometry.parameters;
      local.copy(grip.matrixWorld).invert().multiply(body.matrixWorld);
      for (const [f,vertices] of digits.entries()) {
        let gap=Infinity;
        for (const vertex of vertices) {
          body.getVertexPosition(vertex,v).applyMatrix4(local);
          if (Math.abs(v.y)>=height/2) continue;
          const radius=T.MathUtils.lerp(radiusBottom,radiusTop,v.y/height+.5);
          gap=Math.min(gap,Math.hypot(v.x,v.z)-radius);
        }
        gaps[side+'-'+f]=gap;
      }
    }
    const frame=observe(root,crate,t,'carry',gaps);
    // Check case planks separately. Handles can remain drawn on an empty group.
    frame.visible &&= crate.children.some(c=>!w.targets.includes(c) && rendered(c,root));
    const center=crate.localToWorld(new T.Vector3(0,.15,0));
    const span=sockets[1].clone().sub(sockets[0]);
    span.y=0;
    const offset=center.sub(sockets[0]);
    const share=span.dot(offset)/span.lengthSq();
    // Studio gait unfolds distance monotonically (docs/life/village.js).
    // Recover the world coordinate only for route coverage.
    const progress=w.g.position.z%(2*11.93);
    const route=11.93-Math.abs(progress-11.93);
    rows.push({...frame,mass,share,route});
  }
  return rows;
}
