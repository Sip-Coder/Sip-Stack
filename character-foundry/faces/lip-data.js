// Only exterior lip patches. No skin, neck, interior display strips or
// materials. Bake in mesh-local metres and preserve original face indices.
(root,index)=>{
  const parts=[];
  root.traverse(m=>{
    const g=m.geometry, uv=g?.attributes.oral;
    if(!uv)return;
    for(const layer of [2,3]){
      const base=[],contact=[],faces=[],map=new Map();
      const correction=g.morphAttributes.position.at(-1);
      const point=(p,i)=>[p.getX(i),p.getY(i),p.getZ(i)];
      for(let i=0;i<uv.count;i++){
        if(uv.getZ(i)!==layer)continue;
        map.set(i,base.length);
        base.push(point(g.attributes.position,i));
        contact.push(point(correction,i));
      }
      if(!base.length)continue;
      for(let j=0;j<g.index.count;j+=3){
        const face=[0,1,2].map(k=>map.get(g.index.getX(j+k)));
        if(face.every(i=>i!==undefined))faces.push(face);
      }
      parts.push({layer,base,contact,faces});
    }
  });
  if(parts.length!==2 || parts.some(p=>p.base.length!==(index?210:231) || !p.faces.length))
    throw Error('Unexpected oral surface');
  return parts.sort((a,b)=>a.layer-b.layer);
}
