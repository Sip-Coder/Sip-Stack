import {roots,backLocks} from './hair-roots.js';
import * as T from 'three';
import {applyHatHair} from './hat-hair.js';
import {hairTier,ribbonTangents} from './hair-fibre.js';

// Village straw and caps are profile rows inside the worker mesh, not a
// named hat object. The helper's Object3D path needs a hat mesh in the
// same head-local frame as Swept hair, so copy the posed hat vertices
// onto a temporary mesh, rebuild the groom, and leave the costume hat
// where the wardrobe placed it.
function hatProxy(root) {
  const hair = root.getObjectByName('Swept hair');
  const head = hair?.parent;
  const body = root.getObjectByName('Worker LOD 0');
  if (!hair || !head || !body) return null;
  root.updateMatrixWorld(true);
  const pos = body.geometry.attributes.position;
  // The worker exporter closes both ends of every revolved profile.
  // Open just the fan across the hat entrance. Keep the folded brim,
  // outside wall and roof, with the original vertex order and weights.
  const {tissue}=body.geometry.attributes;
  const rim=[];
  for(let i=0;i<pos.count;i++)if(tissue.getX(i)===1&&pos.getY(i)>1.70)rim.push(i);
  if(rim.length&&rim.length%8===0){
    const start=rim[0],end=start+rim.length/8,indices=body.geometry.index.array;
    const keep=[];
    for(let j=0;j<indices.length;j+=3){
      const a=indices[j],b=indices[j+1],c=indices[j+2];
      if(a===start&&b===c+1&&c>start&&b<end)continue;
      keep.push(a,b,c);
    }
    body.geometry.setIndex(keep);
  }
  const local = [];
  const v = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < 1.70) continue;
    if (tissue.getX(i)!==1) continue;
    body.getVertexPosition(i, v);
    v.applyMatrix4(body.matrixWorld);
    head.worldToLocal(v);
    local.push(v.x, v.y, v.z);
  }
  let cap = null;
  head.traverse(obj => {
    if (cap || !obj.isMesh || obj.name || obj === hair) return;
    obj.geometry.computeBoundingBox();
    const b = obj.geometry.boundingBox;
    if (obj.geometry.attributes.position.count > 500 && b.max.y - b.min.y > .08 && b.min.y > .1) cap = obj;
  });
  if (local.length < 30 && !cap) return null;
  if (cap && local.length < 30) return {mesh: cap, owned: false, head};
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(local, 3));
  const mesh = new T.Mesh(geo);
  mesh.name = 'hat';
  head.add(mesh);
  return {mesh, owned: true, head};
}

export function applyVillageHatHair(root, tier = hairTier()) {
  const proxy = hatProxy(root);
  if (!proxy) return {applied: false, reason: 'no hat'};
  const hair = root.getObjectByName('Swept hair');
  const face=root.getObjectByName("Face skin").geometry.attributes;
  roots(face.color,hair.geometry.attributes.color,193*5,193,i=>[face.position.getX(i),face.position.getY(i),face.position.getZ(i)],0,face.position.count,.104);
  const before = hair.geometry.attributes.position.array.slice();
  proxy.mesh.geometry.computeBoundingBox();
  const box=proxy.mesh.geometry.boundingBox;
  backLocks(proxy.head,hair.geometry.attributes.color,193*5,.086,.101,-.004,()=>box.min.y-.002,.055);
  const center=[0,box.min.y,-.007];
  const result=applyHatHair(root,{hair,hat:proxy.mesh,tier,skull:{center,unit:.01}});
  // Compression changes the comb lines after portrait construction.
  // Differentiate along the original UV rows, including the crown.
  const {position,uv,strandTangent}=hair.geometry.attributes;
  let stride=1;
  while(stride<position.count&&uv.getY(stride)===uv.getY(0))stride++;
  const tangent=new T.Vector3(),prior=new T.Vector3();
  for(let i=0;i<position.count;i++){
    const prev=i<stride?i:i-stride,next=i+stride<position.count?i+stride:i;
    tangent.fromBufferAttribute(position,next).sub(prior.fromBufferAttribute(position,prev)).normalize();
    strandTangent.setXYZ(i,tangent.x,tangent.y,tangent.z);
  }
  strandTangent.needsUpdate=true;
  const wisps=hair.parent.getObjectByName('Hair wisps');
  if(wisps){
    // Keep the first strip pair buried as its neighbouring shell bends
    // under the binding. Taper the offset to zero along the first fifth.
    const {position:p,strandRoot}=wisps.geometry.attributes;
    const inside=new T.Vector3(0,.127,0),point=inside.clone();
    for(let i=0;i<p.count;i++){
      const weight=Math.max(0,1-5*strandRoot.getX(i));
      if(!weight)continue;
      point.fromBufferAttribute(p,i).lerp(inside,.010*weight);
      p.setXYZ(i,point.x,point.y,point.z);
    }
    p.needsUpdate=true;
    ribbonTangents(wisps.geometry);
  }
  const moved = before.some((v, i) => v !== hair.geometry.attributes.position.array[i]);
  if (proxy.owned) {
    proxy.head.remove(proxy.mesh);
    proxy.mesh.geometry.dispose();
  }
  root.userData.hatHairMoved = moved;
  return result;
}
