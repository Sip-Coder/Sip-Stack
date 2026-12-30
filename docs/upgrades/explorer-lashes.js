import * as T from 'three';
import {CANON} from './explorer-anatomy.js';

// Root each hair between two existing margin vertices. Sippy’s blink uses
// three morph stops, Roma's lash line moves with the aperture transform.
export function margin(parent,side,upper,roma=false) {
  const cols=roma?26:56, row=roma&&upper?11*27:0;
  const count=upper?(roma?86:68):34;
  // The socket shrinks with the anatomical reshape. Keep the drawn
  // lash thick enough to read at portrait distance after that scale.
  const canon=roma?CANON.roma.newW/CANON.roma.oldW:CANON.sippy.newW/CANON.sippy.oldW;
  const {geometry:g}=parent;
  const ids=[],colors=[];
  const a=new T.Vector3(),b=a.clone();
  const {sin,cos,PI}=Math;
  function pose(edge,shut) {
    const xyz=[];
    for(let i=0;i<count;i++) {
      const phase=i*13.735+side*2;
      const u=(i+.5+.18*sin(phase))/count;
      const t=roma?.082+.864*u:.228+.551*u;
      const x=cols*t,k=Math.floor(x);
      a.fromBufferAttribute(edge,row+k).lerp(b.fromBufferAttribute(edge,row+k+1),x-k);
      const envelope=sin(PI*u)**.55;
      const long=upper?(roma?.0068:.0066):.0033;
      const len=long*(.33+.67*envelope)*(.91+.12*sin(phase*1.91)+.06*cos(phase*.45));
      const fan=(u-.38)*.88+.144*sin(phase*.71)+.09*sin(phase);
      const radius=(upper?(roma?.00020:.00022):.00014)/canon*(.65+.35*envelope);
      const base=xyz.length/3;
      for(let j=0;j<=4;j++) {
        const v=j/4,d=len*v;
        const rise=upper?.20+.49*v-.88*shut:-.44-.18*v;
        const y=a.y+d*(rise+.086*cos(phase*1.9)),z=a.z+d*(.91-.23*v)-.00007;
        for(let s=0;s<3;s++){
          const theta=2*PI*s/3, r=radius*(1-.97*v);
          xyz.push(a.x+d*fan+r*cos(theta),y+r*sin(theta),z-rise*r*sin(theta));
          if(!shut){
            const tint=.83+.24*cos(phase)+1.46*v*v;
            colors.push(.056*tint,.031*tint,.024*tint);
            if(j){
              const p=base+j*3+s,q=base+j*3+(s+1)%3;
              ids.push(p-3,q-3,q,p-3,q,p);
            }
          }
        }
      }
    }
    return new T.Float32BufferAttribute(xyz,3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',pose(g.attributes.position,0));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(ids);
  geo.computeVertexNormals();
  if(!roma)geo.morphAttributes.position=g.morphAttributes.position.map((p,i)=>pose(p,(i+1)/3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.04,side:T.DoubleSide});
  mat.userData.surfaceDetail={kind:'hair'};
  const lashes=new T.Mesh(geo,mat);
  lashes.name=upper?'Upper eyelashes':'Lower eyelashes';
  if(!roma)lashes.morphTargetInfluences=parent.morphTargetInfluences;
  parent.add(lashes);
}

// Lay small overlapping locks over the existing, independently animated
// brow. The arch is a solid sweep on Sippy and an open surface on Roma.
// Intersect the front of either shape to keep each root against the hair.
export function browHair(head,roma,side) {
  const group=head.getObjectByName(roma?'brow '+side:'sippy-brow-'+(side>0?'L':'R'));
  const brow=group.children.find(n=>n.isMesh);
  const {index,attributes:{position:p}}=brow.geometry;
  const vertices=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
  const tris=Array.from({length:index.count/3},(_,i)=>[0,1,2].map(j=>vertices[index.getX(3*i+j)]));
  const point=new T.Vector3(),sweep=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1));
  const {sin,cos,PI}=Math;
  const xyz=[],rgb=[],indices=[];
  for(let i=0;i<144;i++){
    const u=(i+.5)/144, phase=i*13.784+.3*side;
    const x=side*(roma?-.0165+.0387*u:-.015+.035*u);
    let low=Infinity,high=-Infinity;
    for(const tri of tris)for(let k=0;k<3;k++) {
      const a=tri[k],b=tri[(k+1)%3];
      if((a.x<=x)===(b.x<=x))continue;
      const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
      low=Math.min(low,y);
      high=Math.max(high,y);
    }
    if(!(high>low))continue;
    const v=.49+.451*sin(phase*2.38);
    const y=low+(high-low)*v;
    sweep.origin.set(x,y,.15);
    let z=-Infinity;
    for(const [a,b,c] of tris) {
      if(sweep.intersectTriangle(a,b,c,false,point))z=Math.max(z,point.z);
    }
    if(!Number.isFinite(z))continue;
    const base=xyz.length/3,spread=.5+.49*cos(phase);
    const dx=side*(.0026+.0038*spread)*(.53+.47*sin(PI*u))*(1-.52*(1-u)**5);
    const dy=.00195-.0031*u+.0014*sin(phase*1.38)+.0011*(1-v);
    const value=.52+.51*spread+.45*sin(phase*.21)**2;
    for(let j=0;j<=4;j++){
      const t=j/4;
      const taper=.00019*(1-.955*t);
      const sy=y+t*dy+.00054*sin(t*PI);
      const depth=z-.00007+(.00044+.00027*v)*sin(PI*t)-.0033*u**2*t;
      for(const dir of [-1,1]){
        const a=xyz.length/3;
        xyz.push(x+dx*t-dir*dy*.026*(1-t),sy+dir*taper,depth);
        rgb.push(.047*value,.022*value,.015*value);
        if(dir===1&&j)indices.push(a-3,a-2,a-1,a-2,a,a-1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81});
  m.userData.surfaceDetail={kind:'hair'};
  const strands=new T.Mesh(g,m);
  strands.name='Brow strands';
  brow.add(strands);
}

// During a raised brow Roma's flat backing could go below the curved
// forehead, leaving isolated hairs in view. Project the 28 x 6 backing
// onto the skin after each facial cue and share its offsets with the roots.
export function followArch(head,side,skinDepth) {
  const group=head.getObjectByName('brow '+side);
  const brow=group.children.find(n=>n.isMesh);
  // The reference and studio instance initially share a cached brow.
  brow.geometry=brow.geometry.clone();
  const p=brow.geometry.attributes.position,rest=p.clone();
  const hair=brow.getObjectByName('Brow strands').geometry.attributes.position;
  const base=hair.clone(),offsets=new Float32Array(p.count);
  // Locate each hair root on the unposed strip once. Every hair moves
  // with its anchor, including the part that projects past the edge.
  const anchors=[];
  for(let k=0;k<hair.count;k+=10){
    const x=(base.getX(k)+base.getX(k+1))*.5;
    const y=(base.getY(k)+base.getY(k+1))*.5;
    const col=T.MathUtils.clamp((side*x+.0165)*27/.0387,0,27);
    const i=Math.min(26,Math.floor(col)),q=col-i;
    const sample=j=>(1-q)*p.getY(j)+q*p.getY(j+1);
    const bottom=sample(i),height=sample(i+140)-bottom;
    const row=height>1e-7?T.MathUtils.clamp(5*(y-bottom)/height,0,5):2.5;
    const j=Math.min(4,Math.floor(row));
    anchors.push({k,index:i+j*28,q,v:row-j});
  }
  let lastAngle,lastHeight;
  return ()=>{
    const theta=group.rotation.z;
    if(theta===lastAngle&&group.position.y===lastHeight)return;
    lastAngle=theta;
    lastHeight=group.position.y;
    const c=Math.cos(theta),s=Math.sin(theta);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      const depth=skinDepth(group.position.x+c*x-s*y,group.position.y+s*x+c*y);
      const lift=.00054+.00067*Math.sin(Math.PI*Math.floor(i/28)/5);
      offsets[i]=depth?depth+lift-rest.getZ(i):0;
      p.setZ(i,rest.getZ(i)+offsets[i]);
    }
    p.needsUpdate=true;
    brow.geometry.computeVertexNormals();
    for(const {k,index:i,q,v} of anchors){
      const dz=(1-v)*((1-q)*offsets[i]+q*offsets[i+1])+
        v*((1-q)*offsets[i+28]+q*offsets[i+29]);
      for(let j=k;j<k+10;j++)hair.setZ(j,base.getZ(j)+dz);
    }
    hair.needsUpdate=true;
  };
}
