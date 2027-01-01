({T,skin,hero,center,up,normal,right,scene,renderer,camera,sun})=>{
  // Compare a stock glTF-style dielectric to the authored shader. Change only
  // the disposable shell (Uni combines its head and clothes in one mesh).
  const source=skin.material, geometry=skin.geometry;
  if(!source.vertexColors || source.map || source.normalMap || geometry.groups.length ||
      !geometry.index || (hero ? !source.isMeshStandardMaterial : !source.isMeshPhongMaterial))
    throw Error('Recheck facial material and topology');
  const split=geometry.clone();
  let end=geometry.index.count;
  if(!hero){
    const indices=geometry.index.array;
    const headCount=72*61;
    end=indices.findIndex(i=>i>=headCount);
    if(end<24000 || end%3 || indices.subarray(end).some(i=>i<headCount))
      throw Error('Review Uni head split at index '+end);
    split.addGroup(end,indices.length-end,1);
  }
  split.addGroup(0,end,0);
  const standard=new T.MeshStandardMaterial({
    vertexColors:true, color:source.color, metalness:0, side:source.side
  });
  const images={};
  const capture=key=>{
    renderer.render(scene,camera);
    images[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  const original=sun.position.clone();
  try {
    for(const yaw of [0,35]){
      const direction=normal.clone().applyAxisAngle(up,yaw*Math.PI/180);
      camera.position.copy(center).addScaledVector(direction,1.2);
      camera.lookAt(center);
      for(const key of ['studio','rake']){
        sun.position.copy(original);
        if(key==='rake')sun.position.copy(center).addScaledVector(normal,.2)
          .addScaledVector(up,.35).add(right);
        const prefix=key+'_'+yaw+'_';
        capture(prefix+'source');
        skin.geometry=split;
        skin.material=[standard,source];
        for(const step of [42,52,62]){
          standard.roughness=step/100;
          capture(prefix+step);
        }
        skin.material=source;
        skin.geometry=geometry;
        capture(prefix+'repeat');
        if(images[prefix+'source']!==images[prefix+'repeat'])throw Error('Material restoration failed');
        delete images[prefix+'repeat'];
      }
    }
    return {images,sourceType:source.type,roughness:source.roughness??null,
      triangles:end/3,revision:T.REVISION};
  }finally{
    skin.geometry=geometry;
    skin.material=source;
    split.dispose();
    standard.dispose();
  }
}
