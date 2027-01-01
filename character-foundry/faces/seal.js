// A single isolated /m/ contact from the authored neutral. Reuse the
// per-rig focus target and add one corresponding shape to the oral meshes.
({T,root,skin,index,renderer,scene,camera,center,up,normal,span})=>{
  const roma=index===1, cols=roma?35:33, close=roma?3:1;
  const parts=[], patches=new Map();
  root.traverse(m=>{
    if(!m.geometry?.attributes.oral)return;
    const g=m.geometry, uv=g.attributes.oral;
    const source=g.morphAttributes.position[close];
    if(g.morphTargetsRelative || !source || m.morphTargetInfluences.length!==skin.morphTargetInfluences.length)
      throw Error('Review oral morph bindings');
    const target=source.clone();
    const item={m,g,uv,source,target};
    for(let i=0;i<uv.count;i+=cols){
      const kind=uv.getZ(i);
      if(!patches.has(kind))patches.set(kind,[]);
      patches.get(kind).push({item,offset:i});
    }
    parts.push(item);
  });
  if([...patches.keys()].length!==4 || patches.get(0).length!==(roma?6:3))
    throw Error('Check the four oral patches');
  const V=T.Vector3;
  const edge=(row,col)=>new V().fromBufferAttribute(row.item.source,row.offset+col);
  const lower=patches.get(2).at(-1), upper=patches.get(3)[0];
  for(let col=0;col<cols;col++){
    const low=edge(lower,col), high=edge(upper,col);
    const seam=low.clone().lerp(high,.6);
    for(const [kind,rows] of patches){
      for(const {item,offset} of rows){
        const i=offset+col;
        const fraction=item.uv.getY(i);
        const p=new V().fromBufferAttribute(item.source,i);
        if(kind<2){
          // Collapse the mouth cavity and tooth strip behind the seal.
          p.copy(seam);
          p.z-=.0005;
        }else{
          // Keep the outer border fixed. Move more of the lower lip than
          // the upper, retaining the existing cupid's bow and taper.
          const w=kind===2?fraction:1-fraction;
          p.addScaledVector(seam.clone().sub(kind===2?low:high),w);
        }
        item.target.setXYZ(i,p.x,p.y,p.z);
      }
    }
  }
  const weights=skin.morphTargetInfluences;
  const contact={value:0};
  const shellMotion=()=>{
    // Same bind vertices for both variants. Sample the shell sparsely
    // as a regression against doubling the underlying jaw deformation.
    const points=[];
    for(let i=0;i<skin.geometry.attributes.position.count;i+=31)
      points.push(skin.getVertexPosition(i,new V()));
    return points;
  };
  for(const {m,g,target} of parts){
    const material=m.material;
    const compile=material.onBeforeCompile;
    material.customProgramCacheKey=()=> 'foundry-contact-v1';
    material.onBeforeCompile=(shader,renderer)=>{
      compile.call(material,shader,renderer);
      shader.uniforms.lipContact=contact;
      shader.fragmentShader='uniform float lipContact;\n'+shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',`
          if(vOral.z>1.5){
            float intoLip=vOral.z<2.5?1.-vOral.y:vOral.y;
            float occlusion=1.-smoothstep(.01,.18,intoLip);
            diffuseColor.rgb*=1.-.76*lipContact*occlusion;
          }
          #include <roughnessmap_fragment>`);
      if(!shader.fragmentShader.includes('float intoLip'))throw Error('Review oral shader');
    };
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',target);
    shape.setIndex(g.index);
    shape.computeVertexNormals();
    g.morphAttributes.position.push(target);
    g.morphAttributes.normal.push(shape.attributes.normal);
    m.updateMorphTargets();
  }
  function set(amount,study){
    contact.value=study?amount*amount:0;
    weights.fill(0);
    weights[close]=amount;
    for(const {m} of parts){
      const a=m.morphTargetInfluences;
      a.fill(0);
      a[study?a.length-1:close]=amount;
    }
    root.updateMatrixWorld(true);
  }
  const world=(row,col)=>row.item.m.localToWorld(row.item.m.getVertexPosition(row.offset+col,new V()));
  const read=()=>Array.from({length:cols},(_,col)=>{
    const delta=world(upper,col).sub(world(lower,col));
    return [1000*delta.dot(up),1000*delta.length()];
  });
  const images={},samples=[];
  const draw=key=>{
    renderer.render(scene,camera);
    images[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  set(0,false);
  const middle=(cols-1)/2;
  const focus=world(lower,middle).lerp(world(upper,middle),.5);
  renderer.setSize(720,360);
  camera.left=-.72*span;
  camera.right=.72*span;
  camera.top=.36*span;
  camera.bottom=-.36*span;
  camera.updateProjectionMatrix();
  const aim=yaw=>{
    camera.position.copy(focus).addScaledVector(normal.clone().applyAxisAngle(up,yaw*Math.PI/180),1.2);
    camera.lookAt(focus);
  };
  aim(0);
  for(let i=0;i<=60;i++){
    const u=Math.min(i,60-i,24)/24;
    const amount=u*u*u*(10+u*(-15+6*u));
    const sample={i,amount};
    let baseline;
    for(const variant of ['source','study']){
      set(amount,variant==='study');
      sample[variant]=read();
      if(variant==='source')baseline=shellMotion();
      else sample.shellMm=1000*Math.max(...shellMotion().map((p,k)=>p.distanceTo(baseline[k])));
      if(i%3===0)draw(variant+'_'+i);
    }
    samples.push(sample);
  }
  for(const yaw of [55,85]){
    aim(yaw);
    for(const variant of ['source','study']){
      set(1,variant==='study');
      draw(variant+'_angle_'+yaw);
    }
  }
  aim(0);
  for(const i of [42,30,12,0]){
    set(samples[i].amount,true);
    draw('repeat');
    if(images.repeat!==images['study_'+i])throw Error('Failed contact replay');
    delete images.repeat;
  }
  return {images,samples,cols,index,exterior:window.lipData?.(root,index),sourceGap:samples[30].source[middle][0],
    studyGap:samples[30].study[middle][0]};
}
