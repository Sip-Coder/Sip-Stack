import * as T from 'three';

const {abs,exp} = Math;
const {clamp,smoothstep} = T.MathUtils;
const bell = v=>exp(-v*v);

// Split the closed facial shell once. Reuse one centre per shared edge,
// including across the jaw and behind the ears. Use Loop weights around
// the silhouette and reduce smoothing at the lip line, nostrils and lids.
function refine(index,first,points) {
  const n=points.length, edges=new Map(), triangles=[];
  const neighbors=points.map(()=>new Set());
  function split(a,b,c) {
    const key=Math.min(a,b)*n+Math.max(a,b);
    if (!edges.has(key)) {
      neighbors[a].add(b);
      neighbors[b].add(a);
      edges.set(key,{i:n+edges.size,a,b,opposite:[]});
    }
    const edge=edges.get(key);
    edge.opposite.push(c);
    return edge.i;
  }
  for (let i=0;i<index.count;i+=3) {
    const a=index.getX(i)-first;
    if (a<0 || a>=n) continue;
    const b=index.getX(i+1)-first, c=index.getX(i+2)-first;
    const ab=split(a,b,c), bc=split(b,c,a), ca=split(c,a,b);
    triangles.push(a,ab,ca,ab,b,bc,bc,c,ca,ab,bc,ca);
    index.setX(i+1,a+first);
    index.setX(i+2,a+first);
  }
  const softness=points.map(({x,y,z})=>{
    const front=smoothstep(z,.046,.079);
    const features=smoothstep(y,.044,.06)*(1-smoothstep(y,.145,.176));
    return .88-.78*front*features;
  });
  const weights=neighbors.map((adj,i)=>{
    const t=softness[i]*(adj.size===3 ? 9/16 : 3/8);
    return [[i,1-t],...[...adj].map(j=>[j,t/adj.size])];
  });
  for (const {a,b,opposite} of edges.values()) {
    if (opposite.length!==2) throw Error('Open Equip face seam');
    const t=(softness[a]+softness[b])/16;
    weights.push([[a,.5-t],[b,.5-t],[opposite[0],t],[opposite[1],t]]);
  }
  return {weights,triangles};
}

// Keep the original differences in jaw breadth, cheek projection, nose and
// colouring. Round the plane changes below the cheek and at the chin. The
// speech and smile controls deform the new skin through GPU morph targets.
export function portraitSkin(root,head,first,features) {
  const {index,attributes:{position,color,skinWeight,normal}}=root.geometry;
  const points=Array.from({length:456},(_,i)=>new T.Vector3().fromBufferAttribute(position,first+i));
  const {weights,triangles}=refine(index,first,points);
  const jaw=clamp((points[57].x-.0525)/.0041,-1,1);
  const bridge=clamp((points[240].z-.1134)/.0025,-1,1);
  const channels=points.map(()=>[0,0,0]);
  for (const {i,lip,browLift,cheek,jaw} of features) {
    if (i-first<points.length && !lip) channels[i-first]=[browLift,cheek,jaw];
  }
  const positions=[], normals=[], colours=[], joints=[], blends=[], skin=[], cloth=[];
  const smile=[], lift=[], speech=[];
  const v=new T.Vector3(), direction=new T.Vector3(), c=new T.Vector3(), tint=new T.Vector3();
  for (const terms of weights) {
    v.setScalar(0);
    c.setScalar(0);
    direction.setScalar(0);
    let weight=0,brow=0,cheek=0,chin=0;
    for (const [k,t] of terms) {
      v.addScaledVector(points[k],t);
      c.addScaledVector(tint.fromBufferAttribute(color,first+k),t);
      direction.addScaledVector(tint.fromBufferAttribute(normal,first+k),t);
      weight+=skinWeight.getX(first+k)*t;
      brow+=channels[k][0]*t;
      cheek+=channels[k][1]*t;
      chin+=channels[k][2]*t;
    }
    const x=abs(v.x), y=v.y, z=v.z;
    const front=smoothstep(z,.025,.075);
    const jawline=bell((y-.046)/.026)*smoothstep(z,-.01,.035);
    const chinPad=bell((y-.033)/.015)*bell(x/.025)*front;
    const apple=bell((x-.047)/.021)*bell((y-.101)/.014)*front;
    const nose=bell((y-.107)/.011)*bell(x/.012)*front;
    v.x*=1+(.034+.024*jaw)*jawline+.016*apple+.041*nose;
    v.z+=.0018*apple+.0014*chinPad+.0012*bridge*nose;
    v.y-=.0019*chinPad;

    direction.normalize();
    normals.push(direction.x,direction.y,direction.z);
    positions.push(v.x,v.y,v.z);
    colours.push(c.x,c.y,c.z);
    joints.push(head,head+1,0,0);
    blends.push(weight,1-weight,0,0);
    skin.push(255,0,0,0);
    cloth.push(0,0);
    smile.push(0,.0025*cheek,.0018*cheek);
    lift.push(0,.0042*brow,0);
    speech.push(0,-.0065*chin,-.0016*chin);
  }
  const g=new T.BufferGeometry();
  const xyz=values=>new T.Float32BufferAttribute(values,3);
  g.setAttribute('position',xyz(positions));
  g.setAttribute('color',xyz(colours));
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(blends,4));
  g.setAttribute('finishMask',new T.Uint8BufferAttribute(skin,4,true));
  g.setAttribute('fabricMask',new T.Uint8BufferAttribute(cloth,2,true));
  g.setIndex(triangles);
  g.computeVertexNormals();
  // Retain the authored soft transitions across long triangles on the
  // cheek. Area weighting alone leaves a horizontal ridge at mouth level.
  const surface=g.attributes.normal;
  for (let i=0;i<surface.count;i++) {
    v.fromBufferAttribute(surface,i);
    direction.fromArray(normals,3*i);
    v.lerp(direction,.77).normalize();
    surface.setXYZ(i,v.x,v.y,v.z);
  }
  g.morphTargetsRelative=true;
  g.morphAttributes.position=[smile,lift,speech].map(xyz);
  const face=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.58}));
  face.name='Facial contours';
  face.frustumCulled=false;
  face.bind(root.skeleton,root.bindMatrix);
  root.add(face);
  return (warmth,attention,open)=>{
    const amounts=face.morphTargetInfluences;
    amounts[0]=warmth;
    amounts[1]=attention;
    amounts[2]=open;
  };
}
