// Retarget the host's pelvis displacement and shoulder line. Preserve the
// destination's foot transforms. This is a kinematic study, not a force solve.
function balanceStudy(T, rig, take) {
  const sides = ['L','R'];
  const frames = take.points.hips.length;
  const vec = () => new T.Vector3();
  const point = (k,i) => vec().fromArray(take.points[k][i]);
  const pos = node => node.getWorldPosition(vec());
  const rotation = node => node.getWorldQuaternion(new T.Quaternion());
  const hips = rig.hips.position.clone();
  const chest = rig.chest.quaternion.clone();
  const origin = vec();
  let peak = -Infinity;
  for (const coords of take.points.hips) {
    origin.addScaledVector(vec().fromArray(coords),1/frames);
    peak = Math.max(peak,coords[1]);
  }
  const legs = sides.map(s => {
    const thigh = rig['thigh'+s], shin = rig['shin'+s], foot = rig['foot'+s];
    const a = pos(thigh).distanceTo(pos(shin)), b = pos(shin).distanceTo(pos(foot));
    return {s,thigh,shin,foot,a,b,anchor:pos(foot),orientation:rotation(foot)};
  });
  const anchors = {L:[],R:[]};
  const keys = [rig.chest,...legs.flatMap(({thigh,shin,foot}) => [thigh,shin,foot])];
  const channels = keys.map(j => ({j,base:j.quaternion.clone(),values:[]}));
  const translations = [], chestFrames = [];
  let maxSlip = 0, maxTurn = 0;
  function aim(parent,child,goal) {
    const direction = goal.clone().sub(pos(parent)).normalize()
      .applyQuaternion(rotation(parent.parent).invert());
    const current = child.position.clone().normalize().applyQuaternion(parent.quaternion);
    parent.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(current,direction)).normalize();
  }
  for (let i=0; i<frames; i++) {
    for (const {j,base} of channels) j.quaternion.copy(base);
    const pelvis = point('hips',i);
    const displacement = pelvis.clone().sub(origin);
    // Leave flexion for the supporting knee even at peak body height.
    displacement.y = pelvis.y-peak-.008;
    rig.hips.position.copy(hips).addScaledVector(displacement,1/rig.root.scale.x);
    translations.push(...rig.hips.position.toArray());
    const left = point('armL',i), right = point('armR',i);
    const line = left.clone().sub(right);
    const up = left.lerp(right,.5).sub(pelvis);
    const lean = Math.atan2(up.z,up.y);
    const turn = Math.atan2(-line.z,line.x);
    const roll = Math.atan2(line.y,line.x);
    if (Math.max(Math.abs(lean),Math.abs(turn),Math.abs(roll)) > .6) throw Error('Outside pour posture');
    rig.chest.quaternion.copy(chest).multiply(new T.Quaternion().setFromEuler(
      new T.Euler(lean,turn,roll,'YXZ')));
    chestFrames.push(rig.chest.quaternion.clone());
    for (const {s,thigh,shin,foot,a,b,anchor,orientation} of legs) {
      const root = pos(thigh);
      const axis = anchor.clone().sub(root);
      const d = axis.length();
      if (!(d > Math.abs(a-b) && d < a+b)) throw Error('Foot outside reach '+s+' '+i);
      axis.normalize();
      const pole = new T.Vector3(s === 'L' ? .08 : -.08,0,1);
      pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      const along = (a*a-b*b+d*d)/(2*d);
      const knee = root.addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(a*a-along*along));
      aim(thigh,shin,knee);
      aim(shin,foot,anchor);
      foot.quaternion.copy(rotation(shin).invert()).multiply(orientation);
      anchors[s].push(pos(rig['upperArm'+s]));
    }
    for (const {j,values} of channels) values.push(...j.quaternion.toArray());
  }
  return {
    anchors,
    at(i) {
      rig.hips.position.fromArray(translations,3*i);
      rig.chest.quaternion.copy(chestFrames[i]);
    },
    tracks(times) {
      return [new T.VectorKeyframeTrack('hips.position',times,translations),
        ...channels.map(({j,values})=>new T.QuaternionKeyframeTrack(j.name+'.quaternion',times,values))];
    },
    check() {
      for (const {foot,anchor,orientation} of legs) {
        maxSlip = Math.max(maxSlip,pos(foot).distanceTo(anchor));
        maxTurn = Math.max(maxTurn,rotation(foot).normalize().angleTo(orientation.clone().normalize()));
      }
    },
    report() {
      if (!(maxSlip < .00001 && maxTurn < .0001)) throw Error('Support foot drift');
      return {maxFootDriftM:maxSlip,maxFootTurnRad:maxTurn};
    }
  };
}
