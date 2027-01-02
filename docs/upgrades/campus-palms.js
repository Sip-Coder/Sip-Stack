import {fitCylinder,workReach} from './campus-work-hand.js';
import {MathUtils} from 'three';

// A cylinder in the rig runs along palm Z. Restore contact over the
// entire grip, preserving the radius of the label and the basket handle.
export function pads(mesh,side,r) {
  const g=mesh.groups.find(g=>g.wrist&&g.side===side);
  fitCylinder(mesh.V,g);
  const [x,y]=g.center,points=[];
  for(let i=g.from;i<g.to;i+=3) {
    const a=mesh.V[i]-x,b=mesh.V[i+1]-y;
    const d=Math.hypot(a,b);
    if(d>r+1.82||!d)continue;
    points.push([i,a/d,b/d,d,1-MathUtils.smoothstep(d,r+.4,r+1.82)]);
  }
  return pressure=>{
    for(const [i,a,b,d,w] of points) {
      const size=Math.max(r+.007,d-w*(.24+.12*pressure));
      mesh.V[i]=x+a*size;mesh.V[i+1]=y+b*size;
    }
  };
}

// The pad, rather than the wrist target, should touch the paper. Curl
// the three trailing digits as the index follows the printed quantity.
export function pointAt(mesh,actor,weight,height=1.0131,rest) {
  const g=mesh.groups.find(g=>g.name==='Hand R');
  const {V}=mesh;
  const from=g.fingers,to=g.thumb;
  const elbow=mesh.groups.find(g=>g.name==='Forearm R');
  const prev=actor.afterPose, p=actor.rig.positions;
  const original=V.slice(from,to);
  // Fit the digit arcs before solving the index-to-page contact.
  g.indexContact=true;
  const reach=workReach([g],actor.body.geometry);
  g.fittedReach=true;
  actor.afterPose=()=>{
    prev();
    reach();
    let tip=Infinity;
    for(let i=from+1;i<from+96*3;i+=3)tip=Math.min(tip,p[i]);
    let shift=(height+.00004-tip)*weight();
    if(rest){
      // Between checks the whole relaxed hand can settle on the book.
      for(let i=g.from+1;i<g.to;i+=3)tip=Math.min(tip,p[i]);
      shift+=(height+.00004-tip)*rest();
    }
    for(let i=elbow.from+1;i<elbow.to;i+=3)
      p[i]+=shift*MathUtils.smoothstep((i-elbow.from)/45,5,14);
    for(let i=g.from+1;i<g.to;i+=3)p[i]+=shift;
  };
  return ()=>{
    const w=weight();
    for(let i=from;i<to;i+=3){
      const digit=Math.floor((i-from)/288);
      const x=original[i-from],y=original[i-from+1];
      const curl=MathUtils.smoothstep(g.center[1]-y,-.1,6)*w;
      V[i]=x+(digit?-1.32:1.12)*curl;
      V[i+1]=y+(digit?2.04:.16)*curl;
    }
  };
}
