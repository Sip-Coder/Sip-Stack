import {lipRelief} from './studio-mouths.js';
import {fitMandible,turnJaw} from './mandible.js';
import {profile} from './explorer-profile.js';
import {nares,lineMouth} from './explorer-mouth.js';
import * as T from 'three';

const {abs,exp,sin,PI}=Math;
const {smoothstep:ramp}=T.MathUtils;
const bell=(v,w)=>exp(-(v*v)/(w*w));

// Measurements in the face's own frame. The explorer builds have
// different mouth targets and use opposite indices for the round vowel.
function sculpt(base,roma,pose) {
  const p=base.clone();
  const smirk=roma?pose===2:pose>=3;
  const smile=pose===0?1:smirk?.51:0;
  const round=pose===(roma?1:2)?1:0;
  const closed=pose===(roma?3:1)?1:0;
  const drop=(roma?.00375:.00435)*smile+.0051*round-.00038*closed;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(z<.005||y>.072)continue;
    const forward=ramp(z,.005,.042);
    // The chin travels down and back on opening, fading to zero near the
    // hinge. Keep the eyes and the nose still as the cheeks lift.
    const jaw=forward*(1-ramp(y,.016,.046));
    const cheek=smile*bell(abs(x)-.031,.013)*bell(y-.051,.010)*forward;
    const angle=drop*jaw/.061;
    const chin=bell(x,.024)*bell(y-.016,.010);
    const pad=bell(x,.022)*bell(y-.031,.0095);
    let relief=(roma?.0046:.00385)*chin+(.00065+.0018*round)*pad;
    relief+=.00035*(bell(abs(x)-.004,.0027)-bell(x,.0028))*bell(y-(roma?.042:.038),.005);
    if(roma)relief+=.00118*bell(abs(x)-.008,.004)*bell(y-.049,.005)
      -.00432*bell(x,.0105)*bell(y-.0515,.0091);
    p.setXYZ(i,x+x*.02*cheek,y-z*angle+.0015*cheek,
      z+forward*relief+(y-.057)*angle+.0013*cheek);
  }
  return p;
}

// The nose sits on a coarse 72-column grid. Average only the surface
// curvature over its new midpoint vertices, keeping the eye areas intact.
function smoothBridge(geometry) {
  const p=geometry.attributes.position,I=geometry.index.array;
  const sum=new Float32Array(p.count), n=new Uint16Array(p.count);
  const count=72*46*6*4;
  for(let round=0;round<3;round++){
    sum.fill(0);
    n.fill(0);
    for(let j=0;j<count;j+=3){
      for(let k=0;k<3;k++){
        const a=I[j+k],b=I[j+(k+1)%3];
        if(p.getZ(a)<.047)continue;
        sum[a]+=p.getZ(b);
        n[a]++;
      }
    }
    for(let i=0;i<p.count;i++)if(n[i]){
      const dist=Math.hypot(p.getX(i),p.getY(i)-.052);
      const w=.60*(1-ramp(dist,.005,.015));
      if(w)p.setZ(i,p.getZ(i)*(1-w)+sum[i]*w/n[i]);
    }
  }
}

function normal(p,index) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',p);
  g.setIndex(index);
  g.computeVertexNormals();
  return g.attributes.normal;
}

function register(g,shapes) {
  g.attributes.position=shapes[0];
  g.attributes.normal=normal(shapes[0],g.index);
  g.morphAttributes.position=shapes.slice(1);
  g.morphAttributes.normal=shapes.slice(1).map(p=>normal(p,g.index));
  g.computeBoundingSphere();
}

export function jawStudy(face,roma) {
  const skin=roma?face.children.find(n=>n.name==='Roma face and band'&&n.material.metalness<.1)
    :face.getObjectByName('sippy-face-sculpt');
  const lips=roma?[face.getObjectByName('Roma smile')]:face.children.filter(
    m=>m.morphTargetInfluences?.length===5&&[99,231].includes(m.geometry.attributes.position.count));
  const g=skin.geometry;
  if(roma)smoothBridge(g);
  const rest=g.attributes.position.clone(),point=new T.Vector3();
  for(let i=0;i<rest.count;i++){
    point.fromBufferAttribute(rest,i).multiplyScalar(1000);
    // Relax the existing cheek pigment without painting a dark hollow.
    // Limit the edit to the front skin, away from brow and band trim.
    const color=g.attributes.color;
    if(color && point.z>28 && point.y<75){
      const fade=.21*bell(abs(point.x)-37,19)*bell(point.y-49,15);
      const r=color.getX(i),green=color.getY(i),b=color.getZ(i);
      color.setXYZ(i,r,green+fade*Math.max(0,r-green),b+fade*Math.max(0,r-b)*.6);
    }
    // The centre of the underside is visible below the lateral jaw on
    // the Hero heads. Seat this pad above the hood without moving the neck.
    const lift=(roma?4.6:7.4)*(1-ramp(point.y,8,27))*
      (1-ramp(point.z,14,46))*ramp(point.z,-46,-18);
    fitMandible(point,roma?'roma':'sippy');
    // The raised hood crosses the projected ramus on Sippy. Keep the
    // external angle above that line, tapering to zero before the chin.
    const clearance=roma?0:5.6*(1-ramp(point.y,9,27))*
      (1-ramp(point.z,9,38))*ramp(point.z,-41,-19);
    point.y+=lift+clearance;
    turnJaw(point,roma?'roma':'sippy');
    rest.setXYZ(i,point.x*.001,point.y*.001,point.z*.001);
  }
  const forms=Array.from({length:lips[0].morphTargetInfluences.length+1},(_,j)=>sculpt(rest,roma,j-1));
  // The nostril threads share Roma's skin batch. Seat them against
  // the rounded shell alone, excluding the trim from the depth lookup.
  const shell=roma?72*46*6*4:g.index.count;
  const heights=forms.map(p=>profile(p,g.index,shell));
  if(!roma)nares(face,heights[0]);
  if(roma)for(let i=shell;i<g.index.count;i++){
    const id=g.index.array[i], base=forms[0];
    const x=base.getX(id),y=base.getY(id);
    if(abs(x)>.012||y<.043||y>.048||base.getZ(id)<.04)continue;
    for(const [j,p] of forms.entries()){
      const z=heights[j](p.getX(id),p.getY(id));
      if(z)p.setZ(id,z+.00011);
    }
  }
  register(g,forms);
  skin.updateMorphTargets();
  skin.morphTargetInfluences=lips[0].morphTargetInfluences;
  for(const [k,piece] of lips.entries()) {
    const m=piece.geometry;
    const shapes=[m.attributes.position,...m.morphAttributes.position];
    for(const [j,p] of shapes.entries())for(let i=0;i<p.count;i++){
      const patch=roma?Math.floor(i/210):k;
      const cols=roma?35:33;
      if(patch===1){
        // The original enamel extended below the sealed outer corners.
        // Clip each key to the corresponding column before morph blending.
        const aperture=lips[0].geometry;
        const edge=j?aperture.morphAttributes.position[j-1]:aperture.attributes.position;
        const column=i%cols,top=column+(roma?175:66);
        const y=T.MathUtils.clamp(p.getY(i),edge.getY(column),edge.getY(top));
        p.setXY(i,edge.getX(column),y);
      }
      const x=p.getX(i),y=p.getY(i);
      const z=heights[j](x,y);
      if(!z)continue;
      // Opening, tooth strip, lower lip and cupid's bow share their
      // contact edges. Fade the outside of each vermilion into the cheek.
      const u=i%cols*2/(cols-1)-1;
      const t=roma?Math.floor(i%210/cols)/5:Math.floor(i/cols)/6;
      const lower=roma?patch===2:patch===3;
      const v=lower?t:1-t;
      const relief=patch===0?.00041:patch===1?.00063:
        -.00029+.00113*v+sin(PI*v)*(lower?.00140:.00110)*(1-u*u);
      if(patch>=2)p.setY(i,y+lipRelief(u,v,!lower));
      p.setZ(i,z+relief+(patch>=2?lipRelief(u,v,!lower):0));
    }
    register(m,shapes);
    lineMouth(piece,roma,k);
  }
}
