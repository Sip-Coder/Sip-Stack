async ({take, target, cues, sockets, closeLoop, balance, release}) => {
  const T = await import('three');
  const {createActor} = await import('../characters/rig.js');
  const {loadAvatar} = await import('../characters/avatar-builder.js');
  const {createController, FIXED_DT} = await import('../characters/motion.js');
  const {setModelDetail} = await import('../characters/model-tier.js');
  const name = target.toLowerCase();
  const rig = createActor(name, name === 'sippy' ? 1.78 : 1.68);
  const root = rig.root;
  rig.studio = true;
  const pose = (await loadAvatar(name, 'high'))(rig);
  setModelDetail(root,'high');
  const controller = createController(rig);
  const frame = controller.step(FIXED_DT, {x:0,z:0,run:false,jump:false,roll:false,emote:false});
  // The avatar's idle dressing pass adds small Euler offsets before
  // refitting the sleeve shells. Measure those offsets once on this rig.
  const idle = rig.joints.map(j => new T.Vector3(j.rotation.x,j.rotation.y,j.rotation.z));
  pose(frame);
  const offsets = rig.joints.map((j,k) =>
    new T.Vector3(j.rotation.x,j.rotation.y,j.rotation.z).sub(idle[k]));
  root.updateMatrixWorld(true);
  const stance = balance ? window.balanceStudy(T,rig,take) : null;
  const fit = sockets && window.fitSockets(T, rig, take, sockets === 'solve', stance, release);
  const {points, fps} = take;
  const times = points.armL.map((_, i) => i/fps);
  const chains = [];
  for (const s of ['L', 'R']) {
    for (const [joint, child, from, to] of [
      ['upperArm','forearm','arm','elbow'], ['forearm','hand','elbow','hand']
    ]) {
      const pivot = root.getObjectByName(joint+s);
      const end = root.getObjectByName(child+s);
      if (!pivot || end?.parent !== pivot) throw Error('Unexpected target hierarchy');
      const direction = i => {
        const v = new T.Vector3().fromArray(points[to+s][i])
          .sub(new T.Vector3().fromArray(points[from+s][i]));
        if (!(v.length() > .01)) throw Error('Degenerate segment at frame '+i);
        return v.normalize();
      };
      chains.push({pivot,end,direction,values:[],axis:end.position.clone().normalize()});
    }
  }
  const body = cues ? ['chest','head'].map(key => ({
    key, pivot:rig[key], base:rig[key].quaternion.clone(), values:[]
  })) : [];
  // Solve in parent order. Continuously transport each joint's orientation
  // to avoid choosing a new roll axis on every frame.
  for (let i=0; i<times.length; i++) {
    stance?.at(i);
    for (const {key,pivot,base,values} of body) {
      const offset = new T.Quaternion().setFromEuler(new T.Euler(...cues[i][key]));
      pivot.quaternion.copy(base).multiply(offset);
      values.push(...pivot.quaternion.toArray());
    }
    for (const {pivot,axis,direction,values} of chains) {
      const parent = pivot.parent.getWorldQuaternion(new T.Quaternion());
      const goal = direction(i).applyQuaternion(parent.invert());
      const current = axis.clone().applyQuaternion(pivot.quaternion);
      const swing = new T.Quaternion().setFromUnitVectors(current,goal);
      pivot.quaternion.premultiply(swing).normalize();
      values.push(...pivot.quaternion.toArray());
    }
  }
  // Parallel transport around a closed path can leave a roll about the
  // segment axis. Spread that residual over time, counter-rotating each
  // child so its world direction stays fixed. Process parents first.
  if (closeLoop) {
    if (!take.loop || body.length) throw Error('Need a closed arm take');
    const last = times.length-1;
    for (const {pivot,end,axis,values,direction} of chains) {
      if (direction(0).distanceTo(direction(last)) > 1e-6) {
        throw Error('Open direction at '+pivot.name);
      }
      const read = (array,i) => new T.Quaternion().fromArray(array,4*i).normalize();
      const residual = read(values,last).invert().multiply(read(values,0));
      if (axis.clone().applyQuaternion(residual).distanceTo(axis) > 1e-6) {
        throw Error('Non-axial residual at '+pivot.name);
      }
      const child = chains.find(other => other.pivot === end);
      for (let i=1; i<=last; i++) {
        const correction = new T.Quaternion().slerp(residual,i/last);
        read(values,i).multiply(correction).normalize().toArray(values,4*i);
        if (child) {
          read(child.values,i).premultiply(correction.invert()).normalize().toArray(child.values,4*i);
        }
      }
      if (read(values,last).angleTo(read(values,0)) > 1e-6) throw Error('Loop did not close');
    }
  }
  const tracks = [...body,...chains].map(({pivot,values}) =>
    new T.QuaternionKeyframeTrack(pivot.name+'.quaternion', times, values));
  if (stance) tracks.push(...stance.tracks(times));
  const clip = new T.AnimationClip(target+'-arm-study', -1, tracks);
  const json = T.AnimationClip.toJSON(clip);
  // Exercise the serialized result and actual runtime bindings.
  const mixer = new T.AnimationMixer(root);
  const action = mixer.clipAction(T.AnimationClip.parse(json));
  action.setLoop(T.LoopOnce,1);
  action.clampWhenFinished = true;
  action.play();
  const at = i => {
    action.paused = false;
    mixer.setTime(Math.min(clip.duration, times[i]));
    root.updateMatrixWorld(true);
  };
  const position = node => node.getWorldPosition(new T.Vector3());
  let maxAngle = 0, maxReplay = 0, maxStretch = 0;
  const poses = [];
  for (let i=0; i<times.length; i++) {
    at(i);
    fit?.check(i);
    stance?.check();
    poses.push(chains.map(({pivot,end,direction}, k) => {
      const arm = position(end).sub(position(pivot));
      maxAngle = Math.max(maxAngle, arm.angleTo(direction(i))*180/Math.PI);
      if (i) maxStretch = Math.max(maxStretch, Math.abs(arm.length()-poses[0][k].length()));
      return arm;
    }));
  }
  for (let i=times.length-1; i>=0; i--) {
    at(i);
    stance?.check();
    chains.forEach(({pivot,end}, k) => {
      maxReplay = Math.max(maxReplay, position(end).sub(position(pivot)).distanceTo(poses[i][k]));
    });
  }
  if (!(maxAngle < .01 && maxReplay < 1e-5 && maxStretch < 1e-5)) {
    throw Error(JSON.stringify({maxAngle,maxReplay,maxStretch}));
  }
  const scene = new T.Scene();
  scene.background = new T.Color(0xe1e6e8);
  const key = new T.DirectionalLight(0xffead6,2);
  key.position.set(3,5,4);
  scene.add(root,key,new T.HemisphereLight(0xffffff,0xeac9ab,1.85));
  const camera = new T.OrthographicCamera(-.71,.71,1.065,-1.065,.01,50);
  camera.position.set(.85,1.14,6);
  camera.lookAt(0,.92,0);
  const markers = fit?.overlay(scene);
  let renderer;
  window.reviewFrame = i => {
    if (!renderer) {
      renderer = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
      renderer.setSize(512,768);
    }
    at(i);
    // A clip alone moves the bones, but the tailored cuffs also need
    // the character's pose callback on each displayed frame.
    const solved = rig.joints.map(j => j.quaternion.clone());
    rig.joints.forEach((j,k) => {
      const d = offsets[k];
      j.rotation.set(j.rotation.x-d.x,j.rotation.y-d.y,j.rotation.z-d.z);
    });
    pose({...frame,time:times[i],faceCue:cues?.[i].face});
    rig.joints.forEach((j,k) => {
      if (j.quaternion.clone().normalize().angleTo(solved[k].normalize()) > .0001) throw Error('Unexpected idle correction '+j.name);
    });
    markers?.(i);
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
  };
  return {clip:json, stance:stance?.report(), fit:fit?.report(), maxAngle, maxReplay, maxStretch, frames:times.length};
}
