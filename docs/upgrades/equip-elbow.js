import * as T from 'three';

// Growers have rolled sleeves and a visible hinge. The source has three
// very short rings, all turned by the same half-angle joint. Replace that
// corner with one continuous skin from under the cuff to the forearm.
export const sections=10;
export function elbowStudy({upper,lower,radial,armSkin,faces,colors,index,head}) {
  const offset=colors.length/3;
  const at=(i,j)=>i===sections ? head+j : offset+i*radial+j;
  for(let i=0;i<sections;i++)for(let j=0;j<radial;j++) {
    const k=(j+1)%radial;
    const shade=.87+.13*T.MathUtils.smoothstep(i,0,3);
    colors.push(armSkin.r*shade,armSkin.g*shade,armSkin.b*shade);
    faces.push(at(i,j),at(i,k),at(i+1,k),at(i+1,k),at(i+1,j),at(i,j));
  }
  const up=new T.Vector3(),fore=up.clone(),axis=up.clone(),inside=up.clone(),tangent=up.clone();
  const back=up.clone(),front=up.clone(),radialEnd=up.clone(),v=up.clone(),d=up.clone();
  const start=up.clone(),mid=up.clone(),end=up.clone(),handle=up.clone();
  return (buffer,normals)=>{
    const pivot=lower.position,scale=lower.scale.y;
    up.subVectors(upper.position,pivot).normalize();
    fore.set(0,-1,0).applyQuaternion(lower.quaternion);
    axis.crossVectors(up,fore).normalize();
    inside.addVectors(up,fore).normalize();
    tangent.subVectors(fore,up).normalize();
    front.crossVectors(fore,axis);
    back.crossVectors(axis,up);
    const sine=tangent.dot(fore),cosine=inside.dot(fore);
    // The inside of the joint compresses into the fold. The outside
    // follows the olecranon past the end of the upper arm.
    for(let j=0;j<radial;j++) {
      end.fromArray(buffer,3*index(3,j)).sub(pivot).divideScalar(scale);
      radialEnd.copy(end).addScaledVector(fore,-.081);
      const x=radialEnd.dot(front),z=radialEnd.dot(axis);
      const inner=Math.max(x,0);
      // Under deep flexion the two muscle masses meet. Compress the
      // inner forearm before it crosses the crease in the upper arm.
      end.addScaledVector(front,-inner*.14*T.MathUtils.smoothstep(cosine,.74,.89));
      v.copy(end).multiplyScalar(scale).add(pivot).toArray(buffer,3*index(3,j));
      start.copy(up).multiplyScalar(.079).addScaledVector(axis,z*.935)
        .addScaledVector(back,x*.925-inner*.24*T.MathUtils.smoothstep(cosine,.71,.92));
      const fold=.002+Math.min(.034,.044*(1/sine-1));
      mid.copy(inside).multiplyScalar(x*(x<0 ? 1.05 : 1+fold/.044)).addScaledVector(axis,z*.978);
      const length=Math.max(.001,(.08*sine-.99*x*cosine)*.38);
      for(let i=0;i<sections+3;i++) {
        const proximal=i<=6;
        const t=proximal ? i/6 : (i-6)/7, s=1-t;
        if(proximal) {
          v.lerpVectors(start,mid,t*t*(3-2*t))
            .addScaledVector(up,-length*t*3*s*s).addScaledVector(tangent,-length*3*s*t*t);
        } else {
          v.lerpVectors(mid,end,t*t*(3-2*t))
            .addScaledVector(tangent,length*3*t*s*s).addScaledVector(fore,-length*3*s*t*t);
        }
        const k=i<sections ? at(i,j) : index(i-sections,j);
        v.multiplyScalar(scale).add(pivot).toArray(buffer,3*k);
      }
    }
    // Derive one normal field across the common rim. The last three
    // forearm rings are already included in the palm normal pass.
    for(let i=0;i<sections;i++)for(let j=0;j<radial;j++) {
      v.fromArray(buffer,3*at(i,(j+1)%radial)).sub(handle.fromArray(buffer,3*at(i,(j+radial-1)%radial)));
      d.fromArray(buffer,3*at(i+1,j)).sub(handle.fromArray(buffer,3*at(Math.max(0,i-1),j)));
      v.cross(d).normalize().toArray(normals,3*at(i,j));
    }
  };
}
