// The long bottle grip and the shorter tasting grip use different grids.
// Continue each from a posed palm ring into the first moving finger strip.
// The thumb and contact rings stay on their fitted vessel paths.
import {freeLength} from './hand-proportions.js';
import {Vector3,Quaternion,MathUtils} from 'three';
const {sin,cos,atan2,PI,hypot}=Math;
const {lerp,smoothstep}=MathUtils;
const vec=()=>new Vector3();

export function servePalms(mesh,actor,arms) {
  const pose=actor.afterPose,fit=arms.map(arm=>fitPalm(mesh,actor,arm));
  actor.afterPose=()=>{pose();for(const update of fit)update();};
}

function fitPalm(mesh,actor,arm) {
  const {side,obj,centre,radius=side<0?.0385:.036}=arm;
  const {indices,positions:P,normals:N}=actor.rig;
  const hand=mesh.groups.find(g=>g.wrist&&g.side===side),first=hand.vert;
  hand.sewn=true;
  const bottle=hand.to/3-first===1157;
  const n=bottle?23:11,w=bottle?9:8,length=bottle?144:96;
  const digits=first+19*n,base=first+8*n;
  const root=(f,j)=>digits+f*length+(side*j+w)%w;
  const {geometry}=actor.body;
  const {color,stitch}=geometry.attributes;
  const size=mesh.man?1.1:1;
  const rim=[],pairs=[],roots=[];
  for(let f=0;f<4;f++){
    for(let j=0;j<w;j++){
      const k=root(f,j),a=2*PI*j/w,d=cos(a),s=sin(a);
      // Radius and height of the proximal ring in the grip frame, mm.
      const h=(1.5-f)*18.2+s*9.4;
      // The index and little fingers fan out after leaving the web.
      // Taper their outer edge to the narrower next phalanx.
      const taper=(h<0?6.5:-4.7)*smoothstep(Math.abs(h),17.8,37);
      roots.push({k,d,h:h+taper,r:11.6+11*d+2.85*Math.max(0,d)});
    }
    if(f<3)for(let j=1;j<=3;j++){
      const a=root(f,-j),b=root(f+1,j);
      pairs.push([a,b]);
      const e=roots[f*w+w-j];
      e.h=(1-f)*18.2;e.r=11.6+7.55*(2-j)+(j===1?3.35:0);
    }
  }
  for(let f=3;f>=0;f--)for(let j=f===3?-2:0;j<=(f===0?2:1);j++)rim.push(root(f,j));
  for(let f=0;f<4;f++)for(let j=f?4:3;j<=w-3;j++)rim.push(root(f,j));
  rim.push(...rim.splice(0,5));

  // Retain the original hand's index allocation and the distal strips.
  // Match winding after mirroring the fine bottle palm.
  const begin=hand.start+48*n,end=hand.start+108*n;
  let cursor=begin,slot=base+n;
  const tri=(a,b,c)=>{
    indices[cursor++]=a;indices[cursor++]=side>0?b:c;indices[cursor++]=side>0?c:b;
  };
  function bridge(a,b){
    const l=a.length,h=b.length;
    let i=0,j=0;
    while(i<l||j<h){
      if((i+1)*h<=(j+1)*l)tri(a[i%l],a[++i%l],b[j%h]);
      else tri(a[i%l],b[(j+1)%h],b[j++%h]);
    }
  }
  const edge=Array.from({length:n},(_,j)=>base+((bottle?1:side)*j+n)%n);
  const widths=bottle?[23,23,23,23,21,21,24,24,24]:[11,11,11,11,15,15,20];
  const rows=widths.map(count=>Array.from({length:count},()=>slot++));
  let prev=edge;
  for(const row of [...rows,rim]){bridge(prev,row);prev=row;}
  if(cursor!==end-3||slot>digits)throw Error('Pour hand index range');
  // An odd wrist ring joins an even rim. Pad the last unused triangle
  // in this fixed-size index block so the distal strips keep their offsets.
  tri(base,base,base);
  for(const [a,b] of pairs)for(let k=begin;k<hand.end;k++)if(indices[k]===b)indices[k]=a;
  geometry.index.needsUpdate=true;
  const vars=[...edge,...roots.map(e=>e.k)];
  const stations=[];
  for(const [i,row] of rows.entries())for(const [j,k] of row.entries()){
    const u=j/row.length;
    vars.push(k);
    const v=(i+1)/(rows.length+1);
    stations.push({k,t:v+.32*v*(1-v),u});
  }
  function paint(k,d,y,t){
    const light=.992+.036*d-.004*t;
    for(let c=0;c<3;c++)color.array[3*k+c]=color.array[3*(base+1)+c]*light;
    stitch.setXYZW(k,Math.round(y*100),Math.round(2963+3560*t),-1,12002+Math.round(2*d));
  }
  for(const {k,d,h} of roots)paint(k,d,h,1);
  for(const {k,u,t} of stations)paint(k,cos(2*PI*u),36*sin(2*PI*u),t);
  color.needsUpdate=stitch.needsUpdate=true;
  const fan=Array.from(indices.slice(begin-6*n,end-3));
  for(let f=0;f<4;f++){
    const at=end+f*w*6*(bottle?15:11);
    fan.push(...indices.slice(at,at+w*6));
  }
  const A=vec(),B=vec(),C=vec(),origin=vec(),inv=new Quaternion();
  const local=(v,k)=>v.fromArray(P,k*3).sub(origin).applyQuaternion(inv);
  const save=(v,k)=>v.applyQuaternion(obj.quaternion).add(origin).toArray(P,k*3);
  function sample(v,loop,u){
    const j=u*loop.length,a=Math.floor(j);
    return local(v,loop[a]).lerp(local(C,loop[(a+1)%loop.length]),j-a);
  }
  // A relaxed hand cups slightly at the last two hinges, especially on
  // the little finger. The offset vanishes before the pads take weight.
  const hinge=vec(),rotation=new Quaternion(),axis=new Vector3(0,1,0);
  function settle(){
    if(!centre||arm.hold>=.69)return;
    axis.set(0,1,0).applyQuaternion(obj.quaternion);
    const rows=length/w;
    for(let f=0;f<4;f++){
      const free=1-smoothstep(arm.hold,.04*f,.49+.064*f);
      for(const k of [.7,.37]){
        const joint=rows*k,lo=digits+length*f,mid=lo+Math.round(joint)*w;
        hinge.setScalar(0);
        for(let j=0;j<w;j++)hinge.add(A.fromArray(P,3*(mid+j)));
        hinge.multiplyScalar(1/w);
        const bend=-side*free*[.155,.235,.331,.464][f]*(k>.5?.52:1);
        for(let i=mid;i<lo+length;i+=w){
          rotation.setFromAxisAngle(axis,bend*(i===mid?.43:1));
          for(let j=3*i;j<3*(i+w);j+=3){
            A.fromArray(P,j).sub(hinge).applyQuaternion(rotation).add(hinge).toArray(P,j);
            A.fromArray(N,j).applyQuaternion(rotation).toArray(N,j);
          }
        }
      }
    }
  }
  // Enzo's cellar handles have a fixed radius. Welding their web moves
  // the first ring relative to the shaft. Recover the lost reach along
  // the cylinder without translating the paired seam or lifting a pad.
  function fitHandle(){
    const rows=length/w;
    axis.set(0,1,0).applyQuaternion(obj.quaternion);
    let middle;
    for(const f of [1,0,2,3]){
      const start=digits+f*length;
      for(let pass=0;pass<4;pass++){
        let reach=0;
        for(let k=0;k<rows;k++){
          A.setScalar(0);
          for(let j=0;j<w;j++)A.add(B.fromArray(P,3*(start+k*w+j)));
          A.divideScalar(w);
          if(k)reach+=A.distanceTo(C);
          C.copy(A);
        }
        if(f===1)middle=reach;
        const error=middle*freeLength[f]-reach;
        if(Math.abs(error)<.00008)break;
        for(let k=2;k<rows;k++){
          // Turn the three close cap rings together. A fixed increment
          // per ring can reverse the final, very short interval.
          const amount=Math.min(1,(k-1)/(rows-5));
          rotation.setFromAxisAngle(axis,-side*amount*error/(radius+.008*size));
          for(let j=0;j<w;j++){
            const i=3*(start+k*w+j);
            A.fromArray(P,i).sub(origin).applyQuaternion(rotation).add(origin).toArray(P,i);
            A.fromArray(N,i).applyQuaternion(rotation).toArray(N,i);
          }
        }
      }
    }
  }
  return ()=>{
    settle();
    if(centre)origin.copy(centre);
    else origin.copy(obj.position).add(obj.parent.position);
    inv.copy(obj.quaternion).invert();
    // The four proximal bones determine the current bend. Step back
    // along the vessel arc so the web can follow a release or a tilt.
    A.setScalar(0);
    for(let f=0;f<4;f++)for(let j=0;j<w;j++)A.add(local(B,digits+f*length+w+j));
    const theta=atan2(A.z,A.x*side)-size*(bottle?.153:.18);
    // The narrow 18 mm cellar handle brings the little finger's
    // inside web almost level with its first phalanx. Set that corner
    // back along the handle by 1.5 mm, keeping its radial clearance.
    const corner=radius<.0185?root(3,4):-1;
    for(const {k,h,r} of roots){
      const dist=radius+.001*size*r;
      const angle=k===corner?theta-.0015/dist:theta;
      save(A.set(side*dist*cos(angle),.001*size*h,dist*sin(angle)),k);
    }
    for(const [a,b] of pairs)A.fromArray(P,a*3).toArray(P,b*3);
    if(!centre)fitHandle();
    for(const {k,t,u} of stations){
      sample(A,edge,u);sample(B,rim,u);
      const a=atan2(A.z,A.x*side),b=atan2(B.z,B.x*side);
      const angle=lerp(a,b,t),d=cos(2*PI*u);
      const ridge=.5-.5*cos(PI*B.y/(.0091*size));
      const pad=sin(t*PI)*(.00083*d+.00067*Math.max(0,d)*ridge);
      const r=Math.max(radius+.00053,lerp(hypot(A.x,A.z),hypot(B.x,B.z),t)+pad);
      save(A.set(side*r*cos(angle),lerp(A.y,B.y,smoothstep(t,-.11,1.05)),r*sin(angle)),k);
    }
    for(const k of vars)N.fill(0,k*3,k*3+3);
    for(let i=0;i<fan.length;i+=3){
      A.fromArray(P,3*fan[i]);
      B.fromArray(P,3*fan[i+1]).sub(A).cross(C.fromArray(P,3*fan[i+2]).sub(A));
      for(let j=i;j<i+3;j++){
        const k=fan[j];
        if(k<base||k>=digits&&(k-digits)%length>=w)continue;
        N[3*k]+=B.x;N[3*k+1]+=B.y;N[3*k+2]+=B.z;
      }
    }
    for(const [a,b] of pairs)A.fromArray(N,a*3).toArray(N,b*3);
    for(const k of vars)A.fromArray(N,k*3).normalize().toArray(N,k*3);
  };
}
