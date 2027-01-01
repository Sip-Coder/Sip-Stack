import * as T from 'three';
import {villageModel} from '/people/village-live.js';
import {villageStudy} from '/upgrades/village.js';
import {observe,replay,rendered} from './observe.mjs';

export async function capture() {
  const row=cast.find(r=>r.tab==='Village' && r.name==='Cellar worker');
  const root=villageModel(row,true), w=root.userData.worker;
  villageStudy(root,row);
  const {vat,level,fruit,fragments}=w.vat;
  const plate=w.rake.getObjectByName('Punch-down rake');
  const iron=plate.children[0].geometry;
  iron.computeBoundingBox();
  const skin=fruit.geometry.attributes.position, rest=skin.clone();
  const bits=fragments.geometry.attributes.position;
  const v=new T.Vector3(), matrix=new T.Matrix4();
  const sample=k=>{
    const t=k/60, phase=(k%231)/231;
    root.userData.animate(t);
    root.updateMatrixWorld(true);
    const c=vat.worldToLocal(plate.getWorldPosition(new T.Vector3()));
    const bottom=c.y+iron.boundingBox.min.y;
    // Nine separate teeth. Samples in the slots are not collisions.
    function under(x,z) {
      const dx=x-c.x;
      return Math.abs(z-c.z)<.0495 && Math.abs(dx)<.131 &&
        Math.abs(dx-.0305*Math.round(dx/.0305))<.0085;
    }
    const gaps={};
    for (const [i,palm] of w.palms.entries()) {
      w.rake.worldToLocal(palm.getWorldPosition(v));
      gaps['hand'+i]=Math.hypot(v.x,v.z,v.y-(i?.094:-.141));
    }
    let hits=0, error=0, recovery=0, overlap=0;
    for (let i=0;i<skin.count;i++) {
      recovery=Math.max(recovery,Math.abs(rest.getY(i)-skin.getY(i)));
      if (!under(skin.getX(i),skin.getZ(i))) continue;
      hits++;
      error=Math.max(error,Math.abs(bottom-skin.getY(i)));
    }
    for (let i=0;i<fragments.count;i++) {
      fragments.getMatrixAt(i,matrix);
      if (Math.abs(matrix.elements[12]-c.x)>.16 || Math.abs(matrix.elements[14]-c.z)>.08) continue;
      for (let j=0;j<bits.count;j++) {
        v.fromBufferAttribute(bits,j).applyMatrix4(matrix);
        if (under(v.x,v.z)) overlap=Math.max(overlap,v.y-bottom);
      }
    }
    Object.assign(gaps,{overlap,error,recovery,depth:level-bottom});
    const state=phase===0?'rest':phase<.44?'lower':phase<=.59?'press':'withdraw';
    const frame=observe(root,w.rake,t,state,gaps);
    frame.visible &&= rendered(plate,root) && rendered(fruit,root);
    return {...frame,hits};
  };
  const rows=Array.from({length:463},(_,i)=>sample(i));
  return {reverse:replay(rows,sample),rows};
}
