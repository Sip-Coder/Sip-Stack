async ([index, expected, duration=0, take=null, stride=4, anchors=null, correctLid=false]) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const row = cast[index];
  if (row.name !== expected || row.tab !== (index < 2 ? 'Heroes' : 'Uni'))
    throw Error('Review changed cast index ' + index);
  const root = take ? await window.facePreview(index,take) : await revision(row, new AbortController().signal);
  if (correctLid) window.lidStudy(root);
  const scene = new T.Scene(), renderer = new T.WebGLRenderer({antialias:true});
  const sun = new T.DirectionalLight(0xfff5e7, 1.85);
  scene.add(root, sun, sun.target, new T.HemisphereLight(0xfffaff,0xffe7da,1.75));
  scene.background = new T.Color(0x586978);
  const resolution = duration ? 384 : 640;
  renderer.setSize(resolution,resolution);
  const V = T.Vector3;
  const mean = n => new T.Box3().setFromObject(n,true).getCenter(new V());
  const at = (mesh,i) => mesh.localToWorld(new V().fromBufferAttribute(mesh.geometry.attributes.position,i));
  const hero = index < 2;
  const lids = root.getObjectByName('Upper and lower lids');
  const upper = root.getObjectsByProperty('name','Upper eyelashes');
  const lower = root.getObjectsByProperty('name','Lower eyelashes');
  function frame() {
    root.updateMatrixWorld(true);
    let eyes, up, front;
    if (hero) {
      const head = root.getObjectByName('head');
      eyes = upper.map((n,i)=>mean(n).lerp(mean(lower[i]),.5));
      up = new V(0,1,0).transformDirection(head.matrixWorld);
      front = new V(0,0,1).transformDirection(head.matrixWorld);
    } else {
      eyes = [0,400].map(i=>at(lids,i+96).lerp(at(lids,i+296),.5));
      up = eyes[0].clone().lerp(eyes[1],.5).sub(mean(root.getObjectByName('Mouth lining')));
      front = at(lids.parent,30*72+36).sub(eyes[0]);
    }
    const [a,b] = eyes, span = a.distanceTo(b);
    if (!(span > .01 && span < .15)) throw Error('Invalid eye separation ' + span);
    const right = b.clone().sub(a).normalize();
    const normal = right.clone().cross(up).normalize();
    if (normal.dot(front)<0) {right.negate(); normal.negate();}
    up = normal.clone().cross(right);
    const center = a.clone().lerp(b,.5).addScaledVector(up,-.35*span);
    return {span,center,right,up,normal};
  }
  try {
    root.userData.selectAction?.(duration ? 'Emote' : 'Idle');
    if(take) root.userData.animate(0,0);
    else for(let j=1;j<=12;j++) root.userData.animate(j/60,1/60);
    const {span,center,right,up,normal} = frame();
    const radius = 2.7*span, camera = new T.OrthographicCamera(-radius,radius,radius,-radius,1.2-1.8*span,5);
    camera.up.copy(up);
    sun.target.position.copy(center);
    sun.position.copy(center).add(normal).add(up).addScaledVector(right,-.6);
    const images={}, cameras={};
    const shell=()=>hero ? (index===0 ? root.getObjectByName('sippy-face-sculpt') :
      root.getObjectsByProperty('name','Roma face and band').find(n=>n.material.metalness<.1))
      : lids.parent;
    if (window.sealStudy) return window.sealStudy({T,root,skin:shell(),index,renderer,scene,
      camera,center,up,normal,span});
    if (window.detailStudy) {
      const report=window.detailStudy({root,camera,renderer,scene,center,up,normal,span,take,pair:!!window.lidStudy});
      return {index,name:row.name,tab:row.tab,eyeSpan:span,...report};
    }
    if (window.skinStudy) {
      const report=window.skinStudy({T,skin:shell(),hero,center,up,normal,right,scene,renderer,camera,sun});
      return {index,name:row.name,tab:row.tab,seconds:.2,eyeSpan:span,...report};
    }
    if (duration) {
      // The Heroes controller advances by fixed delta. Uni actors use
      // absolute time. Advance both in the same order at exactly 60 Hz.
      const samples = [];
      const lining = root.getObjectByName('Mouth lining');
      const mm = (n,i,j)=>at(n,i).distanceTo(at(n,j))*1000;
      // Use fixed bind indices on the surface. Never reselect vertices as
      // the mouth moves or use projected detector depth to measure puff.
      let probe;
      if(take){
        const skin=shell();
        let motion;
        if(anchors){
          camera.position.copy(center).addScaledVector(normal,1.2);
          camera.lookAt(center);
          camera.updateMatrixWorld(true);
          motion=window.surfaceProbe(T,skin,camera,anchors);
        }
        const vertex=(n,i)=>n.localToWorld(n.getVertexPosition(i,new V()));
        const closest=(x,y,z)=>{
          const target=center.clone().addScaledVector(right,span*x)
            .addScaledVector(up,span*y).addScaledVector(normal,span*z);
          let best=Infinity,id;
          const count=hero?skin.geometry.attributes.position.count:72*61;
          for(let i=0;i<count;i++){
            const d=vertex(skin,i).distanceToSquared(target);
            if(d<best){best=d;id=i;}
          }
          return id;
        };
        const cheek=[-1,1].map(s=>closest(.62*s,-.14,-.04));
        const jaw=[-1,1].map(s=>closest(.59*s,-.57,-.22));
        const rest=cheek.map(i=>vertex(skin,i));
        if(index===0 && (upper.length!==2 || lower.length!==2 ||
            upper.some(lash=>lash.parent.morphTargetInfluences?.length!==3)))
          throw Error('Review Sippy eyelid topology');
        const sockets=index===1 ? [-1,1].map(side=>root.getObjectByName('eye '+side)) : [];
        let oral;
        root.traverse(n=>{if(n.geometry?.attributes.oral?.getZ(0)===0)oral=n;});
        const width=ids=>1000*vertex(skin,ids[0]).distanceTo(vertex(skin,ids[1]));
        // Follow one bind point just below the lower lip. Do not reselect
        // on moving frames or use the deforming lips as the reference.
        const lipCenter=lower=>{
          const mid=index===0?16:17, edge=index===0?66:175;
          return hero ? vertex(oral,lower ? mid : mid+edge) : vertex(lining,lower ? 184 : 20);
        };
        const local=v=>[v.dot(right),v.dot(up),v.dot(normal)].map(x=>x*1000);
        const lipRest=lipCenter(true), upperRest=lipCenter(false);
        const target=local(lipRest.clone().sub(center)).map(x=>x/(1000*span));
        const chin=closest(0,target[1]-.30,target[2]-.11);
        const chinRest=vertex(skin,chin);
        probe=sample=>{
          sample.chinDelta=local(vertex(skin,chin).sub(chinRest));
          const bottom=lipCenter(true), top=lipCenter(false);
          sample.signedGapMm=1000*top.clone().sub(bottom).dot(up);
          sample.lowerDelta=local(bottom.sub(lipRest));
          sample.upperDelta=local(top.sub(upperRest));
          if(!sample.t)sample.bind={chin,chinMm:local(chinRest.clone().sub(center)),
            lipMm:local(lipRest.clone().sub(center))};
          if(motion)sample.surfacePct=motion();
          sample.cheekMm=width(cheek);
          sample.jawMm=width(jaw);
          sample.forwardMm=cheek.map((i,j)=>1000*vertex(skin,i).sub(rest[j]).dot(normal));
          if(index===0){
            // The middle column on the two authored lash seams.
            sample.lidMm=[0,1].map(i=>1000*vertex(upper[i].parent,28).distanceTo(vertex(lower[i].parent,28)));
          }
          // Roma reveals a separate closed-lid surface over the aperture.
          // Check the native scale independently from the physical gaps.
          if(index===1)sample.aperture=sockets.map(n=>n.scale.y);
          if(hero){
            const mid=index===0?16:17, edge=index===0?66:175;
            sample.lipMm=1000*vertex(oral,mid).distanceTo(vertex(oral,mid+edge));
            sample.mouthMm=1000*vertex(oral,0).distanceTo(vertex(oral,2*mid));
          }
        };
      }
      for (let k=0;k<=duration*60;k++) {
        const time=(take ? 0 : .2)+k/60;
        if(k) root.userData.animate(time,1/60);
        root.updateMatrixWorld(true);
        const sample = {t:time};
        if (!hero) {
          sample.lidMm=[mm(lids,96,296),mm(lids,496,696)];
          sample.lipMm=mm(lining,20,184);
          sample.mouthMm=mm(lining,0,40);
        }
        probe?.(sample);
        if (k%stride===0) {
          const shot=take ? {center,normal,right,up} : frame();
          camera.up.copy(shot.up);
          camera.position.copy(shot.center).addScaledVector(shot.normal,1.2);
          camera.lookAt(shot.center);
          sun.target.position.copy(shot.center);
          sun.position.copy(shot.center).add(shot.normal).add(shot.up).addScaledVector(shot.right,-.6);
          renderer.render(scene,camera);
          const key='frame_'+String(k).padStart(4,'0');
          images[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
          sample.image=key+'.png';
        }
        samples.push(sample);
      }
      const replay=[];
      if(take){
        // Redraw the same opening, apex and near-blink frames in reverse.
        for(const k of [330,240,120,40,0].filter(i=>samples[i].image)) {
          root.userData.animate(k/60,0);
          root.updateMatrixWorld(true);
          renderer.render(scene,camera);
          const key=samples[k].image.slice(0,-4);
          const identical=renderer.domElement.toDataURL('image/png').split(',')[1]===images[key];
          replay.push({tick:k,identical});
        }
      }
      return {index,name:row.name,tab:row.tab,eyeSpan:span,images,samples,replay};
    }
    for (const angle of [-70,-35,0,35,70]) {
      const direction=normal.clone().applyAxisAngle(up,angle*Math.PI/180);
      camera.position.copy(center).addScaledVector(direction,1.2);
      camera.lookAt(center);
      renderer.render(scene,camera);
      const key='yaw_'+angle;
      images[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
      cameras[key]={world:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray()};
    }
    return {index,name:row.name,tab:row.tab,image:row.image,seconds:.2,eyeSpan:span,
      framing:'orthographic, 5.4 eye spans, Three.js column-major matrices',cameras,images};
  } finally {
    renderer.dispose();
    renderer.forceContextLoss();
    dispose(root);
  }
}
