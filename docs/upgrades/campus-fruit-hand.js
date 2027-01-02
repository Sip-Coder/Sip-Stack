// The peel holds its shape. Fit one continuous piece of skin around it,
// from the inner wrist through the webs to the five contact pads.
// Local coordinates (cm) are height on the fruit, distance along the
// palm and depth toward the back of the hand.
import {Vector3, MathUtils} from 'three';
import {freeLength} from './hand-proportions.js';
import {fitHand} from './campus-fingers.js';

const {sin,cos,PI,exp,max,hypot}=Math;
const {lerp,smoothstep:ease}=MathUtils;
const vec=(...v)=>new Vector3(...v);
const ring=(f,k,j)=>209+96*f+8*k+(j+8)%8;
const bell=v=>exp(-v*v);

export function fruitHand(m,actor,hand,centre,radius) {
  // Reuse the free hand's welded index buffer, nail chart and cuticles.
  // Its free gesture animator is deliberately not installed on the grip.
  fitHand(actor,hand,m.man);
  const {side,from}=hand;
  const size=m.man?1.1:1;
  const pts=Array.from({length:681},()=>vec());
  const index=pts.map((_,i)=>i);
  const widths=[1.12,.988,.914,1.012,.92,.832,.899,.815,.809,.778,.60,.265];
  const {color,stitch}=actor.body.geometry.attributes;
  // Keep the shared nail and crease chart. Fit the plate to each digit
  // and warm the loaded pulp without changing the actor's base skin tone.
  function finish(i,back,k,f){
    const v=hand.vert+i;
    const load=max(0,-back)*bell((k-8)/1.65);
    const fold=max(0,back)*(bell((k-3)/.92)+.6*bell((k-6)/.78));
    color.setXYZ(v,color.getX(v)*(1+.041*load+.012*fold),
      color.getY(v)*(1-.047*load-.024*fold),color.getZ(v)*(1-.036*load-.018*fold));
    if(f<4&&k>=7){
      const x=(26.4-17.6*f)*100;
      stitch.setX(v,Math.round(x+(stitch.getX(v)-x)*[1.04,.98,1.06,1.17][f]));
    }
  }
  const normal=(h,a)=>vec((radius(h-.01)-radius(h+.01))*50,sin(a),cos(a)).normalize();
  const at=(h,a,d)=>vec(h,radius(h)*sin(a),radius(h)*cos(a)).addScaledVector(normal(h,a),d);
  // The proximal joints are staggered. The little finger starts nearer
  // the wrist and turns further under the fruit than its neighbours.
  const level=[1.02,-.67,-2.24,-3.47];
  const roots=[.98,-.82,-2.53,-4.07];
  const distal=[1.53,1.74,1.69,1.52];
  const station=[0,.14,.29,.375,.45,.595,.69,.761,.82,.897,.961,1];
  let middle;
  for(const f of [1,0,2,3]) {
    const r=[.824,.855,.793,.675][f]*size;
    const startAngle=[.124,.16,.085,-.021][f];
    const start=vec(roots[f]*size+1.88*(size-1),[.64,.83,.39,-.22][f],
      [5.28,5.41,4.95,4.36][f]+1.28*(size-1));
    const offset=start.sub(at(level[f],startAngle,r+.03));
    const centres=[],pads=[];
    // Refit after wrapping. Changing the angle along the peel keeps
    // the same radial contact on the smaller latitudes near the stem.
    let end=distal[f]+(size-1)*.82;
    for(let pass=0;pass<6;pass++){
      centres.length=pads.length=0;
      for (let k=0;k<12;k++) {
        // Offset the hinge stations independently, keeping both ends fixed.
        const t=station[k]+[.009,-.008,.004,.022][f]*sin(PI*station[k]),blend=ease(t,0,.6);
        const a=lerp(startAngle,end,t);
        const h=level[f]+[.104,.018,-.05,-.093][f]*t;
        const c=at(h,a,r*(1.009-.292*t)+.021+.14*bell((k-3)/1.24));
        c.addScaledVector(offset,1-blend);
        centres.push(c);
        pads.push(normal(h,a));
      }
      const reach=centres.slice(1).reduce((sum,c,j)=>sum+c.distanceTo(centres[j]),0);
      if(f===1)middle=reach;
      const error=middle*freeLength[f]-reach;
      if(Math.abs(error)<.002)break;
      end+=error/(radius(level[f])+r);
    }
    for (let k=0;k<12;k++) {
      // Leave a fleshy pad while flattening the back at the nail.
      const tangent=centres[Math.min(11,k+1)].clone().sub(centres[max(0,k-1)]).normalize();
      const across=tangent.clone().cross(pads[k]).normalize();
      const dorsal=across.clone().cross(tangent);
      for(let j=0;j<8;j++){
        const theta=j*PI/4, back=cos(theta), edge=sin(theta), width=r*widths[k]*(1-[.022,0,.034,.074][f]*ease(k,2,8));
        const pulp=bell((k-8.6)/1.34);
        finish(ring(f,k,j),back,k,f);
        // Taper across the nail independently of pad depth against the peel.
        const depth=r*widths[k]*((back>0?.904:.992)-(back>0?.163:.053)*ease(k,4,8));
        pts[ring(f,k,j)].copy(centres[k]).addScaledVector(across,edge*width*(1-.055*back*pulp))
          .addScaledVector(dorsal,back*depth*(1+.094*pulp*max(0,-back)));
      }
    }
  }
  // Adjacent proximal pads meet on a shared web. Copy the same points
  // into the unused seam entries for a finite, deterministic bind.
  for(let f=0;f<3;f++)for(let j=1;j<=3;j++) {
    const a=ring(f,0,-j), b=ring(f+1,0,j);
    pts[a].lerp(pts[b],.5);
    pts[a].y+=j===2?.091:0;
    index[b]=a;
  }
  const edge=[];
  for(let f=3;f>=0;f--)for(let j=f===3?-2:0;j<=(f===0?2:1);j++)edge.push(index[ring(f,0,j)]);
  for(let f=0;f<4;f++)for(let j=f===0?3:4;j<=5;j++)edge.push(index[ring(f,0,j)]);
  // Stations from the forearm overlap to the distal palmar arch.
  const sizes=[10,12,20,20,20,20,20,20,20,20];
  const rows=[];
  let cursor=0;
  for(const [k,count] of sizes.entries()){
    const span=[1.96,2.26,2.48,2.88,3.25,3.6,3.68,3.58,3.49,3.4][k]*size;
    const thick=[1.95,2.19,2.16,2,1.78,1.59,1.49,1.34,1.18,1][k]*size;
    const reach=[-8.5,-7.79,-6.97,-5.9,-4.8,-3.64,-2.56,-1.8,-1.05,-.43][k]*size;
    const row=[];
    rows.push(row);
    for(let j=0;j<count;j++){
      row.push(cursor);
      const theta=PI*(2*j/count-.5),u=sin(theta),d=cos(theta);
      const target=pts[edge[Math.round(20*j/count)]];
      const h=span*u-1.88;
      const depth=4.08+1.54*size+d*thick;
      const arc=ease(k,2.4,10);
      const along=lerp(reach,target.y-.79*size*(10-k),ease(k,5,10));
      const back=max(0,d);
      const crest=back*bell((k-8)/1.5)*.123*(1+cos(3.65*(h-.86)));
      const heel=max(0,-u)**3*bell((k-5)/2.5);
      // Carry the ulnar pad into the fifth metacarpal. Leave the
      // wrist rings and the three object registration points untouched.
      const pad=max(0,-u)**4*bell((k-5.9)/2.18)*ease(k,2,4);
      const web=bell((k-6)/1.42)*ease(u,.81,1)*ease(k,2,4);
      const mound=max(0,-d)*bell((h-1.1)/1.4)*bell((k-5)/1.8);
      pts[cursor++].set(lerp(h,target.x,arc)-.238*size*pad,along-.114*web,
        lerp(depth,target.z,arc)+crest-.258*heel-.34*mound+(.27*d-.119)*pad-.159*web-
          .809*max(0,-d)*bell((k-8.25)/1.79)*bell((h+.21)/2.04));
    }
  }
  const rim=[rows[5][9],...rows[4].slice(9,12),rows[5][11],...rows[6].slice(9,12).reverse()];
  for(let j=0;j<8;j++)index[ring(4,0,j)]=rim[j];
  const thumb=[
    [1.47,-3.66,5.55],[2.36,-3.76,4.80],[2.67,-3.94,4.08],
    [2.54,-4.14,3.24],[2.34,-4.28,2.43],[2.04,-4.38,1.62],
    [1.78,-4.43,.84],[1.55,-4.5,.23],[1.36,-4.54,-.35],
    [1.22,-4.55,-.86],[1.12,-4.52,-1.25]
  ].map(([h,v,d],k)=>{
    const scale=(size-1)*(1-ease(k,1,5));
    return vec(h+4.46*scale,v-2.23*scale,d+1.54*scale);
  });
  for(let k=1;k<=10;k++){
    const tangent=thumb[Math.min(10,k+1)].clone().sub(thumb[k-1]).normalize();
    const dorsal=vec(0,-1,0).cross(tangent).normalize();
    dorsal.applyAxisAngle(tangent,.69*ease(k,1,7));
    const across=tangent.clone().cross(dorsal);
    const r=[0,1.093,1.08,1.046,.994,1.01,.926,.863,.801,.567,.273][k]*size;
    for(let j=0;j<8;j++) {
      const a=PI*j/4;
      const cushion=bell((k-7)/1.48);
      finish(ring(4,k,j),cos(a),k,4);
      pts[ring(4,k,j)].copy(thumb[k])
        .addScaledVector(across,r*sin(a)*(1+.045*cushion))
        .addScaledVector(dorsal,r*cos(a)*(.91-.073*cos(a)*cushion));
    }
  }
  for(let i=182;i<209;i++)index[i]=162+(i-182)%20;
  for(let i=0;i<681;i++) {
    const {x:h,y:v,z:d}=pts[index[i]];
    // Minimum clearance in bind cm. The grading solver adds a final
    // compression correction to the rotating palm, leaving the pads fixed.
    const scale=max(1,(radius(h)+(i<209?.014:.026))/(hypot(v,d)||1));
    m.V[from+3*i]=centre.x+side*d*scale;
    m.V[from+3*i+1]=centre.y-v*scale;
    m.V[from+3*i+2]=centre.z+h;
  }

  softenJoin(actor,hand,size);
  return fruitRelease(m,hand);
}

// The arm and hand still have separate wrist loops. Establish a common
// tangent on their overlap from the posed radial cross section.
function softenJoin(actor,hand,size) {
  const forearm=actor.rig.groups.find(g=>g.name.startsWith('Forearm')&&g.side===hand.side);
  const {positions:points,normals}=actor.rig;
  const wrist=vec(),axis=vec(),radial=vec(),n=vec();
  const centre=(offset,count,out)=>{
    out.setScalar(0);
    for(let j=offset;j<offset+count;j++)out.add(radial.fromArray(points,hand.from+3*j));
    return out.divideScalar(count);
  };
  function soften(i) {
    radial.fromArray(points,i).sub(wrist);
    const along=radial.dot(axis);
    if(Math.abs(along)>.018*size)return;
    radial.addScaledVector(axis,-along);
    if(radial.lengthSq()>.00082*size*size||radial.lengthSq()<.000094)return;
    n.fromArray(normals,i).lerp(radial.normalize(),1-ease(Math.abs(along)/size,.006,.018))
      .normalize().toArray(normals,i);
  }
  const after=actor.afterPose;
  actor.afterPose=()=>{
    after();
    // Rows one and two straddle the joint at -2.9 and +5.3 mm.
    centre(10,12,wrist).lerp(centre(22,20,axis),.354);
    centre(22,20,axis).sub(wrist).normalize();
    for(let i=hand.from;i<hand.from+3*62;i+=3)soften(i);
    for(let i=forearm.from;i<forearm.to;i+=3)soften(i);
  };
}

// Uncurl around the actual joint centres. This preserves the length
// of each segment as the pads let go of the peel.
function fruitRelease({V},{side,fingers,to}){
  const closed=V.slice(fingers,to);
  const joints=[];
  function hinge(f,row,angle,relax=false){
    const offset=f*96*3, end=offset+(f===4?11:12)*24;
    const axis=f===4&&!relax?2:1;
    let x=0,y=0;
    for(let i=offset+row*24;i<offset+(row+1)*24;i+=3){
      x+=closed[i];
      y+=closed[i+axis];
    }
    // Let the little finger uncurl first while index and thumb guide
    // the last contact. Lead and lag vanish at both ends of the grasp.
    const lead=f===4?-.18:(f-1.5)*.15+.09*(row/3-1);
    joints.push({first:offset+Math.max(1,row)*24,end,x:x/8,y:y/8,axis,relax,lead,angle:(axis===2?-side:side)*angle});
  }
  // Apply distal rotations first so that each proximal joint carries
  // the entire phalanx and everything beyond it.
  for(let f=0;f<4;f++){
    hinge(f,6,.143);
    hinge(f,3,.283+.013*f);
    hinge(f,0,.19+.016*f);
  }
  // First move the thumb away from the peel. Once the fruit is clear,
  // bring it forward instead of letting the tip point back at the wrist.
  hinge(4,5,.064);
  hinge(4,0,.55);
  hinge(4,0,.48,true);
  return release=>{
    V.set(closed,fingers);
    if(!release)return;
    for(const {first,end,x,y,axis,relax,angle,lead} of joints){
      const phase=release+lead*release*(1-release);
      const a=angle*(relax?ease(release,.47,1):phase), c=cos(a),s=sin(a);
      for(let i=fingers+first;i<fingers+end;i+=3){
        const dx=V[i]-x,dy=V[i+axis]-y;
        V[i]=x+c*dx-s*dy;
        V[i+axis]=y+s*dx+c*dy;
      }
    }
  };
}
