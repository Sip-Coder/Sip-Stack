import * as T from 'three';

const {abs,max,min,exp,sin,PI}=Math;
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

// Rasterise only the lower face into scanline bins at build time. Lips can
// follow real triangles on both heads even after rounding the nose.
function profile(p,index,count=index.count) {
  const bins=Array.from({length:50},()=>[]);
  const I=index.array;
  for(let i=0;i<count;i+=3){
    const a=I[i],b=I[i+1],c=I[i+2];
    const y=p.getY(a),yb=p.getY(b),yc=p.getY(c);
    const lo=Math.floor(min(y,yb,yc)*1000),hi=Math.floor(max(y,yb,yc)*1000);
    if(lo>49||hi<12||p.getZ(a)<.025||abs(p.getX(a))>.035)continue;
    const x=p.getX(a),bx=p.getX(b)-x,cx=p.getX(c)-x;
    const by=yb-y,cy=yc-y,det=bx*cy-by*cx;
    if(abs(det)<1e-13)continue;
    const tri={x,y,bx,cx,by,cy,det,z:p.getZ(a),zb:p.getZ(b),zc:p.getZ(c)};
    for(let j=max(0,lo);j<=min(49,hi);j++)bins[j].push(tri);
  }
  return (x,y)=>{
    let z=0;
    for(const t of bins[Math.floor(y*1000)]){
      const dx=x-t.x,dy=y-t.y;
      const a=(dx*t.cy-dy*t.cx)/t.det,b=(t.bx*dy-t.by*dx)/t.det;
      if(a>=-1e-5&&b>=-1e-5&&a+b<=1.00001)z=max(z,t.z*(1-a-b)+t.zb*a+t.zc*b);
    }
    return z;
  };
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
  const forms=Array.from({length:lips[0].morphTargetInfluences.length+1},(_,j)=>sculpt(g.attributes.position,roma,j-1));
  // The nostril threads share Roma's skin batch. Seat them against
  // the rounded shell alone, excluding the trim from the depth lookup.
  const shell=roma?72*46*6*4:g.index.count;
  const heights=forms.map(p=>profile(p,g.index,shell));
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
      const x=p.getX(i),y=p.getY(i);
      const z=heights[j](x,y);
      if(!z)continue;
      // Opening, tooth strip, lower lip and cupid's bow share their
      // contact edges. Fade the outside of each vermilion into the cheek.
      const patch=roma?Math.floor(i/210):k;
      const cols=roma?35:33;
      const u=i%cols*2/(cols-1)-1;
      const t=roma?Math.floor(i%210/cols)/5:Math.floor(i/cols)/6;
      const lower=roma?patch===2:patch===3;
      const v=lower?t:1-t;
      const relief=patch===0?.00041:patch===1?.00063:
        -.00029+.00113*v+sin(PI*v)*(lower?.00140:.00110)*(1-u*u);
      p.setZ(i,z+relief);
    }
    register(m,shapes);
  }
}
