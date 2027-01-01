import {Vector3,MathUtils} from 'three';

// The forearm and hand have separate caps and different ring counts.
// Give both the same curved normal field through their overlap, in posed
// space. Keep the vertices used for contact, wrist tracking and watches.
export function wristBlend(groups,geometry){
  const {position,normal}=geometry.attributes;
  const index=geometry.index.array;
  const wrists=[], anchors={};
  for(const side of [' L',' R']){
    const arm=groups.find(g=>g.name==='Forearm'+side);
    const hand=groups.find(g=>g.name==='Hand'+side);
    if(!arm||!hand)continue;
    const width=Math.max(index[arm.start+1],index[arm.start+2])-arm.vert;
    let rows=1;
    for(let i=arm.start;i<arm.end&&index[i]===arm.vert+(rows-1)*width;i+=6*width)rows++;
    if(width<3||rows<3)continue;
    // Keep palm work within the heel. The gallery's subdivided hands
    // also have edge points between the original control loops.
    const count=(hand.to-hand.from)/3;
    const span=({681:62,1157:165,1369:120,3000:120,3568:62})[count]||0;
    const heel=new Set();
    for(let i=0;i<span;i++)heel.add(hand.vert+i);
    if(count===3568){
      for(let j=hand.start;j<hand.end;j+=3){
        for(let k=0;k<3;k++)if(index[j+k]<hand.vert+span) {
          heel.add(index[j+(k+1)%3]);
          heel.add(index[j+(k+2)%3]);
        }
      }
    }
    const anchor=new Vector3();
    anchors[side.trim()]=anchor;
    wrists.push({arm,hand,width,rows,heel:[...heel],anchor});
  }
  if(geometry.userData && wrists.length===2)geometry.userData.studioWrists=anchors;
  const v=new Vector3(),axis=v.clone(),origin=v.clone(),tip=v.clone(),n=v.clone();
  function centre(out,start,count){
    out.setScalar(0);
    for(let j=0;j<count;j++)out.add(v.fromBufferAttribute(position,start+j));
    return out.divideScalar(count);
  }
  const across=v.clone(),back=v.clone(),point=v.clone();
  // Estimate the live forearm ellipse using the mean and second angular
  // harmonic. Fit only the heel to it, keeping all contact pads, knuckles,
  // controls and watch attachments in the unmodified forearm frame.
  function fitHeel(start,width,heel){
    across.fromBufferAttribute(position,start).sub(origin).projectOnPlane(axis).normalize();
    back.crossVectors(axis,across);
    let mean=0,cos=0,sin=0;
    for(let i=start;i<start+width;i++){
      v.fromBufferAttribute(position,i).sub(origin);
      const x=v.dot(across),y=v.dot(back),r=Math.hypot(x,y);
      if(r<.001)return;
      mean+=r;
      cos+=(x*x-y*y)/r;
      sin+=2*x*y/r;
    }
    mean/=width;
    for(const i of heel){
      point.fromBufferAttribute(position,i);
      v.subVectors(point,origin);
      const t=v.dot(axis);
      if(t<=-.018||t>=.017)continue;
      v.addScaledVector(axis,-t);
      const r=v.length();
      if(r<=.012||r>=.037)continue;
      v.divideScalar(r);
      const x=v.dot(across),y=v.dot(back);
      // Slight outward flare as the palm emerges. The negative side
      // remains tucked under the arm, even in a highly flexed pose.
      const target=mean+2*((x*x-y*y)*cos+2*x*y*sin)/width+.13*t;
      const end=1-MathUtils.smoothstep(Math.abs(t),.003,t<0?.018:.017);
      const weight=end*MathUtils.smoothstep(r,.012,.017)*(1-MathUtils.smoothstep(r,.030,.037));
      const delta=.003*weight*Math.tanh((target-r)/.003);
      point.addScaledVector(v,delta);
      position.setXYZ(i,point.x,point.y,point.z);
    }
  }
  function shade(start,end){
    for(let i=start;i<end;i++){
      v.fromBufferAttribute(position,i).sub(origin);
      const t=v.dot(axis);
      if(t<-.033||t>.036)continue;
      v.addScaledVector(axis,-t);
      const r=v.length();
      if(r<.011||r>.042)continue;
      // A slight waist, with a longer roll towards the heel of the palm.
      // Fade across the radial limits too, so moving vertices cannot pop in and out.
      const radial=MathUtils.smoothstep(r,.011,.015)*(1-MathUtils.smoothstep(r,.038,.042));
      const weight=radial*(1-MathUtils.smoothstep(Math.abs(t),.011,t<0?.033:.036));
      v.divideScalar(r).addScaledVector(axis,-.19*Math.tanh(t/.012)).normalize();
      n.fromBufferAttribute(normal,i).lerp(v,weight).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
    }
  }
  return ()=>{
    for(const {arm,hand,width,rows,heel,anchor} of wrists){
      const last=arm.vert+width*rows;
      const pivot=rows===19?15:Math.round((rows-1)*.81);
      centre(origin,arm.vert+pivot*width,width);
      centre(axis,arm.vert+Math.max(0,pivot-4)*width,width);
      axis.subVectors(origin,axis).normalize();
      centre(tip,hand.vert,Math.min(90,(hand.to-hand.from)/3)).sub(origin);
      if(tip.lengthSq()>.0001&&tip.dot(axis)>0)axis.lerp(tip.normalize(),.36).normalize();
      // Frame the seam and the start of the palm in the same posed space.
      anchor.copy(origin).addScaledVector(axis,.026);
      if(heel.length)fitHeel(arm.vert+pivot*width,width,heel);
      shade(arm.vert,last);
      shade(hand.vert,Math.min(hand.vert+437,hand.to/3));
    }
    position.needsUpdate=true;
    normal.needsUpdate=true;
  };
}
