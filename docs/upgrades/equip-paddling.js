import * as T from 'three';
const {PI,sin,cos}=Math;

// Webbed feet under the breast. Each ankle opens its three forward digits
// for the drive, then folds the web during its feathered return.
function paddle(body,side){
  const leg=new T.Group();
  leg.position.set(side*.048,.006,-.064);
  const shank=new T.Mesh(new T.CylinderGeometry(.012,.008,.077,10),
    new T.MeshStandardMaterial({color:0xb36f48,roughness:.7}));
  shank.position.y=-.038;
  leg.add(shank);
  const geo=new T.BufferGeometry(), color=[], indices=[];
  for(let i=0;i<=8;i++){
    for(let j=0;j<=16;j++){
      const rib=Math.cos(PI*j/4)**18;
      color.push(.42+.13*rib,.165+.071*rib,.076+.029*rib);
      if(i&&j){
        const k=i*17+j;
        indices.push(k-18,k-1,k,k-18,k,k-17);
      }
    }
  }
  const p=new T.Float32BufferAttribute(color.length,3);
  geo.setAttribute('position',p);
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setAttribute('astraSurface',new T.Uint8BufferAttribute(new Uint8Array(p.count).fill(4),1));
  geo.setIndex(indices);
  const web=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  web.position.y=-.073;
  web.name='Webbing';web.frustumCulled=false;
  leg.add(web);body.add(leg);
  return phase=>{
    const u=phase+(side===1?PI:0);
    leg.rotation.x=.18-.64*cos(u);
    leg.rotation.z=side*(.15+.12*sin(u));
    const open=T.MathUtils.smoothstep(sin(u),-.68,.7);
    web.rotation.x=.86+.61*open+.18*cos(u);
    for(let i=0;i<=8;i++)for(let j=0;j<=16;j++){
      const a=j/8-1,t=i/8;
      const length=.071-.021*a*a-.008*sin(PI*j/8)**2;
      p.setXYZ(i*17+j,a*(.008+t*(.01+.02*open)),.003*cos(PI*j/4)*t,t*length);
    }
    p.needsUpdate=true;geo.computeVertexNormals();
  };
}

// The water plane remains level through the bird's pitch and roll. Only
// show a small wake, with a second ripple at the actual submerged bill.
function wake(root,shape) {
  const segments=72;
  const g=new T.RingGeometry(.973,1,segments);
  const ripple=new T.Mesh(g,new T.MeshBasicMaterial({
    color:0x91d7d4,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.22
  }));
  ripple.name='Wake';
  root.add(ripple);
  const plane=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2);
  return (x,z,size,opacity)=>{
    ripple.quaternion.copy(root.quaternion).invert();
    ripple.position.set(x,0,z).applyQuaternion(ripple.quaternion);
    ripple.quaternion.multiply(plane);
    ripple.scale.set(size*shape,size,1);
    ripple.material.opacity=opacity;
  };
}

function waterline(root,scale){
  const g=new T.RingGeometry(.001,1,64,10);
  const p=g.attributes.position, tint=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), distance=Math.hypot(x,y);
    const strength=1-T.MathUtils.smoothstep(distance,.45,1);
    tint.push(.38,.72,.71,strength);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,4));
  const water=new T.Mesh(g,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.26
  }));
  root.add(water);
  water.name='Waterline';
  water.scale.set(scale*.237,scale*.36,1);
  water.renderOrder=-1;
  const plane=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2);
  return ()=>water.quaternion.copy(root.quaternion).invert().multiply(plane);
}

export function paddleStudy(root,id){
  const b=root.skeleton.bones;
  const left=paddle(b[0],-1),right=paddle(b[0],1);
  const bow=wake(root,.64), stern=wake(root,.69), dip=wake(root,1);
  const bill=new T.Vector3(), scale=id===10?.89:1;
  const water=waterline(root,scale);
  return t=>{
    water();
    const phase=t*14+.45*sin(4*t);
    left(phase);right(phase);
    bill.set(0,.228,.304).multiply(b[2].scale).applyQuaternion(b[2].quaternion)
      .add(b[2].position).applyQuaternion(root.quaternion);
    const feeding=1-T.MathUtils.smoothstep(bill.y,-.03,.017);
    bow(0,-.018*scale,(.187+.006*cos(2*phase))*scale,.31);
    stern(0,-.05*scale,(.224+.009*sin(2*phase))*scale,.18);
    dip(bill.x,bill.z,(.058+.018*sin(phase))*scale,.29*feeding);
  };
}
