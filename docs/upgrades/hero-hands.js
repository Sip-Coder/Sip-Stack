import * as T from 'three';
import {freeLength,setback,pipBreadth,tipRadius} from './hand-proportions.js';
import {restingHand, restDirection,hingeField} from './hero-rest.js';
import {buildExplorerHands} from '../characters/human-hands.js';
import {handProfiles as roma} from '../characters/roma-hand-data.js';
import {handProfiles as sippy} from '../characters/sippy-hand-data.js';

// Section radii are in 1/10,000 of standing height. Spreading the thumb
// exposes the thenar pad, so it needs a deeper transition into the palm.
const thumbDepth=[65,85,100,94,74];
const thumbWidths=[40,78,95,90,68,54,48,47,45];
const waveWidths=[45,90,123,118,79,60,50,47,45];

// Three interdigital saddles on the smoothed mesh, in donor units.
// Projection converts a donor path to the root-to-pad component along
// the wrist axis, measured at the open L and fully flexed R endpoints.
// The palm field needs separate offsets because the weld rounds each fold.
const calibration=new Map([
  [sippy.L,{web:[539.2, 537.8, 463.7],projection:[0.729, 0.732, 0.824, 0.944],edge:[412, 510, 526, 523]}],
  [sippy.R,{web:[493.1, 537.3, 441.1],projection:[0.64855, 0.7219, 0.679, 0.576],edge:[421, 515, 534, 439]}],
  [roma.L,{web:[561.0, 567.7, 481],projection:[1.00426, 1.0221, 1.02007, 1.003],edge:[451, 540, 557, 554]}],
  [roma.R,{web:[511.5, 570.4, 472.6],projection:[0.634, 0.692, 0.659, 0.545],edge:[473, 547, 574, 469]}],
]);

// The last donor slices pass through the fingertip dome. Using those narrow
// slices as full sections leaves a point after isosurface sampling. Round the
// pad and move its centre back by the added cap depth to retain fingertip reach.
function sections(hand,wave,rest=false) {
  const length=rows=>rows.slice(1).reduce((n,row,i)=>n+
    Math.hypot(...row.slice(0,3).map((x,j)=>x-rows[i][j])),0);
  const middle=length(hand.digits[2]);
  const mcp=hand.digits[2][0][1];
  const {web,projection,edge}=calibration.get(hand);
  const crease=[web[0],(web[0]+web[1])/2,(web[1]+web[2])/2,web[2]];
  const span=middle*projection[1]-mcp;
  const exposed=span-crease[1];
  const knuckles=hand.knuckles.map(([z],i)=>[z,-edge[i]]);
  const digits=hand.digits.map((rows,digit)=>{
    const thumb=digit===0;
    const center=new T.Vector3().fromArray(rows[0]);
    let last=center.clone();
    let scale=1;
    if(thumb)center.y+=13;
    else {
      const f=digit-1;
      center.y=mcp+span*setback[f];
      if(rest)center.z=[125,0,-125,-249][f];
      else if(wave && digit===4)center.z=-228;
      // Include the buried part only after scaling the exposed reach.
      const buried=crease[f]+center.y;
      scale=(buried+exposed*freeLength[f])/(projection[f]*length(rows));
    }
    return rows.map((row,i)=>{
      const next=new T.Vector3().fromArray(row);
      const leg=next.clone().sub(last);
      last=next;
      // Roma's source grip has touching fingertips. Spread the web and
      // retain each joint interval so the greeting can uncurl.
      const direction=leg.clone();
      if(rest && !thumb) restDirection(direction,digit,i);
      else if(wave && thumb) {
        const bend=T.MathUtils.smoothstep(i,3,7);
        direction.set(-.44-.26*bend,-.51-.31*bend,.82-i*.036-.17*bend);
      } else if(wave) direction.set(-.04-.038*i,-1,.14*(2.5-digit));
      const end=i===rows.length-1;
      const base=48*pipBreadth[digit-1];
      const radius=thumb?45:base*tipRadius;
      const depth=Math.max(row[3],thumb && i<5 ? (wave ? thumbDepth[i] : 68) : radius);
      const width=Math.max(row[4],thumb ? (wave ? waveWidths : thumbWidths)[i] : radius);
      const extra=end ? Math.min(depth,width)-Math.min(row[3],row[4]) : 0;
      center.addScaledVector(direction.normalize(),leg.length()*scale-extra);
      const at=center.clone();
      // The bent scan placed the roots on the palm side of the web.
      // Re-seat the extended fingers between the back and the palm.
      if(rest && !thumb)at.x-=digit===1?50:36;
      if(!wave) {
        // The curled scans converge at the fingertips. Preserve their
        // bend but separate the axes beyond the web to prevent bridges.
        const target=thumb?250:[134,0,-127,-267][digit-1]*(rest?1:.96);
        at.z=T.MathUtils.lerp(at.z,target,T.MathUtils.smoothstep(i,0,4));
      }
      if(thumb) {
        const fan=T.MathUtils.smoothstep(i,0,6);
        at.z+=14*fan;
        if(wave)at.x-=12*fan*fan;
        return [...at.toArray(),depth,width];
      }
      const profile=base*[1,.99,.955,.945,1,.88,.92,.84,tipRadius][i];
      return [...at.toArray(),T.MathUtils.lerp(depth,profile,.66),T.MathUtils.lerp(width,profile,.66)];
    });
  });
  return {...hand,knuckles,digits};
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
      const weight=.86*T.MathUtils.smoothstep(distance/r,-.88,0);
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

// Taper the palm along the fitted knuckle arc without moving the digit
// or wrist axes.
function knuckles(g,hand,side) {
  const p=g.attributes.position;
  const {smoothstep:ramp,lerp}=T.MathUtils;
  const sign=side==='L'?1:-1;
  const skin=new T.BufferAttribute(new Float32Array(p.count*4),4);
  const paths=hand.digits.map(rows=>rows.map(r=>new T.Vector3().fromArray(r).multiplyScalar(.0001)));
  const v=new T.Vector3(),delta=v.clone(),axis=v.clone(),q=v.clone(),radial=v.clone();
  const segments=paths.flatMap((path,d)=>path.slice(1).map((end,j)=>{
    const start=path[j];
    const r=i=>Math.max(.0001*hand.digits[d][i][4],d===4?.0032:.0037);
    return {start,leg:end.clone().sub(start),r0:r(j),r1:r(j+1),d,j};
  }));
  for(let k=0;k<p.count;k++) {
    v.fromBufferAttribute(p,k);
    const {x,y,z}=v;
    if(y>-.008)continue;
    // The thumb is offset from the four knuckles. Leave its pad full.
    const thumb=ramp(z,.014,.024)*ramp(-sign*x,.009,.02);
    let sum=0,bx=0,by=0,tendon=0;
    for(let d=1;d<=4;d++){
      const root=paths[d][0];
      const w=Math.exp(-(((z-root.z)/.007)**2));
      sum+=w;bx+=w*root.x;by+=w*root.y;
      const trace=z-lerp(.004+.53*root.z,root.z,ramp(-y,.009,-root.y));
      tendon+=Math.exp(-((trace/.0037)**2));
    }
    bx/=sum;by/=sum;
    const web=(1-thumb)*ramp(-y,.023,-by)*(1-ramp(by-y,.001,.012));
    const towards=sign*(x-bx);
    const back=ramp(towards,-.005,.006);
    const fan=ramp(-y,.008,.026)*(1-ramp(by-y,-.004,.008))*(1-thumb);
    const ridge=(tendon-.45)*back*fan;
    v.x+=sign*(.00106*ridge-.29*web*towards);
    // Smoothing a narrow fingertip can leave a thin neck just below
    // the nail. Ease the skin back towards the fitted joint radii.
    if(y<-.038) {
      let best=Infinity,pad=0,weight=0;
      for(const {start,leg,r0,r1,d,j} of segments) {
        const t=T.MathUtils.clamp(delta.subVectors(v,start).dot(leg)/leg.lengthSq(),0,1);
        q.copy(delta).addScaledVector(leg,-t);
        if(q.lengthSq()>=best)continue;
        best=q.lengthSq();
        radial.copy(q);
        pad=lerp(r0,r1,t);
        weight=.84*ramp(j+t,1,3.7)*(d===0?.28:1);
      }
      if(best<.00005 && best>0)v.addScaledVector(radial,weight*(pad/Math.sqrt(best)-1));
    }
    p.setXYZ(k,v.x,v.y,v.z);
    // Store signed distances to the two folding joints in skin space.
    // Their creases follow the hand through every animation and view.
    let nearest=Infinity,fold=0,across=0;
    for(let d=0;d<=4;d++) {
      const path=paths[d];
      for(const j of d===0?[5]:[4,6]) {
        delta.subVectors(v,path[j]);
        const r=delta.lengthSq();
        if(r>=nearest)continue;
        nearest=r;
        axis.subVectors(path[j+1],path[j-1]).normalize();
        fold=delta.dot(axis);
        across=delta.z;
      }
    }
    const warmth=web*(.25+.75*tendon)*back;
    skin.setXYZW(k,fold*1000,across*1000,1-ramp(nearest,.000039,.000112),warmth);
  }
  g.setAttribute('handSkin',skin);
}

function finish(shader) {
  shader.vertexShader='attribute vec4 handSkin; attribute vec3 nailBed; varying vec4 vFold; varying vec3 vNail;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nvFold=handSkin; vNail=nailBed;');
  shader.fragmentShader='varying vec4 vFold; varying vec3 vNail;\n'+shader.fragmentShader.replace(
    '#include <color_fragment>',`#include <color_fragment>
    float fold=abs(vFold.x+.046*vFold.y*vFold.y+.105*sin(1.7*vFold.y));
    float nearSkin=1.-smoothstep(.62,2.2,fwidth(fold));
    float shade=exp(-5.*fold*fold)+.5*exp(-4.*pow(abs(fold-1.16),2.));
    float joint=vFold.z*nearSkin;
    float blush=vFold.w+.75*joint*exp(-.065*fold*fold);
    diffuseColor.rgb*=vec3(1.-.16*shade*joint)+vec3(.05,-.105,-.12)*blush;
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

// On both left hands +Z runs from the little finger towards the thumb.
// A second target weights the same arc across the palm. Only the timing
// differs, so the relaxed hand and the held gesture retain their shape.
export function staggerFingers(mesh,posed,start,open,hold,end) {
  const g=mesh.geometry,p=g.attributes.position,lead=p.clone();
  const a=new T.Vector3(),b=new T.Vector3();
  for(let i=0;i<p.count;i++) {
    a.fromBufferAttribute(p,i);
    b.fromBufferAttribute(posed,i);
    a.lerp(b,T.MathUtils.smoothstep(a.z,-.026,.015));
    lead.setXYZ(i,a.x,a.y,a.z);
  }
  const shape=new T.BufferGeometry().setIndex(g.index);
  g.morphAttributes.position=[posed,lead];
  g.morphAttributes.normal=g.morphAttributes.position.map(target=>{
    shape.setAttribute('position',target);
    shape.deleteAttribute('normal');
    shape.computeVertexNormals();
    return shape.attributes.normal;
  });
  g.computeBoundingSphere();
  mesh.updateMorphTargets();
  const ramp=T.MathUtils.smoothstep;
  // The index opens first. Reverse the order as the hand relaxes.
  function reach(u,delay) {
    return ramp(u,start+delay,open+delay)*(1-ramp(u,hold-delay,end-delay));
  }
  return (u,rest,target)=>{
    const first=reach(u,-.018),last=reach(u,.018);
    mesh.morphTargetInfluences[0]=T.MathUtils.lerp(rest,target,last);
    mesh.morphTargetInfluences[1]=(target-rest)*(first-last);
  };
}

export function explorerHands(rig) {
  const profile=rig.name==='roma'?roma:sippy;
  const hands={L:sections(profile.L,profile===roma),R:sections(profile.R,false,true)};
  const donor={name:rig.name+'Studio',handL:new T.Group(),handR:new T.Group()};
  buildExplorerHands(donor,0xffffff,hands);
  for(const side of ['L','R']) {
    const mesh=rig['hand'+side].getObjectByName(side==='L'?'Left hand':'Right hand');
    const g=donor['hand'+side].children[0].geometry;
    soften(g);
    knuckles(g,hands[side],side);
    nails(g,hands[side],side);
    mesh.geometry=mesh.userData.highGeometry=mesh.userData.mobileGeometry=g;
    mesh.material.onBeforeCompile=finish;
    mesh.userData.hinges=hingeField(hands[side],side);
    mesh.userData.sections=hands[side].digits;
  }
  return restingHand(rig.handR.getObjectByName('Right hand'),hands.R,profile===roma);
}
