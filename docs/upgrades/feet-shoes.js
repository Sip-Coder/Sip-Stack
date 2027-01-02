import * as T from 'three';

// Studio only. All ranges come from named footwear groups or bone indices.
// Work in the local units of each last. y never decides group membership.
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const bell=x=>Math.exp(-x*x);

function last(V,indices,side,target,locked=false) {
  let back=Infinity,front=-Infinity,left=Infinity,right=-Infinity,floor=Infinity;
  for(const i of indices) {
    back=Math.min(back,V[i+2]); front=Math.max(front,V[i+2]);
    left=Math.min(left,V[i]); right=Math.max(right,V[i]);
    floor=Math.min(floor,V[i+1]);
  }
  const length=front-back, width=right-left;
  if(!(length>0 && width>0))return;
  const centre=(left+right)/2;
  const gain=target ? Math.min(1.08,Math.max(.92,target/length)) : 1;
  for(const i of indices) {
    const u=(V[i+2]-back)/length, h=(V[i+1]-floor)/length;
    const inside=side*(centre-V[i])*2/width;
    const arch=bell((u-.44)/.135)*ease(inside+.2);
    const ankle=bell((u-.29)/.16)*bell((h-.33-.045*inside)/.075);
    const achilles=bell((u-.13)/.12)*ease((h-.22)/.25);
    const toe=ease((u-.68)/.32);
    V[i]+=(V[i]-centre)*(.045*ankle-.07*achilles-.05*arch+.025*toe);
    // Keep the calibrated heel and toe profile used by the ISG solver.
    if(locked && (u<.22||u>.65))continue;
    V[i+1]+=length*(.022*arch*(1-ease(h/.22))+.012*toe*bell((h-.15)/.065));
    // Preserve the heel seat. Round off the outside of the toe box.
    V[i+2]+=length*((gain-1)*ease((u-.27)/.73)-.036*toe*ease(.44-inside));
  }
}

// The tour solver stores bind coordinates in cm and writes a fresh posed
// buffer in metres. Use two coplanar outsole samples to recover its pitch.
export function tourShoes(node,m) {
  const {V}=m, stature=node.userData.proportionFit?.stature;
  const shoes=[];
  for(const g of m.groups) if(g.shoe) {
    const ids=Array.from({length:(g.to-g.from)/3},(_,j)=>g.from+3*j);
    last(V,ids,g.side,stature && .15*stature,!stature);
    let heel,tip;
    for(const i of ids) if(V[i+1]<.001) {
      if(heel==null||V[i+2]<V[heel+2])heel=i;
      if(tip==null||V[i+2]>V[tip+2])tip=i;
    }
    if(heel==null||heel===tip)continue;
    const span=V[tip+2]-V[heel+2];
    shoes.push({ids,heel,tip,span});
  }
  node.userData.rollShoes=()=>{
    const P=node.geometry.attributes.position.array;
    for(const {ids,heel,tip,span} of shoes) {
      const lift=P[heel+1]-P[tip+1];
      if(lift<=0)continue;
      const sn=clamp(lift*100/span),cs=Math.sqrt(1-sn*sn);
      const release=ease(sn/.12)*(1-ease((P[tip+1]-.003)/.035));
      if(!release)continue;
      let y=Infinity;
      for(const i of ids)y=Math.min(y,P[i+1]);
      let low=Infinity;
      const z=P[tip+2];
      // Rotate the forefoot back around the planted distal contact.
      // Feather the correction through the vamp and leave the cuff alone.
      for(const i of ids) {
        const u=1+(V[i+2]-V[tip+2])/span;
        const f=release*ease((u-.34)/.36);

        const dy=P[i+1]-y,dz=P[i+2]-z;
        P[i+1]=Math.max(y,P[i+1]+f*((cs-1)*dy+sn*dz));
        P[i+2]+=f*((cs-1)*dz-sn*dy);
        low=Math.min(low,P[i+1]);
      }
      for(const i of ids)P[i+1]+=y-low;
    }
  };
}

export function finishShoes(root) {
  const rolls=[];
  root.traverse(n=>{if(n.userData.rollShoes)rolls.push(n.userData.rollShoes)});
  if(!rolls.length)return;
  const pose=root.userData.animate;
  root.userData.animate=(...args)=>{
    pose(...args);
    for(const roll of rolls)roll();
  };
}

export function staffShoes(root) {
  const {position,skinIndex}=root.geometry.attributes;
  const {z,w}=root.userData.equipPanels;
  const rolls=[];
  for(const joint of [z-1,w-1]) {
    const ids=[];
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===joint)ids.push(i*3);
    const bone=root.skeleton.bones[joint];
    // Include toe rounding in the final fitted length. Keep the heel fixed.
    const target=.154*root.userData.equipStature/bone.scale.z;
    last(position.array,ids,Math.sign(bone.position.x),target);
    if(!ids.length)continue;
    const P=position.array;
    const back=Math.min(...ids.map(i=>P[i+2])),tip=Math.max(...ids.map(i=>P[i+2]));
    if(tip>back)for(const i of ids)P[i+2]=back+(P[i+2]-back)*target/(tip-back);
    const rest=ids.map(i=>[P[i+1],P[i+2]]);
    const front=Math.max(...rest.map(v=>v[1])),heel=Math.min(...rest.map(v=>v[1]));
    const floor=Math.min(...rest.map(v=>v[0]));
    const axis=new T.Vector3();
    // Packed shoes live in the ankle's local coordinates. Reconstruct
    // from the fitted rest pose after every absolute animation sample.
    rolls.push(()=>{
      axis.set(0,0,1).applyQuaternion(bone.quaternion);
      const sn=clamp(-axis.y),cs=Math.sqrt(1-sn*sn);
      // A pitched ankle also occurs in free swing. Measure the unbent
      // sole in the flat Equip skeleton's model space (floor y = 0).
      // Never feed the last frame's flex back into the contact decision.
      let clearance=Infinity;
      if(sn>0){
        bone.updateMatrix();
        const m=bone.matrix.elements;
        for(let j=0;j<ids.length;j++){
          const [y,z]=rest[j];
          clearance=Math.min(clearance,m[1]*P[ids[j]]+m[5]*y+m[9]*z+m[13]);
        }
      }
      const load=ease(sn/.15)*(1-ease((clearance-.003)/.017));
      for(let j=0;j<ids.length;j++) {
        const i=ids[j],[y,z]=rest[j];
        const f=load*ease(((z-heel)/(front-heel)-.36)/.34);
        const dy=(y-floor)*bone.scale.y,dz=(z-front)*bone.scale.z;
        P[i+1]=y+f*((cs-1)*dy+sn*dz)/bone.scale.y;
        P[i+2]=z+f*((cs-1)*dz-sn*dy)/bone.scale.z;
      }
    });
  }
  return ()=>{
    for(const roll of rolls)roll();
    position.needsUpdate=true;
  };

}

// Village already skins the distal sole to the toe. Preserve that pivot
// and the sole length calibrated by the existing route solver.
export function villageShoes(worker) {
  const fitted=new WeakSet();
  function fit() {
    for(const tier of worker.tiers)for(const mesh of tier) {
      const {position,skinIndex}=mesh.geometry.attributes;
      if(!skinIndex||fitted.has(position))continue;
      fitted.add(position);
      for(const {s,ankle,toe} of worker.rig.sides) {
        const ids=[];
        for(let i=0;i<position.count;i++) {
          const bone=skinIndex.getX(i);
          if(bone===ankle||bone===toe)ids.push(3*i);
        }
        last(position.array,ids,s);
      }
      position.needsUpdate=true;
    }
  }
  fit();
  const select=worker.setLOD?.bind(worker);
  if(select)worker.setLOD=(...args)=>{select(...args);fit()};
}

// The scanned skin is a separate skinned mesh, rigidly weighted to the
// ankle. Fit in its bind frame so the same clearance holds at every pitch.
function fitFootSkin(rig,foot,side,front,sole) {
  const skin=rig.root.getObjectByName(side===1?'Left foot skin':'Right foot skin');
  if(!skin)return;
  const bone=skin.skeleton.bones.indexOf(foot);
  const local=skin.skeleton.boneInverses[bone].clone().multiply(skin.bindMatrix);
  const bind=local.clone().invert(),v=new T.Vector3();
  const g=skin.geometry=skin.geometry.clone(),p=g.attributes.position;
  let tip=0;
  for(let i=0;i<p.count;i++)tip=Math.max(tip,v.fromBufferAttribute(p,i).applyMatrix4(local).z);
  // Preserve the ankle and heel. Leave room for the curved toe cap,
  // side wall and raised insole around the ball.
  const scale=Math.min(1,(front-.012)/tip);
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(local);
    const fore=ease(v.z/.045),low=ease(-v.y/.032);
    v.z*=1-(1-scale)*ease(v.z/.035);
    v.x*=1-.32*Math.max(fore,low);
    v.y=Math.max(sole+.009,v.y);
    v.applyMatrix4(bind);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
}

// Fit the entire sneaker in ankle space before the controller measures
// its tread. Scale along the foot axis about the ankle so laces, trim and
// sole keep the same registration without moving the joint.
export function trainers(rig) {
  for(const side of [1,-1]) {
    const foot=side===1?rig.footL:rig.footR;
    const shoe=foot.children.find(n=>rig.name==='roma' ? n.name.startsWith('Roma foot') : n.isGroup);
    if(!shoe)continue;
    foot.updateWorldMatrix(true,true);
    const local=foot.matrixWorld.clone().invert(),parts=[],V=[],v=new T.Vector3();
    shoe.traverse(n=>{
      if(!n.isMesh)return;
      const map=local.clone().multiply(n.matrixWorld);
      // Several pieces share primitives with the original costume.
      n.geometry=n.geometry.clone();
      const p=n.geometry.attributes.position;
      parts.push({geometry:n.geometry,p,from:V.length,inverse:map.clone().invert()});
      for(let i=0;i<p.count;i++) {
        v.fromBufferAttribute(p,i).applyMatrix4(map);
        V.push(v.x,v.y,v.z);
      }
    });
    let heel=Infinity,toe=-Infinity;
    for(let i=2;i<V.length;i+=3){
      heel=Math.min(heel,V[i]);
      toe=Math.max(toe,V[i]);
    }
    // Hero geometry is normalized by standing height. Allow 5 mm of
    // outer shoe per metre of stature beyond the 15% foot target.
    // Anchor the heel counter so roll support transfers at the same point.
    const source=V.slice(),lengthScale=Math.min(1,.155/(toe-heel));
    let sole=Infinity;
    for(let i=1;i<V.length;i+=3)sole=Math.min(sole,V[i]);
    fitFootSkin(rig,foot,side,heel+(toe-heel)*lengthScale,sole);
    last(V,Array.from({length:V.length/3},(_,i)=>3*i),side);
    for(const {geometry,p,from,inverse} of parts) {
      for(let i=0;i<p.count;i++) {
        const j=from+3*i;
        v.set(V[j],V[j+1],heel+(source[j+2]-heel)*lengthScale).applyMatrix4(inverse);
        p.setXYZ(i,v.x,v.y,v.z);
      }
      p.needsUpdate=true;
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    }
  }
}

// The estate streams triangle packets, including the boots. Recognise
// the dedicated outsole material and verify both 16-panel rings before
// touching a packet. Belt, apron and boot share a leather surface label.
const rubber=new T.Color(0x281f1b);
function estateRoll({attributes,drawRange}) {
  const {position:p,color:c,astraSurface:surface}=attributes;
  if(!surface)return;
  const sole=i=>surface.getX(i)===2 && Math.abs(c.getX(i)-rubber.r)<1e-6 &&
    Math.abs(c.getY(i)-rubber.g)<1e-6 && Math.abs(c.getZ(i)-rubber.b)<1e-6;
  // Five loft strips, then underside triangles, welt and wax stitches.
  const strip=16*6, trim=3+12*(6+4), count=5*strip+16*trim;
  const toe=new T.Vector3(),axis=new T.Vector3(),v=new T.Vector3();
  for(let i=0;i+count<=Math.min(p.count,drawRange.count);i+=3) {
    if(!sole(i)||sole(i+strip)||!sole(i+strip-1))continue;
    let valid=true;
    for(let k=0;k<16;k++)if(!sole(i+6*k)||!sole(i+5*strip+trim*k))valid=false;
    if(!valid)continue;
    toe.fromBufferAttribute(p,i);
    axis.fromBufferAttribute(p,i+strip/2).sub(toe);
    if(Math.abs(axis.length()-.264)>.0001)continue;
    axis.normalize();
    const lift=axis.y,cs=Math.sqrt(1-lift*lift);
    if(lift>.001) {
      axis.y=0;
      axis.normalize();
      for(let j=i;j<i+count;j++) {
        v.fromBufferAttribute(p,j).sub(toe);
        const z=v.dot(axis),y=v.y;
        const f=ease(lift/.14)*ease((.14-z)/.062);
        v.addScaledVector(axis,f*((cs-1)*z+lift*y));
        v.y+=f*((cs-1)*y-lift*z);
        v.add(toe);
        p.setXYZ(j,v.x,v.y,v.z);
      }
    }
    i+=count-3;
  }
}

export function estateShoes(root) {
  const sample=root.userData.animate;
  root.userData.animate=time=>{
    sample(time);
    for(const n of root.children)if(n.isMesh&&n.visible)estateRoll(n.geometry);
  };
}
