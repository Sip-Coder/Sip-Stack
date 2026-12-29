import * as T from 'three';

// Above the sleeve crest the source cap used to turn as one rigid part
// with the humerus, exposing the flat end when a cup or bottle is lifted.
// Keep the last four rings in the same garment and bring them over the
// deltoid to the shirt. The arm, cuff and embroidery keep their own track.
export function shoulderFit(root,chest,sides) {
  const {geometry}=root;
  const {position:p,normal,skinIndex}=geometry.attributes;
  if(!geometry.hasAttribute('restPosition'))geometry.setAttribute('restPosition',p.clone());

  const {x:waist,z:left,w:right}=root.userData.equipPanels;
  let trunk;
  const caps=[];
  for(let i=0;i<p.count;i++) {
    const joint=skinIndex.getX(i);
    if(joint===waist+1 && p.getY(i)===Math.fround(.418) && !p.getX(i)) {
      trunk=i;
      i+=15;
    }
    if(trunk!==undefined && (joint===left || joint===right) && p.getY(i)===Math.fround(-.06)
      && p.getY(i+48)===Math.fround(.045)) {
      const {arm,sign}=sides[joint===left?0:1];
      const x=p.getX(trunk+(sign<0?12:4))-.049*sign;
      caps.push({upper:arm[0],start:i,seat:new T.Vector3(x,.406,-.006),sign});
      i+=59;
    }
  }
  if(caps.length!==2)throw Error('Unknown shoulder pattern');
  const anchor=new T.Vector3(),up=new T.Vector3(0,1,0),end=up.clone(),u=up.clone(),v=up.clone();
  const along=up.clone(),across=up.clone(),center=up.clone(),point=up.clone(),q=new T.Quaternion();
  const turn=q.clone(),part=q.clone(),lift=up.clone();
  const cut=Array.from({length:12},(_,i)=>[Math.sin(i*Math.PI/6),Math.cos(i*Math.PI/6)]);
  // Distance along the panel, turn, two radii, angular ease, rise and
  // inner fold. Ease the turn where the elbow draws across the body.
  const rings=[
    [.26,.21,.058,.063,.08,.002,.03],
    [.51,.46,.055,.061,.155,.006,.13],
    [.76,.725,.045,.054,.245,.008,.10],
    [1,1,.024,.029,.265,0,0]
  ];
  return ()=>{
    for(const {upper,start,seat,sign} of caps) {
      q.copy(upper.quaternion).invert();
      // Both joints have absolute transforms. Express the shirt socket
      // and collar line in the arm frame before bending the pattern.
      anchor.copy(seat).multiply(chest.scale).applyQuaternion(chest.quaternion)
        .add(chest.position).sub(upper.position).applyQuaternion(q).divide(upper.scale);
      end.set(-sign,0,0).applyQuaternion(chest.quaternion).applyQuaternion(q).normalize();
      turn.setFromUnitVectors(up,end);
      const close=T.MathUtils.smoothstep(-end.y,.08,.48);
      lift.copy(up).applyQuaternion(chest.quaternion).applyQuaternion(q);
      lift.multiplyScalar(.44 + .56*T.MathUtils.smoothstep(1-lift.y,.12,1.03));
      for(let j=0;j<4;j++) {
        const [t,bend,rx,rz,slack,rise,fold]=rings[j];
        part.identity().slerp(turn,bend-slack*close);
        // A quadratic from the unchanged upper arm through the joint
        // to the chest. The crest rises gently as the elbow lifts.
        center.copy(anchor).multiplyScalar(t*t);
        center.y-=.06*(1-t)*(1-t);
        center.addScaledVector(lift,rise);
        for(let i=0;i<12;i++) {
          const [sin,cos]=cut[i];
          const k=start+12*(j+1)+i;
          // Let the inner fabric compress as the outside raises the
          // shoulder. Even with the tea pitcher across the chest the
          // inner rings must stay in order.
          const crease=fold*close*Math.max(0,sin*end.x+cos*end.z);
          point.set(rx*sin,0,rz*cos).multiplyScalar(1-crease).applyQuaternion(part).add(center);
          p.setXYZ(k,point.x,point.y,point.z);
        }
      }
      for(let j=1;j<=4;j++) for(let i=0;i<12;i++) {
        const k=start+12*j+i;
        across.fromBufferAttribute(p,k+(i===11?-11:1)).sub(v.fromBufferAttribute(p,k+(i===0?11:-1)));
        along.fromBufferAttribute(p,j===4?k:k+12).sub(v.fromBufferAttribute(p,k-12));
        u.crossVectors(across,along).normalize();
        normal.setXYZ(k,u.x,u.y,u.z);
      }
    }
    normal.needsUpdate=p.needsUpdate=true;
  };
}
