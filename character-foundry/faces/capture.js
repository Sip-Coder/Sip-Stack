async ([index, expected, duration=0]) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const row = cast[index];
  if (row.name !== expected || row.tab !== (index < 2 ? 'Heroes' : 'Uni'))
    throw Error('Review changed cast index ' + index);
  const root = await revision(row, new AbortController().signal);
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
    for(let j=1;j<=12;j++) root.userData.animate(j/60,1/60);
    const {span,center,right,up,normal} = frame();
    const radius = 2.7*span, camera = new T.OrthographicCamera(-radius,radius,radius,-radius,1.2-1.8*span,5);
    camera.up.copy(up);
    sun.target.position.copy(center);
    sun.position.copy(center).add(normal).add(up).addScaledVector(right,-.6);
    const images={}, cameras={};
    if (duration) {
      // The Heroes controller advances by fixed delta. Uni actors use
      // absolute time. Advance both in the same order at exactly 60 Hz.
      const samples = [];
      const lining = root.getObjectByName('Mouth lining');
      const mm = (n,i,j)=>at(n,i).distanceTo(at(n,j))*1000;
      for (let k=0;k<=duration*60;k++) {
        if(k) root.userData.animate(.2+k/60,1/60);
        root.updateMatrixWorld(true);
        const sample = {t:.2+k/60};
        if (!hero) {
          sample.lidMm=[mm(lids,96,296),mm(lids,496,696)];
          sample.lipMm=mm(lining,20,184);
          sample.mouthMm=mm(lining,0,40);
        }
        if (k%4===0) {
          const shot=frame();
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
      return {index,name:row.name,tab:row.tab,eyeSpan:span,images,samples};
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
