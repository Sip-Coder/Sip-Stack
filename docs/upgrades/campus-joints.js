// Local fixes on the campus work rig. The original skin and the source
// performance keep their own bind buffers and shoulder transforms.
import * as T from 'three';
const {smoothstep:ease}=T.MathUtils;
const vec=()=>new T.Vector3();

// The wrist cap and heel of the hand are independent overlapping rings.
// Match their normals at the common centreline so a rolled wrist does not
// cast an artificial transverse crease. Leave the watch and fingers alone.
function wristFinish(mesh,actor) {
  const {positions:p,normals:n}=actor.rig;
  const center=new T.Vector3(), radial=new T.Vector3(), v=new T.Vector3();
  const rings=[];
  const color=actor.body.geometry.attributes.color;
  const add=(g,stride,row,amount)=>rings.push([g.from+3*stride*row,3*stride,amount]);
  for(const side of [' L',' R']){
    const fore=mesh.groups.find(g=>g.name==='Forearm'+side);
    const palm=mesh.groups.find(g=>g.name==='Hand'+side);
    const width=Math.max(mesh.indices[palm.start+1],mesh.indices[palm.start+2])-palm.vert;
    // Fade the baked palm shadow into the forearm's pigment.
    const skin=new T.Color().fromBufferAttribute(color,fore.vert+15*13);
    const shade=new T.Color();
    for(let i=0;i<width*10;i++) {
      const k=palm.vert+i;
      shade.fromBufferAttribute(color,k).lerp(skin,1-ease(Math.floor(i/width),5,10));
      color.setXYZ(k,shade.r,shade.g,shade.b);
    }
    add(fore,15,14,.48);
    add(fore,15,15,.89);
    add(fore,15,16,.97);
    for(let j=2;j<=6;j++)add(palm,width,j,j===6?.41:.88);
  }
  color.needsUpdate=true;
  const update=actor.afterPose;
  actor.afterPose=()=>{
    update();
    for(const [start,count,amount] of rings) {
      center.set(0,0,0);
      for(let j=start;j<start+count;j+=3)center.add(v.fromArray(p,j));
      center.multiplyScalar(3/count);
      for(let j=start;j<start+count;j+=3) {
        radial.fromArray(p,j).sub(center).normalize();
        v.fromArray(n,j).lerp(radial,amount).normalize().toArray(n,j);
      }
    }
  };
}

// Follow the skull base on a nod. In the export the last ring stays
// vertical, exposing an open cut across the nape under a lowered cap.
function collar(mesh,actor) {
  const neck=mesh.groups.find(g=>g.name==='Neck');
  const {positions:p,normals:n}=actor.rig;
  const count=Math.max(mesh.indices[neck.start+1],mesh.indices[neck.start+2])-neck.vert;
  const row=count*3,end=neck.to-row;
  const at=mesh.groups.find(g=>g.name==='Portrait').from+24*72*3;
  const center=vec(),target=vec(),a=vec(),b=vec(),c=vec(),d=vec();
  const follow=actor.afterPose;
  actor.afterPose=()=>{
    follow();
    target.fromArray(p,at+54*3).lerp(a.fromArray(p,at+18*3),.5);
    center.set(0,0,0);
    for(let i=end;i<neck.to;i+=3) center.add(a.fromArray(p,i));
    center.divideScalar(count);
    // Bury the cut edge below the ears while keeping the collar anchored.
    for(let k=0;k<row;k+=3) {
      a.fromArray(p,end+k).sub(center);
      d.copy(a).multiplyScalar(.68).add(target);
      b.fromArray(p,end+k);
      c.subVectors(d,b);
      d.toArray(p,end+k);
      for(let i=end+k-row;i>=neck.from+row;i-=row){
        const amount=ease(mesh.V[i+1]-mesh.head,-17,-4);
        a.fromArray(p,i).addScaledVector(c,amount*.65).toArray(p,i);
      }
    }
    for(let i=neck.from+row;i<neck.to;i+=row)for(let k=0;k<row;k+=3){
      const j=i+k;
      a.fromArray(p,i+(k+3)%row).sub(b.fromArray(p,i+(k+row-3)%row));
      c.fromArray(p,i<end?j+row:j).sub(b.fromArray(p,j-row));
      d.crossVectors(a,c).normalize();
      if(d.dot(b.fromArray(n,j))<0)d.negate();
      d.toArray(n,j);
    }
  };
}

export function workingJoints(mesh,actor) {
  wristFinish(mesh,actor);
  collar(mesh,actor);
  const {man,V}=mesh;
  const update=actor.afterPose;
  const arms=[' R',' L'].map(side=>elbow(mesh,actor,side));
  actor.afterPose=()=>{
    update();
    for(const pose of arms)pose();
  };
  const height=man?113.3:107.3;
  // Roll the cuff up off the moving joint. The unmodified hem straddles
  // the elbow and twists into a sharp point on a tightly flexed arm.
  for(const g of mesh.groups) {
    if(g.name==='Sun hat'||g.name==='Work cap')for(let i=g.from;i<g.to;i+=3) {
      const straw=g.name==='Sun hat',z=V[i+2];
      const lift=straw?2.35:1.05;
      V[i+1]+=lift*ease(z,straw?6.2:9.1,straw?15.6:14.5);
    }
    if(g.name.startsWith('Sleeve'))for(let i=g.from;i<g.to;i+=3) {
      const y=V[i+1]-height;
      const lift=3.47*(1-ease(y,.36,12.5));
      V[i+1]+=lift;
      V[i]-=.061*g.side*lift;
    }
    if(g.name.startsWith('Forearm'))for(let i=g.from;i<g.to;i+=3) {
      // Keep enough of the upper arm inside the rolled lining.
      const y=V[i+1]-height;
      V[i+1]+=3.11*ease(y,.01,3.52);
    }
  }
}

// The source linearly blends two rotations across each elbow. When a
// glass approaches the nose the two sides can nearly cancel. Transport
// the radial directions from the intact forearm round the hinge instead.
function elbow(mesh,actor,side) {
  const group=part=>mesh.groups.find(g=>g.name===part+side);
  const arm=group('Forearm'), sleeve=group('Sleeve');
  const {positions:p,normals:n}=actor.rig;
  const stride=g=>Math.max(mesh.indices[g.start+1],mesh.indices[g.start+2])-g.vert;
  const w=stride(arm), band=stride(sleeve);
  const center=Array.from({length:10},vec),joint=center[5];
  const read=(at,length,out)=>{
    out.set(0,0,0);
    for(let i=0;i<length;i++)out.add(v.fromArray(p,at+3*i));
    return out.divideScalar(length);
  };
  const upper=vec(),lower=vec(),v=vec(),axis=vec(),radial=vec(),tangent=vec();
  const a=vec(),b=vec(),c=vec(),d=vec();
  const at=(i,k)=>arm.from+3*(i*w+k);
  const radius=[.001,.028,.036,.039,.041,.042,.043,.042,.04];
  const width=mesh.man?1.1:1;
  const relative=[-.071,-.063,-.058,-.044,-.024,0,.027,.052,.076];
  return ()=>{
    read(sleeve.from+3*7*band,band,upper);
    for(let j=0;j<=9;j++)read(at(j,0),w,center[j]);
    upper.subVectors(joint,upper).normalize();
    lower.subVectors(center[9],joint).normalize();
    const angle=upper.angleTo(lower),weight=ease(angle,.88,1.92);
    if(!weight)return;
    axis.crossVectors(upper,lower).normalize();
    for(let k=0;k<w;k++){
      radial.fromArray(p,at(9,k)).sub(center[9]);
      radial.addScaledVector(lower,-radial.dot(lower)).normalize();
      for(let j=0;j<9;j++) {
        const i=at(j,k);
        const progress=ease(relative[j],-.075,.083);
        tangent.copy(radial).applyAxisAngle(axis,-angle*(1-progress));
        a.copy(joint).addScaledVector(j<5?upper:lower,relative[j]);
        b.copy(a).addScaledVector(tangent,width*radius[j]);
        // Compress soft tissue on the inside only. Keep the outer elbow
        // round and leave the unweighted arm untouched at shallow bends.
        if(j>1){
          c.copy(lower).applyAxisAngle(axis,-angle*(1-progress));
          d.crossVectors(axis,c);
          const inward=Math.max(0,d.dot(tangent));
          b.addScaledVector(d,-.011*weight*inward*inward*Math.sin(Math.PI*progress));
        }
        v.fromArray(p,i).lerp(b,weight*(j===8?.57:1)).toArray(p,i);
      }
    }
    // Compression may redistribute volume but must not move the joint.
    read(at(5,0),w,a);
    b.subVectors(joint,a);
    for(let j=1;j<9;j++) {
      const blend=ease(j,1,5)*(1-ease(j,5,9));
      for(let k=0;k<w;k++){
        const i=at(j,k);
        v.fromArray(p,i).addScaledVector(b,blend).toArray(p,i);
      }
      read(at(j,0),w,center[j]);
    }
    for(let j=1;j<9;j++)for(let k=0;k<w;k++){
      const i=at(j,k);
      a.fromArray(p,at(j,(k+1)%w)).sub(b.fromArray(p,at(j,(k+w-1)%w)));
      c.fromArray(p,at(j+1,k)).sub(b.fromArray(p,at(j-1,k)));
      d.crossVectors(a,c).normalize();
      if(d.dot(a.fromArray(p,i).sub(center[j]))<0)d.negate();
      v.fromArray(n,i).lerp(d,weight).normalize().toArray(n,i);
    }
  };
}
