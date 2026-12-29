// Prepare the cut in the rest pose (cm). The scalp, layered sweeps and
// coils are separate surfaces. Never grow hair from a tie, hat or earring.
import {Vector3,MathUtils} from 'three';
const {smoothstep:ease}=MathUtils;
const {sin,cos,PI,abs,min,max,round,floor}=Math;
const TAU=2*PI;
const vec=()=>new Vector3();

function smooth(m,g) {
  const {head,V,N}=m,{width:w,rows}=g;
  const a=vec(),c=vec(),dir=vec(),point=vec(),step=3*w;
  const at=r=>g.from+r*step;
  const centers=[];
  for(let j=0;j<rows;j++) {
    const center=vec();
    for(let i=at(j);i<at(j+1);i+=3)center.add(a.fromArray(V,i));
    centers.push(center.divideScalar(w));
  }
  // Follow the head shape under the fringe. Take the sharp edge off
  // short, polygonal turns without collapsing a curl's cross-section.
  const fringe=w===4&&rows===19;
  const wave=sin(g.from*.117);
  for(let r=0;r<rows;r++) {
    const t=r/(rows-1),mid=centers[r];
    const part=sin(PI*t),split=sin(.331*g.from+3*t);
    const bend=c.set(0,0,0);
    if(r&&r<rows-1)
      bend.lerpVectors(centers[r-1],centers[r+1],.5).sub(mid).multiplyScalar(.51).clampLength(0,.18);
    if(fringe) {
      const u=part*ease(mid.z,4,8);
      // Seat the leading edge under the part. Exposed, evenly spaced
      // tips formerly crossed upright hairs and made a grid at the brow.
      const root=1-ease(t,.015,.21);
      const crown=ease(mid.y-head,7,12);
      bend.z+=u*(.049-.59*crown+.103*split);
      bend.y+=u*.146*split;
      point.set(mid.x,.51*(mid.y-head),mid.z+1.9).normalize();
      for(let i=at(r);i<at(r+1);i+=3)a.fromArray(V,i).addScaledVector(point,-root*(.57+.16*wave)).toArray(V,i);
    }
    const y=mid.y-head;
    // Keep ties, temple hardware and the collar clear. Only soften
    // the body of the lock, leaving its ends and pins on their anchors.
    const shape=ease(y,-8.2,-2.2)*ease(part,0,.46);
    dir.set(mid.x,.51*y,.72*(mid.z+1.9)).normalize();
    if(y>-.7&&w===4&&rows>=11&&rows<=19) {
      // Offset adjacent sweeps differently so they overlap at the
      // part instead of repeating a row of equally high parallel ribs.
      const twist=wave*sin(PI*t)*(.19+.084*cos(5*t+split));
      bend.x+=twist*dir.z;
      bend.z-=twist*dir.x;
      bend.addScaledVector(dir,.148*wave*part);
    }
    for(let i=at(r);i<at(r+1);i+=3){
      point.fromArray(V,i).addScaledVector(bend,shape).toArray(V,i);
      a.fromArray(N,i);
      const light=.46*ease(a.dot(dir),-.72,.55);
      a.lerp(dir,light).normalize().toArray(N,i);
    }
  }
}

// Interpolate the two edge vertices of every crossed ring in the *posed*
// head. A lifted tip may curl away but its root always lies on a triangle.
export function sections(m,patches,locks,ink) {
  const {V,N,head}=m;
  const hat=!!m.spec?.hat||m.groups.some(g=>/hat|cap|toque/i.test(g.name));
  const links=[],indices=[],rgb=[],normal=vec(),radial=vec();
  let seed=1793;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const jobs=[];
  const sidePart=patches.some(p=>p.width===4&&p.rows===19);
  for(const g of patches) {
    const {from,width:w,rows}=g;
    if(locks.getZ(from/3)<.55||rows<5)continue;
    const beard=g.beard||from<patches[0].from;
    const scalp=w===36&&rows===19;
    const plait=w===8&&rows>=24;
    const coil=w===7&&rows<=7;
    if(!scalp&&!plait&&!coil&&(w!==4||rows<8))continue;
    if(!scalp&&!beard&&!coil&&!plait)smooth(m,g);
    const stride=3*w;
    // Ignore hidden upper rows under a hat. Bound the cut in head space
    // so a nod cannot drive new strands through the crown.
    let first=0,last=rows-1;
    if(hat&&!beard) {
      const open=j=>{
        for(let i=from+j*stride;i<from+(j+1)*stride;i+=3)if(V[i+1]-head>1.65)return false;
        return true;
      };
      if(!scalp) {
        while(first<last&&!open(first))first++;
        while(last>first&&!open(last))last--;
        if(last-first<3)continue;
      }
    }
    if(scalp) {
      // Use the actual head circumference for the colour striations,
      // rather than stretching one small curl over the entire crown.
      for(let r=0;r<rows;r++)for(let k=0;k<w;k++) {
        const a=3*TAU*k/w+.14*sin(k*.87)-.117*r+.21*sin(r*.26+k*TAU/12);
        locks.setXYZ(from/3+r*w+k,cos(a),sin(a),.6+.4*r/(rows-1));
      }
    }
    // Follow the exposed side even as the tube frame rolls. Avoid an
    // abrupt wrap at the angular seam of the ring.
    let crest=0;
    const path=[];
    for(let r=0;r<rows;r++) {
      const p=from+r*stride;
      radial.set(V[p],.58*(V[p+1]-head),V[p+2]+1.9).normalize();
      let dot=-Infinity,col=0;
      for(let j=0;j<w;j++){
        const d=normal.fromArray(N,p+3*j).dot(radial);
        if(d>dot){dot=d;col=j;}
      }
      col+=w*round((crest-col)/w);
      crest=r===0?col:crest+.46*(col-crest);
      path.push(crest);
    }
    const weight=scalp?(hat?218:136):beard?1:coil?5:plait?21:w===4&&rows>=18?10:8;
    jobs.push({g,scalp,beard,plait,coil,first,last,path,weight});
  }
  const scale=min(1,750/jobs.reduce((sum,g)=>sum+g.weight,0));
  for(const {g,scalp,beard,plait,coil,first,last,path,weight} of jobs) {
    const {from,width:w}=g;
    const count=max(1,round(scale*weight));
    for(let k=0;k<count;k++){
      const phase=random()*TAU,shade=.29+(ink.getX(from/3)>.41?1.49:3.21)*random()**1.2;
      const crest=(k+.7*random())/count;
      const offset=scalp?w*crest:(crest-.5)*w*(coil?.96:.61);
      const breadth=beard?.00021:.00031+.00033*random();
      const rise=(beard?.00063:scalp?.00234:plait?.0038:.00366)*(.41+random());
      const swept=w===4&&g.rows===19;
      const left=swept?2+round(2*random()):first+floor(random()*(last-first)*.17);
      let start=left,end=last-floor(random()*(last-first)*.19);
      if(scalp) {
        end=0;
        const bottom=from+3*floor(offset);
        if(sidePart&&V[bottom+2]>3)continue;
        start=hat?7:5+round(13*random());
        if(hat) {
          while(start>1&&V[bottom+3*w*start+1]>head+.61)start--;
          if(start<2)continue;
        }
      }
      const n=min(16,abs(end-start));
      const hairline=scalp&&(!hat||V[from+floor(offset)*3+2]<1.1);
      const fall=(hairline?.0018:.00043)*random();
      const extension=hairline?.0012+random()*.0056:0;
      for(let j=0;j<=n;j++) {
        const t=j/n, arch=sin(t*PI),r=round(start+(end-start)*t);
        const u=scalp?offset+.065*r+.15*sin(phase+t*5):path[r]+offset+.139*sin(phase+7*t);
        const col=floor(u),base=from/3+w*r;
        const i=base+(col%w+w)%w, q=base+((col+1)%w+w)%w;
        const behind=hairline?i+w:i;
        const h=rise*arch*(1+.34*sin(phase+6*t));
        const radius=breadth*min(1,5*t)*(1-.79*t*t);
        const vertex=links.length*2;
        if(j)indices.push(vertex-2,vertex-1,vertex,vertex,vertex-1,vertex+1);
        links.push({i,q,u:u-col,h,radius,drop:fall*t*t,behind,reach:extension*t**7});
        const light=shade*(.89+.2*arch);
        for(let s=0;s<2;s++)rgb.push(ink.getX(i)*light,ink.getY(i)*light,ink.getZ(i)*light,1-.76*t**5);
      }
    }
  }
  return {links,indices,rgb};
}
