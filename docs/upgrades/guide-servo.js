import * as T from 'three';

// Villa Solara's raised glove has its own fixed castings. The thumb was
// hinged only at the heel, even though a black flexure divides the plates.
// Follow the actual index curl so all three greetings share this joint.
export function guideServo(root) {
  const [palm,thumb,,,index]=root.children.filter(n=>n.name==='Raised glove');
  const {position,normal}=thumb.geometry.attributes;
  const stride=20*6;
  if(position.count!==24*stride)throw Error('Unexpected guide thumb casting');
  const rest=position.clone(),directions=normal.clone();
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);

  // Each ring occurs in both adjoining strips. Rotate the cross sections
  // gradually across the flexure, otherwise the inner crease folds through
  // itself. Outside this radius both shells remain rigid from pin to tip.
  const rings=Array.from({length:25},(_,k)=>{
    const center=new T.Vector3();
    for(let j=0;j<20;j++)center.add(new T.Vector3().fromBufferAttribute(
      rest,stride*Math.min(k,23)+6*j+(k===24?1:0)));
    return {center:center.divideScalar(20),rotation:new T.Quaternion(),shift:new T.Vector3()};
  });
  const socket=rings[8].center,hinge=rings[13].center;
  const relative=new T.Matrix4(),turn=new T.Matrix4();
  const proximal=hinge.clone().sub(socket).normalize();
  const distal=rings[24].center.clone().sub(hinge).normalize();
  const corner=[0,1,1,0,1,0];
  const v=new T.Vector3(),axis=new T.Vector3(.52,0,-.86).normalize();
  const fingers=new T.Vector3(),up=new T.Vector3();
  const full=new T.Quaternion();
  for(let k=9;k<rings.length;k++){
    const ring=rings[k],center=ring.center;
    ring.weight=T.MathUtils.smoothstep((k<13?-1:1)*center.distanceTo(hinge),-.019,.017);
    const tangent=proximal.clone().lerp(distal,ring.weight).normalize();
    const current=rings[Math.min(k+1,24)].center.clone().sub(rings[k-1].center).normalize();
    ring.base=new T.Quaternion().setFromUnitVectors(current,tangent);
  }
  // Recompute smooth normals through the crease. Some of the original
  // inward normals were averaged across the fold. Work on the 20 shared
  // corners of each ring and copy the result to all adjacent triangles.
  const du=new T.Vector3(),dv=new T.Vector3();
  const pose=root.userData.animate;
  root.userData.animate=t=>{
    pose(t);
    up.set(0,1,0).transformDirection(palm.matrix);
    fingers.set(0,1,0).transformDirection(index.matrix);
    // Oppose the palm as the fingers curl. Keep a bend even at full reach.
    const angle=.025-.21*up.dot(fingers);
    full.setFromAxisAngle(axis,angle);

    // The heel rolls out before the index opens. Limit that roll at the
    // socket in palm space so the tip still points back into the grip.
    relative.copy(palm.matrix).invert().multiply(thumb.matrix);
    v.copy(distal).applyQuaternion(full).transformDirection(relative);
    const inward=Math.atan2(v.x,v.y);
    // Leave space for the passing index, then turn further in at full reach.
    const stop=.025+.02*T.MathUtils.smoothstep(-inward,.25,.36);
    const delta=stop-inward,ease=.075;
    if(delta>-ease){
      // Round the stop so the socket picks up speed continuously.
      const roll=delta>=ease?delta:(delta+ease)**2/(4*ease);
      turn.makeRotationAxis(v.set(0,0,-1).transformDirection(relative.invert()),roll);
      turn.setPosition(v.copy(socket).applyMatrix4(turn).negate().add(socket));
      thumb.matrix.multiply(turn);
    }

    for(let k=9;k<rings.length;k++){
      const {rotation,shift,weight,base,center}=rings[k];
      rotation.setFromAxisAngle(axis,angle*weight).multiply(base);
      shift.copy(center);
      if(k>13)shift.sub(hinge).applyQuaternion(full).add(hinge);
    }
    for(let i=8*stride;i<position.count;i++){
      const k=Math.floor(i/stride)+corner[i%6];
      if(k===8)continue;
      const {rotation,shift,center}=rings[k];
      v.fromBufferAttribute(rest,i).sub(center).applyQuaternion(rotation).add(shift);
      position.setXYZ(i,v.x,v.y,v.z);
      v.fromBufferAttribute(directions,i).applyQuaternion(rotation);
      normal.setXYZ(i,v.x,v.y,v.z);
    }
    for(let k=9;k<=17;k++)for(let j=0;j<20;j++) {
      const i=k*stride+j*6,prev=k*stride+((j+19)%20)*6;
      du.fromBufferAttribute(position,i+5).sub(v.fromBufferAttribute(position,prev));
      dv.fromBufferAttribute(position,i+1).sub(v.fromBufferAttribute(position,i-stride));
      v.crossVectors(dv,du).normalize();
      for(const d of [i,i+3,prev+5,i-stride+1,prev-stride+2,prev-stride+4])
        normal.setXYZ(d,v.x,v.y,v.z);
    }
    normal.needsUpdate=position.needsUpdate=true;
  };
  root.userData.animate(0);
}
