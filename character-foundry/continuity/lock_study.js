async ({index, name, action, ticks}) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const row = cast[index];
  if (row.name !== name || row.tab !== 'Heroes') throw Error('Unexpected hero');
  const root = await revision(row, new AbortController().signal);
  try {
    const head = root.getObjectByName('head');
    const groom = head.getObjectByName(name.toLowerCase()+' authored hair');
    const locks = groom.children.filter(o=>o.isSkinnedMesh);
    if (!locks.length) throw Error('Missing skinned locks');
    const sample = new T.Vector3(), prev = new T.Vector3(), initial = new T.Vector3();
    const inverse = new T.Matrix4(), scale = new T.Vector3(), local = new T.Matrix4();
    const bindings = locks.map(mesh=>{
      const {skinIndex:i, skinWeight:w, position:p} = mesh.geometry.attributes;
      // Joint zero is the pinned section. A partially weighted vertex can move.
      const fixed = Array.from({length:p.count},(_,j)=>{
        let mass = 0;
        for(let c=0;c<4;c++) if(i.getComponent(j,c)===0) mass+=w.getComponent(j,c);
        return Math.abs(mass-1) < 1e-6;
      });
      const pinned = fixed.filter(Boolean).length;
      if (pinned===p.count) throw Error('Check root weights for '+mesh.name);
      return {mesh, fixed, pinned, anchor:new T.Vector3(), rest:new Float64Array(3*p.count),
        previous:new Float64Array(3*p.count)};
    });
    const frames = [];
    const landmarks = new Map();
    const probes = new Set([0, Math.round(ticks*.25), Math.floor(ticks*.5), ticks]);
    let replay=0, pause=0;
    function sampleFrame(tick, pass) {
      root.updateMatrixWorld(true);
      inverse.copy(head.matrixWorld).invert();
      head.getWorldScale(scale);
      const snapshot = [];
      let jointMM=0, rootMM=0, moveMM=0, stepMM=0, worst='';
      for(const {mesh,fixed,rest,previous,anchor} of bindings){
        sample.setFromMatrixPosition(mesh.skeleton.bones[0].matrixWorld)
          .applyMatrix4(inverse).multiply(scale).multiplyScalar(1000);
        if(tick===0 && pass===0) anchor.copy(sample);
        if(probes.has(tick)) snapshot.push(sample.x,sample.y,sample.z);
        jointMM=Math.max(jointMM,anchor.distanceTo(sample));
        local.multiplyMatrices(inverse,mesh.matrixWorld);
        for(let j=0;j<fixed.length;j++) {
          mesh.getVertexPosition(j,sample).applyMatrix4(local).multiply(scale).multiplyScalar(1000);
          if(probes.has(tick)) snapshot.push(sample.x,sample.y,sample.z);
          if(pass!==0) continue;
          if(tick===0) sample.toArray(rest,3*j);
          const change=sample.distanceTo(initial.fromArray(rest,3*j));
          if(fixed[j]) rootMM=Math.max(rootMM,change);
          else if(change>moveMM){moveMM=change;worst=mesh.name;}
          if(tick>0)stepMM=Math.max(stepMM,sample.distanceTo(prev.fromArray(previous,3*j)));
          sample.toArray(previous,3*j);
        }
      }
      if(pass===0){
        frames.push({t:tick/60,jointMM,rootMM,moveMM,stepMM,worst});
        if(probes.has(tick))landmarks.set(tick,snapshot);
      } else {
        const target=landmarks.get(tick);
        for(let j=0;j<target.length;j+=3){
          const dist=sample.fromArray(snapshot,j).distanceTo(prev.fromArray(target,j));
          if(pass===1)replay=Math.max(replay,dist);
          else pause=Math.max(pause,dist);
        }
      }
    }
    for(let pass=0;pass<2;pass++){
      root.userData.selectAction(action);
      for(let tick=0;tick<=ticks;tick++){
        if(tick)root.userData.animate(tick/60,1/60);
        if(!pass || probes.has(tick))sampleFrame(tick,pass);
        if(!pass && probes.has(tick)){
          root.userData.animate(tick/60,0);
          sampleFrame(tick,2);
        }
      }
    }
    return {name,action,frames,replay,pause,
      reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
      bindings:bindings.map(b=>({name:b.mesh.name,pinned:b.pinned,vertices:b.fixed.length}))};
  } finally {
    dispose(root);
  }
}
