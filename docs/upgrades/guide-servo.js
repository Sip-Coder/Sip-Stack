import * as T from 'three';

// Wrap one ceramic shell over the dark palm, leaving the finger bearings free.
// The four shallow metacarpal ridges fan out from the wrist to the knuckles.
function gloveBack(g) {
  const {position,normal,color,astraSurface}=g.attributes;
  // Five palm strips and four cuff strips precede the old cover and hardware.
  const first=(5+4)*18*6;
  if(position.count!==2520)throw Error('Unexpected guide palm casting');
  const wrist=new T.Vector3(.416,.878,.207),span=new T.Vector3(.013,.103,.017);
  const across=new T.Vector3(span.y,-span.x,0).normalize();
  const back=new T.Vector3().crossVectors(span,across).normalize();
  // Fraction along the palm, half width, depth and ridge height in mm.
  // Both ends return inside the core so no cut edge shows above the cuff.
  const sections=[
    [.27,43,36,0],[.31,46,41,0],[.36,49,43,.4],[.44,52,44,1.1],
    [.55,55,45,2.1],[.66,56,46,3.2],[.76,57,46,4.5],[.82,56,45,5.5],
    [.86,55,44,6.5],[.90,53,42,7],[.94,51,39,6],[.97,47,36,4],
    [.99,43,30,2],[1,29,19,0]
  ];
  const columns=72,grid=new T.PlaneGeometry(1,1,columns,sections.length-1);
  const p=grid.attributes.position,v=new T.Vector3();
  const enamel=new T.Color().fromBufferAttribute(color,first);
  for(const [j,[t,width,depth,rise]] of sections.entries()){
    const spacing=12+14*t,arch=T.MathUtils.smoothstep(t,.58,.94);
    for(let i=0;i<=columns;i++){
      const angle=Math.PI*(i/columns-.5),s=Math.sin(angle),c=Math.cos(angle);
      // The knuckle row sits slightly towards the little finger.
      const x=s*width-5*t;
      let ridge=0;
      for(let k=0;k<4;k++){
        const dx=x-(k-1.5)*spacing;
        ridge+=Math.exp(-dx*dx/55);
      }
      const edge=T.MathUtils.smoothstep(Math.abs(s),.82,1);
      const end=t+arch*(.025*ridge-.09*s*s);
      v.copy(wrist).addScaledVector(span,end)
        .addScaledVector(across,.001*s*(width-10*edge))
        .addScaledVector(back,.001*(c*depth+rise*ridge*(1-edge)));
      const h=j*(columns+1)+i;
      p.setXYZ(h,v.x,v.y,v.z);
      const valley=1-.15*(1-ridge)*(1-edge)*T.MathUtils.smoothstep(rise,0,4);
      color.setXYZ(first+h,enamel.r*valley,enamel.g*valley,enamel.b*valley);
      astraSurface.copyAt(first+h,astraSurface,first);
    }
  }
  // Reuse the cover's buffer space and material. Keep the original
  // non-indexed triangles for the palm and cuff at the front of the draw.
  grid.computeVertexNormals();
  position.array.set(p.array,first*3);
  normal.array.set(grid.attributes.normal.array,first*3);
  const index=Array.from({length:first},(_,i)=>i);
  for(const i of grid.index.array)index.push(first+i);
  g.setIndex(index);
  for(const [name,a] of Object.entries(g.attributes))
    g.setAttribute(name,new T.BufferAttribute(a.array.subarray(0,(first+p.count)*a.itemSize),a.itemSize));
  g.setDrawRange(0,index.length);
  g.clearGroups();
  g.addGroup(0,index.length,0);
  g.computeBoundingBox();
  g.computeBoundingSphere();
}

// Villa Solara's raised glove has its own fixed castings. The thumb was
// hinged only at the heel, even though a black flexure divides the plates.
// Follow the actual index curl so all three greetings share this joint.
export function guideServo(root) {
  const [palm,thumb,,,index]=root.children.filter(n=>n.name==='Raised glove');
  gloveBack(palm.geometry);
  const {position,normal,color,astraSurface}=thumb.geometry.attributes;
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
  // Seat the first link in the thenar pad. Turn down the shoulder and
  // round the exposed bearing without moving the socket or either pin.
  const scale=[.0245,.0155,.018,.0178,.0147].map((radius,i)=>{
    const k=i+4;
    return radius/v.fromBufferAttribute(rest,k*stride).distanceTo(rings[k].center);
  });
  for(let i=3*stride;i<9*stride;i++){
    const strip=Math.floor(i/stride),k=strip+corner[i%6];
    if(k>=4&&k<=8){
      const center=rings[k].center;
      v.fromBufferAttribute(rest,i).sub(center).multiplyScalar(scale[k-4]).add(center);
      position.setXYZ(i,v.x,v.y,v.z);
    }
    // Borrow the existing hinge's warm rim and graphite finish.
    if(strip>=4&&strip<8){
      const sample=(strip===4?11:12)*stride+i%stride;
      color.copyAt(i,color,sample);
      astraSurface.copyAt(i,astraSurface,sample);
    }
  }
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
  function smoothNormals(first,last){
    for(let k=first;k<=last;k++)for(let j=0;j<20;j++) {
      const i=k*stride+j*6,prev=k*stride+((j+19)%20)*6;
      du.fromBufferAttribute(position,i+5).sub(v.fromBufferAttribute(position,prev));
      dv.fromBufferAttribute(position,i+1).sub(v.fromBufferAttribute(position,i-stride));
      v.crossVectors(dv,du).normalize();
      for(const d of [i,i+3,prev+5,i-stride+1,prev-stride+2,prev-stride+4])
        normal.setXYZ(d,v.x,v.y,v.z);
    }
  }
  smoothNormals(3,7);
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
    smoothNormals(8,17);
    normal.needsUpdate=position.needsUpdate=true;
  };
  root.userData.animate(0);
  thumb.geometry.computeBoundingBox();
}
