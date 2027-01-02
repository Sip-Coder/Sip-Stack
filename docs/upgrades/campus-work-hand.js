import {freeLength,setback,baseCreases} from './hand-proportions.js';
import {Vector3,Color} from 'three';
const height=[86,92,98,104,111,116,121,129,135,139,143,147,151,155,158,160];

// Shared topology of the 23 × 19 palm and five 9 × 16 digit slots in
// the campus work rig. Fit in mm, with the four fingers ordered index
// to little and the thumb exiting through a task-specific palm sector.
// Seat the knuckles inside the web first. After welding, fitSections
// carries the new reach through to the distal pads along the prop.
export function workPhase(f,k,t) {
  return f===4?t:t-.55*setback[f]*Math.max(0,1-k/6)**2;
}

export function workHand(actor, hand, fore, sector) {
  hand.fittedReach=true;
  const {geometry}=actor.body;
  const {color,stitch}=geometry.attributes;
  const skin=new Color().fromBufferAttribute(color,fore.vert+15*13);
  const {indices}=actor.rig, first=hand.vert,s=hand.side;
  const at=Array.from({length:1157},()=>new Vector3());
  let cursor=hand.start;
  function triangle(a,b,c){
    indices[cursor++]=first+a;
    indices[cursor++]=first+(s>0?b:c);
    indices[cursor++]=first+(s>0?c:b);
  }
  function bridge(lo,hi,skip=false){
    const m=lo.length,k=hi.length;
    let i=0,j=0;
    while(i<m||j<k){
      if(skip&&i===sector&&j===sector){i=j=sector+4;continue;}
      if((i+1)*k<=(j+1)*m)triangle(lo[i%m],lo[++i%m],hi[j%k]);
      else triangle(lo[i%m],hi[(j+1)%k],hi[j++%k]);
    }
  }
  function paint(i,x,y,d,fold=0){
    const value=.985-.048*fold+.035*d;
    color.setXYZ(first+i,skin.r*(value+.029*fold),skin.g*value,skin.b*(value-.023*fold));
    stitch.setXYZW(first+i,Math.round(100*x),Math.round(100*y),-1,Math.round(-20000-800*d));
  }
  const ring=(f,k)=>Array.from({length:9},(_,i)=>437+144*f+9*k+i);

  const roots=Array.from({length:4},(_,f)=>ring(f,0));
  const web=[];
  for(let f=0;f<3;f++)for(let j=1;j<=3;j++){
    const i=roots[f][9-j];
    roots[f+1][j]=i;
    web.push({i,f,j});
  }
  const edge=[];
  for(let f=3;f>=0;f--){
    if(f===3)edge.push(roots[f][7],roots[f][8]);
    edge.push(roots[f][0],roots[f][1]);
    if(f===0)edge.push(roots[f][2]);
  }
  for(let f=0;f<4;f++)edge.push(...roots[f].slice(f?4:3,7));

  // A side opening spans three palm rows and four sectors for the
  // thumb mound. Leave the far end of the wrist inside the forearm.
  let start=0;
  const rows=Array.from({length:17},(_,k)=>
    Array.from({length:k===0?22:k===1?23:24},()=>start++));
  rows.push(edge);
  for(let k=0;k<17;k++)bridge(rows[k],rows[k+1],k>=8&&k<11);
  const a=sector,b=a+4;
  const rim=[...rows[8].slice(a+1,b+1),rows[9][b],rows[10][b],
    ...rows[11].slice(a,b+1).reverse(),rows[10][a],rows[9][a],rows[8][a]];
  roots[4]=rim;
  for(const [f,root] of roots.entries()){
    let row=root;
    for(let k=1;k<=15;k++){
      const next=ring(f,k);
      bridge(row,next);
      row=next;
    }
    for(let j=1;j<8;j++)triangle(row[0],row[j],row[j+1]);
  }
  if(cursor!==hand.end)throw Error('Campus hand index range');
  geometry.index.needsUpdate=color.needsUpdate=stitch.needsUpdate=true;
  // Use valid skin positions even for the unused end of the former palm
  // and the nine original thumb base slots. Neither is drawn.
  for(let i=start;i<437;i++)at[i]=at[0];
  for(let i=0;i<9;i++)at[1013+i]=at[rim[Math.round(14*i/9)]];
  const fitReach=planar=>{
    const grid=at.slice(437,1013);
    // The mesh index aliases three slots to the preceding digit. Do
    // the same here so spare bind entries never contribute to reach.
    for(const {i,f,j} of web)grid[144*(f+1)+j]=at[i];
    const cover=webCover((d,k,j)=>grid[144*d+9*k+j],9);
    fitSections(grid,planar,cover);
  };
  return {at,ring,web,height,paint,rows,rim,edge,fitReach};
}

// Fit after the web has been sewn. On round objects, rotate each
// section about the shaft so every contact vertex retains its radius.
// The ledger is planar, so translate along its cover instead.
function fitSections(at,planar,cover){
  const center=new Vector3(),last=new Vector3();
  let middle;
  for(const f of [1,0,2,3]){
    for(let pass=0;pass<6;pass++){
      let length=0,radius=0;
      for(let k=0;k<16;k++){
        center.setScalar(0);
        for(let j=0;j<9;j++)center.add(at[f*144+k*9+j]);
        center.divideScalar(9);
        radius+=Math.hypot(center.x,center.z)/16;
        if(k)length+=center.distanceTo(last);
        last.copy(center);
      }
      if(f===1)middle=length-cover[1];
      const error=cover[f]+middle*freeLength[f]-length;
      if(Math.abs(error)<.04)break;
      for(let k=1;k<16;k++){
        const travel=error*(height[k]-86)/74;
        const angle=travel/radius,c=Math.cos(angle),s=Math.sin(angle);
        for(let j=0;j<9;j++){
          const v=at[f*144+k*9+j];
          if(planar)v.x-=travel;
          else v.set(c*v.x-s*v.z,v.y,s*v.x+c*v.z);
        }
      }
    }
  }
}

// Independent strips on the checkout and terrace handles also use the
// 9 x 16 grid. Express the bind coordinates in the same shaft frame.
export function fitCylinder(V,hand){
  const [x,y,z]=hand.center,s=hand.side;
  const start=hand.from+3*437;
  const at=Array.from({length:576},(_,i)=>{
    const k=start+3*i;
    return new Vector3((V[k]-x)*10*s,(V[k+2]-z)*10,(y-V[k+1])*10);
  });
  const rim=Array.from({length:23},(_,i)=>{
    const k=start-3*(i+1);
    return new Vector3((V[k]-x)*10*s,(V[k+2]-z)*10,(y-V[k+1])*10);
  });
  fitSections(at,false,webCover((d,k,j)=>at[144*d+9*k+j],9,rim));
  for(const [i,v] of at.entries()){
    const k=start+3*i;
    V[k]=x+s*v.x*.1;
    V[k+1]=y-v.z*.1;
  }
  hand.fittedReach=true;
}

// Independent strips start under a separate palm shell. Project the
// nearest rim edge onto the shared proximal direction of each pair.
// Use the same construction in shaft space (mm) and posed space (m).
function webCover(vertex,n,rim) {
  const between=(d,k)=>{
    const v=new Vector3();
    for(let j=0;j<n;j++)v.add(vertex(d,k,j)).add(vertex(d+1,k,j));
    return v.divideScalar(2*n);
  };
  return baseCreases([0,1,2].map(d=>{
    const start=between(d,0),axis=between(d,2).sub(start).normalize();
    if(!rim)return axis.dot(vertex(d,0,n-2).clone().sub(start));
    let a=Infinity,b=Infinity,first,last;
    for(const v of rim){
      const r=v.distanceToSquared(start);
      if(r<a){b=a;last=first;a=r;first=v;}
      else if(r<b){b=r;last=v;}
    }
    return Math.max(0,axis.dot(first.clone().lerp(last,.5).sub(start)));
  }));
}

// The work rigs include both welded and independent strips. Sample after
// the role has posed the grip, so the fit also covers release and handoff.
// Move each section along its local arc, turning its normals with it.
// A radial scale would pull contact pads off a bottle or into a spoon.
export function workReach(groups,geometry) {
  const hands=groups.filter(g=>g.wrist && !g.fittedReach && [681,1157].includes((g.to-g.from)/3));
  if(!hands.length)return ()=>{};
  const {position,normal}=geometry.attributes;
  const v=new Vector3(),a=new Vector3(),b=new Vector3(),axis=new Vector3();
  const tangent=new Vector3(),offset=new Vector3();
  const p=Array.from({length:16},()=>new Vector3());
  const distance=new Float64Array(16);
  return ()=>{
    for(const hand of hands){
      const long=hand.to-hand.from===3*1157;
      const n=long?9:8,rows=long?16:12,first=hand.vert+(long?437:209);
      if(geometry.attributes.stitch.getW(first+n)<-10000)continue;
      const cover=hand.sewn?[0,0,0,0]:webCover(
        (d,k,j)=>v.fromBufferAttribute(position,first+(d*rows+k)*n+j),n,
        Array.from({length:long?23:11},(_,j)=>new Vector3().fromBufferAttribute(position,first-1-j)));
      let middle;
      // Preserve the index on the spring and on the checkout page.
      const order=(hand.pinch||hand.indexContact)?[0,1,2,3]:[1,0,2,3];
      for(const f of order){
        const start=first+n*rows*f;
        for(let pass=0;pass<3;pass++){
          for(let k=0;k<rows;k++){
            const center=p[k].setScalar(0);
            for(let j=0;j<n;j++)center.add(v.fromBufferAttribute(position,start+n*k+j));
            center.divideScalar(n);
            if(k)distance[k]=distance[k-1]+center.distanceTo(p[k-1]);
          }
          if(f===order[0])middle=(distance[rows-1]-cover[f])/freeLength[f];
          const delta=cover[f]+middle*freeLength[f]-distance[rows-1];
          if(Math.abs(delta)<.00015)break;
          for(let k=1;k<rows;k++){
            // Estimate the osculating circle from a pair of chords.
            // Avoid the welded web and the taper at the tip.
            const mid=Math.max(3,Math.min(k,rows-3));
            a.subVectors(p[mid],p[mid-2]);
            b.subVectors(p[mid+2],p[mid]);
            const chord=tangent.addVectors(a,b).length();
            const sine=axis.crossVectors(a.normalize(),b.normalize()).length();
            const curvature=Math.min(65,2*sine/Math.max(chord,.001));
            axis.normalize();
            const travel=delta*distance[k]/distance[rows-1];
            const angle=travel*curvature;
            tangent.normalize().applyAxisAngle(axis,curvature*(distance[k]-distance[mid])+angle/2);
            offset.copy(tangent).multiplyScalar(curvature?2*Math.sin(angle/2)/curvature:travel);
            for(let j=0;j<n;j++){
              const i=start+n*k+j;
              v.fromBufferAttribute(position,i).sub(p[k]).applyAxisAngle(axis,angle).add(p[k]).add(offset);
              position.setXYZ(i,v.x,v.y,v.z);
              v.fromBufferAttribute(normal,i).applyAxisAngle(axis,angle);
              normal.setXYZ(i,v.x,v.y,v.z);
            }
          }
        }
      }
    }
  };
}
