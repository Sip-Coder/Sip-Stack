import {Vector3,MathUtils} from 'three';

// The forearm and hand have separate caps and different ring counts.
// Give both the same curved normal field through their overlap, in posed
// space. Keep the vertices used for contact, wrist tracking and watches.
export function wristBlend(groups,geometry){
  const {position,normal}=geometry.attributes;
  const index=geometry.index.array;
  const wrists=[];
  for(const side of [' L',' R']){
    const arm=groups.find(g=>g.name==='Forearm'+side);
    const hand=groups.find(g=>g.name==='Hand'+side);
    if(!arm||!hand)continue;
    const width=Math.max(index[arm.start+1],index[arm.start+2])-arm.vert;
    let rows=1;
    for(let i=arm.start;i<arm.end&&index[i]===arm.vert+(rows-1)*width;i+=6*width)rows++;
    if(width<3||rows<3)continue;
    wrists.push({arm,hand,width,rows});
  }
  const v=new Vector3(),axis=v.clone(),origin=v.clone(),tip=v.clone(),n=v.clone();
  function centre(out,start,count){
    out.setScalar(0);
    for(let j=0;j<count;j++)out.add(v.fromBufferAttribute(position,start+j));
    return out.divideScalar(count);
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
    for(const {arm,hand,width,rows} of wrists){
      const last=arm.vert+width*rows;
      const pivot=rows===19?15:Math.round((rows-1)*.81);
      centre(origin,arm.vert+pivot*width,width);
      centre(axis,arm.vert+Math.max(0,pivot-4)*width,width);
      axis.subVectors(origin,axis).normalize();
      centre(tip,hand.vert,Math.min(90,(hand.to-hand.from)/3)).sub(origin);
      if(tip.lengthSq()>.0001&&tip.dot(axis)>0)axis.lerp(tip.normalize(),.36).normalize();
      shade(arm.vert,last);
      shade(hand.vert,Math.min(hand.vert+437,hand.to/3));
    }
    normal.needsUpdate=true;
  };
}
