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

// Three reviewed faces sit short below the nose. The first pass dropped
// the visible chin a few millimetres. A later pass lengthened the lower
// third and brought the chin forward, which read as a long, slack jaw.
// Most of that later length and all of the forward chin are pulled back.
// The jaw corner stays under the ear, and the line from the chin into
// the neck stays tight. Eyes, brows, lids and the nose bridge stay put.
const LOWER = {1:.0054, 34:.0048, 35:.0051};
const CHIN = {1:.0018, 34:.0016, 35:.0017};
const MOUTH = {1:.0008, 34:.0007, 35:.0008};
const PROJECT = {1:0, 34:0, 35:0};

export function lowerLipDrop(id) {
  if (!CHIN[id]) return 0;
  return MOUTH[id] + .45 * CHIN[id];
}

function chinWeight(y) {
  return 1 - smoothstep(y, .040, .072);
}

function mouthWeight(y) {
  return smoothstep(y, .046, .056) * (1 - smoothstep(y, .070, .086));
}

function shiftLower(x, y, z, id, keepFirstDrop) {
  const held = keepFirstDrop ? 0 : LOWER[id] * (1 - smoothstep(y, .048, .086));
  const chin = chinWeight(y), mouth = mouthWeight(y);
  const dy = held + CHIN[id] * chin + MOUTH[id] * mouth;
  const dz = PROJECT[id] * chin * smoothstep(z, .028, .068);
  // The jaw turns under the ear instead of sloping into the neck.
  // The ramus stays back, the corner sits lower than the lifted
  // underside, and the chin-to-neck line stays tight. The chin
  // itself stays put, so the face does not lose its chin.
  const ramus = bell((abs(x) - .046) / .012) * bell((y - .040) / .014) * (1 - smoothstep(z, .000, .032));
  const corner = bell((abs(x) - .042) / .010) * bell((y - .032) / .008) * bell((z - .018) / .012);
  const body = bell((y - .027) / .008) * smoothstep(z, .024, .044) * (1 - smoothstep(z, .056, .070)) * smoothstep(abs(x), .010, .026);
  // Lift the slope just behind the chin. The chin point itself sits
  // below this band, so the face keeps its chin while the underside
  // turns up instead of hanging into the neck.
  const under = bell(x / .022) * bell((y - .023) / .011) * smoothstep(z, .028, .044) * (1 - smoothstep(z, .060, .074));
  const throat = bell(x / .022) * bell((y - .028) / .012) * (1 - smoothstep(z, .004, .044));
  return {
    // The corner stays lower than the lifted underside, so the jaw
    // turns under the ear instead of rounding into the neck.
    y: y - dy + .0020 * ramus + .0062 * body + .0152 * under + .0086 * throat - .0052 * corner,
    z: z + dz - .0080 * ramus - .0056 * throat - .0036 * corner
  };
}

export function settleLowerFace(root, head, first, id) {
  if (!LOWER[id]) return;
  const {position:p, skinIndex:j} = root.geometry.attributes;
  for (let i=0; i<p.count; i++) {
    const joint = j.getX(i);
    // The eye bone sits inside this joint span, and its source points
    // are stored near the origin. A y test alone would drag the eyes
    // down with the chin and close the lids over the iris.
    if (joint < head || joint > head+2 || joint === head+3) continue;
    // The beard block is recognised by a chin vertex at exactly 15 mm.
    // Leave that block where it is. The groom rebuilds it from the face.
    if (i >= first+771 && i < first+891) continue;
    const y = p.getY(i), z = p.getZ(i);
    if (y >= .086 || z < -.02) continue;
    const next = shiftLower(p.getX(i), y, z, id, false);
    p.setY(i, next.y);
    p.setZ(i, next.z);
  }
  p.needsUpdate = true;
  const shell = root.getObjectByName('Facial contours');
  if (!shell) return;
  const s = shell.geometry.attributes.position;
  for (let i=0; i<s.count; i++) {
    const y = s.getY(i), z = s.getZ(i);
    if (y >= .086 || z < -.02) continue;
    // The shell already received the first chin drop. Add only the
    // further length, projection and jaw-corner change.
    const next = shiftLower(s.getX(i), y, z, id, true);
    s.setY(i, next.y);
    s.setZ(i, next.z);
  }
  s.needsUpdate = true;
  shell.geometry.computeVertexNormals();
  settleRestingCheeks(root, head, first, id);
}

// The lower cheek and the skin beside the mouth read as a held puff, and
// the lips sit forward of a resting mouth. Let the lower cheek fall in
// toward the jaw, keep the fullness on the cheekbone, cut a soft fold
// beside the nose, and ease the lips back. Eye-bone points stay put.
const BUCCAL = {1:.0052, 34:.0048, 35:.0050};
const UNDER = {1:.0036, 34:.0033, 35:.0034};
const FOLD = {1:.0028, 34:.0026, 35:.0027};
const LIPBACK = {1:.0034, 34:.0032, 35:.0033};

function buccalWeight(x, y, z) {
  return bell((abs(x) - .036) / .016) * bell((y - .064) / .016) * smoothstep(z, .02, .055);
}

function underWeight(x, y, z) {
  return bell((abs(x) - .038) / .014) * bell((y - .086) / .012) * smoothstep(z, .025, .06);
}

function foldWeight(x, y, z) {
  // A shallow line from the side of the nose down toward the mouth corner.
  const along = clamp((.084 - y) / .034, 0, 1);
  const line = .015 + .016 * along;
  return bell((abs(x) - line) / .007) * bell((y - .067) / .020) * smoothstep(z, .04, .07);
}

function shiftRestingCheek(x, y, z, id, lip) {
  if (lip) return {x, y, z: z - LIPBACK[id] * smoothstep(z, .07, .09)};
  const drop = BUCCAL[id] * buccalWeight(x, y, z)
    + UNDER[id] * underWeight(x, y, z)
    + FOLD[id] * foldWeight(x, y, z);
  // Draw the lower cheek inward as it falls, fading before the ear.
  const inward = .045 * buccalWeight(x, y, z);
  return {x: x * (1 - inward), y, z: z - drop};
}

function settleRestingCheeks(root, head, first, id) {
  if (!BUCCAL[id]) return;
  const {position:p, skinIndex:j} = root.geometry.attributes;
  for (let i=0; i<p.count; i++) {
    const joint = j.getX(i);
    if (joint < head || joint > head+2 || joint === head+3) continue;
    if (i >= first+771 && i < first+891) continue;
    const y = p.getY(i), z = p.getZ(i);
    const lip = i >= first+456 && i < first+547;
    if (!lip && (y < .046 || y > .104 || z < -.01)) continue;
    if (lip && z < .06) continue;
    const next = shiftRestingCheek(p.getX(i), y, z, id, lip);
    p.setX(i, next.x);
    p.setZ(i, next.z);
  }
  p.needsUpdate = true;
  const shell = root.getObjectByName('Facial contours');
  if (!shell) return;
  const s = shell.geometry.attributes.position;
  for (let i=0; i<s.count; i++) {
    const y = s.getY(i), z = s.getZ(i);
    if (y < .046 || y > .104 || z < -.01) continue;
    const next = shiftRestingCheek(s.getX(i), y, z, id, false);
    s.setX(i, next.x);
    s.setZ(i, next.z);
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
    // Keep the cheekbone rise. The lower cheek is settled afterward,
    // so this rise stays high while the buccal area falls in.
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
