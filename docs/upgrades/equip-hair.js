import * as T from 'three';

// Add small groups of curved flyaways over each uncovered hairstyle. Trace
// iso-lines of the export's comb coordinate. Every root stays on its own
// head, using the original colour, parting and cut.
export function groomHair(actor) {
  const {index,attributes:{finishMask:mask,skinIndex,position,normal,color}}=actor.geometry;
  const headIndex=actor.userData.equipPanels.y;
  const head=actor.skeleton.bones[headIndex];
  const field=i=>mask.getY(i)>.9 && skinIndex.getX(i)===headIndex && position.getY(i)>.157;
  const positions=[], normals=[], colours=[], triangles=[];
  const a=new T.Vector3(), u=new T.Vector3(), v=new T.Vector3(), n=new T.Vector3();
  const root=new T.Vector3(), tangent=new T.Vector3(), across=new T.Vector3();
  const pt=new T.Vector3(), tone=new T.Color(), strandNormal=new T.Vector3();
  let seed=1519;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<index.count;i+=3) {
    const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2);
    if(!field(j)||!field(k)||!field(l)) continue;
    a.fromBufferAttribute(position,j);
    u.fromBufferAttribute(position,k).sub(a);
    v.fromBufferAttribute(position,l).sub(a);
    n.crossVectors(u,v);
    const area=n.length()*.5;
    if(area<.000018) continue;
    n.normalize();
    if(n.dot(pt.fromBufferAttribute(normal,j))<0) n.negate();
    tangent.copy(u).multiplyScalar(mask.getW(l)-mask.getW(j))
      .addScaledVector(v,mask.getW(j)-mask.getW(k));
    if(tangent.lengthSq()<1e-10) continue;
    tangent.normalize();
    if(tangent.y>0) tangent.negate();
    across.crossVectors(tangent,n);
    const locks=Math.round(area*14500);
    for(let h=0;h<locks;h++) {
      const s=Math.sqrt(random()), t=random();
      root.copy(a).addScaledVector(u,s*(1-t)).addScaledVector(v,s*t);
      const length=(.009+.018*random())*T.MathUtils.clamp((root.y-.128)*13,.57,1);
      const height=.0009+.0022*random();
      const curl=.006*(random()-.5);
      const width=.00032+.00035*random();
      tone.fromBufferAttribute(color,j).multiplyScalar(.55+.91*random());
      // Bend out of the lock and back in. The strip narrows to its tip
      // and catches light across the fibre instead of along a flat edge.
      for(let r=0;r<=4;r++) {
        const f=r/4, arch=4*f*(1-f), offset=positions.length/3;
        for(const sign of [-1,1]) {
          pt.copy(root).addScaledVector(tangent,f*length)
            .addScaledVector(n,height*arch-.00032)
            .addScaledVector(across,f*curl+sign*width*(1-.91*f));
          strandNormal.copy(n).addScaledVector(across,.34*sign).normalize();
          positions.push(pt.x,pt.y,pt.z);
          normals.push(strandNormal.x,strandNormal.y,strandNormal.z);
          colours.push(tone.r,tone.g,tone.b);
        }
        if(r) triangles.push(offset-2,offset-1,offset,offset,offset-1,offset+1);
      }
    }
  }
  // Hat rigs expose only a few small facial-hair triangles above the brows.
  if(positions.length<900) return;
  const g=new T.BufferGeometry();
  g.setIndex(triangles);
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  // Fade the ribbons when even the widest part is smaller than a pixel.
  // This keeps high contrast fibres from sparkling during a head turn.
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,transparent:true,depthWrite:false});
  mat.customProgramCacheKey=()=> 'equip-strands-v1';
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float footprint=min(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
      diffuseColor.a*=.64*(1.-smoothstep(.00069,.0021,footprint));
      #include <opaque_fragment>
    `);
  };
  const hair=new T.Mesh(g,mat);
  hair.name='Combed strands';
  head.add(hair);
  return hair;
}
