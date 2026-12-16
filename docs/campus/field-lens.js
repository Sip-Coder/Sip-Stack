// Unlabelled details remain explorable. Aim a second view through the tapped
// pixel without moving the walker or changing their saved heading.
export function fieldLens(k,{explore,pause,redraw,district}){
  const {THREE:T,camera}=k;
  const $=id=>document.getElementById(id);
  const panel=$('field-lens'),zoom=$('lens-zoom'),focus=new T.Vector3();
  function inspect(raycaster){
    const world=explore.home||k, hits=[];
    // Only run a triangle query on a deliberate tap, never on mousemove.
    raycaster.far=130;
    world.scene.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.geometry.attributes.position||mesh.material.depthWrite===false)return;
      mesh.raycast(raycaster,hits);
    });
    const hit=hits.reduce((near,h)=>!near||h.distance<near.distance?h:near,null);
    if(!hit)return;
    pause();
    focus.copy(hit.point);
    const bearing=Math.round(Math.atan2(raycaster.ray.direction.x,-raycaster.ray.direction.z)*180/Math.PI+360)%360;
    const direction=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8];
    $('lens-subject').textContent=explore.level()||district(focus).split('·').pop().trim();
    $('lens-range').textContent=hit.distance.toFixed(1)+' m'+(explore.inside?'':'  ·  '+direction+' '+bearing+'°');
    zoom.value=2;
    panel.showModal();
    redraw();
  }
  function frame(){
    camera.lookAt(focus);
    camera.zoom=zoom.valueAsNumber;
    $('lens-power').value=camera.zoom.toFixed(1)+'×';
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  zoom.oninput=redraw;
  panel.onpointerdown=e=>{if(e.target===panel)panel.close()};
  panel.onclose=()=>{
    camera.zoom=1;
    camera.updateProjectionMatrix();
    $('view').focus({preventScroll:true});
    redraw();
  };
  return {inspect,frame,get open(){return panel.open}};
}
