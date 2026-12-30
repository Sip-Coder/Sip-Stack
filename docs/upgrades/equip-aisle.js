import * as T from 'three';

// The aisle clips have only 25–28 keys per stride. A periodic cubic B-spline
// spreads each weight transfer across the adjacent keys, including the seam.
// Sample the recorded translations once. The player's time stays absolute,
// and the fingers and facial attachments follow their own roots together.
export function aisleWalk(root, hips, chest, face, sides) {
  const {duration, animate} = root.userData;
  const count = 24;
  const paths = [[hips], [chest], face];
  for (const {leg, arm, grip} of sides) paths.push([leg[0]], [leg[1]], [arm[0]], [arm[1]], grip);
  const shoes = paths.length;
  paths.push([sides[0].leg[3]], [sides[1].leg[3]]);
  const frames = Array.from({length:count}, (_, i) => {
    animate(duration*i/count);
    return paths.map(parts => parts[0].position.clone());
  });
  animate(0);
  const v = new T.Vector3();
  return time => {
    const t = ((time/duration % 1)+1)%1*count;
    const k = Math.floor(t), u = t-k, r = 1-u;
    const p = frames[(k+count-1)%count], q = frames[k], s = frames[(k+1)%count], w = frames[(k+2)%count];
    const c0 = r*r*r/6, c1 = (4-6*u*u+3*u*u*u)/6, c2 = (4-6*r*r+3*r*r*r)/6, c3 = u*u*u/6;
    let load = 0;
    for (let i=0; i<paths.length; i++) {
      v.copy(p[i]).multiplyScalar(c0).addScaledVector(q[i],c1).addScaledVector(s[i],c2).addScaledVector(w[i],c3);
      const parts = paths[i];
      if (i >= shoes) {
        // Ease fore-aft speed through the loop. Keep the recorded sole
        // height, pitch and track width. Only the torso sees eased load.
        load += i === shoes ? v.y : -v.y;
        parts[0].position.z = v.z;
        continue;
      }
      v.sub(parts[0].position);
      for (const part of parts) part.position.add(v);
    }
    return load;
  };
}

// The rounded ends of two independent trouser legs used to cut across the
// seat. Bring the outer nine points on each top ring to the corresponding
// half of the waistband. Blend down to the thigh below the hip crease.
export function aisleTrousers(root, hips, sides) {
  const {position:p, normal, skinIndex} = root.geometry.attributes;
  const {x:waist,z:left,w:right} = root.userData.equipPanels;
  let seam;
  const legs = [];
  for (let i=0; i<p.count; i++) {
    if (p.getX(i)!==0 || p.getZ(i)<.1) continue;
    const joint = skinIndex.getX(i);
    if (joint===waist && p.getY(i)===Math.fround(.006)) seam=i;
    if ((joint===left-4 || joint===right-4) && p.getY(i)===Math.fround(-.134)) {
      const {sign,leg} = sides[joint===left-4 ? 0 : 1];
      legs.push({sign,thigh:leg[0],start:i});
    }
  }
  if (seam===undefined || legs.length!==2) throw Error('Unknown aisle trouser pattern');
  // Tuck the two lower rings of the former hip shell inside the panels.
  for (let i=seam-48;i<seam-16;i++) {
    p.setZ(i,.86*p.getZ(i));
    if (p.getY(i)<-.09) p.setY(i,-.083);
  }
  const inv = new T.Quaternion(), end = new T.Vector3(), n = end.clone(), low = n.clone();
  const point = n.clone(), along = n.clone(), across = n.clone();
  const local = (v,thigh) => v.multiply(hips.scale).applyQuaternion(hips.quaternion)
    .add(hips.position).sub(thigh.position).applyQuaternion(inv).divide(thigh.scale);
  return () => {
    for (const {sign,thigh,start} of legs) {
      inv.copy(thigh.quaternion).invert();
      for (let j=0;j<12;j++) {
        const i = start + ((j-1)*sign+12)%12;
        const edge = seam + (sign*j+16)%16;
        if (j<=8) {
          end.fromBufferAttribute(p,edge);
          n.fromBufferAttribute(normal,edge);
        } else {
          end.set(.006*sign,.006,(j-10)*.053);
          n.set(-sign,0,0);
        }
        local(end,thigh);
        n.applyQuaternion(hips.quaternion).applyQuaternion(inv);
        low.fromBufferAttribute(p,i);
        for (let k=1;k<=3;k++) {
          const t = k===1 ? .37 : k===2 ? .7 : 1;
          point.lerpVectors(low,end,t);
          const slack = k===3 ? 0 : j<4 ? .003 : .006;
          point.addScaledVector(n,slack);
          // Keep the pockets on the seat when the thigh swings forward.
          if (k===2 && (j===0 || (j>=5 && j<=8))) {
            // Seat the panel just inside the yoke to avoid coplanar faces.
            local(point.fromBufferAttribute(p,edge-16).multiplyScalar(.99),thigh);
          }
          if (k===1 && j===8) {
            local(point.set(0,-.075,-.11),thigh);
          }
          p.setXYZ(i+12*k,point.x,point.y,point.z);
        }
        normal.setXYZ(i+36,n.x,n.y,n.z);
      }
      for(let k=start+12;k<start+36;k++) {
        const j = (k-start)%12;
        across.fromBufferAttribute(p,k+(j===11?-11:1)).sub(point.fromBufferAttribute(p,k+(j===0?11:-1)));
        along.fromBufferAttribute(p,k+12).sub(point.fromBufferAttribute(p,k-12));
        n.crossVectors(across,along).normalize();
        normal.setXYZ(k,n.x,n.y,n.z);
      }
    }
    p.needsUpdate=normal.needsUpdate=true;
  };
}
