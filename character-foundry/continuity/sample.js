async ({index, name, tab, size, sequence, detail, contacts, normalStudy}) => {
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
    const views = {front:[0,0,1], rear:[0,0,-1], profile:[1,0,0],
      elevated:[.35,1,.75], underside:[.45,-.78,1]};
    // Trace a polyline from each hidden end to the first intersection.
    // A triangle can cross a column even when all its vertices lie off the ray.
    function crossingProbe() {
      const face = rows.find(g=>g.name==='Portrait');
      const shirt = rows.find(g=>['Stand collar blouse','Linen work shirt',
        'Cardigan sweater'].includes(g.name));
      if (!shirt) throw Error('Review torso topology');
      const n = width(face);
      const jawEnd = face.start + 6*n*(n===72 ? 60 : 76);
      if (![72,94].includes(n) || jawEnd>face.end) throw Error('Review skull topology '+n);
      const {position,normal} = skin.geometry.attributes;
      const idx = skin.geometry.index.array;
      const ray = new T.Ray(), tri = new T.Triangle(), weights = new V(), hit = new V();
      const a = new V(), b = new V(), c = new V(), d = new V(), matrix = new T.Matrix3();
      const {min,max} = Math;
      // Refit small index blocks each frame. The sight lines are orthographic.
      const chunk = 3*96;
      const blocks = Array.from({length:Math.ceil(idx.length/chunk)},()=>new T.Box3());
      const inverse = new T.Matrix4();
      function obstruction(origin,direction) {
        ray.origin.copy(origin);
        ray.direction.copy(direction);
        let nearest = Infinity;
        for(let j=0;j<blocks.length;j++){
          if(!ray.intersectsBox(blocks[j]))continue;
          const end=min(idx.length,(j+1)*chunk);
          for(let i=j*chunk;i<end;i+=3){
            tri.a.fromBufferAttribute(position,idx[i]);
            tri.b.fromBufferAttribute(position,idx[i+1]);
            tri.c.fromBufferAttribute(position,idx[i+2]);
            if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)){
              const distance=hit.applyMatrix4(skin.matrixWorld)
                .distanceTo(a.copy(origin).applyMatrix4(skin.matrixWorld));
              if(distance>1e-6)nearest=min(nearest,distance);
            }
          }
        }
        return Number.isFinite(nearest) ? nearest*1000 : 0;
      }
      function trace(k,down,start,end) {
        let distance = 0;
        const stride = down ? -count : count;
        for (let j=0;j<3;j++) {
          const v = neck.vert + (down ? 3-j : j)*count+k;
          const p = ray.origin.fromBufferAttribute(position,v);
          const q = d.fromBufferAttribute(position,v+stride);
          const length = ray.direction.subVectors(q,p).length();
          if (length<1e-9) throw Error('Collapsed column');
          ray.direction.normalize();
          const lo=min(p.y,q.y), hi=max(p.y,q.y);
          let nearest = Infinity, angle = null;
          for(let i=start;i<end;i+=3) {
            const u=idx[i], w=idx[i+1], x=idx[i+2];
            const y0=position.getY(u),y1=position.getY(w),y2=position.getY(x);
            if(max(y0,y1,y2)<lo || min(y0,y1,y2)>hi) continue;
            tri.a.fromBufferAttribute(position,u);
            tri.b.fromBufferAttribute(position,w);
            tri.c.fromBufferAttribute(position,x);
            if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit))continue;
            const along=p.distanceTo(hit);
            if(along>length || along>=nearest)continue;
            nearest=along;
            if(!down)continue;
            tri.getBarycoord(hit,weights);
            a.fromBufferAttribute(normal,u).multiplyScalar(weights.x)
              .addScaledVector(b.fromBufferAttribute(normal,w),weights.y)
              .addScaledVector(c.fromBufferAttribute(normal,x),weights.z)
              .applyNormalMatrix(matrix);
            b.fromBufferAttribute(normal,v).lerp(c.fromBufferAttribute(normal,v+stride),along/length)
              .applyNormalMatrix(matrix);
            if (!a.lengthSq() || !b.lengthSq()) throw Error('Missing crossing normal');
            angle = T.MathUtils.radToDeg(a.angleTo(b));
          }
          const worldLength=point(skin,v).distanceTo(point(skin,v+stride));
          if(Number.isFinite(nearest))return {
            mm:1000*(distance+worldLength*nearest/length),angle,
            point:ray.at(nearest,new V())
          };
          distance+=worldLength;
        }
        return null;
      }
      return basis=>{
        matrix.getNormalMatrix(skin.matrixWorld);
        inverse.copy(skin.matrixWorld).invert();
        for(const box of blocks)box.makeEmpty();
        for(let i=0;i<idx.length;i++)blocks[Math.floor(i/chunk)]
          .expandByPoint(a.fromBufferAttribute(position,idx[i]));
        const directions=Object.entries(views).map(([name,dir])=>
          [name,axis(basis,...dir).transformDirection(inverse)]);
        return Array.from({length:count},(_,k)=>{
          const jaw=trace(k,true,face.start,jawEnd);
          const lower=new V().fromBufferAttribute(position,neck.vert+k);
          const lowerHit=trace(k,false,shirt.start,shirt.end);
          const rim={};
          if(jaw)jaw.views=[];
          for(const [name,dir] of directions){
            if(jaw && !obstruction(jaw.point,dir))jaw.views.push(name);
            rim[name]=obstruction(lower,dir);
          }
          if(jaw)jaw.point=jaw.point.applyMatrix4(skin.matrixWorld).toArray();
          return {jaw,shirt:lowerHit ? {mm:lowerHit.mm} : null,rim};
        });
      };
    }
    const probe = contacts && !hero ? crossingProbe() : null;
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
      return {t, normals, contact:probe?.(lo), base:base.toArray(), head:head.toArray(), shoulders:shoulders.map(v=>v.toArray()),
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
    // Experimental lighting only. Keep the posterior half and the two
    // lower sections unchanged. Never carry a correction between renders.
    function normalTrials() {
      const {normal,position} = skin.geometry.attributes;
      const begin = (neck.vert+2*count)*3;
      const saved = normal.array.slice(begin,neck.to);
      const trials = [];
      for(const cap of [10,20,30]){
        const values = saved.slice();
        for(let j=2;j<=3;j++)for(let k=0;k<count;k++){
          const front = Math.max(0,Math.cos(2*Math.PI*k/count));
          if (!front) continue;
          const i = neck.vert+j*count+k;
          const n = new V().fromBufferAttribute(normal,i);
          const down = new V().fromBufferAttribute(position,i-count)
            .sub(new V().fromBufferAttribute(position,j===2 ? i+count : i)).normalize();
          const axis = n.clone().cross(down);
          if (axis.lengthSq() < 1e-10) throw Error('Invalid shading tangent');
          const tilt = T.MathUtils.degToRad(cap*front*(j===3 ? 1 : .5));
          n.applyAxisAngle(axis.normalize(),tilt).normalize().toArray(values,3*i-begin);
        }
        trials.push({cap,values});
      }
      function apply(values) {
        normal.array.set(values,begin);
        normal.needsUpdate=true;
      }
      return id=>{
        try {
          for(const {cap,values} of trials){
            apply(values);
            renderer.render(scene,camera);
            images[id+'-tilt'+cap]=renderer.domElement.toDataURL().split(',')[1];
          }
        } finally {
          apply(saved);
        }
      };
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
    const images = {}, cameras = {};
    let replay = 0;
    const captures = {start:0,peak};
    if (probe) {
      let angle=-1;
      for(const [i,f] of frames.entries())for(const {jaw} of f.contact) {
        if(jaw?.views.length && jaw.angle>angle){angle=jaw.angle;captures.seam=i;}
      }
    }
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
      const trials = normalStudy && key==='seam' ? normalTrials() : null;
      for(const [view,dir] of Object.entries(views)) {
        camera.position.copy(target).add(axis(q,...dir).normalize().multiplyScalar(2));
        camera.up.copy(up);
        camera.lookAt(target);
        renderer.render(scene,camera);
        const id = key+'-'+view;
        images[id] = renderer.domElement.toDataURL().split(',')[1];
        trials?.(id);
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
