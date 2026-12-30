import * as T from 'three';
import {fibreMaterial, ribbonTangents, hairTier} from './hair-fibre.js';

// Add small groups of curved flyaways over each uncovered hairstyle. Trace
// iso-lines of the export's comb coordinate. Every root stays on its own
// head, using the original colour, parting and cut.
export function groomHair(actor) {
  const {index,attributes:{finishMask:mask,skinIndex,position,normal,color}}=actor.geometry;
  const headIndex=actor.userData.equipPanels.y;
  const head=actor.skeleton.bones[headIndex];
  const low=hairTier()==='low';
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
    // Keep loose hairs off the underside of the fringe. The shorter
    // strands below will follow that ridge, instead of crossing the brow.
    if(n.y<-.29 && a.z>.043 && a.y<.20) continue;
    const locks=Math.round(area*(low?6200:14200));
    for(let h=0;h<locks;h++) {
      const s=Math.sqrt(random()), t=random();
      root.copy(a).addScaledVector(u,s*(1-t)).addScaledVector(v,s*t);
      const length=(.009+.018*random())*T.MathUtils.clamp((root.y-.128)*13,.57,1);
      const height=.0009+.0022*random();
      const curl=.004*(random()-.5);
      const width=.00031+.00039*random();
      const fly=random()<.09;
      tone.fromBufferAttribute(color,j).multiplyScalar(.55+.91*random());
      // Bend out of the lock and back in. The strip narrows to its tip
      // and catches light across the fibre instead of along a flat edge.
      // A few flyaways lift clear of the mass and wander off the part.
      const lift=fly?2.4:1, wander=fly?(random()-.5)*.012:0;
      for(let r=0;r<=4;r++) {
        const f=r/4, arch=4*f*(1-f), offset=positions.length/3;
        for(const sign of [-1,1]) {
          pt.copy(root).addScaledVector(tangent,f*length)
            .addScaledVector(n,height*arch*lift-.00032)
            .addScaledVector(across,f*curl+wander*f*f+sign*width*(1-.91*f));
          strandNormal.copy(n).addScaledVector(across,.34*sign).normalize();
          positions.push(pt.x,pt.y,pt.z);
          normals.push(strandNormal.x,strandNormal.y,strandNormal.z);
          // Roots fade into the lock so the hairline is a density ramp.
          colours.push(tone.r,tone.g,tone.b,.28+.72*Math.min(1,f*2.4));
        }
        if(r) triangles.push(offset-2,offset-1,offset,offset,offset-1,offset+1);
      }
    }
  }
  // Covered cuts still show a band of hair at the temples and nape.
  // Grow what the exposed triangles allow, and skip only a bare scalp.
  if(!positions.length) return;
  // The uncovered cuts have a 26-section fringe and a crown ring.
  // Trace the front ten sections from temple to temple. Each tuft follows
  // that character's parting, breaking the straight polygonal hairline.
  let base=0;
  while(base<position.count && skinIndex.getX(base)!==headIndex)base++;
  base+=771;
  // Ease the exposed sideburn tips into the temples rather than leaving
  // a pair of free-standing points next to the ear.
  const temple=position.getX(base-771+273);
  for(let i=base;i<position.count && skinIndex.getX(i)===headIndex;i++) {
    if(mask.getY(i)<.9 || position.getZ(i)<.006)continue;
    const x=position.getX(i), blend=1-T.MathUtils.smoothstep(position.getY(i),.107,.145);
    if(blend && Math.abs(x)>.068 && position.getZ(i)<.04)
      position.setX(i,T.MathUtils.lerp(x,Math.sign(x)*(temple+.0002),.82*blend));
  }
  if(field(base+52) && position.getZ(base+52)>.06) {
    const rim=j=>base+(j===0?2:2*j+1);
    const crown=j=>base+52+(j+25)%26;
    const lock=new T.Vector3(), bend=new T.Vector3(), tip=new T.Vector3();
    for(let k=-5;k<5;k++) {
      const l=(k+26)%26, r=(l+1)%26;
      for(let cluster=0;cluster<(low?4:6);cluster++) {
        const reach=.0022+.0064*random(), fall=.38+.5*random();
        const arc=.00074+.0029*random(), split=.007*(random()-.5);
        for(let h=0;h<5;h++) {
          const s=(cluster+.5+.76*(random()-.5))*.2;
          const at=(out,f)=>out.fromBufferAttribute(position,f(l)).lerp(v.fromBufferAttribute(position,f(r)),s);
          at(lock,rim);
          at(root,crown).lerp(lock,1-fall);
          n.fromBufferAttribute(normal,rim(l)).lerp(v.fromBufferAttribute(normal,rim(r)),s).normalize();
          across.fromBufferAttribute(position,rim(r)).sub(v.fromBufferAttribute(position,rim(l))).normalize();
          tangent.subVectors(lock,root).normalize();
          bend.copy(lock).addScaledVector(n,arc).addScaledVector(across,split);
          tip.copy(lock).addScaledVector(across,split+.0013*(random()-.5));
          tip.addScaledVector(tangent,reach*(.71+.58*random()));
          tip.z-=.002*random();
          const width=.00035+.00037*random();
          tone.fromBufferAttribute(color,rim(l)).multiplyScalar(.45+.85*random());
          for(let q=0;q<=5;q++) {
            const f=q/5, offset=positions.length/3;
            for(const sign of [-1,1]) {
              pt.copy(root).multiplyScalar((1-f)**2).addScaledVector(bend,2*f*(1-f))
                .addScaledVector(tip,f*f).addScaledVector(across,sign*width*(1-.93*f*f));
              strandNormal.copy(n).addScaledVector(across,sign*.29).addScaledVector(tangent,-.52*(1-f)).normalize();
              positions.push(pt.x,pt.y,pt.z);
              normals.push(strandNormal.x,strandNormal.y,strandNormal.z);
              colours.push(tone.r,tone.g,tone.b,.86*f*f);
            }
            if(q)triangles.push(offset-2,offset,offset-1,offset,offset+1,offset-1);
          }
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setIndex(triangles);
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,4));
  ribbonTangents(g);
  // Fade the ribbons when even the widest part is smaller than a pixel.
  // This keeps high contrast fibres from sparkling during a head turn.
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,transparent:true,depthWrite:false});
  mat.customProgramCacheKey=()=> 'equip-strands-v3';
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float footprint=min(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
      diffuseColor.a*=.72*(1.-smoothstep(.00065,.0021,footprint));
      #include <opaque_fragment>
    `);
  };
  fibreMaterial(mat,{gain:1.05,key:'equip'});
  const hair=new T.Mesh(g,mat);
  hair.name='Combed strands';
  head.add(hair);
  return hair;
}
