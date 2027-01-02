import {optimizeScene} from './scene-optimize.js';

const live=new Set(['footL','footR','forearmL','forearmR','roma authored hair','sippy authored hair','sippy-face-sculpt','roma-face-sculpt','Upper eyelashes','Lower eyelashes',
  'Brow strands','Eyelids','Eye','Eyes','Face','Lids','Left eye','Right eye','Left eyelid',
  'Right eyelid','Roma eye iris -1','Roma eye iris 1','Roma eye -1','Roma eye 1',
  'Roma closed eyelid -1','Roma closed eyelid 1','Roma face and band','Service receiver','Nasal wing -1','Nasal wing 1','Hairline and lower lashes']);

// Each cargo pocket has hundreds of alternating opaque stitch ranges.
// Keep its one live skin, bone indices, vertices and material slots intact.
// Sort only its draw index, once, preserving order within each material.
function packStitchRanges(pocket){
  if(!pocket || !Array.isArray(pocket.material) || pocket.material.some(m=>m.transparent))return;
  const g=pocket.geometry;
  if(!g.index || g.groups.length<=pocket.material.length)return;
  const source=g.index.array.slice();
  const groups=g.groups.slice().sort((a,b)=>a.materialIndex-b.materialIndex);
  g.clearGroups();
  let cursor=0, range;
  for(const group of groups){
    if(range?.materialIndex!==group.materialIndex){
      g.addGroup(cursor,0,group.materialIndex);
      range=g.groups.at(-1);
    }
    g.index.array.set(source.subarray(group.start,group.start+group.count),cursor);
    range.count+=group.count;
    cursor+=group.count;
  }
  g.index.needsUpdate=true;
}

export function batchHero(root,{tier,finish}){
  for(const side of ['L','R'])packStitchRanges(root.getObjectByName('Sippy gusseted cargo pocket '+side));
  return optimizeScene(root,{tier,live,share:false,finish});
}
