async ([index, expected]) => {
  const T = await import('three');
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const row = cast[index], roma = index===1;
  if (row.name!==expected || row.tab!=='Heroes') throw Error('Unexpected actor');
  const root = await revision(row,new AbortController().signal);
  const face = root.getObjectByName(roma?'face and band':'sippy-head');
  const skin = roma ? face.children.find(n=>n.name==='Roma face and band' && n.material.metalness<.1)
                    : face.getObjectByName('sippy-face-sculpt');
  const mouth = face.children.find(n=>n.geometry?.attributes.oral?.getZ(0)===0);
  const eyes = face.children.filter(n=>roma?/^eye -?1$/.test(n.name):
    n.isGroup && n.children.some(m=>m.material?.userData?.blueprintId==='sclera'));
  if (eyes.length!==2 || !mouth || !skin) throw Error('Missing rig markers');
  const columns = roma?35:33, mid=(columns-1)/2;
  const vertex = (mesh,i)=>mesh.localToWorld(mesh.getVertexPosition(i,new T.Vector3()));
  const distance = (mesh,i,j)=>1000*vertex(mesh,i).distanceTo(vertex(mesh,j));
  // Match bind vertices once and keep those indices through every morph.
  // The landmarks are reproducible probes, not anthropometric definitions.
  function nearest(x,y,z) {
    const p=skin.geometry.attributes.position;
    let best=Infinity, found;
    for(let i=0;i<p.count;i++) {
      const d=(p.getX(i)-x)**2+(p.getY(i)-y)**2+(p.getZ(i)-z)**2;
      if(d<best) { found=i; best=d; }
    }
    return found;
  }
  const cheek = [-1,1].map(s=>nearest(s*.031,.051,.044));
  const jaw = [-1,1].map(s=>nearest(s*.033,.024,.031));
  const chin=nearest(0,.016,.045),bridge=nearest(0,.074,.05);
  const samples=[];
  try {
    root.userData.selectAction('Emote');
    for(let k=1;k<=612;k++) {
      root.userData.animate(k/60,1/60);
      if(k<12) continue;
      root.updateMatrixWorld(true);
      samples.push({t:k/60,lipMm:distance(mouth,mid,mid+(roma?5:2)*columns),
        mouthMm:distance(mouth,0,columns-1), cheekMm:distance(skin,...cheek),
        jawMm:distance(skin,...jaw), chinBridgeMm:distance(skin,chin,bridge),
        socketScale:eyes.map(n=>Math.abs(n.scale.y))});
    }
    return {index,name:row.name,cheek,jaw,chin,bridge,samples};
  } finally {dispose(root);}
}
