// Build fittings in the same frame as the annotation anchors. Batch by
// surface so adding teeth or a basket weave costs no extra draw per strand.
export function refineAssembly(T,model,station){
  if(!station.detail)return ()=>{};
  const {root,partRoot=root}=model;
  let parent=partRoot;
  const batches=new Map(),meshes=[];
  const axis=new T.Vector3(0,1,0),color=new T.Color();
  const finish=kind=>hex=>({kind,hex});
  const point=a=>new T.Vector3(...a);
  function mesh(g,x,y,z,c,yaw=0,pitch=0,roll=0){
    const {kind='satin',hex=c}=c;
    const id=parent.id+'-'+kind;
    if(!batches.has(id))batches.set(id,{parent,tag:kind,p:[],n:[],uv:[],rgb:[],index:[]});
    const b=batches.get(id),start=b.p.length/3;
    if(yaw||pitch||roll)g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')));
    if(!g.attributes.normal)g.computeVertexNormals();
    const {position:p,normal:n,uv}=g.attributes;
    color.setHex(hex);
    for(let i=0;i<p.count;i++){
      b.p.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
      b.n.push(n.getX(i),n.getY(i),n.getZ(i));
      b.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);
      b.rgb.push(color.r,color.g,color.b);
    }
    for(let i=0;i<(g.index?.count??p.count);i++)b.index.push(start+(g.index?g.index.getX(i):i));
    g.dispose();
  }
  station.detail({
    T,model,root,partRoot,mesh,mount(group){parent=group},metal:finish('steel'),wood:finish('wood'),glass:finish('glass'),
    box:(x,y,z,w,h,d,c,...rot)=>mesh(new T.BoxGeometry(w,h,d),x,y,z,c,...rot),
    tube:(x,y,z,r,h,c,n=24)=>mesh(new T.CylinderGeometry(r,r,h,n),x,y,z,c),
    disc:(x,y,z,r,h,c,n=24)=>mesh(new T.CylinderGeometry(r,r,h,n),x,y,z,c,0,Math.PI/2),
    ball:(x,y,z,a,b,d,c,n=12,...rot)=>mesh(new T.SphereGeometry(1,n,Math.max(5,Math.ceil(n*.6))).scale(a,b,d),x,y,z,c,...rot),
    rod(a,b,r,c,n=10){
      const u=point(a),v=point(b),length=u.distanceTo(v);
      if(length<1e-8)return;
      const mid=u.clone().lerp(v,.5),q=new T.Quaternion().setFromUnitVectors(axis,v.sub(u).normalize());
      mesh(new T.CylinderGeometry(r,r,length,n).applyQuaternion(q),mid.x,mid.y,mid.z,c);
    },
    ring(x,y,z,r,wire,c,plane='y',n=32,sides=6){
      mesh(new T.TorusGeometry(r,wire,sides,n),x,y,z,c,plane==='x'?Math.PI/2:0,plane==='y'?Math.PI/2:0);
    },
    pipe(path,r,c,segments=24,sides=8){
      const curve=new T.CatmullRomCurve3(path.map(point));
      mesh(new T.TubeGeometry(curve,segments,r,sides),0,0,0,c);
    },
    lathe(x,y,z,profile,c,n=32,...rot){
      mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),x,y,z,c,...rot);
    }
  });
  for(const b of batches.values()){
    const {tag}=b;
    const g=new T.BufferGeometry();
    for(const [name,data,size] of [['position',b.p,3],['normal',b.n,3],['color',b.rgb,3],['uv',b.uv,2]]){
      g.setAttribute(name,new T.Float32BufferAttribute(data,size));
    }
    g.setIndex(b.index);
    const glass=tag==='glass';
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:glass?.16:.49,metalness:tag==='steel'?.89:0,
      transparent:glass,depthWrite:!glass,opacity:glass?.32:1,side:T.DoubleSide});
    m.userData.surfaceFinish=tag;
    const part=new T.Mesh(g,m);
    part.name='Atlas fittings · '+tag;
    b.parent.add(part);
    meshes.push(part);
  }
  return ()=>{
    const maps=new Set();
    for(const part of meshes){
      part.removeFromParent();
      part.geometry.dispose();
      for(const value of Object.values(part.material))if(value?.isTexture)maps.add(value);
      part.material.dispose();
    }
    for(const map of maps)map.dispose();
  };
}
