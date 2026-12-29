import {MathUtils} from 'three';

// A cylinder in the rig runs along palm Z. Restore contact over the
// entire grip, preserving the radius of the label and the basket handle.
export function pads(mesh,side,r) {
  const g=mesh.groups.find(g=>g.wrist&&g.side===side);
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
