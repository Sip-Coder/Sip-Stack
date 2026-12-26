// The sky and the native link share the same sightline. A tiny colourless
// point tests the depth of the visible sky behind towers, roofs and trees.
// Read the result on a later frame to avoid a synchronous GPU readback.
export function sunLink(k,renderer,link){
  const {THREE:T,camera,scene}=k;
  const gl=renderer.getContext(),screen=new T.Vector3(),origin=new T.Vector3();
  const probe=new T.Points(new T.BufferGeometry().setFromPoints([new T.Vector3()]),
    new T.PointsMaterial({size:2,sizeAttenuation:false,colorWrite:false,depthWrite:false,transparent:true}));
  probe.name='Sun visibility';
  probe.frustumCulled=false;
  probe.renderOrder=1001;
  probe.visible=false;
  scene.add(probe);
  const query=renderer.capabilities.isWebGL2&&gl.createQuery();
  let pending=false,clear=false,direction=null;
  if(query){
    probe.onBeforeRender=()=>gl.beginQuery(gl.ANY_SAMPLES_PASSED,query);
    probe.onAfterRender=()=>{
      gl.endQuery(gl.ANY_SAMPLES_PASSED);
      pending=true;
    };
  }
  // Browsers with WebGL 1 have no visibility queries. Sample only as
  // the walker changes position, never for each change of camera angle.
  function sightline(sun){
    const ray=new T.Raycaster(camera.position,sun,.055,camera.far),hits=[];
    scene.traverseVisible(obj=>{
      if(!hits.length&&obj.isMesh&&obj.geometry.attributes.position&&obj.material.depthWrite)
        obj.raycast(ray,hits);
    });
    return !hits.length;
  }
  return function update(enabled){
    probe.visible=false;
    const sun=k.sunDirection();
    // Keep the label close to the middle of the player's field of view.
    if(enabled&&camera.getWorldDirection(screen).dot(sun)>.97){
      probe.position.copy(camera.position).addScaledVector(sun,camera.far*.98);
      screen.copy(probe.position).project(camera);
      enabled=Math.abs(screen.x)<Math.min(.68,1-210/innerWidth)&&Math.abs(screen.y)<.58;
    }else enabled=false;
    if(!enabled){
      direction=null;
      link.hidden=true;
      return;
    }
    const moved=direction!==sun||origin.distanceToSquared(camera.position)>.16;
    if(moved)clear=false;
    if(query){
      if(pending&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
        if(!moved)clear=gl.getQueryParameter(query,gl.QUERY_RESULT);
        pending=false;
      }
      if(!pending){
        origin.copy(camera.position);direction=sun;
        probe.visible=true;
      }
    }else if(moved){
      origin.copy(camera.position);direction=sun;
      clear=sightline(sun);
    }
    link.hidden=!clear;
    if(clear){
      link.style.left=(screen.x+1)*50+'%';
      link.style.top=(1-screen.y)*50+'%';
    }
  };
}
