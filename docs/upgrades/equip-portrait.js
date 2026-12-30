import {shapeNose} from './equip-nose.js';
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

// Three reviewed faces sit a little short below the nose. Lengthen only
// that lower third, and only on those appearances, so the glasses bridge,
// the eye line and every other staff face keep their authored spacing.
// The chin drops a few millimetres. The mouth follows part of the way,
// which puts it nearer a third of the distance from the nose base to the
// chin. Eyes, brows and the nose bridge stay where they were.
const LOWER = {1:.0054, 34:.0048, 35:.0051};

export function settleLowerFace(root, head, first, id) {
  const drop = LOWER[id];
  if (!drop) return;
  const {position:p, skinIndex:j} = root.geometry.attributes;
  const pivot = .086;
  for (let i=0; i<p.count; i++) {
    const joint = j.getX(i);
    if (joint < head || joint > head+3) continue;
    // The beard block is recognised by a chin vertex at exactly 15 mm.
    // Leave that block where it is. The groom rebuilds it from the face.
    if (i >= first+771 && i < first+891) continue;
    const y = p.getY(i);
    if (y >= pivot || p.getZ(i) < -.02) continue;
    const w = 1 - smoothstep(y, .048, pivot);
    p.setY(i, y - drop * w);
  }
  p.needsUpdate = true;
  const shell = root.getObjectByName('Facial contours');
  if (!shell) return;
  const s = shell.geometry.attributes.position;
  for (let i=0; i<s.count; i++) {
    const y = s.getY(i);
    if (y >= pivot || s.getZ(i) < -.02) continue;
    s.setY(i, y - drop * (1 - smoothstep(y, .048, pivot)));
  }
  s.needsUpdate = true;
  shell.geometry.computeVertexNormals();
}

// Keep the original differences in jaw breadth, cheek projection, nose and
// colouring. Round the plane changes below the cheek and at the chin. The
// speech and smile controls deform the new skin through GPU morph targets.
export function portraitSkin(root,head,first,features) {
  const {index,attributes:{position,color,skinWeight,normal}}=root.geometry;
  const points=Array.from({length:456},(_,i)=>new T.Vector3().fromBufferAttribute(position,first+i));
  let {weights,triangles}=refine(index,first,points);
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
    // Carry the alar cartilage below the nose tip. The bridge and
    // nostril rim formerly met at one flat triangle beside each cheek.
    const wing=bell((x-.013)/.0044)*bell((y-.097)/.0057)*front;
    const alarFold=bell((x-.019)/.0035)*bell((y-.096)/.0065)*front;
    const columella=bell(x/.004)*bell((y-.094)/.004)*front;
    const cushion=bell((x-.031)/.017)*bell((y-.119)/.0066)*front;
    const temple=bell((x-.061)/.019)*bell((y-.136)/.022)*front;
    const hollow=bell((x-.042)/.012)*bell((y-.072)/.022)*front;
    v.x*=1+(.034+.024*jaw)*jawline+.016*apple+.041*nose+.046*wing;
    v.z+=.0029*apple+.0018*chinPad+.0012*bridge*nose+.0022*wing-.00098*alarFold
      +.0013*columella+.00103*cushion-.0018*temple-.0016*hollow;
    v.y-=.0019*chinPad+.0011*columella;
    c.multiplyScalar(1-.106*alarFold-.044*hollow-.054*temple);
    c.x*=1+.049*wing+.047*apple;
    c.y*=1-.053*wing-.025*apple;

    direction.normalize();
    normals.push(direction.x,direction.y,direction.z);
    positions.push(v.x,v.y,v.z);
    colours.push(c.x,c.y,c.z);
    joints.push(head,head+1,0,0);
    blends.push(weight,1-weight,0,0);
    skin.push(255,0,0,0);
    cloth.push(0,0);
    smile.push(.00071*cheek*Math.sign(v.x),.0032*cheek+.00083*cushion,.0025*cheek+.00042*cushion);
    lift.push(0,.0042*brow,0);
    speech.push(0,-.0065*chin,-.0016*chin);
  }
  const breath=[];
  triangles=shapeNose(triangles,positions,colours,breath,skin,[normals,joints,blends,cloth,smile,lift,speech]);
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
  // Diffuse vertex normals along the alar rim, where the source mesh
  // jumps from broad cheek triangles to the denser moving cartilage.
  const sums=new Float32Array(surface.count*3),adj=new Uint8Array(surface.count);
  for(let j=0;j<triangles.length;j++) {
    const a=triangles[j],b=triangles[j%3===2?j-2:j+1];
    if(positions[3*a+2]<.082||positions[3*a+1]<.08)continue;
    adj[a]++;
    for(let k=0;k<3;k++)sums[3*a+k]+=surface.array[3*b+k];
  }
  for (let i=0;i<surface.count;i++) {
    v.fromBufferAttribute(surface,i);
    direction.fromArray(normals,3*i);
    const x=Math.abs(positions[i*3]), y=positions[i*3+1];
    const ridge=bell((x-.015)/.017)*bell((y-.10)/.013);
    const nose=bell((x-.011)/.012)*bell((y-.094)/.009)*smoothstep(positions[3*i+2],.063,.083);
    if(adj[i])v.lerp(c.fromArray(sums,i*3).normalize(),.73*nose);
    v.lerp(direction,(.72-.42*ridge)*(1-.73*nose)).normalize();
    surface.setXYZ(i,v.x,v.y,v.z);
  }
  g.morphTargetsRelative=true;
  g.morphAttributes.position=[smile,lift,speech,breath].map(xyz);
  const face=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.58}));
  face.name='Facial contours';
  face.frustumCulled=false;
  face.bind(root.skeleton,root.bindMatrix);
  root.add(face);
  return (warmth,attention,open,flare)=>{
    const amounts=face.morphTargetInfluences;
    amounts[0]=warmth;
    amounts[1]=attention;
    amounts[2]=open;
    amounts[3]=flare;
  };
}
