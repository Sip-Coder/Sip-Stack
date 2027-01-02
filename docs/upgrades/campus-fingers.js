// Open campus hands have a different bind and topology from grips. The
// frame follows the posed wrist. X points to the thumb, Y to the fingers,
// Z through the back. All local dimensions are in mm before actor scaling.
import {Vector3,MathUtils} from 'three';
import {freeLength,setback} from './hand-proportions.js';
import {cuticles} from './campus-hands.js';

const {sin,cos,PI,max,exp}=Math;
const {lerp,smoothstep}=MathUtils;
const bell=x=>exp(-x*x);
const vec=()=>new Vector3();
const ring=(f,k,j)=>209+96*f+8*k+(j+8)%8;
// Restore the proximal span taken up by the welded web and rounded cap.
// Across, web, proximal joint, distal joint, fingertip, radius, rest curl.
const fingers=freeLength.map((length,f)=>{
  const web=91-Math.round(147*setback[f]),reach=69*length+[.6,0,.3,1.9][f];
  return [[26.4,8.8,-8.8,-26.4][f],web,web+.38*reach,web+.71*reach,
    web+reach,[8.28,8.61,8.22,7.22][f],[.68,.82,.94,1.05][f]];
});
const breadth=[1.12,1.01,.98,1.027,.976,.885,.912,.89,.86,.795,.61,.285];
// Centre, reach, depth, radius, tangent. The thumb sits in opposition,
// with its nail turned away from the nail plane of the four fingers.
const thumb=[
  [44,46,-1.5,11.63,.31],[48,52,-2.5,11.5,.60],[51,59,-3.7,11.3,.92],
  [53,66,-5,10.8,1.13],[54,73,-6,10.2,1.28],[55.5,80,-8,10,1.36],
  [56.4,85,-9,9.43,1.43],[57.2,92,-10,8.89,1.5],
  [57.5,97,-10,6.91,1.52],[57.7,99,-10,3.3,1.53]
];

export function fitHand(actor,g,man,frame) {
  cuticles(actor);
  const {geometry}=actor.body;
  const {color,stitch}=geometry.attributes;
  const {positions:p,normals:n,indices}=actor.rig;
  const {side,vert}=g;
  const scale=frame?.scale??(man?1.1:1);
  const fore=actor.rig.groups.find(a=>a.name==='Forearm'+(side>0?' L':' R'));
  const skin=[color.getX(vert+67),color.getY(vert+67),color.getZ(vert+67)];
  const base=Array.from({length:681},vec);
  const local=base.map(vec);
  const index=base.map((_,i)=>i);
  let cursor=g.start;
  function tri(a,b,c) {
    indices[cursor++]=vert+a;
    indices[cursor++]=vert+(side>0?b:c);
    indices[cursor++]=vert+(side>0?c:b);
  }
  function paint(i,heat,light,x,y,dorsal){
    color.setXYZ(vert+i,skin[0]*(light+.04*heat),skin[1]*(light-.099*heat),skin[2]*(light-.112*heat));
    stitch.setXYZW(vert+i,Math.round(100*x),Math.round(100*y),-1,Math.round(-20000-800*dorsal));
  }

  // The first ring of each adjacent pair shares three web vertices.
  // Use the same index at the seam so the normal follows both digits.
  const stops=[];
  for(const [f,[x,web,pip,dip,tip,r]] of fingers.entries()){
    const levels=[web,lerp(web,pip,.35),pip-4,pip,pip+4,lerp(pip,dip,.61),
      dip,dip+4,tip-9,tip-5.6,tip-2.25,tip];
    stops.push(levels);
    for(const [k,y] of levels.entries())for(let j=0;j<8;j++){
      const i=ring(f,k,j),w=r*breadth[k],a=PI*j/4,d=cos(a),u=sin(a);
      const join=k===3||k===6;
      const depth=1.38-.52*f+1.22*bell((k-2)/2.7);
      base[i].set(x+w*u,y-(k===11?.46*u*u:0),depth+w*d*(d>0?.876:1.005));
      paint(i,join?.83:.25,1-(join?.041:0)-.048*u*u,x+w*u*8.5/r,[web,99,112,116,120,131,139,143,151,155,158,160][k],d);
    }
  }
  for(let f=0;f<3;f++)for(let j=1;j<=3;j++){
    const i=ring(f,0,-j);
    index[ring(f+1,0,j)]=i;
    base[i].set((1-f)*17.6,[89,88,82][f]+(j===2?2:0),[8.3,.9,-6.9][j-1]-.5*f);
    paint(i,0,.94,base[i].x,base[i].y,1-j);
  }
  const edge=[];
  for(let f=3;f>=0;f--)for(let j=f===3?-2:0;j<=(f===0?2:1);j++)edge.push(index[ring(f,0,j)]);
  for(let f=0;f<4;f++)for(let j=f===0?3:4;j<=5;j++)edge.push(index[ring(f,0,j)]);

  // Ten wrist stations blend into the twenty points around the web.
  // Leave an eight-edge opening on the radial side for the thumb.
  const count=[10,12,20,20,20,20,20,20,20,20];
  const rows=[];
  let start=0;
  for(const [k,size] of count.entries()){
    const row=[];
    rows.push(row);
    for(let j=0;j<size;j++){
      const i=start++,a=PI*(2*j/size-.5),u=sin(a),d=cos(a);
      row.push(i);
      const to=edge[Math.round(j*20/size)];
      const blend=smoothstep(k,3,10);
      const span=[19.5,23.4,26,30.8,35,38.6,38.9,37.6,36.4,36][k];
      const thick=[18.5,21.4,21,20,18.8,17.8,16.2,14.6,13,11][k];
      const x=lerp(u*span,base[to].x,blend)-3.65*max(0,u)**4*bell((k-5.75)/1.45);
      const y=lerp([-10,-3,6,17,30,43,56,64,68,72][k],base[to].y,smoothstep(k,5,11))+
        max(0,u)**6*(3.5*bell((k-6)/.86)-5.5*bell((k-4)/.86));
      const mound=max(0,-d)*bell((x-19)/15)*bell((y-42)/25);
      const fan=PI*(x+.1*(75-y))/(9+.056*(y-78));
      const ridge=(1-cos(fan))*.5;
      const joint=bell((y-73-.15*x+.007*x*x)/10);
      const back=max(0,d);
      const z=lerp(d*(thick+3.65*u*u)-5.3*mound,base[to].z,smoothstep(k,5,10))+
        back*ridge*(1.2*smoothstep(k,2,7)+joint*2.7);
      base[i].set(x,y,z);
      paint(i,back*joint*ridge,1+back*(.071*ridge-.045)*smoothstep(k,2,6),x,y,d);
    }
  }
  rows.push(edge);
  for(let k=0;k<count.length;k++){
    const lo=rows[k],hi=rows[k+1],m=lo.length,n=hi.length;
    let a=0,b=0;
    while(a<m||b<n){
      if((k===4||k===5)&&a===9&&b===9){a=b=11;continue;}
      if((a+1)*n<=(b+1)*m)tri(lo[a%m],lo[++a%m],hi[b%n]);
      else tri(lo[a%m],hi[(b+1)%n],hi[b++%n]);
    }
  }
  const rim=[rows[5][9],...rows[4].slice(9,12),rows[5][11],...rows[6].slice(9,12).reverse()];
  for(let j=0;j<8;j++)index[ring(4,0,j)]=rim[j];
  for(const [k,[x,y,z,r,theta]] of thumb.entries())for(let j=0;j<8;j++){
    const i=ring(4,k+1,j),a=PI*j/4+.76*smoothstep(k,0,5),u=sin(a),d=cos(a);
    base[i].set(x+r*u*sin(theta),y-r*u*cos(theta),z+.94*r*d);
    const angle=a-.92;
    paint(i,k===5?.86:.32,1-.038*u*u,53+r*sin(angle)*.84,
      [88,98,111,120,130,139,144,151,157,160][k],cos(angle));
  }
  for(let f=0;f<5;f++) {
    const end=f===4?10:11;
    for(let k=0;k<end;k++)for(let j=0;j<8;j++){
      const a=index[ring(f,k,j)],b=index[ring(f,k,j+1)];
      tri(a,b,ring(f,k+1,j+1));
      tri(a,ring(f,k+1,j+1),ring(f,k+1,j));
    }
    for(let j=1;j<7;j++)tri(ring(f,end,0),ring(f,end,j),ring(f,end,j+1));
  }
  if(cursor!==g.end)throw Error('Unexpected hand index count');
  geometry.index.needsUpdate=color.needsUpdate=stitch.needsUpdate=true;

  // Rotate in a common joint frame. Half the turn falls on each side
  // of a crease, so the bent knuckle keeps its round cross section.
  function poseFinger(f,bend,spread){
    const [x,web]=fingers[f],level=stops[f];
    const s=sin(spread),c=cos(spread);
    let y=web,z=0,angle=.27*bend;
    for(let k=1;k<12;k++){
      const step=level[k]-level[k-1];
      y+=step*cos(angle);
      z-=step*sin(angle);
      const delta=k===3?.47*bend:k===6?.26*bend:0;
      const a=angle+.5*delta;
      angle+=delta;
      for(let j=0;j<8;j++){
        const i=ring(f,k,j),v=base[i];
        const along=y-web+sin(a)*v.z+cos(a)*(v.y-level[k]);
        local[i].set(x+(v.x-x)*c+along*s,web+along*c-(v.x-x)*s,
          z+cos(a)*v.z-sin(a)*(v.y-level[k]));
      }
    }
  }

  function oppose(open,soft,support){
    const splay=.565*open-.05-.126*support, flex=.39-.23*open+.058*soft-.13*support;
    const c=cos(splay),s=sin(splay),u=cos(flex),v=sin(flex);
    // The distal thumb folds towards the index around its own hinge.
    const hinge=.185-.158*open+.053*soft,ca=cos(hinge),sa=sin(hinge);
    for(let k=1;k<=10;k++)for(let j=0;j<8;j++){
      const i=ring(4,k,j),q=base[i];
      const dx=q.x-55.5,dy=q.y-80;
      const x=(k>6?55.5+dx*ca-dy*sa:q.x)-38;
      const y=(k>6?80+dy*ca+dx*sa:q.y)-46;
      const dz=q.z+4,reach=u*y+v*dz;
      local[i].set(38+x*c+reach*s,46+reach*c-x*s,-4+u*dz-v*y);
    }
  }

  // The arm solver has already placed the original palm. Use its
  // centreline and dorsal surface as a wrist frame, then replace only
  // this hand's posed range. No transform accumulates across seeks.
  const origin=vec(),X=vec(),Y=vec(),Z=vec(),a=vec(),b=vec(),c=vec();
  function centre(row,out){
    out.setScalar(0);
    for(let j=0;j<11;j++)out.add(c.fromArray(p,g.from+3*(11*row+j)));
    return out.divideScalar(11);
  }
  for(let i=0;i<681;i++)local[i].copy(base[index[i]]);
  return (time,walk,cycle,rest,offer,support=0)=>{
    if(frame) {
      // An external wrist frame can already provide these axes in hand space.
      origin.copy(frame.origin);
      X.copy(frame.X); Y.copy(frame.Y); Z.copy(frame.Z);
    } else {
      centre(4,origin).lerp(centre(5,a),.5);
      centre(12,Y).sub(centre(6,a)).normalize();
      Z.fromArray(p,g.from+3*99).sub(centre(9,a));
      X.crossVectors(Y,Z).normalize().multiplyScalar(side);
      Z.crossVectors(X,Y).normalize().multiplyScalar(side);
    }
    const phase=cycle*PI*2;
    for(let f=0;f<4;f++){
      const open=smoothstep(offer,.04+f*.052,.86+.03*f);
      const lag=1.68*time+side-.34*f;
      const swing=walk*side*cos(phase-.63-.18*f);
      const ease=.071*sin(lag)+.029*sin(lag*1.83)+.157*swing-.116*rest;
      // On the table, let the index and middle settle alongside the
      // shorter fingers. Their distal pads take some of the weight.
      const bend=lerp(fingers[f][6]+ease,.057+.072*f+.026*sin(lag),open)+
        support*[.113,.044,0,-.026][f];
      poseFinger(f,bend,lerp([.034,.009,-.016,-.067][f],[.196,.049,-.082,-.247][f],open*(1-.72*support)));
    }
    oppose(offer,sin(1.32*time+side)+walk*cos(phase-.7),support);
    for(let i=0;i<681;i++){
      const v=local[i];
      a.copy(origin).addScaledVector(X,.001*scale*v.x).addScaledVector(Y,.001*scale*v.y)
        .addScaledVector(Z,.001*scale*v.z).toArray(p,g.from+3*i);
    }
    n.fill(0,g.from,g.to);
    for(let i=g.start;i<g.end;i+=3){
      a.fromArray(p,indices[i]*3);
      b.fromArray(p,indices[i+1]*3).sub(a).cross(c.fromArray(p,indices[i+2]*3).sub(a));
      for(let j=i;j<i+3;j++){
        const h=3*indices[j];
        n[h]+=b.x;n[h+1]+=b.y;n[h+2]+=b.z;
      }
    }
    for(let i=g.from;i<g.to;i+=3) {
      a.fromArray(n,i);
      if(!a.lengthSq())a.copy(Z);
      a.normalize().toArray(n,i);
    }
    // Blend the normals across the overlapping wrist and forearm.
    // Both surfaces see the same tangent at the seam. Keep the watch
    // and everything above the last two centimetres of skin intact.
    function soften(i) {
      a.fromArray(p,i).sub(origin);
      const depth=a.dot(Y);
      if(depth<-.019||depth>.018)return;
      a.addScaledVector(Y,-depth);
      if(a.lengthSq()<.00012||a.lengthSq()>.00086*scale*scale)return;
      b.fromArray(n,i).lerp(a.normalize(),1-smoothstep(Math.abs(depth),.006,.018)).normalize().toArray(n,i);
    }
    for(let i=g.from;i<g.from+3*62;i+=3)soften(i);
    if(fore)for(let i=fore.from;i<fore.to;i+=3)soften(i);
  };
}

export function freeHands(mesh,actor,id,pedestrian,pose){
  const hands=[];
  for(const g of mesh.groups){
    const key=g.side<0?'right':'left';
    if(!g.name.startsWith('Hand')||g.held||g.to-g.from!==681*3)continue;
    if(!pedestrian&&!pose?.[key]?.free)continue;
    hands.push({move:fitHand(actor,g,mesh.man),key});
  }
  if(!hands.length)return ()=>{};
  let t,walk,phase,rest;
  const prior=actor.afterPose;
  actor.afterPose=()=>{
    prior();
    for(const hand of hands)hand.move(t,walk,phase,rest,hand.offer);
  };
  return (time,speed,cycle,progress,action)=>{
    t=time+id*2.39996;walk=speed;phase=cycle;
    rest=sin(PI*progress)**2;
    for(const hand of hands)hand.offer=action?.[hand.key]?.open||0;
  };
}
