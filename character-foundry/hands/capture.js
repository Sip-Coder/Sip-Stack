// Executed by capture.py on the local /people/ page. No runtime changes.
async ({size, times, fps}) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const {TourPeople} = await import('../campus/people.js?v=carry1');
  const rigs = new WeakMap();
  for (const key of ['createCrew', 'fromMesh']) {
    const build = TourPeople[key];
    TourPeople[key] = (...args) => {
      const rig = build(...args);
      rigs.set(rig.positions, rig);
      return rig;
    };
  }

  const V = (...args) => new T.Vector3(...args);
  const renderer = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  renderer.setSize(size, size);
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xfff9ef, 0xffe6d5, 1.6));
  for (const [x,y,z,k] of [[-3,5,3,1.8],[4,3,-4,1.4],[1,-4,2,.6]]) {
    const light = new T.DirectionalLight(0xffffff, k);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const black = new T.MeshBasicMaterial({color:0,side:T.DoubleSide});
  const depth = new T.MeshDepthMaterial({side:T.DoubleSide});
  // Render the selected hand a second time against the existing depth buffer.
  // This leaves the visible apple, spoon, bottle and stem outside the mask.
  function maskFor(mesh, indices) {
    if(!indices.length)throw Error('empty hand selection');
    const g=new T.BufferGeometry();
    g.setAttribute('position',mesh.geometry.attributes.position);
    g.setIndex(Array.from(indices));
    const material=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const part=new T.Mesh(g,material);
    part.matrixAutoUpdate=false;
    part.matrix.copy(mesh.matrixWorld);
    const overlay=new T.Scene();
    overlay.add(part);
    return {overlay,dispose(){g.dispose();material.dispose();}};
  }
  function checkSkin(indices) {
    const edges=new Map();
    for(let i=0;i<indices.length;i+=3) {
      const tri=indices.slice(i,i+3);
      for(const a of tri) {
        if(!edges.has(a))edges.set(a,new Set());
        for(const b of tri)edges.get(a).add(b);
      }
    }
    const reached=new Set([indices[0]]);
    for(const a of reached)for(const b of edges.get(a))reached.add(b);
    if(reached.size!==edges.size)throw Error('disconnected palm or finger');
    return reached.size;
  }
  const views = ['dorsal','palm','lateral','underside','perspective'];
  const log = {};
  async function capture(name, center, across, forward, inside, span, mask, tips) {
    const x = across.clone().normalize();
    const y = forward.clone().addScaledVector(x,-x.dot(forward)).normalize();
    const z = V().crossVectors(x,y).normalize();
    if (z.dot(inside)<0) z.negate();
    if (z.lengthSq()<.99 || !Number.isFinite(span) || span<=0) throw Error(name+' basis');
    const axes = [z.clone().negate(),z,x,y.clone().negate().addScaledVector(z,1.25).addScaledVector(x,.65),
                  z.clone().addScaledVector(x,.85).addScaledVector(y,.5)];
    for (const [i,view] of views.entries()) {
      // Work from the local hand basis, never a fixed world side.
      const d = span*2;
      const camera = i===4 ? new T.PerspectiveCamera(28,1,d-span*.58,d+span*.58) :
        new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,d-span*.58,d+span*.58);
      camera.position.copy(center).addScaledVector(axes[i].normalize(),d);
      camera.up.copy(i===3 ? z : y);
      camera.lookAt(center);
      for (const pass of (mask ? ['rgb','depth','occlusion'] : ['rgb','depth'])) {
        scene.overrideMaterial = pass==='depth' ? depth : pass==='occlusion' ? black : null;
        scene.background = new T.Color(pass==='rgb' ? 0xa2adb7 : 0);
        renderer.render(scene,camera);
        if(pass!=='occlusion')await window.writeHand(name,view,pass,renderer.domElement.toDataURL().split(',')[1]);
      }
      if(mask) {
        // Same camera and pose as RGB, even for occluded fingertips.
        log[name].tipProjections[view]=tips.map(tip=>{
          const {x,y}=tip.clone().project(camera);
          return [(1+x)*.5,(1-y)*.5];
        });
        renderer.autoClear=false;
        renderer.render(mask.overlay,camera);
        renderer.autoClear=true;
        await window.writeHand(name,view,'mask',renderer.domElement.toDataURL().split(',')[1]);
      }
      scene.overrideMaterial = null;
    }
  }

  function getRoot(image) {
    const row = cast.find(r=>r.image==='portraits/'+image+'.webp');
    if (!row) throw Error('Missing cast entry '+image);
    return revision(row,new AbortController().signal);
  }
  const point = (mesh,i) => mesh.localToWorld(V().fromBufferAttribute(mesh.geometry.attributes.position,i));
  function mean(mesh,start,count) {
    const sum = V();
    for(let i=0;i<count;i++) sum.add(point(mesh,start+i));
    return sum.divideScalar(count);
  }
  function handView(name,mesh,first,stride,ring,wrist,object,span,indices) {
    const index=mean(mesh,first+ring,ring), little=mean(mesh,first+3*stride+ring,ring);
    const base=index.clone().lerp(little,.5);
    const center=base.clone().lerp(object,.38);
    const mask=maskFor(mesh,indices);
    log[name].tipProjections={};
    // Last vertex ring of each digit. Pia’s thumb has one fewer ring.
    const tips=Array.from({length:5},(_,f)=>{
      const end=first+(f+1)*stride-(name==='pia'&&f===4?ring:0);
      return mean(mesh,end-ring,ring);
    });
    return capture(name,center,index.sub(little),base.clone().sub(wrist),
                   object.clone().sub(base),span,mask,tips).finally(()=>mask.dispose());
  }

  // Evaluate a full cycle and revisit the quarter mark after the wrap.
  // Keep this after the still capture so stateful controllers cannot bias it.
  function sweep(root, duration, measure) {
    const frames=Math.ceil(duration*fps);
    if(!Number.isFinite(frames)||frames<1||frames>3600)throw Error('invalid duration');
    const sample = t => {
      root.userData.animate(t);
      root.updateMatrixWorld(true);
      return measure();
    };
    const rows=Array.from({length:frames+2}, (_,i)=>sample(i/fps));
    const revisit=Math.floor(frames/4);
    return {fps,duration,rows,revisit,seek:sample(revisit/fps)};
  }

  for (const [name,image] of [['pia','uni-6'],['leo','uni-0']]) {
    const apple=name==='pia';
    const root=await getRoot(image);
    scene.add(root);
    root.userData.animate(times[name]);
    root.updateMatrixWorld(true);
    let mesh,rig;
    root.traverseVisible(n=>{
      const found=rigs.get(n.geometry?.attributes.position?.array);
      if(found){mesh=n;rig=found;}
    });
    const g=rig.groups.find(o=>apple ? o.wrist && o.side===-1 : o.name==='Hand R');
    const prop=root.getObjectByName(apple?'Orchard apple':'Beech spoon');
    const first=g.vert+(apple?209:437), stride=apple?96:144, ring=apple?8:9;
    const handle=prop.geometry?.attributes.position;
    let radius=0;
    if(!apple) {
      let y=-Infinity;
      for(let i=0;i<handle.count;i++) if(handle.getY(i)<=0 && handle.getY(i)>y) {
        y=handle.getY(i);
        radius=Math.hypot(handle.getX(i),handle.getZ(i));
      }
    }
    function measurePads() {
      const gaps=[];
      for(let f=0;f<5;f++){
        let closest=Infinity;
        const end=first+(f+1)*stride-(apple&&f===4?8:0);
        for(let i=first+f*stride+(apple?56:99);i<end;i++){
          const {x,y,z}=prop.worldToLocal(point(mesh,i));
          const r=apple ? .0408*Math.sqrt(Math.max(0,1-(y/.0419)**2))*(1+.069*y/.0419):radius;
          closest=Math.min(closest, Math.hypot(x,z)-r);
        }
        gaps.push(1000*closest);
      }
      return gaps;
    }
    const indices=mesh.geometry.index.array.slice(g.start,g.end);
    log[name]={image,time:times[name],padMarginsMM:measurePads(),connectedVertices:checkSkin(indices)};
    await handView(name,mesh,first,stride,ring,mean(mesh,g.vert,apple?10:22),
                   prop.getWorldPosition(V()),.245,indices);
    if(fps)log[name].cycle=sweep(root,apple?6.58:6.90,measurePads);
    scene.remove(root);
    dispose(root);
  }

  const root=await getRoot('shots-1');
  scene.add(root);
  root.userData.animate(times.host);
  // Remove only the occluding set piece from the isolated study.
  root.getObjectByName('Service counter').visible=false;
  // Bone zero is the static tray. Degenerate only these faces in this
  // disposable revision, keeping the material group offsets intact.
  const {index,attributes:{skinIndex}}=root.geometry;
  for(let i=0;i<index.count;i+=3)if(skinIndex.getX(index.getX(i))===0){
    index.setX(i+1,index.getX(i));
    index.setX(i+2,index.getX(i));
  }
  index.needsUpdate=true;
  root.updateMatrixWorld(true);
  const hands=root.getObjectByName('Fingertips'), bones=root.skeleton.bones;
  const grips=[];
  for(const side of [0,1]){
    const name=side?'host-bottle':'host-glass';
    const first=hands.userData.digits[side][0], arm=root.userData.equipPanels[side?'w':'z'];
    const prop=bones[side?1:2], hand=bones[arm+3];
    const wrist=V(0,.056*hand.scale.y,0).applyQuaternion(hand.quaternion).add(hand.position);
    const origin=root.localToWorld(wrist);
    const grip=mean(hands,first+144+60,12);
    const p=prop.worldToLocal(grip);
    p.x=p.z=0;
    function measureDigits() {
      const margins=[];
      for(let f=0;f<5;f++){
        let gap=Infinity;
        for(let i=first+144*f;i<first+144*(f+1);i++){
          const {x,y,z}=prop.worldToLocal(point(hands,i));
          gap=Math.min(gap,Math.max(Math.hypot(x,z)-(side ? .0378:.004),
                      (side ? .009:.011)-y,y-(side ? .185:.089)));
        }
        margins.push(1000*gap);
      }
      return margins;
    }
    log[name]={image:'shots-1',time:times.host,digitMarginsMM:measureDigits()};
    grips.push({name,measureDigits});
    const shell=hands.userData.palms[side];
    const bands=[hands.userData.digits[side],hands.userData.nails[side],[shell.tail,shell.end]];
    const ids=hands.geometry.index.array, selection=[];
    for(let i=0;i<ids.length;i+=3) {
      const tri=ids.subarray(i,i+3);
      if(tri.some(k=>bands.some(([lo,hi])=>k>=lo && k<hi)))selection.push(...tri);
    }
    await handView(name,hands,first,144,12,origin,prop.localToWorld(p),.26,selection);
  }
  if(fps){
    const cycle=sweep(root,root.userData.duration,()=>grips.map(g=>g.measureDigits()));
    grips.forEach(({name},side)=>{
      log[name].cycle={...cycle,rows:cycle.rows.map(row=>row[side]),seek:cycle.seek[side]};
    });
  }
  scene.remove(root);
  dispose(root);

  // Hummin is built by the Heroes controller, not the campus skeleton.
  const {loadAvatar}=await import('../characters/avatar-builder.js');
  const {createActor}=await import('../characters/rig.js');
  const {createController,FIXED_DT:dt}=await import('../characters/motion.js');
  const {setModelDetail}=await import('../characters/model-tier.js');
  const {heroStudy}=await import('../upgrades/hero.js');
  const rig=createActor('hummin',1.85), build=await loadAvatar('hummin','high');
  rig.studio=true;
  const pose=build(rig);
  setModelDetail(rig.root,'high');
  const ctrl=createController(rig);
  await rig.loadSecondary();
  const enhance=heroStudy(rig);
  scene.add(rig.root);
  const record={kind:'hummin',units:'mm',handL:[],handR:[]};
  const tracked=[];
  for(const side of ['handL','handR']) for(const mesh of rig.garments.surfaces[side]){
    for(const {offset,count,finger,joint} of mesh.userData.digits||[]){
      const pos=mesh.geometry.attributes.position;
      const a=V().fromBufferAttribute(pos,offset);
      let best=0,last=offset;
      for(let i=offset+1;i<offset+count;i++){
        const span=a.distanceTo(V().fromBufferAttribute(pos,i));
        if(span>best){best=span;last=i;}
      }
      const plate={finger,joint,rest_span:best*1000,samples:[]};
      record[side].push(plate);
      tracked.push(()=>plate.samples.push([offset,last].map(i=>
        V().fromBufferAttribute(pos,i).multiplyScalar(1000).toArray())));
    }
  }
  const stop=Math.max(1,Math.round(times.hummin/dt));
  for(let f=0;f<=stop;f++){
    const frame=ctrl.step(dt,{x:0,z:0,emote:f===5,run:false,roll:false,jump:false});
    enhance(frame,f*dt);
    pose(frame);
    ctrl.finishPose();
    rig.root.updateWorldMatrix(true,true);
    if(f===0||f===stop||f%10===0)for(const sample of tracked)sample();
  }
  const hand=rig.handR;
  const box=new T.Box3();
  for(const mesh of rig.garments.surfaces.handR)box.expandByObject(mesh,true);
  const center=box.getCenter(V());
  const keep=new Set(rig.garments.surfaces.handR);
  rig.root.traverse(n=>{if(n.isMesh && !keep.has(n))n.visible=false;});
  const inside=V(0,0,1).transformDirection(hand.matrixWorld);
  const forward=V(0,-1,0).transformDirection(hand.matrixWorld);
  await capture('hummin',center,V().crossVectors(inside,forward),forward,inside,
                box.getSize(V()).length()*1.25);
  log.hummin={image:'Heroes/hummin',time:stop*dt,record};
  renderer.dispose();
  return log;
}
