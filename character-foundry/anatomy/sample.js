// Executed by Playwright inside the local people catalogue. All hooks are
// scoped to a disposable study. No asset or module is patched on disk.
async ({name, hz, sections=false, pivot=false, patchSize=96}) => {
  const T = await import('three');
  const {model} = await import('./models.js');
  const side = s => s > 0 ? 'left_' : 'right_';
  const v = new T.Vector3();
  let duration, sample, provenance, floor = 0, task, loop = false;

  if (name === 'Porter' || name === 'Harvester') {
    const {villageModel} = await import('./village-live.js');
    const {villageStudy} = await import('../upgrades/village.js');
    const row = cast.find(r => r.tab === 'Village' && r.name === name);
    const root = villageModel(row, true);
    const {rig, g, feet} = root.userData.worker;
    villageStudy(root, row);
    // One complete out-and-back schedule including both holds.
    duration = 2 * (.28 + (name === 'Porter' ? 11.93/(1.18*.60)+.40 : 3.72/(1.20*.60)+3));
    task = 'carry';
    provenance = 'Village bone centres and shoe markers in unrolled actor metres';
    function position(node, offset) {
      if (offset) node.localToWorld(v.copy(offset));
      else node.getWorldPosition(v);
      g.worldToLocal(v);
      v.z += g.position.z/g.scale.y;
      return v.toArray();
    }
    sample = t => {
      root.userData.animate(t);
      root.updateMatrixWorld(true);
      const pose = {}, contacts = [];
      for (const [i, limb] of rig.sides.entries()) {
        const k = side(limb.s), foot = feet[i];
        for (const [key, id] of Object.entries({
          shoulder:limb.arm, elbow:limb.elbow, wrist:limb.hand,
          hip:limb.thigh, knee:limb.shin, ankle:limb.ankle
        })) pose[k+key] = position(rig.bones[id]);
        for (const mark of ['heel','toe']) pose[k+mark] = position(foot.ankle, foot[mark]);
        if (foot.planted) {
          // Derive the loaded end from the height difference, even if
          // both markers are several mm off the floor.
          const dy = pose[k+'heel'][1]-pose[k+'toe'][1];
          if (dy < .0001) contacts.push(k+'heel');
          if (dy > -.0001) contacts.push(k+'toe');
        }
      }
      return {t, pose, contacts};
    };
  } else if (name === 'Astra') {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.src = '../astra/index.html#people';
    await new Promise(resolve => { frame.onload = resolve; document.body.append(frame); });
    duration = 5.3;
    task = 'work';
    loop = true;
    provenance = 'Astra picker station 1 joint callbacks, boot markers relative to reported floor';
    sample = t => {
      const pose = {};
      frame.contentWindow.astraPose('picker', 1, t, true, null,
        (s, shoulder, elbow, wrist) => {
          const k = side(s);
          pose[k+'shoulder'] = shoulder.slice();
          pose[k+'elbow'] = elbow.slice();
          pose[k+'wrist'] = wrist.slice();
        },
        (s, hip, knee, ankle, heel, toe, y) => {
          const k = side(s);
          for (const [key, point] of Object.entries({hip,knee,ankle,heel,toe}))
            pose[k+key] = point.slice();
          if (t === 0) floor = y;
        });
      return {t, pose};
    };
  } else if (name === 'Visitor03') {
    const {museumStudy} = await import('../upgrades/museum.js');
    const row = cast.filter(r => r.tab === 'ISG' && r.kind === 'Human')[2];
    const actor = await model(row, new AbortController().signal, true);
    const spec = actor.userData.wardrobe;
    museumStudy(actor);
    const step = spec.studioStep;
    let mesh, legs, travel;
    spec.studioStep = (m, ...args) => {
      mesh = m;
      return step(m, ...args);
    };
    spec.inspectStride = (feet, z) => { legs = feet; travel = z; };
    actor.userData.animate(0);
    const {V, groups} = mesh;
    const D = actor.geometry.attributes.position.array;
    const probes = {};
    // Estimate arm centres by transporting the local displacement of a
    // fixed bind-space sleeve patch. No face, digit or held-prop samples.
    for (const s of [-1, 1]) {
      const k = side(s), dy = mesh.man ? 6 : 0;
      const sleeve = groups.filter(g => g.side === s && /^(Sleeve|Forearm)/.test(g.name));
      const held = sleeve.some(g => g.held);
      const points = {
        shoulder:[s*(mesh.man ? 20 : 17.31),132.3+dy,-1.68],
        elbow:[s*(mesh.man ? 25.48 : 22.76),107.3+dy,held ? 1.3 : -3.81],
        wrist:held ? [mesh.man ? 17.31 : 15.66,116.58+dy,mesh.man ? 25.79 : 25.22]
          : [s*(mesh.man ? 25 : 23.7),80.9+dy,1.44]
      };
      // tour-people.js uses E0 to shape the sleeve, but the walking
      // rotation acts about (axial height - 25.1, -1.68 + .21) cm.
      // Probe this alternative without changing any actor data.
      if (pivot) points.elbow = [points.elbow[0],107.2+dy,-1.47];
      for (const [key, xyz] of Object.entries(points)) {
        const indices = [];
        for (const g of sleeve) for (let i=g.from; i<g.to; i+=3) indices.push(i);
        const distance = i => Math.hypot(...xyz.map((x, j) => V[i+j]-x));
        const patch = indices.sort((a,b) => distance(a)-distance(b)).slice(0,patchSize);
        if (!patch.length || distance(patch[0]) > 10) throw Error('Missing sleeve '+k+key);
        // Minimum-norm affine coordinates reproduce bind centres exactly
        // under rigid rotation, even on one-sided patches at a cuff.
        const rows = patch.map(i => new T.Vector4(
          V[i]-xyz[0], V[i+1]-xyz[1], V[i+2]-xyz[2], 1));
        const gram = new T.Matrix4().multiplyScalar(0);
        for (const r of rows) for (let a=0; a<4; a++) for (let b=0; b<4; b++)
          gram.elements[4*a+b] += r.getComponent(a)*r.getComponent(b);
        if (Math.abs(gram.determinant()) < 1e-8) throw Error('Degenerate sleeve patch');
        const dual = new T.Vector4(0,0,0,1).applyMatrix4(gram.invert());
        const weights = rows.map(r => r.dot(dual));
        probes[k+key] = () => xyz.map((_, j) =>
          patch.reduce((sum,i,n) => sum + weights[n]*D[i+j], 0));
      }
      const shoe = groups.find(g => g.side === s && g.shoe);
      const flat = [];
      for (let i=shoe.from; i<shoe.to; i+=3) if (V[i+1] === 0) flat.push(i);
      if (!flat.length) throw Error('No flat outsole for '+k);
      flat.sort((a,b) => V[a+2]-V[b+2]);
      for (const [key,index] of [['heel',flat[0]],['toe',flat.at(-1)]])
        probes[k+key] = () => [D[index], D[index+1], D[index+2]];
    }
    // Optional horizontal cross sections through posed triangles, measured
    // in a shoulder-aligned front view. Signed projection is not collision.
    const triangles = actor.geometry.index.array;
    function edges(group, y, ux, uz, sign) {
      let inner=Infinity, outer=-Infinity;
      for (let j=group.start; j<group.end; j+=3) {
        for (let e=0; e<3; e++) {
          const a=3*triangles[j+e], b=3*triangles[j+(e+1)%3];
          if ((D[a+1] > y) === (D[b+1] > y)) continue;
          const r=(y-D[a+1])/(D[b+1]-D[a+1]);
          const at=i=>D[a+i]+r*(D[b+i]-D[a+i]);
          const x=sign*(ux*at(0)+uz*at(2));
          inner=Math.min(inner,x);
          outer=Math.max(outer,x);
        }
      }
      return {inner,outer};
    }
    function measure(pose) {
      const l=pose.left_shoulder, r=pose.right_shoulder;
      const dx=l[0]-r[0], dz=l[2]-r[2], width=Math.hypot(dx,dz);
      const ux=dx/width, uz=dz/width;
      const torso=groups.find(g=>g.shirt);
      const mm={};
      for (const s of [-1,1]) {
        const k=side(s);
        const arm=groups.find(g=>g.side===s && g.name.startsWith('Sleeve'));
        for (const f of [.4,.6,.8]) {
          const y=(1-f)*pose[k+'shoulder'][1]+f*pose[k+'elbow'][1];
          const gap=edges(arm,y,ux,uz,s).inner-edges(torso,y,ux,uz,s).outer;
          if (!Number.isFinite(gap)) throw Error('Missing surface at '+y);
          mm[k+Math.round(100*f)] = 1000*gap;
        }
      }
      return mm;
    }
    duration = spec.studioTiming.walk + spec.studioTiming.pause;
    task = 'walk';
    provenance = 'ISG Visitor 03 stride joints and outsole vertices. Arm centres estimated from sleeve deformation';
    if (pivot || patchSize !== 96)
      provenance += '. '+(pivot ? 'Rotation pivot' : 'Construction guide')+', '+patchSize+' vertices';
    sample = t => {
      actor.userData.animate(t);
      const pose = {};
      for (const [key, fn] of Object.entries(probes)) pose[key] = fn();
      for (const s of [-1,1]) {
        const k = side(s), l = legs[s];
        pose[k+'hip'] = [l.hx,l.hy,l.hz].map(x=>x*.01);
        pose[k+'knee'] = [l.kx,l.ky,l.kz].map(x=>x*.01);
        pose[k+'ankle'] = [l.x,l.ay,l.az].map(x=>x*.01);
      }
      for (const p of Object.values(pose)) p[2] += travel*.01;
      const contacts = [];
      for (const s of [-1,1]) if (legs[s].planted) {
        const k = side(s), dy = pose[k+'heel'][1]-pose[k+'toe'][1];
        if (dy < .00001) contacts.push(k+'heel');
        if (dy > -.00001) contacts.push(k+'toe');
      }
      return {t,pose,contacts,...(sections ? {arm_gap_mm:measure(pose)} : {})};
    };
  } else throw Error('Unknown benchmark');

  // Exclude the gallery reset from continuous world travel. The picker
  // is a closed stationary cycle so both endpoints should agree.
  const n = Math.ceil(duration*hz);
  const frames = Array.from({length:n+(loop ? 1 : 0)}, (_,i) => sample(i*duration/n));
  let replay = 0, seam = 0;
  function compare(a,b) {
    return Math.max(...Object.keys(a).map(k =>
      1000*Math.hypot(...a[k].map((x,i) => x-b[k][i]))));
  }
  for (let i=frames.length-1; i>=0; i--) {
    const f = frames[i];
    replay = Math.max(replay, compare(f.pose, sample(f.t).pose));
  }
  if (loop) seam = compare(frames[0].pose, frames.at(-1).pose);
  return {schema:'sip-body/1', name, task, provenance, floor_m:floor, frames,
          replay_mm:replay, seam_mm:loop ? seam : null};
}
