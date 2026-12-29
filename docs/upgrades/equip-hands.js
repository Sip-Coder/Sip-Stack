import * as T from 'three';

// The exported digits are two open pentagonal tubes with independently
// animated pivots. Sweep a continuous pad through their recorded joints,
// so a tight fist does not expose the cut between the two phalanges.
const radial=12;
const finger=[.94,1.07,1,.96,.94,.86,.93,.83,.82,.65,.36,0];
const sleeve=[35,43,45,45.5,45,45.4,44.8,42,36,28];
const circle=Array.from({length:radial},(_,i)=>[Math.cos(i*2*Math.PI/radial),Math.sin(i*2*Math.PI/radial)]);
const local=(v,b)=>v.multiply(b.scale).applyQuaternion(b.quaternion).add(b.position);
const points=n=>Array.from({length:n},()=>new T.Vector3());
const origin=new T.Vector3(), tangent=new T.Vector3(), across=new T.Vector3(), axis=new T.Vector3();

export function handStudy(actor,sides,fingers) {
  const {index,attributes:{position,skinIndex,color}}=actor.geometry;
  const omit=new Set(), updates=[], colors=[], faces=[];
  const geometry=new T.BufferGeometry();
  const polish=new T.Color(0xffc5b4);
  const slots=[];
  function tube(profile,paint,shape,flat=1) {
    const start=colors.length/3;
    const path=points(profile.length), normal=new T.Vector3();
    for(let i=0;i<profile.length;i++) for(let j=0;j<radial;j++) {
      const a=start+i*radial+j, b=start+i*radial+(j+1)%radial;
      const c=paint(i,j);
      colors.push(c.r,c.g,c.b);
      if(i) faces.push(a-radial,b-radial,b,b,a,a-radial);
    }
    updates.push((buffer,normals)=>{
      const size=shape(path,normal);
      for(let i=0;i<path.length;i++) {
        const lo=Math.max(0,i-1),hi=Math.min(path.length-1,i+1);
        tangent.subVectors(path[hi],path[lo]);
        const slope=(profile[lo]-profile[hi])*size/Math.max(.0001,tangent.length());
        tangent.normalize();
        across.crossVectors(tangent,normal).normalize();
        axis.crossVectors(across,tangent);
        const radius=profile[i]*size;
        for(let j=0;j<radial;j++) {
          const [cos,sin]=circle[j], offset=3*(start+i*radial+j);
          origin.copy(path[i]).addScaledVector(axis,radius*cos*flat).addScaledVector(across,radius*sin);
          origin.toArray(buffer,offset);
          if(radius) origin.sub(path[i]).normalize().addScaledVector(tangent,slope).normalize();
          else origin.copy(tangent);
          origin.toArray(normals,offset);
        }
      }
    });
  }
  const center=(start,end,n=5)=>{
    const v=new T.Vector3();
    for (const i of (n===5?[0,1,4,6,8]:[0,1,4,6,8,10])) v.add(new T.Vector3().fromBufferAttribute(position,start+i+(end? (i<2?2:1):0)));
    return v.multiplyScalar(1/n);
  };
  for(const {sign,arm,grip} of sides) {
    const [hand,curl]=grip, thumb=grip.at(-1);
    // Gongfu tea clips give the index finger its own hinge.
    const independent=grip.length===4, n=independent?6:5;
    const first=actor.skeleton.bones.indexOf(hand);
    const vertices=k=>{
      const indices=[];
      for(let i=0;i<skinIndex.count;i++) if(skinIndex.getX(i)===k) indices.push(i);
      return indices;
    };
    const palm=vertices(first), tips=vertices(first+1), opposed=vertices(first+grip.length-1);
    if(independent) tips.push(...vertices(first+2));
    const forearm=vertices(first-2);
    if(palm.length!==88 || tips.length!==16*n || opposed.length!==20) throw Error('Unknown Equip hand');
    const skin=new T.Color().fromBufferAttribute(color,palm[16]);
    const glove=skin.b>skin.r;
    const start=colors.length/3;
    for(const i of [...palm.slice(48),...tips,...opposed]) omit.add(i);
    for(let f=0;f<5;f++) {
      const big=f===4, joint=big?thumb:independent&&f===3?grip[2]:curl;
      const base=big?opposed[0]:tips[4*n*f];
      const root=big?center(base,false):center(palm[48+10*f],false);
      const m=big?5:n;
      const bend=center(base,false,m), middle=center(base,true,m), end=center(base+2*m,true,m);
      const size=big ? .0106 : f===0 ? .0072 : .008;
      tube(finger,(i,j)=>{
        const tint=skin.clone().multiplyScalar([.91,.97,.96,.86,.99,.89,.94,.88,.95,.97,.97,.96][i]);
        if(!glove && i>=7 && i<=9 && (j===0 || j===1 || j===radial-1))
          tint.lerp(polish,.32);
        return tint;
      },(p,n)=>{
        n.set(sign,0,0).applyQuaternion(joint.quaternion);
        local(p[0].copy(root),big?joint:hand);
        local(p[2].copy(bend),joint);
        local(p[6].copy(middle),joint);
        local(p[9].copy(end),joint);
        if(big) {
          p[2].lerp(p[6],.32);
          p[0].lerp(hand.position,.52);
        }
        fingers.flex(hand,sign,f,p,size*joint.scale.y);
        p[1].lerpVectors(p[0],p[2],.58);
        p[3].lerpVectors(p[2],p[6],.14);
        p[4].lerpVectors(p[2],p[6],.45);
        p[5].lerpVectors(p[2],p[6],.83);
        p[7].lerpVectors(p[6],p[9],.24);
        p[8].lerpVectors(p[6],p[9],.69);
        p[10].lerpVectors(p[6],p[9],1.13);
        p[11].lerpVectors(p[6],p[9],1.18);
        return size*joint.scale.y;
      });
    }
    slots.push([start,colors.length/3]);
    // Blend the short forearm's abrupt end under a rounded wrist.
    const lower=arm[1];
    for(const i of palm.slice(40,48))
      position.setXYZ(i,.62*position.getX(i),.058,.68*position.getZ(i));
    for(const i of forearm) if(position.getY(i)<-.27)
      position.setXYZ(i,.68*position.getX(i),-.264,.72*position.getZ(i));
    tube([.025,.029,.028,.027,.026,.022,.015],i=>skin.clone().multiplyScalar(.86+.018*i),(p,n)=>{
      n.set(1,0,0).applyQuaternion(hand.quaternion);
      local(p[0].set(0,-.242,0),lower);
      local(p[2].set(0,-.258,0),lower);
      local(p[4].set(0,.046,0),hand);
      local(p[6].set(0,.021,0),hand);
      p[1].lerpVectors(p[0],p[2],.5);
      p[3].lerpVectors(p[2],p[4],.5);
      p[5].lerpVectors(p[4],p[6],.5);
      return hand.scale.y;
    },.8);
    if(forearm.length===156) {
      const trim=new T.Color().fromBufferAttribute(color,forearm[38]);
      tube(sleeve,(i,j)=>trim.clone().multiplyScalar([.58,.84,.91,.86,.62,1.1,.84,.8,.6,.34][i]*(1+.06*(j%2))),
        (p,n)=>{
          n.set(1,0,0).applyQuaternion(lower.quaternion);
          for (let i=0;i<p.length;i++) local(p[i].set(0,-.001*[211,216,220,228,230,231,236,239,240,237][i],0),lower);
          return .001*lower.scale.x;
        });
    }
  }
  for(let i=0;i<index.count;i+=3) if(omit.has(index.getX(i))) {
    index.setX(i+1,index.getX(i));
    index.setX(i+2,index.getX(i));
  }
  const positions=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage);
  const normals=positions.clone();
  geometry.setAttribute('normal',normals);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(faces);
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.61,side:T.DoubleSide}));
  mesh.frustumCulled=false;
  mesh.name='Fingertips';
  mesh.userData.digits=slots;
  actor.add(mesh);
  return ()=>{
    for(const update of updates) update(positions.array,normals.array);
    positions.needsUpdate=true;
    normals.needsUpdate=true;
    return mesh;
  };
}
