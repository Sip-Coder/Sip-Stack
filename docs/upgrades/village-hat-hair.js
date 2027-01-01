import * as T from 'three';
import {applyHatHair} from './hat-hair.js';
import {hairTier} from './hair-fibre.js';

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
  const local = [];
  const v = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < 1.70) continue;
    if (Math.hypot(pos.getX(i), pos.getZ(i)) < .115) continue;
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
  const before = hair.geometry.attributes.position.array.slice();
  proxy.mesh.geometry.computeBoundingBox();
  const box=proxy.mesh.geometry.boundingBox;
  const center=[0,box.min.y,-.007];
  const result=applyHatHair(root,{hair,hat:proxy.mesh,tier,skull:{center,unit:.01}});
  const moved = before.some((v, i) => v !== hair.geometry.attributes.position.array[i]);
  if (proxy.owned) {
    proxy.head.remove(proxy.mesh);
    proxy.mesh.geometry.dispose();
  }
  root.userData.hatHairMoved = moved;
  return result;
}
