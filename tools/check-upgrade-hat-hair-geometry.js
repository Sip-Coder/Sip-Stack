// Run inside the studio via Playwright. Only range IDs come from the
// construction hook. All distances use posed triangle soup, including
// the rippled brim, cap piping and the separately tracked toque.
async tier=>{
  const T=await import('three');
  const {hairTier}=await import('../upgrades/hair-fibre.js');
  if(hairTier()!==(tier==='mid'?'high':tier))throw Error('wrong pointer tier');
  const V=T.Vector3,box=()=>new T.Box3(),ray=new T.Ray(),hit=new V();
  const axes=['x','y','z'];
  function tree(tris){
    const bounds=box();
    for(const t of tris)bounds.union(t.bounds);
    if(tris.length<10)return {bounds,tris};
    const ext=bounds.getSize(new V()).toArray();
    const key=axes[ext.indexOf(Math.max(...ext))];
    tris.sort((a,b)=>a.middle[key]-b.middle[key]);
    const mid=tris.length>>1;
    return {bounds,left:tree(tris.slice(0,mid)),right:tree(tris.slice(mid))};
  }
  const edgeBox=box();
  function intersects(node,len){
    if(!node.bounds.intersectsBox(edgeBox))return false;
    if(!node.tris)return intersects(node.left,len)||intersects(node.right,len);
    for(const {a,b,c,bounds} of node.tris){
      if(!bounds.intersectsBox(edgeBox))continue;
      if(ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<=len+1e-8)return true;
    }
    return false;
  }
  function crosses(node,a,b){
    edgeBox.makeEmpty().expandByPoint(a).expandByPoint(b);
    ray.origin.copy(a);
    ray.direction.subVectors(b,a);
    const len=ray.direction.length();
    if(len<1e-9)return false;
    ray.direction.divideScalar(len);
    return intersects(node,len);
  }
  function inspect(root,id){
    const hat=[],grooms=[];
    let frame=new T.Matrix4();
    function collect(mesh,accept,cloth=false){
      const geometry=mesh.geometry,p=geometry.attributes.position,idx=geometry.index;
      const vertices=new Map(),edges=new Set();
      const transform=frame.clone().multiply(mesh.matrixWorld);
      for(let k=0;k<p.count;k++)if(accept(k)){
        vertices.set(k,mesh.getVertexPosition(k,new V()).applyMatrix4(transform));
      }
      if(!vertices.size)throw Error(id+' empty '+mesh.name);
      const index=k=>idx?idx.getX(k):k;
      for(let j=0;j<(idx?.count??p.count);j+=3){
        const i=index(j),k=index(j+1),l=index(j+2);
        const a=vertices.get(i),b=vertices.get(k),c=vertices.get(l);
        if(!a||!b||!c)continue;
        if(cloth){
          const bounds=box().setFromPoints([a,b,c]);
          hat.push({a,b,c,bounds,middle:bounds.getCenter(new V())});
        }else{
          edges.add(Math.min(i,k)*p.count+Math.max(i,k));
          edges.add(Math.min(k,l)*p.count+Math.max(k,l));
          edges.add(Math.min(l,i)*p.count+Math.max(l,i));
        }
      }
      if(!cloth)grooms.push({vertices,edges,count:p.count,name:mesh.name});
    }
    const all=()=>true;
    if(id.startsWith('cast-')){
      const hair=root.getObjectByName('Swept hair'),head=hair.parent;
      frame.copy(head.matrixWorld).invert();
      const body=root.getObjectByName('Worker LOD 0');
      if(id==='cast-pier-hand'){
        const cap=head.children.find(o=>o.isMesh&&!o.name&&o.geometry.attributes.position.count>500);
        collect(cap,all,true);
      }else{
        const {tissue,position}=body.geometry.attributes;
        collect(body,k=>tissue.getX(k)===1&&position.getY(k)>1.70,true);
      }
      collect(hair,all);
      collect(root.getObjectByName('Hair wisps'),all);
    }else if(id.startsWith('shots-')){
      const {skinIndex,position,finishMask}=root.geometry.attributes;
      const head=root.userData.equipPanels.y;
      frame.copy(root.skeleton.bones[head].matrixWorld).invert();
      const start=root.userData.audit.hat.from/3;
      let end=start;
      while(end<position.count&&skinIndex.getX(end)===head&&finishMask.getY(end)<.9)end++;
      collect(root,k=>k>=start&&k<end,true);
      const tape=root.getObjectByName("Cap binding");
      if(tape)collect(tape,all,true);
      collect(root,k=>skinIndex.getX(k)===head&&finishMask.getY(k)>.9);
      const strands=root.getObjectByName('Combed strands');
      if(strands)collect(strands,all);
    }else{
      let body;
      root.traverse(o=>{if(o.userData.audit)body=o});
      const {hair,hat}=body.userData.audit;
      const p=body.geometry.attributes.position,idx=body.geometry.index;
      const stride=Math.max(idx.getX(1),idx.getX(2));
      const row=stride*(stride===72?24:30),i=row+Math.round(stride/4);
      const pt=k=>new V().fromBufferAttribute(p,k);
      const origin=pt(i).lerp(pt(i+stride/2),.5);
      const x=pt(i+stride/2).sub(pt(i)).normalize();
      const y=origin.clone().sub(pt(row)).cross(x).normalize();
      frame.multiplyMatrices(body.matrixWorld,new T.Matrix4().makeBasis(x,y,x.clone().cross(y)).setPosition(origin)).invert();
      const range=g=>k=>k*3>=g.from&&k*3<g.to;
      if(hat.isMesh)collect(hat,all,true);
      else collect(body,range(hat),true);
      collect(body,range(hair));
      const fibres=body.getObjectByName('Swept fibres');
      if(fibres)collect(fibres,all);
    }
    const back=root.getObjectByName('Brim locks');
    if(back)collect(back,all);
    if(hat.length<20)throw Error('missing crown '+id);
    const bvh=tree(hat),bounds=bvh.bounds,center=bounds.getCenter(new V());
    // Every section is open below its brim. Above it, test from an
    // interior point towards each vertex. The first hit is the inner
    // wall. Also test actual edges independently of endpoint classification.
    let vertices=0,edges=0,outside=0,crossings=0,example;
    const axis=center.clone();
    for(const g of grooms){
      for(const [k,v] of g.vertices){
        vertices++;
        if(v.y<bounds.min.y)continue;
        axis.y=v.y;
        if(v.y>bounds.max.y||crosses(bvh,axis,v)){
          outside++;
          example??=[g.name,k,...v.toArray()];
        }
      }
      for(const code of g.edges){
        const a=g.vertices.get(Math.floor(code/g.count)),b=g.vertices.get(code%g.count);
        edges++;
        if(Math.max(a.y,b.y)<bounds.min.y)continue;
        if(crosses(bvh,a,b)){
          crossings++;
          example??=[g.name,'edge',...a.toArray()];
        }
      }
    }
    if(!edges||!vertices)throw Error('missing groom '+id);
    return {vertices,edges,triangles:hat.length,outside,crossings,example};
  }
  window.checkFit=(root,id)=>{
    for(const t of [0,.67,.75,1.5]){
      root.userData.animate(t,0);
      root.updateMatrixWorld(true);
      const result=inspect(root,id);
      root.traverse(o=>{if(o.userData.uncoveredCount)result.uncovered=o.userData.uncoveredCount;});
      console.log(JSON.stringify({tier,id,t,...result}));
    }
  };
}
