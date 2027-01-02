import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const hands=new Set(['handL','handR','Left hand','Right hand','Roma handL','Roma handR',
  'humminWristL','humminWristR','Raised glove','Estate grip','Left palm','Right palm','Glove','Left glove','Right glove']);

// Textures retain their UUIDs. A matching shader text alone cannot establish
// that two callbacks close over the same uniforms.
function canonical(pool,m){
  if(Object.values(m).some(v=>v?.isTexture) || m.isShaderMaterial || m.onBeforeCompile!==T.Material.prototype.onBeforeCompile ||
     m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey)return m;
  const {uuid,...params}=m.toJSON();
  const key=JSON.stringify([params,m.customProgramCacheKey(),m.visible,m.colorWrite,m.precision]);
  if(!pool.has(key))pool.set(key,m);
  return pool.get(key);
}

function combine(nodes) {
  const first=nodes[0], material=first.material;
  if(first.isInstancedMesh){
    const count=nodes.reduce((sum,n)=>sum+n.count,0);
    const result=new T.InstancedMesh(first.geometry,material,count);
    const matrix=new T.Matrix4();
    let k=0;
    for(const n of nodes)for(let i=0;i<n.count;i++){
      n.getMatrixAt(i,matrix);
      result.setMatrixAt(k++,matrix.premultiply(n.matrix));
    }
    return result;
  }
  const parts=nodes.map(n=>n.geometry.clone().applyMatrix4(n.matrix));
  const geometry=mergeGeometries(parts);
  for(const g of parts)g.dispose();
  return geometry && new T.Mesh(geometry,material);
}

// Crew members carry fine, separately posed tools. Baking those transforms
// into vertex buffers can move a silhouette sample. Only coalesce existing
// instance buffers here, leaving the body and its attached props intact.
export function batchProps(root,options){
  return optimizeScene(root,{...options,instancesOnly:true,share:false});
}

export function optimizeScene(root,{tier,live=new Set(),share=true,finish,instancesOnly=false}={}){
  const groups=new Map(),pool=new Map(),guards=[];
  if(!['low','mid','high'].includes(tier))throw Error('Unknown lighting tier');
  root.updateWorldMatrix(true,true);
  root.traverseVisible(n=>{
    if(instancesOnly && !n.isInstancedMesh)return;
    if(!n.parent||!n.isMesh||n.isSkinnedMesh||n.children.length||n.morphTargetInfluences?.length||
       n.instanceColor||n.morphTexture||n.matrix.determinant()<=0)return;
    for(let p=n;p;p=p.parent)if(hands.has(p.name)||live.has(p.name)||p.userData.palms||p.userData.digits||
      /hand|glove|palm|wrist|finger|digit|knuckle|thumb|grip/i.test(p.name))return;
    const g=n.geometry,m=n.material,a=g.attributes;
    if(Array.isArray(m)||m.transparent||!m.visible||m.isShaderMaterial||!a.position||
       a.skinIndex||a.finishMask||a.fabricMask||a.handDetail||a.handMap||a.handGrain||
       g.drawRange.start||Number.isFinite(g.drawRange.count)||
       Object.values(a).some(v=>v.isInterleavedBufferAttribute||v.usage!==T.StaticDrawUsage))return;
    const attrs=Object.keys(a).sort().map(k=>[k,a[k].itemSize,a[k].normalized,a[k].array.constructor.name]);
    const key=JSON.stringify([n.parent.id,(share?canonical(pool,m):m).id,
      finish?.batchVariant?.(n),n.isInstancedMesh?g.uuid:null,!!g.index,attrs,n.renderOrder,n.layers.mask,
      n.castShadow,n.receiveShadow,n.customDepthMaterial?.uuid,!!n.userData.aboveCollar]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(n);
  });
  for(const nodes of groups.values()){
    if(nodes.length<2)continue;
    const first=nodes[0],batch=combine(nodes);
    if(!batch)continue;
    batch.name=first.name;
    batch.userData.aboveCollar=first.userData.aboveCollar;
    batch.layers.mask=first.layers.mask;
    for(const key of ['castShadow','receiveShadow','customDepthMaterial','renderOrder'])batch[key]=first[key];
    first.parent.add(batch);
    const sources=nodes.map(n=>{
      const state={n,matrix:n.matrix.clone(),
        position:n.position.clone(),rotation:n.quaternion.clone(),scale:n.scale.clone(),mask:n.layers.mask,g:n.geometry,material:n.material,
        v:n.geometry.attributes.position.version,iv:n.instanceMatrix?.version,count:n.count};
      n.layers.disableAll();
      return state;
    });
    // Keep the source nodes addressable by animation and disposal. Retire
    // the batch permanently if a later action starts moving any member.
    guards.push(()=>{
      for(const s of sources){
        const n=s.n;
        const fixed=n.matrixAutoUpdate
          ? n.position.equals(s.position)&&n.quaternion.equals(s.rotation)&&n.scale.equals(s.scale)
          : n.matrix.equals(s.matrix);
        if(n.visible && n.parent===batch.parent && n.material===s.material && n.geometry===s.g && n.geometry.attributes.position.version===s.v &&
           n.instanceMatrix?.version===s.iv && n.count===s.count && fixed)continue;
        for(const item of sources)item.n.layers.mask=item.mask;
        batch.visible=false;
        return false;
      }
      return true;
    });
  }
  return ()=>{for(let i=guards.length-1;i>=0;i--)if(!guards[i]())guards.splice(i,1);};
}
