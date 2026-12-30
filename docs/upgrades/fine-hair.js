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
export function sections(m,patches,locks,ink,tier='high') {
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
    const panel=w===22&&rows===7||w===36&&rows===15;
    if(!scalp&&!plait&&!coil&&!panel&&(w!==4||rows<8))continue;
    if(!scalp&&!beard&&!coil&&!plait&&!panel)smooth(m,g);
    const stride=3*w;
    // Ignore hidden upper rows under a hat. Bound the cut in head space
    // so a nod cannot drive new strands through the crown.
    let first=0,last=rows-1;
    if(hat&&!beard) {
      // The studio groom is continuous under the hat. Keep fibres on the
      // exposed nape, ears and sides, and leave the thin crown covered.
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
    // Plaits, coils and the hanging panels behind the ears were left as
    // bare sculpted tubes. Trace them too, with their own lane counts.
    const weight=scalp?(hat?218:136):beard?1:coil?5:plait?21:panel?34:w===4&&rows>=18?10:8;
    jobs.push({g,scalp,beard,plait,coil,panel,first,last,path,weight});
  }
  const low=tier==='low';
  const scale=min(1,(low?470:750)/jobs.reduce((sum,g)=>sum+g.weight,0));
  for(const {g,scalp,beard,plait,coil,panel,first,last,path,weight} of jobs) {
    const {from,width:w}=g;
    const count=max(1,round(scale*weight));
    // Clumps: neighbouring strands share a lane offset and a shade, so
    // the hair gathers into locks instead of an even combed shell.
    let clumpLane=0,clumpShade=1,clumpLeft=0;
    for(let k=0;k<count;k++){
      if(!clumpLeft) {
        clumpLeft=2+floor(random()*4);
        clumpLane=(random()-.5)*(scalp?.9:.34);
        clumpShade=.78+.44*random();
      }
      clumpLeft--;
      const stray=!scalp&&random()<.07;
      const phase=random()*TAU,shade=(.29+(ink.getX(from/3)>.41?1.49:3.21)*random()**1.2)*clumpShade;
      const crest=(k+.7*random())/count;
      let offset=scalp?w*crest:(crest-.5)*w*(coil?.96:.61)+clumpLane;
      if(stray)offset+=(random()-.5)*w*.5;
      const breadth=beard?.00021:.00031+.00033*random();
      const rise=(beard?.00063:scalp?.00234:plait?.0038:.00366)*(.41+random());
      const swept=w===4&&g.rows===19;
      const left=swept?2+round(2*random()):first+floor(random()*(last-first)*.17);
      let start=left,end=last-floor(random()*(last-first)*.19);
      // Panels are short sheets. Trace each strand over most of the
      // sheet so the fibres follow the authored fall of the hair.
      if(panel){start=first;end=last;}
      if(scalp) {
        end=0;
        const bottom=from+3*floor(offset);
        if(sidePart&&V[bottom+2]>3)continue;
        start=hat?7:5+round(13*random());
        if(hat) {
          while(start>1&&V[bottom+3*w*start+1]>head+.61)start--;
          if(start<2)continue;
        }
        // A few fringe strands stop short of the rim so the hairline is
        // a broken density ramp rather than one even curtain.
        if(!hat&&random()<.2)end=1;
      }
      const n=min(low?11:16,abs(end-start));
      const hairline=scalp&&(!hat||V[from+floor(offset)*3+2]<1.1);
      const fall=(hairline?.0018:.00043)*random();
      const extension=hairline?.0005+random()*.0088:0;
      // Stray strands lift further off the lock and wander sideways.
      const lift=stray?1.9+random():1, wander=stray?(random()-.5)*.9:0;
      for(let j=0;j<=n;j++) {
        const t=j/n, arch=sin(t*PI),r=round(start+(end-start)*t);
        const u=(scalp?offset+.065*r+.15*sin(phase+t*5):path[r]+offset+.139*sin(phase+7*t))+wander*t*t;
        const col=floor(u),base=from/3+w*r;
        const i=base+(col%w+w)%w, q=base+((col+1)%w+w)%w;
        const behind=hairline?i+w:i;
        const h=rise*arch*(1+.34*sin(phase+6*t))*lift;
        const radius=breadth*min(1,5*t)*(1-.79*t*t)*(stray?.7:1);
        const vertex=links.length*2;
        if(j)indices.push(vertex-2,vertex-1,vertex,vertex,vertex-1,vertex+1);
        links.push({i,q,u:u-col,h,radius,drop:fall*t*t,behind,reach:extension*t**7});
        const light=shade*(.89+.2*arch);
        // Hairline roots fade in from the skin over the first third of
        // the strand, so the scalp edge thins out gradually.
        const root=hairline?.18+.82*ease(t,0,.34):1;
        for(let s=0;s<2;s++)rgb.push(ink.getX(i)*light,ink.getY(i)*light,ink.getZ(i)*light,(1-.76*t**5)*root);
      }
    }
  }
  // Baby hairs: short, fine strands rooted on the hairline ring that
  // lie almost flat on the forehead and temples. Their roots are pinned
  // to the ring edge, which the root-slip check follows like any other.
  const cap=jobs.find(j=>j.scalp);
  if(cap&&!hat) {
    const {from,width:w}=cap.g;
    const wisps=low?52:108;
    for(let k=0;k<wisps;k++) {
      const u=(k+random())/wisps*w, front=V[from+3*floor(u)+2];
      if(front<-2.5)continue;
      const phase=random()*TAU, shade=.4+1.6*random()**1.4;
      const n=low?3:4, sweep=(random()-.5)*1.15, len=.0012+random()*.0046;
      for(let j=0;j<=n;j++) {
        const t=j/n, lane=u+sweep*t, col=floor(lane), base=from/3;
        const i=base+(col%w+w)%w, q=base+((col+1)%w+w)%w;
        const vertex=links.length*2;
        if(j)indices.push(vertex-2,vertex-1,vertex,vertex,vertex-1,vertex+1);
        links.push({i,q,u:lane-col,h:.00042*sin(t*PI)**.7,radius:.0002*(1-.78*t),
          drop:0,behind:i+w,reach:len*t});
        const light=shade*(.8+.2*sin(t*PI));
        for(let s=0;s<2;s++)rgb.push(ink.getX(i)*light,ink.getY(i)*light,ink.getZ(i)*light,(.62-.5*t*t)*(j?1:.35));
      }
    }
  }
  return {links,indices,rgb};
}
