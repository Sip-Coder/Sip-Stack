// Both grip paths share one similarity transform. No per-frame rescaling.
function fitSockets(T, rig, take, solve, stance, release) {
  const v = () => new T.Vector3();
  const at = (key,i) => v().fromArray(take.points[key][i]);
  const pos = key => rig[key].getWorldPosition(v());
  const sides = ['L','R'];
  const n = take.points.armL.length;
  const source = v();
  for (let i=0; i<n; i++) {
    for (const s of sides) source.addScaledVector(at('arm'+s,i),.5/n);
  }
  const target = pos('upperArmL').lerp(pos('upperArmR'),.5);
  if (stance) {
    target.set(0,0,0);
    for (const s of sides) {
      for (const p of stance.anchors[s]) target.addScaledVector(p,.5/n);
    }
  }
  const arms = sides.map(s => {
    const anchor = pos('upperArm'+s);
    const a = anchor.distanceTo(pos('forearm'+s));
    const b = pos('forearm'+s).distanceTo(pos('hand'+s));
    return {s,anchor,a,b,goals:[],errors:[]};
  });
  // Intersect reach spheres along each source ray, keeping 5 mm of
  // extension in reserve. Never move either shoulder to rescue a miss.
  let scale = 1;
  for (const {s,anchor,a,b} of arms) {
    const radius = a+b-.005;
    for (let i=0; i<n; i++) {
      const offset = target.clone().sub(stance ? stance.anchors[s][i] : anchor);
      if (radius <= offset.length()) throw Error('Shoulder layout exceeds reach');
      const ray = at('hand'+s,i).sub(source);
      const dot = offset.dot(ray);
      const size = ray.lengthSq();
      if (size < 1e-10) continue;
      const bound = (Math.sqrt(dot*dot+size*(radius**2-offset.lengthSq()))-dot)/size;
      scale = Math.min(scale,bound);
    }
  }
  if (!(scale >= .6)) throw Error('Grip path requires major restaging');
  for (const {s,anchor,a,b,goals} of arms) {
    for (let i=0; i<n; i++) {
      const base = stance ? stance.anchors[s][i] : anchor;
      const goal = at('hand'+s,i).sub(source).multiplyScalar(scale).add(target);
      if (release) {
        // Source-specific contact beats, in seconds. First let the bottle
        // hand go, then the glass. Reacquire before touching either prop.
        const t = i/take.fps;
        const [off, free, reach, on] = s === 'L' ? [5.52,6.35,9.63,10.47] : [7.72,8.48,9.95,10.78];
        const fade = T.MathUtils.smootherstep(t,off,free)*(1-T.MathUtils.smootherstep(t,reach,on));
        if (fade > 0) {
          const forward = (u,w) => at(w+s,i).sub(at(u+s,i)).normalize();
          const rest = base.clone().addScaledVector(forward('arm','elbow'),a)
            .addScaledVector(forward('elbow','hand'),b);
          // Allow room beside the hip on the way down. Limit extension
          // from the shoulder rather than letting the forearm stretch.
          const low = 1-T.MathUtils.smootherstep(rest.y/rig.height,.54,.68);
          const sign = s === 'L' ? 1 : -1;
          const gap = .15*rig.height-sign*rest.x;
          rest.x += sign*low*.5*(gap+Math.hypot(gap,.012));
          rest.sub(base).clampLength(0,a+b-.005).add(base);
          goal.lerp(rest,fade);
        }
      }
      goals.push(goal);
      if (!solve) continue;
      const axis = goal.clone().sub(base);
      const d = axis.length();
      if (d <= Math.abs(a-b)+.001 || d >= a+b) throw Error('Unreachable grip '+s+' '+i);
      axis.normalize();
      const pole = at('elbow'+s,i).sub(at('arm'+s,i));
      pole.addScaledVector(axis,-pole.dot(axis));
      if (pole.length() < .001) throw Error('Ambiguous bend '+s+' '+i);
      const along = (d*d+a*a-b*b)/(2*d);
      const elbow = base.clone().addScaledVector(axis,along)
        .addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,a*a-along*along)));
      take.points['arm'+s][i] = base.toArray();
      take.points['elbow'+s][i] = elbow.toArray();
      take.points['hand'+s][i] = goal.toArray();
    }
  }
  return {
    overlay(scene) {
      const color = hex => new T.MeshBasicMaterial({color:hex,depthTest:false,depthWrite:false});
      const marks = arms.map(({s,goals}) => {
        const ring = new T.Mesh(new T.RingGeometry(.017,.023,32),color(0x006d79));
        const dot = new T.Mesh(new T.CircleGeometry(.010,24),color(0xb12a4d));
        ring.renderOrder = dot.renderOrder = 100;
        scene.add(ring,dot);
        return i => {
          ring.position.copy(goals[i]);
          dot.position.copy(pos('hand'+s));
        };
      });
      return i => marks.forEach(mark => mark(i));
    },
    check(i) {
      for (const {s,goals,errors} of arms) errors.push(pos('hand'+s).distanceTo(goals[i]));
    },
    report() {
      return {scale, hands:arms.map(({s,errors,goals}) => {
        const max = Math.max(...errors);
        if (solve && !(max < .0001)) throw Error('Grip miss '+s+' '+max);
        return {side:s,max_m:max,worst_frame:errors.indexOf(max),
          rms_m:Math.sqrt(errors.reduce((sum,e)=>sum+e*e,0)/n), goals:goals.map(g=>g.toArray())};
      })};
    }
  };
}
