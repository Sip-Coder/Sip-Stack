import * as T from 'three';

const {sin, cos, sqrt, min, max, PI} = Math;

// Keep the cloth solver's light grid for inertia and sample a denser visible
// surface. Four rows cannot follow a bent knee or the curve of a shirt front.
function fabric(panel, cols, rows, stripe, fit) {
  const geometry = new T.PlaneGeometry(1, 1, cols, rows);
  const {position, normal} = geometry.attributes;
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  const thread = new T.Color().fromBufferAttribute(panel.geometry.attributes.color, 0);
  const colors = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.setAttribute('color', colors);
  for (let i=0; i<position.count; i++) {
    const r = Math.floor(i / (cols + 1));
    const ink = r === rows - 1 ? stripe : thread;
    const edge = r === rows || !r ? .75 : 1;
    colors.setXYZ(i, ink.r * edge, ink.g * edge, ink.b * edge);
  }
  panel.mesh.geometry = geometry;
  panel.mesh.material = new T.MeshStandardMaterial({
    side:T.DoubleSide, vertexColors:true, roughness:.93
  });
  const solve = panel.render;
  panel.render = (alpha, caps, bounds) => {
    solve(alpha, caps, bounds);
    fit(position, caps, bounds.legOffsets);
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  };
}

// Both tails start behind the knot. Follow the chest in its own coordinates,
// letting the simulated tip move the loose end without piercing the blouse.
export function scarf(panel, rig) {
  const sign = Math.sign(panel.rest[0]);
  rig.bones[rig.chest].add(panel.mesh);
  const cols = 6, rows = 18;
  const {bones,hip,spine,chest}=rig;
  const attitude=new T.Quaternion(),down=new T.Vector3();
  fabric(panel, cols, rows, new T.Color(0xe2ad68), p => {
    // Gravity in blouse space lets a loose tail hang away on a bow.
    // Keep the knot pinned and let the tips trail the shoulder turn
    // without depending on the previous cloth step when seeking.
    attitude.copy(bones[hip].quaternion).multiply(bones[spine].quaternion)
      .multiply(bones[chest].quaternion).invert();
    down.set(0,-1,0).applyQuaternion(attitude);
    const swing=T.MathUtils.clamp(.16*down.x-.043*bones[chest].rotation.y,-.02,.02);
    const lift=T.MathUtils.clamp(.17*down.z,0,.025);
    for (let r=0; r<=rows; r++) {
      const u = r / rows;
      const width = .013 + .009 * sin(PI * u);
      const x = sign * (.008 + .063*u) + swing*u*u;
      const y = .15 - (.249 + sign*.011)*u;
      const z = .109 + .074 * sin(PI*u) + .008*u + lift*u*u;
      for (let c=0; c<=cols; c++) {
        const v = 2*c/cols - 1;
        p.setXYZ(r*(cols+1)+c, x + width*v, y + sign*v*.012*u*u,
          z - .004*v*v + .002*sin(4*u+5*v));
      }
    }
  });
}

// Compute a convex cross-section at each skirt height from the actual
// articulated thighs and shins. An envelope at the knee can expand forward
// without forcing that width up to the waist or around the back of the leg.
export function skirt(panel) {
  const cols=40, rows=16;
  const sx=[], sz=[], support=new Float32Array(cols);
  for (let c=0; c<cols; c++) {
    sx.push(sin(2*PI*c/cols));
    sz.push(cos(2*PI*c/cols));
  }
  const {target, renderPosition, cols:knots} = panel;
  const drape = new Float32Array(cols);
  fabric(panel, cols, rows, new T.Color(0xb99761), (p,caps,legs) => {
    const back = 3 * (knots/2);
    const x = (target[0]+target[back])*.5, y = (target[1]+target[back+1])*.5;
    const z = (target[2]+target[back+2])*.5;
    const yaw = Math.atan2(target[0]-x,target[2]-z);
    // The rendered UV seam repeats the first knot at the end of each row.
    const twist = T.MathUtils.clamp(renderPosition.at(-3)-target.at(-3*knots),-.04,.04);
    drape.fill(0);
    for (let r=0; r<=rows; r++) {
      const u = r/rows, level = y - .458*u;
      const flare = T.MathUtils.smoothstep(u,0,.38);
      const width = .15+.04*flare+.042*u, depth = .123+.034*flare+.026*u;
      for (let c=0;c<cols;c++) support[c] = Math.hypot(sx[c]*width,sz[c]*depth);
      for (const k of legs) {
        const a = caps[k+1], b = caps[k+5];
        if (level < min(a,b)-.16 || level > max(a,b)+.16) continue;
        // Horizontal slices through a swept, tapered sphere. Include the
        // trousers, with clearance for the curved surface between samples.
        for (let j=0;j<=12;j++) {
          const f = j/12, dy = a + f*(b-a) - level;
          const radius = caps[k+3] + f*(caps[k+7]-caps[k+3]) + (k === 0 ? .027 : .05);
          if (Math.abs(dy)>radius) continue;
          const w = sqrt(radius*radius-dy*dy);
          const X = caps[k] + f*(caps[k+4]-caps[k]) - x;
          const Z = caps[k+2] + f*(caps[k+6]-caps[k+2]) - z;
          for (let c=0; c<cols; c++)
            support[c] = max(support[c], X*sx[c]+Z*sz[c]+w);
        }
      }
      // Let the hem hang from the widest part of the bent knee.
      for (let c=0; c<cols; c++) {
        drape[c] = max(drape[c],support[c]);
        support[c] = drape[c];
      }
      for (let c=0; c<=cols; c++) {
        const angle = 2*PI*c/cols + yaw + twist*u*.8;
        const ax = sin(angle), az = cos(angle);
        let distance = Infinity;
        for (let i=0; i<cols; i++) {
          const facing = sx[i]*ax + sz[i]*az;
          if (facing>0) distance = min(distance,support[i]/facing);
        }
        const fold = cos(10*(angle-yaw) + 2*u);
        distance += u*(.008 + .008*fold);
        p.setXYZ(r*(cols+1)+c, x+ax*distance, level+.004*u*fold, z+az*distance);
      }
    }
  });
}
