import * as T from 'three';
import {sections} from './fine-hair.js';
import {fibreMaterial,ribbonTangents,hairTier} from './hair-fibre.js';

// One soft strip draw for every cut, shared by the three live tour rigs.
export function comb({body},patches,m,cut) {
  const {position,normal,locks,color}=body.geometry.attributes;
  const {links,indices,rgb}=sections(m,patches,locks,color,hairTier());
  cut?.layer({links,indices,rgb},color,hairTier());
  if(!links.length)return;
  const geo=new T.BufferGeometry();
  const dynamic=()=>new T.BufferAttribute(new Float32Array(links.length*6),3).setUsage(T.DynamicDrawUsage);
  const p=dynamic(),n=dynamic();
  geo.setAttribute('position',p);
  geo.setAttribute('normal',n);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,4));
  geo.setIndex(indices);
  ribbonTangents(geo);
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
    opacity:.84,depthWrite:false,specular:0x271f17,shininess:24});
  mat.forceSinglePass=true;
  mat.userData.surfaceDetail={kind:'hair'};
  mat.customProgramCacheKey=()=> 'swept-locks-v2';
  mat.onBeforeCompile=shader=>{
    // Fade fine strands smoothly as their projected width drops below a
    // pixel. Preserve broad lock shading in the full-body comparison.
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float footprint=min(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
      diffuseColor.a*=1.-smoothstep(.0017,.0046,footprint);
      #include <opaque_fragment>
    `);
  };
  // Phong's own highlight is a round spot. The fibre lobes replace it.
  mat.specular.set(0);
  fibreMaterial(mat,{gain:1.68,key:'swept'});
  const strands=new T.Mesh(geo,mat);
  strands.name=cut?.name??'Swept fibres';
  strands.frustumCulled=false;
  body.add(strands);
  const a=new T.Vector3(),b=new T.Vector3(),pt=new T.Vector3(),dir=new T.Vector3();
  const down=new T.Vector3(),normalFrame=new T.Matrix3();
  return ()=>{
    // The ISG stage re-samples the current time before showing these again.
    if(body.userData.skipVisitorFibres)return;
    let c=0;
    // Gravity pulls on the tips only. Convert it to the posed head frame
    // for the separate estate heads, and keep it tangent to the lock.
    down.set(0,-1,0).applyMatrix3(normalFrame.setFromMatrix4(body.matrix).transpose()).normalize();
    for(const {i,q,u,h,radius,drop,behind,reach} of links) {
      a.fromBufferAttribute(position,i);
      b.fromBufferAttribute(position,q);
      pt.lerpVectors(a,b,u);
      b.sub(a).normalize().multiplyScalar(radius);
      dir.fromBufferAttribute(normal,i).lerp(a.fromBufferAttribute(normal,q),u).normalize();
      pt.addScaledVector(dir,h-drop*dir.dot(down)).addScaledVector(down,drop);
      if(reach)pt.addScaledVector(a.fromBufferAttribute(position,behind).sub(pt).normalize(),-reach);
      n.setXYZ(c,dir.x,dir.y,dir.z);
      p.setXYZ(c++,pt.x-b.x,pt.y-b.y,pt.z-b.z);
      n.setXYZ(c,dir.x,dir.y,dir.z);
      p.setXYZ(c++,pt.x+b.x,pt.y+b.y,pt.z+b.z);
    }
    p.needsUpdate=n.needsUpdate=true;
    // Tangents follow the posed strand so the highlight turns with the head.
    ribbonTangents(geo);
  };
}
