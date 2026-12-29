import * as T from 'three';
import {flightPanels} from './equip-flight.js';

const {sin, cos, PI} = Math;
const V = (...a) => new T.Vector3(...a);
const COLOR = n => new T.Color(n);

// Head centre landmarks and the eye sockets in each *bind* mesh, mm.
// The two flight skins have no authored eyes. For the others, remove the
// faceted eye and painted pinpoint from the index, retaining the authored blink track.
const gull =     [0,  13,17,51, 3.15,2.85, .84,0xb8894c,0xd3be99];
const swallow =  [0,  13,17,51, 3.30,2.94, .84,0x67452c,0x342d2c];
const butterfly =[0,   4,1,18,  2.32,2.65, .78,0x34221a,0x4b3e2f];
const finch =    [1,  30,154,61, 5.84,5.34,.89,0x5d3920,0xad7747,113,275,30];
const tabby =    [2,  34,313,306,13.6,10.4,.44,0x97a842,0x774733,318,369,51];
const dairy =    [14,139,1292,1477,36,23,1.1,0x795034,0x362924,904,955,51];
const bunny =    [2,  54,248,157,13,11.8,1.11,0x72432b,0x755038,130,181,51];
const drake =    [2,  51,274,205,9.4,8.4,1.08,0x774831,0x102625,223,388,15];
const duck =     [2,  51,274,205,9.4,8.4,1.08,0x774831,0x654734,227,388,15];
const sockets = [gull,swallow,butterfly,finch,finch,tabby,dairy,bunny,bunny,drake,duck];

// Interpolate curved edges using the endpoint tangents. Never smooth
// across articulated seams, split the tail's skinned strips, round the
// flat sole of a foot, or invent a weight on a different joint.
function roundSkin(mesh,id,eye) {
  const g=mesh.geometry, a=g.attributes, {position,normal,color,skinIndex,uv}=a;
  const [, , , , , , , , , left,right,count] = eye;
  function outside(k) {
    if(id===2&&skinIndex.getX(k)!==0)return false;
    if(id<2&&(k>=53&&k<63||k>=92&&k<102))return false;
    return !(k>=left && k<left+count || k>=right && k<right+count);
  }
  const n=position.count;
  const pos=[],norm=[],ink=[],joint=[],coords=[],kind=[];
  for(let k=0;k<n;k++){
    const b=skinIndex.getX(k);
    const pt=V().fromBufferAttribute(position,k);
    // Preserve the raised inlays after rounding their underlying carrier.
    if(id===5) {
      if(k>=458&&k<478||k>=881&&k<901)pt.z+=.0038;
      if(k>=478&&k<486||k>=901&&k<909)pt.x*=1.036;
      if(k>=528&&k<533||k>=951&&k<956)pt.z+=.007;
    }
    if(id===7||id===8){
      if(k>=275&&k<285||k>=447&&k<457)pt.z+=.007;
      if(k>=285&&k<=302||k>=457&&k<=474){pt.x*=.89;pt.z-=.003;}
    }
    if(id>=9){
      const start=id===9?376:372;
      if(k>=start&&k<start+12 || k>=start+165)pt.x+=Math.sign(pt.x)*.0054;
      if(id===10&&(k>=223&&k<=226||k>=384&&k<=387))pt.x*=1.044;
    }
    pos.push(pt);
    norm.push(V().fromBufferAttribute(normal,k).normalize());
    ink.push(V().fromBufferAttribute(color,k));
    joint.push(b);
    if(uv)coords.push(new T.Vector2().fromBufferAttribute(uv,k));
    // Skin details and hard beaks should not acquire feather banding.
    const smooth = id<2 ? k>=45 && k<53 : id===2 || (id<5 ? b===3 || k>=103 && k<113 :
      id===5 ? k>=300 && k<318 : id===6 ? b===18 || b===21 : id<9 ? b===5 : b===2 && k>=195 && k<223);
    kind.push(smooth?4:id<5||id>=9?6:7);
  }
  const index=g.index.array;
  let faces=[];
  for(let i=0;i<index.length;i+=3)if(outside(index[i]))faces.push(index[i],index[i+1],index[i+2]);
  const delta=V();
  for(let pass=0;pass<(id===2?1:2);pass++){
    const revised=[], midpoints=new Map();
    function midpoint(i,j) {
      const key=Math.min(i,j)*65536+Math.max(i,j);
      if(midpoints.has(key))return midpoints.get(key);
      const k=pos.length, p=pos[i].clone().lerp(pos[j],.5);
      const u=norm[i], v=norm[j], cosine=u.dot(v);
      if(cosine<.999 && cosine>-.48) {
        delta.subVectors(pos[j],pos[i]);
        const amount=.12*Math.min(1,1.2+cosine);
        p.addScaledVector(u,-amount*delta.dot(u)).addScaledVector(v,amount*delta.dot(v));
        if(id>=3 && id<=8)p.y=Math.max(p.y,Math.min(pos[i].y,pos[j].y,.004));
      }
      pos.push(p);norm.push(u.clone().add(v).normalize());
      ink.push(ink[i].clone().lerp(ink[j],.5));
      if(uv)coords.push(coords[i].clone().lerp(coords[j],.5));
      joint.push(joint[i]);kind.push(kind[i]);
      midpoints.set(key,k);return k;
    }
    for(let k=0;k<faces.length;k+=3) {
      const i=faces[k],j=faces[k+1],l=faces[k+2];
      if((id===5 && i>=1266 && i<n) || (id<3 && joint[i]!==0)) {
        revised.push(i,j,l);
        continue;
      }
      const x=midpoint(i,j),y=midpoint(j,l),z=midpoint(l,i);
      revised.push(i,x,z,x,j,y,z,y,l,x,y,z);
    }
    faces=revised;
  }
  const blend=[];
  if(id<3)flightPanels(id,pos,norm,ink,joint,kind,faces,blend);
  const ids=new Uint8Array(4*joint.length), weights=new Uint8Array(ids.length);
  for(let i=0;i<joint.length;i++){ids[4*i]=joint[i];weights[4*i]=255;}
  for(const [i,bone,portion] of blend) {
    ids[4*i]=bone;ids[4*i+1]=bone+1;
    weights[4*i+1]=Math.round(255*portion);weights[4*i]=255-weights[4*i+1];
  }
  const store=(name,list,stride=3)=>{
    const data=new Float32Array(stride*list.length);
    for(let i=0;i<list.length;i++)list[i].toArray(data,i*stride);
    g.setAttribute(name,new T.BufferAttribute(data,stride));
  };
  store('position',pos);store('normal',norm);store('color',ink);
  if(uv)store('uv',coords,2);
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true));
  g.setAttribute('astraSurface',new T.Uint8BufferAttribute(kind,1));
  g.setIndex(faces);g.clearGroups();g.addGroup(0,faces.length,0);
  g.boundingBox=g.boundingSphere=null;

  // Aim towards the outside of the posed skin, not the old polygonal
  // eyeball's centre. Each side is different on the coarse source rig.
  return (origin,axis,head)=>{
    const ray=new T.Ray(origin.clone().addScaledVector(axis,.12),axis.clone().negate());
    let best=-Infinity;
    for(let k=0;k<faces.length;k+=3) {
      const i=faces[k];
      if(joint[i]!==head)continue;
      const p=ray.intersectTriangle(pos[i],pos[faces[k+1]],pos[faces[k+2]],false,delta);
      if(p)best=Math.max(best,p.sub(origin).dot(axis));
    }
    if(Number.isFinite(best))origin.addScaledVector(axis,best);
    return origin;
  };
}

// Irises have a radial pigment gradient, a dark limbus and a reflective
// cornea. Two lids travel *over* each eye instead of scaling the eyeball.
function eyePatch(mesh,id,side,eye,project) {
  const [head,x,y,z,width,height,angle,irisColor,lidColor]=eye;
  const axis=V(side*sin(angle),0,cos(angle));
  const centre=project(V(side*x,y,z).multiplyScalar(.001),axis,head);
  const lens=new T.BufferGeometry(), points=[], normals=[], colors=[], indices=[];
  const iris=COLOR(irisColor), lid=COLOR(lidColor), pupil=COLOR(0x110f10);
  const w=width*.001,h=height*.001;
  const lensZ=(x,y)=>w*(.295-.41*(x*x+y*y));
  function add(x,y,z,color) {
    points.push(w*x,h*y,z);normals.push(.82*x,.82*y,1);
    colors.push(color.r,color.g,color.b);
  }
  const n=36, isCat=id===5, isCow=id===6;
  // Vary the pupil axes. Cats constrict vertically, cattle horizontally.
  const pupilX=isCat?.38:isCow?.77:id===2?.94:id===0?.51:.73;
  const pupilY=isCat?.83:isCow?.49:id===2?.94:id===0?.51:.76;
  const rings=[0,.55,.97,1,1.2,1.6,1.94,2,2.16,2.48];
  for(const [j,r] of rings.entries())for(let i=0;i<n;i++){
    const a=2*PI*i/n;
    const radius=v=>r<=1?v*r:v+(1-v)*(r-1);
    const x=radius(pupilX)*cos(a), y=radius(pupilY)*sin(a);
    const accent=1-.36*y+.14*sin(11*a)+.11*sin(17*a);
    const pigment=r<1?pupil:r<2?iris.clone().multiplyScalar(accent*(r===1?.44:1)):r<2.16?pupil:lid;
    add(x,y,lensZ(x,y),pigment);
    if(j>0){
      const k=(j-1)*n+i,m=(j-1)*n+(i+1)%n;
      indices.push(k,k+n,m+n,k,m+n,m);
    }
  }
  // Small reflected light on the wet surface.
  for(let i=0;i<=12;i++){
    const u=.121*cos(i*PI/6)-.27, v=.145*sin(i*PI/6)+.39;
    add(u,v,lensZ(u,v)+w*.018,COLOR(0xefe9d8));
    if(i>1){const k=points.length/3-1;indices.push(k-i,k-1,k);}
  }
  const lidStart=points.length/3;
  const half=24;
  if(id!==2)for(const sign of [1,-1])for(let r=0;r<=6;r++)for(let i=0;i<=half;i++){
    add(0,0,0,r===0?pupil:lid.clone().multiplyScalar(.78+r*.04));
    if(i&&r){
      const k=points.length/3-1, j=k-half-1;
      if(sign>0)indices.push(j-1,j,k,j-1,k,k-1);
      else indices.push(j-1,k,j,j-1,k-1,k);
    }
  }
  const p=new T.Float32BufferAttribute(points,3), normal=new T.Float32BufferAttribute(normals,3);
  lens.setAttribute('position',p);lens.setAttribute('normal',normal);
  lens.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  lens.setAttribute('astraSurface',new T.Uint8BufferAttribute(new Uint8Array(p.count).fill(4),1));
  lens.setIndex(indices);
  const eyeMesh=new T.Mesh(lens,new T.MeshStandardMaterial({vertexColors:true,roughness:.43,side:T.DoubleSide}));
  eyeMesh.name='Cornea';eyeMesh.position.copy(centre);eyeMesh.rotation.y=side*angle;eyeMesh.frustumCulled=false;
  mesh.skeleton.bones[head].add(eyeMesh);
  let last=-1;
  return shut=>{
    if(shut===last||id===2)return;
    last=shut;
    let k=lidStart;
    for(const sign of [1,-1])for(let r=0;r<=6;r++)for(let i=0;i<=half;i++){
      const u=2*i/half-1, v=Math.sqrt(Math.max(0,1-u*u));
      const aperture=(sign===1?.91:.79)*(1-shut);
      const x=u*(1.04+r*.055), y=v*(sign*(aperture+(1.57-aperture)*r/6)-.09*shut);
      p.setXYZ(k,w*x,h*y,lensZ(x,y)+w*(.047+.01*sign));
      normal.setXYZ(k++,.82*x,.82*y,1);
    }
    p.needsUpdate=normal.needsUpdate=true;
  };
}

// Preserve the studio's controls and dye response. Replace broad stripes
// on small animals with short tapered barbs or laid fur in bind space.
function fibre(m) {
  m.customProgramCacheKey=()=> 'equip-coat-1';
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #ifdef LAB_LABELED
      if (labKind==6. || labKind==7.) {
        vec2 p=vec2(abs(labPoint.x)+.37*labPoint.y,labPoint.z-.59*labPoint.y);
        p.y+=.022*sin(22.*p.x+4.*p.y);
        vec2 fibre=labKind==6.?vec2(p.x+.36*p.y,p.y-.22*p.x):vec2(p.x,p.y);
        float down=texture2D(studioTile,fibre*vec2(3.5,.58)).b-.5;
        float pigment=texture2D(studioTile,fibre*vec2(.88,.17)).b-.5;
        float barb=labKind==6.?.027*labLine((p.y+.4*p.x)*1320.):0.;
        diffuseColor.rgb=labInk*(1.+labDetail*(.41*down+.24*pigment+barb));
      }
      #endif
      #include <roughnessmap_fragment>`);
  };
}

export function coat(mesh,id) {
  const eye=sockets[id],project=roundSkin(mesh,id,eye);
  const l=eyePatch(mesh,id,-1,eye,project),r=eyePatch(mesh,id,1,eye,project);
  fibre(mesh.material[0]);
  // Mammal eye tracks squash a rigid eye vertically. Read the timing but
  // parent the lens to the skull, so only the lids close during a blink.
  const blinkTrack=id>=5&&id<=8 ? mesh.skeleton.bones[eye[0]+1] : null;
  const seconds=mesh.userData.duration;
  return t=>{
    const phase=t/(2*PI);
    const duration=.15/seconds;
    const blink=at=>{
      const u=(phase-at-Math.floor(phase-at))/duration;
      return u>=1?0:.5-.5*cos(PI*(u<.38?u/.38:(1-u)/.62));
    };
    const shut=blinkTrack ? T.MathUtils.smoothstep(1-blinkTrack.scale.y,0,.84) :
      Math.max(blink(.212+.009*id),blink(.793-.013*id));
    l(shut);r(shut);
  };
}
