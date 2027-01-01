import * as T from 'three';
import {comb} from './campus-comb.js';

const {sin,cos,abs,min,max,floor,PI}=Math;
const rise=T.MathUtils.smoothstep;

// Soften the high edge below the cheekbone, round the hollow under the
// mouth and let the beard run into the temple only in front of the ear.
function growth(x,y,z) {
  const a=abs(x);
  const side=rise(a,5.1,6.8)*rise(z,-.9,1.5);
  const cheek=-y-6.12+.055*x*x+1.48*side+.16*cos(4.2*x+.7*y);
  const chin=Math.hypot(x/3.05,(y+6.08)/1.77);
  return rise(cheek,-.95,1.53)*rise(chin,.89,1.31)*rise(z,-2.2,.55);
}

export function facialHair(mesh,m,face,patches,cap,skin,half,id) {
  const curls=patches.filter(g=>g.width===4&&(g.rows===8||g.rows===5));
  const beard=curls.some(g=>g.rows===8),lip=curls.some(g=>g.rows===5);
  // The three museum stubbles, picker and two walking roles keep
  // shorter growth than the full cut.
  const strength=beard ? 1 : id===44 ? .23 : id===42 ? .38 : [8,25,33,36].includes(id) ? .57 : 0;
  if(!lip&&!strength)return;
  // The old square tubes stand on edge through the chin. Retire just
  // their triangles. Visitor hand and sleeve offsets must remain stable.
  const {geometry}=mesh;
  if(curls.length) {
    const indices=geometry.index.clone();
    for(const g of curls)indices.array.fill(0,g.start,g.end);
    geometry.setIndex(indices);
  }
  const {color,locks}=geometry.attributes;
  const ink=new T.Color().fromBufferAttribute(color,cap.from/3);
  const {V,head}=m,{width:w}=face;
  const tone=new T.Color(),tint=new T.Color();
  // Replace the baked pigment only around the original beard. Let skin
  // show through short growth. The pigment carries the cut at a distance.
  for(let j=face.from;j<face.to;j+=3) {
    const i=j/3,x=V[j],y=V[j+1]-head,z=V[j+2];
    if(y>-.75||z<-2.3)continue;
    const u=abs(x)/half;
    const moustache=lip&&z>5.1 ? rise(-y-.48*u*u,4.53,5.18)
      *(1-rise(-y-.51*u*u,5.43,5.78))*(1-rise(u,.72,1.14)) : 0;
    if(moustache) {
      tone.fromBufferAttribute(color,i).lerp(ink,.93*moustache);
      color.setXYZ(i,tone.r,tone.g,tone.b);
    }
    if(!strength)continue;
    const d=growth(x,y,z);
    const base=rise(-y-6+.053*x*x+.7*sin(.8*x)**2,-.52,.57)
      *rise(abs(x)/2.1+abs(y+6.2)/1.45,.95,1.73)*rise(z,-2.2,-.56);
    const density=strength*d;
    const grain=.91+.056*sin(11*x+3.6*y)+.037*cos(x*7.1-y*4);
    tint.copy(skin).lerp(ink,min(1,density*(beard ? .98 : .84)*grain));
    tone.fromBufferAttribute(color,i).lerp(tint,max(base,.88*d));
    color.setXYZ(i,tone.r,tone.g,tone.b);
    // The front-facing skin coordinates fold in profile. Ease their
    // fine grain into the attached hair before the sideburn.
    if(z>.3)locks.setZ(i,.2+.008*density*(.95-.89*rise(abs(x),4.3,6.3)));
  }

  // Each root binds to an edge of the live skull. Sweep the following
  // samples over successive rows of the same posed mesh, so the jaw can
  // drop and the lip can lift without sliding the hair across the skin.
  const layer=({links,indices,rgb},_,tier)=>{
    let seed=13123+id*773;
    const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    const low=tier==='low';
    function strand(row,lane,n,sweep,height,radius,opacity) {
      // The grid widens and rolls under the chin. Shorten or skip
      // strands where another row would bridge across that turn.
      const k=face.from+3*(row*w+floor(lane));
      const limit=n===1 ? .61 : 1.65;
      while(n) {
        const q=k-3*w*n;
        if(Math.hypot(V[k]-V[q],V[k+1]-V[q+1],V[k+2]-V[q+2])<=limit)break;
        n--;
      }
      if(!n)return;
      const phase=2*PI*rand(),light=.44+1.34*rand()**2;
      const colour=ink.clone().multiplyScalar(light);
      // Stubble also grows from the diagonal edges of the cheek grid.
      // Varying its start height avoids an evenly dotted row of roots.
      const diagonal=n===1&&!beard&&lane-floor(lane)<.71;
      if(diagonal)sweep*=1-(lane-floor(lane));
      for(let j=0;j<=n;j++) {
        const t=j/n,arch=sin(PI*t);
        const u=lane+t*sweep+.24*arch*cos(t*4+phase),col=floor(u);
        const i=face.from/3+(row-j)*w+col,k=2*links.length;
        if(j)indices.push(k-2,k-1,k,k,k-1,k+1);
        const q=i+1-(diagonal&&j===0?w:0);
        links.push({i,q,u:u-col,h:height*(.52*arch+.74*t),
          radius:radius*(1-.94*t*t),drop:0});
        const alpha=opacity*(n===1 ? .75-.61*t : (.27+.73*rise(t,0,.38))*(1-.84*t**4));
        for(let b=0;b<2;b++)rgb.push(colour.r,colour.g,colour.b,alpha);
      }
    }
    const mid=w/2;
    if(strength)for(let row=2;row<36;row++)for(let side of [-1,1])for(let col=0;col<27;col++){
      const k=face.from+3*(row*w+mid+side*col);
      const x=V[k],y=V[k+1]-head,z=V[k+2];
      const d=growth(x,y,z);
      if(!d)continue;
      const fill=beard?1.16:.79;
      const count=floor((low ? .62 : 1)*fill*(.56+.81*d)+rand());
      for(let j=0;j<count;j++){
        const lane=mid+side*(col+rand());
        const n=min(row-1,beard?2+floor(2.67*rand()):1);
        const height=(beard ? .0011+.0027*rand() : .00033+.0012*rand())*(.5+.57*d);
        strand(row,lane,n,-side*col*.014*n+.66*(rand()-.5),height,
          (.00024+.000246*rand())*(low?1.12:1),(.39+.51*d)*(beard?1:.41+.82*strength));
      }
    }
    if(lip)for(let side of [-1,1])for(let i=0;i<(low?148:220);i++){
      const u=rand(),x=(.037+.89*u)*half;
      const row=21-(rand()<1.18*u*u?1:0)-(rand()<.24?1:0)+(rand()<.26*(1-u)?1:0);
      const n=row-19+(rand()<.15+.78*u?1:0)+(u>.75&&rand()<.35?1:0);
      if(n<1)continue;
      let col=mid;
      const base=face.from+3*row*w;
      while(V[base+3*(col+1)]<x)col++;
      const left=V[base+3*col];
      const offset=col-mid+(x-left)/(V[base+3*(col+1)]-left);
      strand(row,mid+side*offset,n,side*(.18+.69*u+.46*rand()),
        .00165+.0018*rand(),.00027+.00018*rand(),.59+.37*sin(PI*u));
    }
  };
  return comb({body:mesh},[],m,{layer,name:'Combed strands'});
}
