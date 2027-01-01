async ({index, name, tab, size, sequence, detail}) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const {TourPeople} = await import('../campus/people.js?v=carry1');
  const row = cast[index];
  if (row.name !== name || row.tab !== tab) throw Error('Cast changed at ' + index);
  const hero = tab === 'Heroes';
  const visitor = tab === 'ISG';
  const V = T.Vector3;
  const point = (obj, i) => new V().fromBufferAttribute(obj.geometry.attributes.position, i)
    .applyMatrix4(obj.matrixWorld);
  const world = obj => obj.getWorldPosition(new V());
  const mean = points => points.reduce((v,p) => v.add(p), new V()).divideScalar(points.length);
  const frame = (x, z) => {
    x.normalize();
    const y = z.clone().cross(x).normalize();
    if (y.lengthSq() < .99) throw Error('Degenerate frame');
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)));
  };
  const axis = (q,x,y,z) => new V(x,y,z).applyQuaternion(q);
  const groups = new WeakMap();
  // Read the live layout in this disposable test page, without fixed vertex offsets.
  const builders = ['fromMesh','createCrew','createVisitor'].map(k=>[k,TourPeople[k]]);
  for(const [key,build] of builders) TourPeople[key] = (...args) => {
    const rig = build(...args);
    groups.set(rig.positions,rig.groups);
    return rig;
  };
  let root, renderer;
  try {
    const signal = new AbortController().signal;
    if (visitor) {
      const {tourModel} = await import('./tour-live.js');
      root = await tourModel(row,signal,true);
    } else root = await revision(row,signal);
    if (visitor) {
      const spec = root.userData.wardrobe;
      (await import("../upgrades/museum.js")).museumStudy(root);
      const pose = spec.studioPose;
      spec.studioPose = (m,...args) => {
        groups.set(root.geometry.attributes.position.array,m.groups);
        return pose(m,...args);
      };
    }
    const action = sequence ? 'Sequence' : 'Emote';
    if (hero) root.userData.selectAction(action);
    root.userData.animate(0,0);
    let skin;
    root.traverse(o => {if (o.geometry?.attributes.locks) skin = o;});
    const node = key => root.getObjectByName(key);
    const rows = hero ? null : groups.get(skin.geometry.attributes.position.array);
    const neck = rows?.find(g => g.name === 'Neck');
    if(!hero && !neck) throw Error('Missing Neck group');
    const width = g => Math.max(skin.geometry.index.getX(g.start+1),
      skin.geometry.index.getX(g.start+2)) - g.vert;
    const count = hero ? 0 : width(neck);
    if (!hero && neck.to/3 - neck.vert !== count*4) throw Error('Review neck rows');
    if (!hero && (!Number.isInteger(count) || count < 6)) throw Error('Review loft topology');
    const ring = j => Array.from({length:count},(_,k)=>point(skin,neck.vert+j*count+k));
    const basis = r => {
      const side = Math.round(count/4);
      return frame(r[side].clone().sub(r[count-side]),r[0].clone().sub(mean(r)));
    };
    function skull() {
      const face = rows.find(g=>g.name==='Portrait');
      const n = width(face);
      const row = face.vert + n * (n===72 ? 24 : 30);
      const temple = row + Math.round(n/4);
      const a = point(skin,temple), b = point(skin,temple+n/2);
      const origin = mean([a,b]);
      return [origin,frame(b.sub(a),origin.clone().sub(point(skin,row)))];
    }
    const patches = {};
    function shoulder(side) {
      if (hero) return world(node('upperArm'+side));
      if (!patches[side]) {
        const g = rows.find(g=>g.name==='Sleeve '+side);
        const center = mean(ring(1));
        const target = center.add(axis(basis(ring(1)),side==='L' ? .17 : -.17,-.05,0));
        patches[side] = Array.from({length:g.to/3-g.vert},(_,k)=>g.vert+k)
          .map(i=>[i,point(skin,i).distanceToSquared(target)])
          .sort((a,b)=>a[1]-b[1]).slice(0,24).map(([i])=>i);
      }
      return mean(patches[side].map(i=>point(skin,i)));
    }
    function read(t) {
      root.updateMatrixWorld(true);
      const shoulders = [shoulder('L'),shoulder('R')];
      const sections = hero ? null : [0,1,2,3].map(ring);
      const base = hero ? mean(shoulders) : mean(sections[1]);
      const [head,hi] = hero
        ? [world(node('head')),node('head').getWorldQuaternion(new T.Quaternion())]
        : skull();
      const matrix = !hero && new T.Matrix3().getNormalMatrix(skin.matrixWorld);
      const normals = hero ? undefined : [1,2,3].map(j=>Array.from({length:count},(_,k)=>
        new V().fromBufferAttribute(skin.geometry.attributes.normal, neck.vert+j*count+k)
          .applyNormalMatrix(matrix).toArray()));
      const lo = hero ? node('chest').getWorldQuaternion(new T.Quaternion()) : basis(sections[1]);

      const q = lo.clone().invert().multiply(hi);
      const angles = new T.Euler().setFromQuaternion(q,'YXZ');
      return {t, normals, base:base.toArray(), head:head.toArray(), shoulders:shoulders.map(v=>v.toArray()),
        angles:[angles.x,angles.y,angles.z].map(T.MathUtils.radToDeg), relative:q.toArray(),
        basis:lo.toArray(), rings:sections?.map(r=>r.map(p=>p.toArray()))};
    }
    const timing = root.userData.studioTiming;
    const hz = sequence ? 60 : 30;
    const end = sequence ? 13.5 : visitor ? timing.walk + timing.pause : hero ? 4 : 10;
    const frames = [read(0)];
    let peak = 0, excursion = -1;
    const ref = new T.Quaternion().fromArray(frames[0].relative);
    for (let f=1;f<=Math.ceil(end*hz);f++) {
      const t = Math.min(f/hz,end);
      if (hero) {
        if (!sequence) root.userData.animate(t-1/60,1/60);
        root.userData.animate(t,1/60);
      } else root.userData.animate(t,0);
      const sample = read(t);
      const angle = ref.angleTo(new T.Quaternion().fromArray(sample.relative));
      if (angle>excursion) {peak=f; excursion=angle;}
      frames.push(sample);
    }
    const scene = new T.Scene();
    scene.background = new T.Color(0x344252);
    renderer = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
    renderer.setSize(size,size);
    const sun = new T.DirectionalLight(0xfff2db,2);
    const rim = new T.DirectionalLight(0xd1e7ff,1.2);
    scene.add(root,sun,sun.target,rim,rim.target,new T.HemisphereLight(0xffffff,0xe3ccd0,1.6));
    const camera = new T.OrthographicCamera(-.36,.36,.36,-.36,1.4,2.6);
    const depth = new T.MeshDepthMaterial({side:T.DoubleSide});
    // On the merged campus/museum mesh only, render visible Hair triangles.
    // All other surfaces still write depth, including hats and raised hands.
    const hair = rows?.find(g=>g.name==='Hair');
    let mask;
    if (hair) {
      const tag = new Float32Array(3*skin.geometry.attributes.position.count);
      tag.fill(1,hair.from,hair.to);
      skin.geometry.setAttribute('growthRegion',new T.BufferAttribute(tag,3));
      mask = new T.ShaderMaterial({
        side:T.DoubleSide,
        vertexShader:`attribute vec3 growthRegion;
          varying vec3 region;
          void main(){
            region = growthRegion;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
          }`,
        fragmentShader:`varying vec3 region;
          void main(){gl_FragColor = vec4(region,1.);}`
      });
      mask.defaultAttributeValues.growthRegion = [0,0,0];
    }
    // Heroes have separate GPU-skinned locks. Preserve their skinning while
    // excluding headbands, the face and the rest of the costume.
    const heroPass = new Map();
    const inks = [];
    if (hero) {
      const groom = node(name.toLowerCase() + ' authored hair');
      const selected = new Set(groom.children.filter(m=>m.isMesh &&
        m.userData.hairPart !== 'headband' && !m.userData.hairBand));
      if (!selected.size) throw Error('Missing authored groom');
      for(const color of [0,0xffffff]) inks.push(new T.MeshBasicMaterial({color,side:T.DoubleSide}));
      root.traverse(o=>{
        if (o.isMesh) heroPass.set(o,[o.material,inks[Number(selected.has(o))]]);
      });
    }
    const views = {front:[0,0,1], rear:[0,0,-1], profile:[1,0,0],
      elevated:[.35,1,.75], underside:[.45,-.78,1]};
    const images = {}, cameras = {};
    let replay = 0;
    const captures = {start:0,peak};
    if (sequence && detail != null) captures.detail=detail;
    for (const [key,f] of Object.entries(captures)) {
      const saved = frames[f];
      if (hero) {
        root.userData.selectAction(action);
        root.userData.animate(0,0); // Apply the gallery travel offset even on tick zero.
        for (let j=1;j<=60*f/hz;j++) root.userData.animate(j/60,1/60);
      } else root.userData.animate(saved.t,0);
      const again=read(saved.t);
      for(const prop of ['head','base','shoulders','relative','rings','normals']){
        if (!saved[prop]) continue;
        const a=saved[prop].flat(2),b=again[prop].flat(2);
        for(let j=0;j<a.length;j++)replay=Math.max(replay,Math.abs(a[j]-b[j]));
      }
      const q = new T.Quaternion().fromArray(again.basis);
      const up = axis(q,0,1,0);
      const target = new V().fromArray(again.head).addScaledVector(up,hero ? .018 : -.045);
      sun.target.position.copy(target);
      rim.target.position.copy(target);
      sun.position.copy(target).add(axis(q,2,3,4));
      rim.position.copy(target).add(axis(q,-3,2,-4));
      for(const [view,dir] of Object.entries(views)) {
        camera.position.copy(target).add(axis(q,...dir).normalize().multiplyScalar(2));
        camera.up.copy(up);
        camera.lookAt(target);
        renderer.render(scene,camera);
        const id = key+'-'+view;
        images[id] = renderer.domElement.toDataURL().split(',')[1];
        scene.overrideMaterial = depth;
        scene.background.set(0);
        renderer.render(scene,camera);
        images[id+'-depth'] = renderer.domElement.toDataURL().split(',')[1];
        if (mask) {
          scene.overrideMaterial = mask;
          renderer.render(scene,camera);
          images[id+'-hair'] = renderer.domElement.toDataURL().split(',')[1];
        }
        scene.overrideMaterial = null;
        if (hero) {
          try {
            for (const [o,[,ink]] of heroPass) o.material=ink;
            renderer.render(scene,camera);
            images[id+'-hair'] = renderer.domElement.toDataURL().split(',')[1];
          } finally {
            for (const [o,[material]] of heroPass) o.material=material;
          }
        }
        scene.background.set(0x344252);
        const landmark = new V().fromArray(again.head).project(camera);
        cameras[id] = {headPixel:[(landmark.x+1)*size/2,(1-landmark.y)*size/2],
          world:camera.matrixWorld.toArray(), projection:camera.projectionMatrix.toArray()};
      }
    }
    depth.dispose();
    mask?.dispose();
    for(const ink of inks) ink.dispose();
    return {index,name,tab,action:hero?action:root.userData.action,peak,captures,hz,
      excursion:T.MathUtils.radToDeg(excursion),frames,images,cameras,replay};
  } finally {
    for(const [key,build] of builders) TourPeople[key]=build;
    if(root) dispose(root);
    renderer?.dispose();
  }
}
