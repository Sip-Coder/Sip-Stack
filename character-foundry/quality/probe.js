// Evaluated inside the local /people/ viewer. Read Upgrade II only.
async () => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const renderer = new T.WebGLRenderer({alpha:true, preserveDrawingBuffer:true});
  renderer.setSize(128,128);
  const scene = new T.Scene();
  const light = new T.DirectionalLight(0xffedda,2.5);
  light.position.set(-3,4,5);
  scene.add(light,new T.HemisphereLight(0xfff9ed,0xc8c6bf,1.45));
  const camera = new T.OrthographicCamera(-1,1,1,-1,.01,200);
  const directions = {front:[0,0,1], side:[1,0,0], rear:[0,0,-1], overhead:[0,1,.001]};

  function inspect(root) {
    const buffers = new Set(), textures = new Set(), materials = new Set();
    const bounds = new T.Box3(), active = new T.Box3(), point = new T.Vector3();
    let reframed=0;
    let meshes=0, triangles=0, invalid=0, badMaterials=0, maxTexture=0;
    let textureBytes=0, unknownTextures=0, geometryBytes=0;
    function buffer(attribute) {
      const data=attribute.array.buffer;
      if (!buffers.has(data)) geometryBytes+=data.byteLength;
      buffers.add(data);
    }
    root.updateMatrixWorld(true);
    root.traverseVisible(n=>{
      if (!n.isMesh) return;
      const g=n.geometry, p=g.attributes.position;
      const limit=g.index?.count ?? p?.count;
      const {start,count}=g.drawRange;
      const end=count===Infinity?limit:start+count;
      if (!p || p.itemSize!==3 || !Number.isInteger(start) || !Number.isInteger(end) ||
          start<0 || end>limit || end<start || (end-start)%3) { invalid++; return; }
      if (start===end) return;
      meshes++;
      triangles+=(end-start)/3*(n.isInstancedMesh?n.count:1);
      if (!n.matrixWorld.elements.every(Number.isFinite)) invalid++;
      if (g.index) buffer(g.index);
      Object.values(g.attributes).forEach(buffer);
      if (n.instanceMatrix) buffer(n.instanceMatrix);
      active.makeEmpty();
      const rigid=!n.isSkinnedMesh && !n.isInstancedMesh && !n.morphTargetInfluences;
      for (let i=start;i<end;i++) {
        const k=g.index?g.index.getX(i):i;
        if (!Number.isInteger(k) || k<0 || k>=p.count || !Number.isFinite(p.getX(k)) ||
            !Number.isFinite(p.getY(k)) || !Number.isFinite(p.getZ(k))) invalid++;
        else if (rigid) active.expandByPoint(point.fromBufferAttribute(p,k));
      }
      for (const m of [n.material].flat()) {
        if (!m) { badMaterials++; continue; }
        if (materials.has(m)) continue;
        materials.add(m);
        if (![m.opacity,m.roughness,m.metalness].every(v=>v===undefined ||
              (Number.isFinite(v)&&v>=0&&v<=1))) badMaterials++;
        for (const t of Object.values(m)) {
          if (!t?.isTexture || textures.has(t)) continue;
          textures.add(t);
          const w=t.image?.width,h=t.image?.height;
          if (!(w>0&&h>0)) { unknownTextures++; continue; }
          maxTexture=Math.max(maxTexture,w,h);
          textureBytes+=Math.ceil(w*h*4*(t.generateMipmaps?4/3:1));
        }
      }
      if (n.material?.isShaderMaterial) return;
      const source=n.isSkinnedMesh||n.isInstancedMesh?n:g;
      source.computeBoundingBox();
      // Some pooled meshes retain distant positions that are never indexed.
      // Keep routine framing stable unless unused storage dominates the box.
      const extent=source.boundingBox;
      if (rigid && !active.isEmpty() &&
          extent.getSize(point).length() > 2*active.getSize(point).length()) {
        bounds.union(active.applyMatrix4(n.matrixWorld));
        reframed++;
      } else bounds.union(extent.clone().applyMatrix4(n.matrixWorld));
    });
    const size=bounds.getSize(new T.Vector3());
    if (bounds.isEmpty() || !Number.isFinite(size.length()) || !size.length()) invalid++;
    return {bounds, metrics:{reframed,meshes,triangles,invalid,badMaterials,materials:materials.size,
      geometryBytes,textureBytes,unknownTextures,maxTexture,textures:textures.size,size:size.toArray()}};
  }

  window.inspectCharacter = async ({id,views,profile})=>{
    const row=cast[id], signal=new AbortController().signal;
    const root=await revision(row,signal);
    try {
      if (row.kind!=='Sculpture') root.userData.animate(0,1/30);
      const {bounds,metrics}=inspect(root);
      const images={};
      if ((views || profile) && !metrics.invalid) {
        const center=bounds.getCenter(new T.Vector3());
        const r=bounds.getSize(new T.Vector3()).length()*.55;
        camera.left=camera.bottom=-r;
        camera.top=camera.right=r;
        camera.far=r*10+1;
        camera.updateProjectionMatrix();
        scene.add(root);
        for (const [view,axis] of Object.entries(views?directions:{front:directions.front})) {
          camera.position.set(...axis).multiplyScalar(3*r).add(center);
          camera.lookAt(center);
          renderer.render(scene,camera);
          if (views) images[view]=renderer.domElement.toDataURL().split(',')[1];
          metrics.calls=renderer.info.render.calls;
        }
      }
      if (profile && !metrics.invalid) {
        // Emulation is a diagnostic only. Force frame completion to avoid measuring queue time.
        const gl=renderer.getContext(), debug=gl.getExtension('WEBGL_debug_renderer_info');
        renderer.setSize(390,360);
        camera.position.set(0,0,1).multiplyScalar(camera.far*.3).add(bounds.getCenter(new T.Vector3()));
        camera.lookAt(bounds.getCenter(new T.Vector3()));
        const durations=[], pixel=new Uint8Array(4);
        for (let frame=-5;frame<profile;frame++) {
          const start=performance.now();
          if (row.kind!=='Sculpture') root.userData.animate((frame+5)/60,1/60);
          renderer.render(scene,camera);
          gl.readPixels(195,180,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          if (gl.isContextLost() || gl.getError()!==gl.NO_ERROR) throw Error('WebGL error');
          if (frame>=0) durations.push(performance.now()-start);
        }
        const sorted=durations.slice().sort((a,b)=>a-b);
        metrics.emulation={durations, p95:sorted[Math.ceil(.95*profile)-1],
          device:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown',
          viewport:[innerWidth,innerHeight], framebuffer:[390,360], dpr:devicePixelRatio};
        renderer.setSize(128,128);
      }
      return {name:row.name,tab:row.tab,metrics,images};
    } finally {
      scene.remove(root);
      dispose(root);
    }
  };
  return T.REVISION;
}
