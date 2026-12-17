import {ground} from './world.js';

// Keep geometry in local units and instance repeated shapes by material.
// Detail batches are spatially grouped so the renderer can skip distant work.
export function makeKit(scene,camera,state,nav) {
  const T=THREE, ticks=[], calls=new Map(), primitives=new Map();
  const white=new T.MeshLambertMaterial(), up=new T.Vector3(0,1,0);
  const obj=new T.Object3D(), details=[];
  // Apply a placement once during construction, before spatial batching.
  let placement=null;
  function withTransform(transform,build){
    const previous=placement;
    placement=previous?previous.clone().multiply(transform):transform;
    try{build()}finally{placement=previous}
  }
  function queue(geo,c,local) {
    const matrix=local.clone();
    if(placement)matrix.premultiply(placement);
    const mat=c?.isMaterial?c:white, color=c?.isMaterial?0xffffff:c;
    const a=matrix.elements, size=geo.boundingSphere?.radius??1;
    const span=Math.max(Math.hypot(a[0],a[1],a[2]),Math.hypot(a[4],a[5],a[6]),Math.hypot(a[8],a[9],a[10]))*size;
    const fine=span<.52 && (mat===white || mat.userData.fineDetail);
    const bucket=fine?Math.floor((a[12]+12)/32)+','+Math.floor((a[14]+12)/32):'';
    // Group fine room specimens by storey so a tray of hundreds of grains
    // on the next floor can be discarded in a single frustum test.
    const storey=fine&&nav?.storeyHeight&&mat.userData.fineDetail?Math.floor(a[13]/nav.storeyHeight):'';
    const id=geo.id+'/'+mat.id+'/'+bucket+'/'+storey;
    let g=calls.get(id);
    if(!g) calls.set(id,g={geo,mat,fine,data:[]});
    g.data.push(matrix,color);
  }
  function flush(){
    for(const {geo,mat,data,fine} of calls.values()){
      const n=data.length/2;
      const m=new T.InstancedMesh(geo,mat,n);
      for(let i=0;i<n;i++){
        m.setMatrixAt(i,data[i*2]);
        if(mat===white)m.setColorAt(i,new T.Color(data[i*2+1]));
      }
      m.receiveShadow=true; m.castShadow=!mat.transparent;
      if(n>40 && mat===white) clipInstances(m);
      m.computeBoundingSphere();
      if(fine)details.push(m);
      scene.add(m);
    }
    calls.clear();
  }
  function cached(id,build){
    if(!primitives.has(id)){
      const geo=build();geo.computeBoundingSphere();primitives.set(id,geo);
    }
    return primitives.get(id);
  }
  const cube=cached('cube',()=>new T.BoxGeometry());
  function shape(geo,c,x,y,z,ry,rx,rz,w,h,d) {
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');
    obj.scale.set(w,h,d);obj.updateMatrix();
    queue(geo,c,obj.matrix);
  }
  function mesh(geo,c,x=0,y=0,z=0,ry=0,rx=0,rz=0,scale=1){
    shape(geo,c,x,y,z,ry,rx,rz,scale,scale,scale);
  }
  function box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
    shape(cube,c,x,y,z,ry,rx,rz,w,h,d);
  }
  function cylinder(n,rt=1,rb=1){
    return cached('c'+[n,rt,rb],()=>new T.CylinderGeometry(rt,rb,1,n));
  }
  function cyl(x,y,z,rt,rb,h,c,n=12,rx=0,ry=0,rz=0){
    const r=Math.max(rt,rb);
    if(!r)return;
    const g=cylinder(n,Math.round(rt/r*50)/50,Math.round(rb/r*50)/50);
    shape(g,c,x,y,z,ry,rx,rz,r,h,r);
  }
  function ball(x,y,z,rx,ry,rz,c,n=8) {
    const g=cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(3,Math.ceil(n*.55))));
    shape(g,c,x,y,z,0,0,0,rx,ry,rz);
  }
  function rod(a,b,r,c,n=7){
    const p=new T.Vector3(...a), q=new T.Vector3(...b),axis=q.clone().sub(p);
    obj.position.lerpVectors(p,q,.5);
    obj.scale.set(r,axis.length(),r);
    obj.quaternion.setFromUnitVectors(up,axis.normalize());
    obj.updateMatrix();
    const stem=cached('rod'+n,()=>new T.CylinderGeometry(1,1,1,n,1,true));
    queue(stem,c,obj.matrix);
  }
  // Compact static instance buffers only when the view changes. A margin
  // outside the frustum keeps nearby offscreen shadow casters in the pass.
  const clips=[],frustum=new T.Frustum(),vp=new T.Matrix4(),lastVP=new T.Matrix4();
  let prevLight=false;
  function clipInstances(m){
    m.geometry.computeBoundingSphere();
    const centers=[],matrix=new T.Matrix4();
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,matrix);
      centers.push(m.geometry.boundingSphere.clone().applyMatrix4(matrix));
    }
    clips.push({m,centers,matrices:m.instanceMatrix.array.slice(),colors:m.instanceColor.array.slice()});
  }
  function frame(t,dt){
    const light=state.quality==='light';
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(light!==prevLight||!lastVP.equals(vp)){
      lastVP.copy(vp);prevLight=light;frustum.setFromProjectionMatrix(vp);
      for(const {m,centers,matrices,colors} of clips){
        let n=0;
        for(let i=0;i<centers.length;i++){
          const b=centers[i],d=camera.position.distanceToSquared(b.center);
          if(d>(light?24000:70000)*b.radius*b.radius || d>(light?0:576)&&!frustum.intersectsSphere(b))continue;
          for(let a=0;a<16;a++)m.instanceMatrix.array[n*16+a]=matrices[16*i+a];
          for(let a=0;a<3;a++)m.instanceColor.array[n*3+a]=colors[3*i+a];
          n++;
        }
        m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
      }
    }
    for(const o of details){
      const s=o.boundingSphere;
      o.visible=camera.position.distanceTo(s.center)<s.radius+(light?32:48);
    }
    for(const fn of ticks)fn(t,dt);
  }
  return {THREE,scene,camera,state,...nav,ground,box,cyl,ball,rod,mesh,withTransform,flush,frame,tick:fn=>ticks.push(fn)};
}
