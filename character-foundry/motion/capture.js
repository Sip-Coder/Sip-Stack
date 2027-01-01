async ({performer, film, views}) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {model, dispose} = await import('./models.js');
  const [tab, name] = performer;
  const row = cast.find(r => r.name === name && r.tab === tab &&
    (tab !== 'Sip Equip' || r.image.endsWith('/shots-1.webp')));
  if (!row) throw Error('Missing ' + performer);
  const signal = new AbortController().signal;
  const points = {}, contacts = {}, parents = {};
  const readers = {};
  function track(key, read, parent) {
    points[key] = [];
    readers[key] = read;
    if (parent) parents[key] = parent;
  }
  let scale = 1;
  function bone(key, node, parent) {
    if (!node) throw Error('Missing ' + key);
    track(key, () => node.getWorldPosition(new T.Vector3()).multiplyScalar(scale), parent);
  }
  let root, duration, loop = false, restore, setup = () => {};
  try {
    if (tab === 'Village') {
      const {villageModel} = await import('./village-live.js');
      const {villageStudy} = await import('../upgrades/village.js');
      const {SCENE_M} = await import('../life/scale.js');
      root = villageModel(row, true);
      const worker = root.userData.worker;
      villageStudy(root, row);
      scale = 1 / SCENE_M.village;
      duration = 14;
      setup = () => { root.position.z = 0; };
      bone('hips', worker.hip);
      bone('head', root.getObjectByName('head'), 'hips');
      for (const side of worker.rig.sides) {
        const suffix = side.s > 0 ? 'L' : 'R';
        for (const key of ['arm', 'elbow', 'hand', 'ankle']) {
          bone(key + suffix, worker.rig.bones[side[key]], 'hips');
        }
      }
    } else if (tab === 'ISG') {
      // Capture the live rig before the studio consumes its wardrobe.
      dispose(await model(row, signal, true));
      const factory = window.visitorPortrait;
      let rig, spec, distance, feet;
      restore = () => { window.visitorPortrait = factory; };
      window.visitorPortrait = (...args) => {
        const result = factory(...args);
        ({rig, spec} = result);
        return result;
      };
      root = await revision(row, signal);
      const pose = spec.studioPose;
      spec.studioPose = (mesh, ...args) => { rig = mesh; return pose(mesh, ...args); };
      root.userData.animate(0);
      spec.inspectStride = (legs, cm) => { feet = legs; distance = cm / 100; };
      const {walk, pause} = spec.studioTiming;
      duration = walk + pause;
      const pos = root.geometry.attributes.position;
      const vertex = i => new T.Vector3().fromBufferAttribute(pos, i);
      for (const group of rig.groups) {
        if (group.shoe) {
          const sole = [];
          for (let i = group.from; i < group.to; i += 3) {
            if (rig.V[i+1] === 0) sole.push(i/3);
          }
          for (const sign of [-1, 1]) {
            const id = sole.reduce((i,j) => sign*pos.getZ(i) > sign*pos.getZ(j) ? i : j);
            const key = (sign < 0 ? 'heel' : 'toe') + (group.side > 0 ? 'L' : 'R');
            contacts[key] = [];
            track(key, () => {
              const p = vertex(id);
              contacts[key].push(feet[group.side].planted && Math.abs(p.y) < .0001);
              return p;
            });
          }
        } else if (['Hand L','Hand R','Portrait'].includes(group.name)) {
          track(group.name.replace(' ', ''), () => {
            const sum = new T.Vector3();
            for (let i = group.from; i < group.to; i += 3) sum.add(vertex(i/3));
            return sum.multiplyScalar(3/(group.to-group.from));
          });
        }
      }
      // Add gallery travel after reading each local mesh landmark.
      for (const [key, read] of Object.entries(readers)) {
        readers[key] = () => { const p = read(); p.z += distance; return p; };
      }
    } else {
      root = await revision(row, signal);
      if (tab === 'Heroes') {
        duration = 13.5;
        setup = () => root.position.set(0, 0, 0);
        bone('hips', root.getObjectByName('hips'));
        for (const key of ['head','chest','upperArm','forearm','hand','foot']) {
          for (const suffix of ['head','chest'].includes(key) ? [''] : ['L','R']) {
            bone(key+suffix, root.getObjectByName(key+suffix), 'hips');
          }
        }
      } else {
        const {x, y, z, w} = root.userData.equipPanels;
        const bones = root.skeleton.bones;
        duration = root.userData.duration;
        loop = true;
        bone('hips', bones[x]);
        bone('chest', bones[x+1], 'hips');
        bone('head', bones[y], 'chest');
        for (const [index, suffix] of [[z,'R'],[w,'L']]) {
          bone('arm'+suffix, bones[index], 'chest');
          bone('elbow'+suffix, bones[index+1], 'arm'+suffix);
          bone('hand'+suffix, bones[index+3], 'elbow'+suffix);
        }
      }
    }
    const frames = Math.round(duration*30);
    const fps = frames/duration;
    let renderer;
    if (film) {
      // Return the same posed host that supplies the landmarks.
      const scene = new T.Scene();
      scene.background = new T.Color(0xe1e6e8);
      const sun = new T.DirectionalLight(0xffe8cd, 2);
      sun.position.set(3,5,4);
      scene.add(root, new T.HemisphereLight(0xffffff,0xeac9ab,1.85),sun);
      renderer = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
      renderer.setSize(512,768);
      const camera = new T.OrthographicCamera(-.71,.71,1.065,-1.065,.01,50);
      camera.position.set(.85,1.14,6);
      camera.lookAt(0,.92,0);
      window.renderHost = i => {
        root.userData.animate(i/fps);
        renderer.render(scene,camera);
        return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      };
    }
    let record;
    if (views) {
      // Render during sampling. Replaying a stateful controller after the
      // measurement pass would give the two cameras different histories.
      const scene = new T.Scene();
      scene.background = new T.Color(0xe1e6e8);
      const key = new T.DirectionalLight(0xffead6,2);
      key.position.set(3,5,4);
      scene.add(root, key, new T.HemisphereLight(0xffffff,0xeac9ab,1.85));
      renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(768,480);
      renderer.setScissorTest(true);
      const h = (tab === 'Heroes' ? 1.42 : 1.10)/scale;
      const camera = new T.OrthographicCamera(-.8*h,.8*h,h,-h,.001,20/scale);
      window.studyFrames = [];
      record = () => {
        const travel = tab === 'Village' || tab === 'Heroes';
        const z = travel ? readers.hips().z/scale : tab === 'Sip Equip' ? .23 : 0;
        const y = h-.16/scale;
        for (const side of [0,1]) {
          camera.position.set(side*6/scale,y,z+(1-side)*6/scale);
          camera.lookAt(0,y,z);
          renderer.setViewport(side*384,0,384,480);
          renderer.setScissor(side*384,0,384,480);
          renderer.render(scene,camera);
        }
        window.studyFrames.push(renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]);
      };
    }
    for (let i=0; i<frames+Number(loop); i++) {
      root.userData.animate(i/fps, i ? 1/fps : 0);
      setup();
      root.updateMatrixWorld(true);
      if (i < frames && i%2 === 0) record?.();
      for (const [key, read] of Object.entries(readers)) points[key].push(read().toArray());
    }
    if (views) renderer.dispose();
    return {performer, source:row.image, action:root.userData.action, fps, points, contacts, parents, loop};
  } finally {
    restore?.();
    if (root && !film) dispose(root);
  }
}
