import * as T from 'three';
import {buildExplorerHands} from '../characters/human-hands.js';
import {handProfiles as roma} from '../characters/roma-hand-data.js';
import {handProfiles as sippy} from '../characters/sippy-hand-data.js';

// Section radii are in 1/10,000 of standing height. Spreading the thumb
// exposes the thenar pad, so it needs a deeper transition into the palm.
const thumbDepth=[65,85,100,94,74];
const thumbWidths=[40,78,95,90,68,54,48,47,45];
const waveWidths=[45,90,123,118,79,60,50,47,45];

// The last donor slices pass through the fingertip dome. Using those narrow
// slices as full sections leaves a point after isosurface sampling. Round the
// pad and move its centre back by the added cap depth to retain fingertip reach.
function sections(hand,wave) {
  const digits=hand.digits.map((rows,digit)=>{
    const thumb=digit===0;
    const center=new T.Vector3().fromArray(rows[0]);
    let last=center.clone();
    return rows.map((row,i)=>{
      const next=new T.Vector3().fromArray(row);
      const leg=next.clone().sub(last);
      last=next;
      // Roma's source grip has touching fingertips. Spread the web and
      // retain each joint interval so the greeting can uncurl.
      const direction=leg.clone();
      if(wave && thumb) {
        const bend=T.MathUtils.smoothstep(i,3,7);
        direction.set(-.44-.26*bend,-.51-.31*bend,.82-i*.036-.17*bend);
      } else if(wave) direction.set(-.04-.038*i,-1,.14*(2.5-digit));
      const end=i===rows.length-1;
      const radius=thumb ? 45 : digit===4 ? 32 : 37;
      const depth=Math.max(row[3],thumb && i<5 ? (wave ? thumbDepth[i] : 68) : radius);
      const width=Math.max(row[4],thumb ? (wave ? waveWidths : thumbWidths)[i] : radius);
      const extra=end ? Math.min(depth,width)-Math.min(row[3],row[4]) : 0;
      center.addScaledVector(direction.normalize(),leg.length()-extra);
      const at=center.clone();
      if(!wave) {
        // The curled scans converge at the fingertips. Preserve their
        // bend but separate the axes beyond the web to prevent bridges.
        const target=250-124*digit;
        at.z=T.MathUtils.lerp(at.z,target,T.MathUtils.smoothstep(i,0,4));
      }
      return [...at.toArray(),depth,width];
    });
  });
  return {...hand,digits};
}

// Relax the coarse tetrahedral sampling ridges. Freeze the fitted wrist
// that meets the sleeve, watch and bracelets.
function soften(g) {
  const p=g.attributes.position;
  const neighbours=Array.from({length:p.count},()=>new Set());
  const ids=g.index.array;
  for(let k=0;k<ids.length;k++) {
    const a=ids[k],b=ids[k%3===2?k-2:k+1];
    neighbours[a].add(b); neighbours[b].add(a);
  }
  const sum=new T.Vector3(),q=new T.Vector3(),out=p.clone();
  for(let pass=0;pass<4;pass++) {
    for(let i=0;i<p.count;i++){
      const weight=.43*T.MathUtils.smoothstep(-p.getY(i),.008,.028);
      if(!weight)continue;
      sum.set(0,0,0);
      for(const j of neighbours[i]) sum.add(q.fromBufferAttribute(p,j));
      q.fromBufferAttribute(p,i).lerp(sum.divideScalar(neighbours[i].size),weight);
      out.setXYZ(i,q.x,q.y,q.z);
    }
    p.copyArray(out.array);
  }
}

// Nail beds live on the skin. Bind in rest coordinates so the cuticles
// follow each morph without separate meshes or floating nail plates.
function nails(g,hand,side) {
  const {position,color}=g.attributes, v=new T.Vector3();
  const uv=new T.BufferAttribute(new Float32Array(position.count*3),3);
  const sign=side==='L'?1:-1;
  const ends=hand.digits.map((rows,digit)=>{
    const point=i=>new T.Vector3().fromArray(rows.at(i)).multiplyScalar(.0001);
    const axis=point(-1).sub(point(-3)).normalize();
    const outward=new T.Vector3(0,0,sign).cross(axis).normalize();
    if(!digit) outward.applyAxisAngle(axis,.83*sign);
    const width=outward.clone().cross(axis);
    const r=rows.at(-1)[4]*.0001;
    return {axis,width,outward,r,tip:point(-1)};
  });
  const q=new T.Vector3();
  for(let i=0;i<position.count;i++) {
    let best=Infinity, digit;
    q.fromBufferAttribute(position,i);
    color.setXYZ(i,1,1,1);
    for(const end of ends) {
      const d=q.distanceToSquared(end.tip);
      if(d<best){ best=d; digit=end; }
    }
    if(best>10*digit.r*digit.r) {
      uv.setXYZ(i,0,-3,-1);
      continue;
    }
    const {axis,width,outward,r,tip}=digit;
    // Restore convex pads after relaxation on the coarse sampling grid.
    v.subVectors(q,tip);
    const distance=v.dot(axis);
    if(best<2*r*r) {
      const weight=.95*T.MathUtils.smoothstep(distance/r,-.88,0);
      v.addScaledVector(axis,-Math.min(distance,0));
      v.lerp(q.copy(v).setLength(r),weight).addScaledVector(axis,Math.min(distance,0));
      q.addVectors(tip,v);
      position.setXYZ(i,q.x,q.y,q.z);
    }
    uv.setXYZ(i,v.dot(width)/(.78*r),(v.dot(axis)/r+.52)/1.05,v.dot(outward)/r);
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
  g.setAttribute('nailBed',uv);
}

function finish(shader) {
  shader.vertexShader='attribute vec3 nailBed; varying vec3 vNail;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nvNail=nailBed;');
  shader.fragmentShader='varying vec3 vNail;\n'+shader.fragmentShader.replace(
    '#include <color_fragment>',`#include <color_fragment>
    vec2 nail=abs(vNail.xy);
    float edge=pow(dot(nail*nail,nail*nail),.25);
    float aa=clamp(.65*fwidth(edge),.035,.35);
    float nailMask=(1.-smoothstep(1.-aa,1.+aa,edge))*smoothstep(.18,.58,vNail.z);
    vec3 tone=diffuseColor.rgb*vec3(1.04,.93,.93)+vec3(.055,.090,.085);
    tone+=vec3(.115)*smoothstep(.56,.88,vNail.y);
    float cuticle=(1.-smoothstep(.95,1.25+aa,edge))*smoothstep(.23,.72,vNail.z);
    diffuseColor.rgb*=1.-cuticle*.16;
    diffuseColor.rgb=mix(diffuseColor.rgb,tone,nailMask);
    `).replace('#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.38,nailMask);');
}

export function explorerHands(rig) {
  const profile=rig.name==='roma'?roma:sippy;
  const hands={L:sections(profile.L,profile===roma),R:sections(profile.R,false)};
  const donor={name:rig.name+'Studio',handL:new T.Group(),handR:new T.Group()};
  buildExplorerHands(donor,0xffffff,hands);
  for(const side of ['L','R']) {
    const mesh=rig['hand'+side].getObjectByName(side==='L'?'Left hand':'Right hand');
    const g=donor['hand'+side].children[0].geometry;
    soften(g);
    nails(g,hands[side],side);
    mesh.geometry=mesh.userData.highGeometry=mesh.userData.mobileGeometry=g;
    mesh.material.onBeforeCompile=finish;
  }
}
