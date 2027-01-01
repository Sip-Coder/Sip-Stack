// Replay held-camera measurements on the *same* triangles under the
// reference landmarks. Only the first frame selects a point on the mesh.
(T, skin, camera, data) => {
  const ray = new T.Raycaster();
  const v = i=>skin.localToWorld(skin.getVertexPosition(i,new T.Vector3()));
  const probes = Object.entries(data.anchors).map(([id,[x,y]])=>{
    ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera);
    const hit=ray.intersectObject(skin,false).find(r=>r.distance>=camera.near);
    if (!hit?.face)throw Error('No surface under landmark '+id);
    const {a,b,c}=hit.face;
    const weights=T.Triangle.getBarycoord(hit.point,v(a),v(b),v(c),new T.Vector3());
    if(!weights || Math.min(...weights.toArray())<-.0001)throw Error('Invalid triangle');
    const point=()=>v(a).multiplyScalar(weights.x).addScaledVector(v(b),weights.y)
      .addScaledVector(v(c),weights.z);
    const start=point().project(camera);
    if(Math.hypot(start.x-(x*2-1),start.y-(1-y*2))>1e-5)
      throw Error('Failed projection round trip');
    return {id,point,start};
  });
  return ()=>Object.fromEntries(probes.map(({id,point,start})=>{
    const p=point().project(camera);
    return [id,50*Math.hypot(p.x-start.x,p.y-start.y)/data.iris_span];
  }));
}
