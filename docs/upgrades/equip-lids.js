import * as T from 'three';

const {lerp,smoothstep}=T.MathUtils;

// Sample the refined cheek and brow once in head coordinates. The orbital
// margin has to land on the individual's facial surface, even in profile.
export function faceAt(face,minY=.108,maxY=.151) {
  const {position:p,normal:n,color:c}=face.attributes,triangles=[];
  const point=i=>new T.Vector3().fromBufferAttribute(p,i);
  for(let j=0;j<face.index.count;j+=3) {
    const ids=[0,1,2].map(k=>face.index.getX(j+k));
    if(ids.every(i=>p.getZ(i)<.05) || ids.every(i=>p.getY(i)<minY)
        || ids.every(i=>p.getY(i)>maxY)) continue;
    triangles.push({ids,triangle:new T.Triangle(...ids.map(point))});
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1));
  const hit=new T.Vector3(),bary=new T.Vector3(),temp=new T.Vector3();
  return (x,y)=>{
    ray.origin.set(x,y,.2);
    const color=new T.Vector3(),normal=new T.Vector3();
    for (const {triangle,ids} of triangles) {
      if(!ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit))continue;
      triangle.getBarycoord(hit,bary);
      for(const [i,id] of ids.entries()) {
        color.addScaledVector(temp.fromBufferAttribute(c,id),bary.getComponent(i));
        normal.addScaledVector(temp.fromBufferAttribute(n,id),bary.getComponent(i));
      }
      return {z:hit.z,color,normal:normal.normalize()};
    }
    throw Error('Missing facial skin');
  };
}

// Cross sections run from the tear film to the orbital margin. The first
// two points roll forward from below the corneal surface. The upper tarsal
// fold unrolls as the eye shuts, while the lower cushion follows the cheek.
const upper=[
  // distance, depth above straight section (mm), local pigment
  [0,-.17,.36],[.018,.18,.29],[.048,.43,.61],[.133,.68,.93],
  [.24,.64,.94],[.325,.29,.77],[.365,.16,.62],[.414,.27,.81],
  [.51,.38,.96],[.68,.20,1],[.85,.04,1],[1,-.49,1]
];
const lower=[
  [0,-.17,.68],[.022,.17,.83],[.061,.31,.94],[.16,.35,1],
  [.27,.23,.94],[.366,.11,.91],[.416,.04,.88],[.49,.07,.94],
  [.57,.09,.98],[.72,.03,1],[.86,-.06,1],[1,-.49,1]
];

export function socketSkin(root,lids,lens) {
  const face=root.getObjectByName('Facial contours');
  const at=faceAt(face.geometry);
  const head=root.userData.equipPanels.y;
  const count=lids.length*(upper.length+lower.length);
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  const colors=[],indices=[],bindings=[],weights=[],finish=[],sections=[];
  for(const direction of [1,-1]) {
    const ranks=direction>0?upper:lower;
    for(const [i,{x,start,span,high,low}] of lids.entries()) {
      const u=(i%11-5)/5;
      const y=.13+(direction>0?high:low);
      const end=.13+direction*(.007+.005*span);
      const anchor=at(x,y);
      for(const [j,[t,roll,dye]] of ranks.entries()) {
        const id=sections.length;
        const side=x+.0045*t*u;
        const sample=at(side,lerp(y,end,t));
        const fade=smoothstep(t,.24,.86);
        const shade=lerp(1,dye,.12+.88*smoothstep(span,0,.51));
        const c=sample.color.lerp(anchor.color,.21*(1-t));
        colors.push(c.x*shade,c.y*shade*(1-.07*(1-t)*span),c.z*shade*(1-.09*(1-t)*span));
        bindings.push(head,0,0,0);
        weights.push(1,0,0,0);
        finish.push(255,0,0,0);
        sections.push({id,side,t,end,roll,span,fade,direction,sample,
          rim:start+(direction>0?4:0),corner:1-smoothstep(span,0,.64)});
        if(i%11 && j) {
          const v=id-ranks.length;
          if(direction>0)indices.push(v-1,id-1,id,v-1,id,v);
          else indices.push(v-1,id,id-1,v-1,v,id);
        }
      }
    }
  }
  g.setAttribute('position',pos);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(bindings,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setAttribute('finishMask',new T.Uint8BufferAttribute(finish,4,true));
  g.setAttribute('fabricMask',new T.Uint8BufferAttribute(new Uint8Array(count*2),2,true));
  g.setIndex(indices);
  const mesh=new T.SkinnedMesh(g,face.material);
  mesh.name='Eyelid folds';
  mesh.bind(root.skeleton,root.bindMatrix);
  mesh.frustumCulled=false;
  root.add(mesh);
  const v=new T.Vector3();
  return blink=>{
    for(const {id,side,t,end,roll,span,direction,sample,rim,corner} of sections) {
      const y=lerp(lens.getY(rim),end,t);
      const curve=direction>0 ? lerp(roll,.59*Math.sin(Math.PI*t),blink*smoothstep(t,.04,.19)) : roll;
      const join=smoothstep(t,.01,.83);
      const z=lerp(lens.getZ(rim),sample.z,join)
        +.001*curve*(.4+.6*span)-.003*corner**3*smoothstep(t,.01,.37);
      pos.setXYZ(id,side,y,z);
    }
    pos.needsUpdate=true;
    g.computeVertexNormals();
    const n=g.attributes.normal;
    for (const {id,sample,fade,corner,direction} of sections) {
      v.fromBufferAttribute(n,id).lerp(sample.normal,1-(1-corner)*(1-fade)*(direction>0?.86:.6)).normalize();
      n.setXYZ(id,v.x,v.y,v.z);
    }
  };
}
