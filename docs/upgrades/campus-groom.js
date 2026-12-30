// The studio has two crops of the same indexed rows, one live and one
// quantised. Use their original centimetres until the rig poses the head.
import * as T from 'three';

const {sin,cos,abs,PI,max,min,floor}=Math;
const ease=T.MathUtils.smoothstep;
const vec=()=>new T.Vector3();

// The exported beard ends at a single sharp edge below the jaw. Curl the
// lower rows under the chin, tucking the hem inside the jaw. Keep the cheek
// edge irregular and soft, without changing skin or lip vertices.
function jaw({V,N,head},color,g) {
  const {from,width:w,rows:r}=g;
  const at=(j,k)=>from+3*(j*w+k);
  const p=vec(),q=vec(),n=vec();
  const centre=new T.Vector3(0,head-4,1);
  for(let k=0;k<w;k++) {
    const hem=vec().fromArray(V,at(0,k));
    const jaw=hem.clone().lerp(centre,.38);
    const edge=abs(2*k/(w-1)-1);
    const variation=.5+.27*sin(2.64*k)+.23*cos(5.54*k);
    const roll=hem.clone().lerp(jaw,.21);
    roll.y+=.085*variation;
    for(let j=3;j>=0;j--) {
      const i=at(j,k);
      if(j===0)p.copy(jaw);
      if(j===1)p.copy(roll);
      if(j===2)p.fromArray(V,at(1,k)).lerp(hem,.26);
      if(j===3)p.fromArray(V,at(2,k)).lerp(q.fromArray(V,i),.49);
      p.toArray(V,i);
    }
    for(let j=0;j<r;j++) {
      const i=at(j,k);
      const border=max(ease(j,r-5,r-1),ease(edge,.87,1));
      const inside=(.012+.036*variation)*border;
      p.fromArray(V,i).lerp(centre,inside).toArray(V,i);
      const shade=(.57+.21*variation+.18*border)*(.69+.31*ease(j,0,4));
      color.setXYZ(i/3,color.getX(i/3)*shade,color.getY(i/3)*shade,color.getZ(i/3)*shade);
    }
  }
  for(let k=0;k<w;k++)for(let j=0;j<r;j++){
    p.fromArray(V,at(j,min(k+1,w-1))).sub(n.fromArray(V,at(j,max(0,k-1))));
    q.fromArray(V,at(min(r-1,j+1),k)).sub(n.fromArray(V,at(max(0,j-1),k)));
    p.cross(q).normalize().toArray(N,at(j,k));
  }
}

// Each hanging temple lock starts with a square cut end. Fit the centre
// of that ring to the closest point on the actual hairline and fair the
// next three rings into it, leaving its characteristic curl farther down.
function root({V},cap,lock) {
  const a=vec(),b=vec(),nearest=vec(),old=vec();
  for(let j=0;j<4;j++)old.add(a.fromArray(V,lock.from+3*j));
  old.multiplyScalar(.25);
  let d=Infinity;
  const edge=new T.Line3();
  for(let k=0;k<cap.width;k++) {
    edge.start.fromArray(V,cap.from+3*k);
    edge.end.fromArray(V,cap.from+3*((k+1)%cap.width));
    edge.closestPointToPoint(old,true,a);
    const distance=a.distanceToSquared(old);
    if(distance<d){d=distance;nearest.copy(a);}
  }
  for(let j=0;j<4;j++) {
    const i=lock.from+j*12;
    const amount=1-ease(j,-.6,3.86);
    for(let k=i;k<i+12;k+=3){
      b.fromArray(V,k);
      if(j===0)b.sub(old).multiplyScalar(.072).add(nearest);
      else b.addScaledVector(a.subVectors(nearest,old),amount);
      b.toArray(V,k);
    }
  }
}

// Break up the flat curtain showing between the longer locks. The large
// square end ring of each lock comes to a staggered tip. Keep braid ties
// and the pin line well above the moving sections unchanged.
function ends({V,head,spec},g,panel) {
  const {width:w,rows,from}=g;
  if(g===panel) {
    for(let k=0;k<w;k++){
      const lift=.92+.29*cos(k*1.78)+.25*sin(k*2.46);
      V[from+k*3+1]+=lift;
      V[from+(k+w)*3+1]+=.31*lift;
    }
  }
  const short=spec.hat&&w===4&&rows===8;
  const tail=panel&&from>panel.from&&w===4&&(rows===12||rows===16);
  if(!short&&!tail)return;
  const a=vec(),mid=vec();
  for(let j=0;j<4;j++){
    const i=from+(short?j:rows-1-j)*w*3;
    const gate=1-ease(j,0,3);
    mid.set(0,0,0);
    for(let k=i;k<i+w*3;k+=3)mid.add(a.fromArray(V,k));
    mid.divideScalar(w);
    const shift=short?0:.17+.22*sin(from*.58);
    for(let k=i;k<i+w*3;k+=3) {
      a.fromArray(V,k).lerp(mid,(short?.55:.71)*gate);
      if(short){
        // The first two rows under a brim used to poke out like pegs.
        const trim=.084*gate*ease(mid.y-head,-.31,1.65);
        a.x*=1-trim;
        a.z-=trim*(mid.z+1.9);
      }else a.y+=gate*shift;
      a.toArray(V,k);
    }
  }
}

// Reuse the comb's tapered strips and edge bindings. The beard is an open
// sheet, so its strands follow the columns down, never wrapping around the
// seam. Moustaches fan from the philtrum toward the corners of the lips.
function layer({links,indices,rgb},ink,beard,whiskers,temples,scalp,hat,tier='high') {
  let seed=543627;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const low=tier==='low';
  const air=(g,first,last,at,rise,shade,breadth,extra=0)=>{
    const length=abs(last-first);
    if(links.length+length+1>13700)return;
    const phase=rand()*2*PI,fall=.00019+.00049*rand();
    for(let h=0;h<=length;h++) {
      const t=h/length, row=first+(last>first?h:-h);
      const lane=at(t), col=floor(lane);
      const base=g.from/3+row*g.width;
      const i=base+(col+g.width)%g.width,q=base+(col+1+g.width)%g.width;
      const height=rise*sin(t*PI)*(.83+.17*cos(8*t+phase));
      const k=links.length*2;
      if(h)indices.push(k-2,k-1,k,k,k-1,k+1);
      links.push({i,q,u:lane-col,h:height,radius:breadth*min(1,4*t)*(1-.87*t*t),
        drop:fall*t*t,behind:i+Math.sign(first-last)*g.width,reach:extra*t**5});
      for(let j=0;j<2;j++)
        rgb.push(shade*ink.getX(i),shade*ink.getY(i),shade*ink.getZ(i),1-.78*t**5);
    }
  };
  if(beard)for(let k=0;k<(low?330:532);k++) {
    const phase=rand()*PI*2, u=1+45.9*rand();
    const first=k%3===0?14:5+floor(10*rand()), last=max(1,first-3-floor(5*rand()));
    const curl=(.22+.51*rand())*(rand()>.5?1:-1);
    const lane=t=>u+.23*sin(phase+5*t)+curl*t;
    air(beard,first,last,lane,.001+.0021*rand(),.21+1.61*rand()**2,.00016+.00019*rand(),.00052*rand());
  }
  for(const g of whiskers)for(let k=0;k<(low?40:65);k++) {
    const u=k*4.944, slope=1.75*(rand()-.5);
    const first=floor(9*rand()), last=min(13,first+4+floor(5*rand()));
    air(g,first,last,t=>u%8+slope*t,.00056+.00082*rand(),.18+2.34*rand()**2,.0002+.00014*rand(),.00037*rand());
  }
  for(const g of temples)for(let k=0;k<(low?32:52);k++) {
    const u=4*rand(), sway=.65*rand()-.325;
    air(g,floor(5*rand()),8+floor(4*rand()),t=>u+sway*sin(4*t),.00044+.0016*rand(),
        .19+2.1*rand()**2,.00017+.00016*rand(),.0021*rand());
  }
  // Short, soft hairs break up the perfectly regular cap edge. On the
  // costumed rigs keep them below the hat, as in the original comb.
  // Hairline strands now vary in length and spacing, and a few escape
  // upward as flyaways, so the edge is no longer one even fringe.
  const edge=low?150:236;
  if(scalp)for(let k=0;k<edge;k++){
    const u=(k+rand())/edge*scalp.width;
    const t=min(u,scalp.width-u);
    if(hat&&t>9)continue;
    const bend=.117+.34*rand(), fly=rand()<.24;
    // Length varies more than the old fringe, and some hairs stop early,
    // so the scalp edge thins out instead of ending on one line.
    const reach=.0004+.0054*rand()**1.35+(fly?.0024:0);
    air(scalp,(fly?4:2)+floor(4*rand()),rand()<.18?1:0,x=>u+sin(3*x+k)*bend,.00026+.00085*rand()+(fly?.0009:0),
      .21+1.87*rand()**2,.00018+.00021*rand(),reach);
  }
}

export function groom(m,actor,locks) {
  const scalp=locks.find(g=>g.width===36&&g.rows===19);
  const panel=locks.find(g=>g.width===22&&g.rows===7||g.width===36&&g.rows===15);
  const temples=locks.filter(g=>!g.beard&&g.width===4&&g.rows===12&&m.V[g.from+2]>3&&(!panel||g.from<panel.from));
  for(const g of locks)if(!g.beard)ends(m,g,panel);
  for(const g of temples)root(m,scalp,g);
  const beard=locks.find(g=>g.beard&&g.width===49);
  const whiskers=locks.filter(g=>g.beard&&g.width===8);
  const {position,color}=actor.body.geometry.attributes;
  if(beard)jaw(m,color,beard);
  const frame=actor.body.getObjectByName('Ear folds').matrix;
  return {
    layer:(comb,ink,tier)=>layer(comb,ink,beard,whiskers,temples,scalp,m.spec.hat,tier),
    fall:()=>{
      // Gravity resolved tangent to the posed head. Bend only the free
      // end after skinning. Deterministic on seek and never integrates drift.
      for(const g of temples){
        const e=frame.elements;
        const s=.0045;
        for(let j=2;j<g.rows;j++){
          const h=s*ease(j,2,g.rows-1), start=g.from/3+j*g.width;
          for(let i=start;i<start+g.width;i++)
            position.setXYZ(i,position.getX(i)+e[4]*e[5]*h,
              position.getY(i)+(e[5]*e[5]-1)*h,position.getZ(i)+e[6]*e[5]*h);
        }
      }
    }
  };
}
