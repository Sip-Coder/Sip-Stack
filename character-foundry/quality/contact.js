// Independent scene adapter for the four receiving actions, both campuses.
// Each digit must reach its own shaft. A planted box must remain on its stand.
async id => {
  const {revision} = await import('../upgrades/revision.js');
  const {goods} = await import('../upgrades/campus-goods.js');
  const {TourPeople} = await import('../campus/people.js?v=carry1');
  const {dispose} = await import('./models.js');
  const T = await import('three');
  const row = cast[id];
  const index = id - (row.tab === 'Uni' ? 27 : 168);
  const {rake, width, period, offset} = goods[index];
  // The second edition can reuse a cached mesh instead of building a crew member.
  const builders = new Map(), rigs = new WeakMap();
  let root;
  for (const name of ['createCrew','fromMesh','createVisitor']) {
    const build=TourPeople[name];
    builders.set(name,build);
    TourPeople[name]=(...args)=>{
      const spec=name==='fromMesh'?args[0].spec:args[0];
      const observed={};
      spec.inspectStride=feet=>{observed.legs=feet};
      const rig=build(...args);
      rigs.set(rig.positions,{rig,observed});
      return rig;
    };
  }
  try {
    root=await revision(row,new AbortController().signal);
  } finally {
    for (const [key,build] of builders) TourPeople[key]=build;
  }
  try {
    const box=root.getObjectByName('Delivery case');
    const bench=root.getObjectByName('Receiving stand');
    let body;
    root.traverse(n=>{
      const found=rigs.get(n.geometry?.attributes.position?.array);
      if (found) body=found;
    });
    if (!body) throw Error('Missing observed body');
    const {rig,observed}=body;
    const hands=rig.groups.filter(g=>g.name==='Hand L'||g.name==='Hand R');
    if (hands.length!==2 || !box || !bench) throw Error('Missing contact geometry');
    const inv=new T.Matrix4(), v=new T.Vector3(), world=new T.Vector3();
    const shaft=new T.Vector3(0,Math.cos(rake),Math.sin(rake));
    const phaseCount=120;
    const reference=[];
    function sample(i) {
      const phase=i/phaseCount;
      root.userData.animate((phase+1)*period-offset,1/60);
      root.updateMatrixWorld(true);
      inv.copy(box.matrix).invert();
      let gap=0, penetration=0, slip=0, bone=0;
      const grip=[];
      for (const [side, hand] of hands.entries()) {
        // Compute the shaft side from the palm, independent of list order.
        const sign=Math.sign(v.fromArray(rig.positions,3*hand.vert).applyMatrix4(inv).x);
        if (!sign || hand.to/3 < hand.vert+1157) throw Error('Unexpected hand layout');
        let axial=0;
        for (let digit=0;digit<5;digit++) {
          let pad=Infinity;
          for (let j=0;j<144;j++) {
            const k=hand.vert+437+144*digit+j;
            v.fromArray(rig.positions,3*k).applyMatrix4(inv);
            const d=1000*Math.hypot(v.x-sign*width,v.z*shaft.y-v.y*shaft.z)-15;
            penetration=Math.max(penetration,-d);
            if (j>=99) pad=Math.min(pad,d);
            if (digit===0 && j>=108 && j<117) axial+=v.dot(shaft)*1000/9;
          }
          gap=Math.max(gap,pad);
        }
        reference[side]??=axial;
        grip.push(axial);
        slip=Math.max(slip,Math.abs(axial-reference[side]));
      }
      const center=box.getWorldPosition(world).clone();
      for (const x of [-.242,.242]) for (const z of [-.1345,.1345]) {
        const height=v.set(x,-.107,z).applyMatrix4(box.matrixWorld);
        bench.worldToLocal(height);
        penetration=Math.max(penetration,-height.y*1000);
        if (phase>=.389 && phase<=.603) {
          gap=Math.max(gap,height.y*1000);
          slip=Math.max(slip,1000*Math.hypot(height.x-x,height.z-z));
        }
      }
      for (const side of [-1,1]) {
        const {hx,hy,hz,kx,ky,kz,x,ay,az}=observed.legs[side];
        const thigh=Math.hypot(hx-kx,hy-ky,hz-kz), shin=Math.hypot(x-kx,ay-ky,az-kz);
        bone=Math.max(bone,Math.abs(thigh-38.32),Math.abs(shin-38.32));
      }
      return {i, time:phase*period, center:center.toArray(), grip, length_change_pct:100*bone/38.32,
              slip_mm:slip, gap_mm:gap, penetration_mm:penetration};
    }
    const samples=Array.from({length:phaseCount+1},(_,i)=>sample(i));
    const seeks=[];
    for (const i of [60,60,120,110,100,90,80,70,60,50,40,30,20,10,0]) {
      const a=samples[i], b=sample(i);
      seeks.push({i,seek_error_mm:Math.max(1000*Math.hypot(...a.center.map((x,j)=>x-b.center[j])),
        ...a.grip.map((x,j)=>Math.abs(x-b.grip[j])))});
    }
    return {id,name:row.name,tab:row.tab,samples,seeks};
  } finally {
    dispose(root);
  }
}
