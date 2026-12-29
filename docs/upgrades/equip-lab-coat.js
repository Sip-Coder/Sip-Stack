import * as T from 'three';

// The lab coat has eight rings. Its front vertices used to pivot together
// about the waist, sending both patch pockets into the air on each step.
// In the walking rig the pelvis is a better reference for the cloth.
export function walkingCoat(root,hips,sides) {
  const {index,attributes:{position:p,normal,color,skinIndex}}=root.geometry;
  const waist=root.userData.equipPanels.x;
  let start=0;
  while(start<p.count && skinIndex.getX(start)!==waist+2)start++;
  if(p.getY(start)!==Math.fround(-.26) || p.getY(start+143)!==Math.fround(.082))
    throw Error('Unknown walking coat');
  const x=Array.from({length:144},(_,i)=>p.getX(start+i));
  const y=x.map((_,i)=>p.getY(start+i));
  const z=x.map((_,i)=>p.getZ(start+i));
  const v=new T.Vector3(),q=new T.Quaternion(),a=v.clone(),b=v.clone(),c=v.clone();
  const normals=Array.from({length:274},()=>new T.Vector3());
  const stitch=(row,col)=>start+(row<2 ? 2*((col+18)%18)+row : 18*row+(col+18)%18);
  const offsets=[],faces=[];
  for(let i=0;i<index.count;i+=3) {
    const k=index.getX(i)-start;
    if(k<0 || k>=274)continue;
    if(k>=178)offsets.push(i);
    faces.push(i);
  }
  // Keep the same finish coordinates and dye masks. The existing four
  // rigid pocket boxes supply the vertices for two sewn fabric patches.
  const patches=[];
  let tri=0;
  const face=(i,j,k)=>{
    const offset=offsets[tri++];
    index.setX(offset,i);index.setX(offset+1,j);index.setX(offset+2,k);
  };
  for(const sign of [-1,1]) {
    const origin=start+(sign<0?178:226);
    const cloth=new T.Color().fromBufferAttribute(color,origin);
    const trim=new T.Color().fromBufferAttribute(color,origin+24);
    let j=origin;
    function strip(cols,rows,shade,lift) {
      for(let r=0;r<rows.length;r++)for(let u=0;u<cols.length;u++) {
        const col=cols[u],row=rows[r],l=Math.floor(col),m=Math.floor(row);
        const k=stitch(m,sign*l),next=stitch(m,sign*(l+1));
        const up=stitch(m+1,sign*l),opposite=stitch(m+1,sign*(l+1));
        const x=col-l,y=row-m;
        patches.push({j,k,next,up,opposite,x,y,lift});
        color.setXYZ(j,shade.r,shade.g,shade.b);
        if(r&&u) {
          const prev=j-cols.length;
          if(sign>0){face(prev-1,prev,j-1);face(prev,j,j-1);}
          else {face(prev-1,j,prev);face(prev-1,j-1,j);}
        }
        j++;
      }
    }
    const width=[.46,1,2],height=[2,3,4];
    strip(width,height,cloth,.006);
    const edge=cloth.clone().multiplyScalar(.68);
    strip([.46,.49],height,edge,.0067);
    strip([1.94,2],height,edge,.0067);
    j=origin+24;
    strip(width,[2,2.037],edge,.0067);
    strip(width,[3.91,4.02],trim,.007);
  }
  if(tri!==offsets.length)throw Error('Unknown lab pocket topology');
  // Attach the horizontal belt piping to the same moving triangles.
  for(let i=0;i<=8;i++)for(let r=0;r<2;r++) {
    const col=i/2-2, l=Math.floor(col);
    patches.push({j:start+160+(i<2?i+2*r:2*i+r),k:stitch(5,l),next:stitch(5,l+1),
      up:stitch(6,l),opposite:stitch(6,l+1),x:col-l,y:.16*r,lift:.0028});
  }
  const smooth=T.MathUtils.smoothstep;
  const positive=t=>.5*(t+Math.sqrt(t*t+.004));
  const panel=root.skeleton.bones[waist+2];
  function drape(rest=false) {
    // Keep the panel identity and its original finish mask. Its motion
    // now comes from the individual cloth points in the hips' frame.
    panel.position.copy(hips.position);
    panel.quaternion.copy(hips.quaternion);
    panel.scale.copy(hips.scale);
    // Each side responds first to its own thigh. Blend toward the other
    // leg near the centre placket. Measure the bend relative to the hip
    // line, so a turning pelvis doesn't swing the hem across both knees.
    q.copy(hips.quaternion).invert();
    const slope=({leg})=>{
      v.subVectors(leg[1].position,leg[0].position).applyQuaternion(q);
      return v.z/-v.y;
    };
    const left=rest?0:slope(sides[0]),right=rest?0:slope(sides[1]);
    for(let i=0;i<108;i++) {
      const across=smooth(x[i],-.15,.15),front=smooth(z[i],-.11,.11);
      const stride=left+(right-left)*across;
      const f=positive(stride),r=positive(-stride),depth=.04-y[i];
      const bend=front*positive(.81*f-.127)-(1-front)*positive(.9*r-.13);
      const angle=Math.atan(bend);
      const tension=depth*Math.sin(angle);
      const rise=depth*(1-Math.cos(angle))+.035*Math.abs(tension);
      const fullness=smooth(depth,.026,.138)*smooth(f,.075,.69);
      const side=smooth(Math.abs(x[i]),.08,.185);
      p.setXYZ(start+i,x[i]+Math.sign(x[i])*.026*fullness*side,
        y[i]+rise+.014*fullness*front,z[i]+tension+.033*fullness*front);
    }
    // Pin the centre piping, waistband and both patch pockets to the
    // underlying fabric as it changes slope.
    for(let i=0;i<8;i++) {
      const anchor=stitch(i,0);
      const n=start+144+2*i;
      for(const sign of [-1,1])p.setXYZ(n+(sign>0?1:0),sign*.002,p.getY(anchor),p.getZ(anchor)+.0028);
    }
    for(const {j,k,next,up,opposite,x,y,lift} of patches) {
      a.fromBufferAttribute(p,k).lerp(b.fromBufferAttribute(p,next),x);
      c.fromBufferAttribute(p,up).lerp(b.fromBufferAttribute(p,opposite),x);
      a.lerp(c,y);
      p.setXYZ(j,a.x,a.y,a.z+lift);
    }
    for(const n of normals)n.setScalar(0);
    for(const offset of faces) {
      const i=index.getX(offset),j=index.getX(offset+1),k=index.getX(offset+2);
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,j).sub(a);
      c.fromBufferAttribute(p,k).sub(a);
      b.cross(c);
      normals[i-start].add(b);
      normals[j-start].add(b);
      normals[k-start].add(b);
    }
    normals.forEach((n,i)=>{
      if(!n.lengthSq())return;
      n.normalize();
      normal.setXYZ(start+i,n.x,n.y,n.z);
    });
    normal.needsUpdate=p.needsUpdate=true;
  }
  // Record the fitted pattern before the first stride. The weave and
  // stitching must travel with the pocket, even at maximum knee lift.
  drape(true);
  root.geometry.setAttribute('restPosition',p.clone());
  return drape;
}
