// The walking bind mesh has vertical trousers. Turning each row around an
// independent pivot pinches the back of the knees, and the walking torso
// would pull the seated hems and hips through stationary furniture.
import {MathUtils,Vector3} from 'three';
const {lerp,smoothstep:blend}=MathUtils;
const {sin,cos,atan,max,min}=Math;

// Follow the shin, a round patella, then the thigh. Transport the fabric
// depth in the moving normal direction, including piping and turned hems.
function drape(mesh,g,inside,ankle){
  const {V,man}=mesh,s=g.side;
  const start=.372,end=.567,bend=.118;
  const knee=(inside?.346:.373)+(man?.014:0);
  const slope=(knee-ankle)/(start-.125);
  const shin=-atan(slope/1.075),thigh=1.523;
  const xyz=new Float32Array(g.to-g.from);
  for(let i=g.from;i<g.to;i+=3) {
    const h=.01*V[i+1], u=i-g.from;
    // On the boots the neutral denim is already staggered fore and aft.
    const bias=man?s*(.05-.021*blend(h,.195,.34)+.018*blend(h,.38,.47)-.038*blend(h,.5,.735)):0;
    const depth=.01*V[i+2]-bias;
    const alpha=lerp(shin,thigh,max(0,min(1,(h-start)/(end-start))));
    const y=h<=start?1.075*h:start*1.075+bend*(sin(alpha)-sin(shin))+max(0,h-end)*cos(thigh);
    const z=h<=start?ankle+slope*(max(h,.114)-.125):knee+bend*(cos(alpha)-cos(shin))-max(0,h-end)*sin(thigh);
    const normal=lerp(0,alpha,blend(h,.14,.31));
    xyz[u]=V[i]*.01+(man?-.012:.006)*s*(1-blend(h,.42,.72));
    // A small compression crease traces the back of a flexed knee.
    const fold=blend(-depth,.013,.076)*Math.exp(-((h-.47)**2)/.0026);
    const ridge=.004*fold*sin(86*h-19*V[i]*.01);
    xyz[u+1]=y+(depth+ridge)*sin(normal);
    xyz[u+2]=z+(depth+ridge)*cos(normal);
  }
  return xyz;
}

// Update the smooth panel normals after flexion. The embroidered seams
// follow the same displacement but keep their fine cross section.
function panel(mesh,rig,g) {
  const {positions:p,normals:n,indices:I}=rig;
  const width=max(I[g.start+1],I[g.start+2])-g.vert;
  const height=mesh.staff?38:33;
  const along=new Vector3(), across=new Vector3(), tmp=new Vector3();
  const stride=3*width;
  return ()=>{
    for(let j=0;j<height;j++)for(let k=0;k<width;k++){
      const i=g.from+stride*j+3*k;
      const tube=mesh.V[i+1]<77;
      const lo=k?i-3:tube?i+stride-6:i;
      const hi=k+1<width?i+3:tube?i-stride+6:i;
      across.fromArray(p,hi).sub(tmp.fromArray(p,lo));
      along.fromArray(p,j<height-1?i+stride:i).sub(tmp.fromArray(p,j?i-stride:i));
      across.cross(along).normalize().multiplyScalar(g.side).toArray(n,i);
    }
  };
}

// Clear the turned facing on a sharply bent elbow. The sleeve lining
// and the embroidered edge remain continuous and enclose the upper arm.
function tuck(mesh,g){
  const {indices:I,V,man}=mesh;
  const width=max(I[g.start+1],I[g.start+2])-g.vert;
  const seam=g.from+width*25*3;
  const pivot=man?113.3:107.3, shoulder=man?25.48:22.76;
  for(let i=g.from;i<g.to;i+=3) {
    const above=V[i+1]-pivot;
    const roll=1-blend(above,5,16);
    if(i<seam) {
      const press=.122*(1-blend(above,7.5,11.4));
      V[i]=lerp(V[i],g.side*shoulder,press);
      V[i+2]=lerp(V[i+2],-1.39,press);
    }
    V[i+1]-=.53*roll;
  }
}

// At the long, almost right-angle holds the outer point of the elbow
// should blend through to the forearm. Round the lengthwise skin curves
// after the work rig has planted the hand, leaving both ends untouched.
function soften(rig,g){
  const {positions:p,normals:n,indices:I}=rig;
  const stride=3*(max(I[g.start+1],I[g.start+2])-g.vert);
  const start=g.from+stride*2;
  const tmp=new Float32Array(6*stride);
  const centre=new Vector3(),v=new Vector3(),a=new Vector3(),b=new Vector3();
  return ()=>{
    for(let pass=0;pass<2;pass++){
      for(let j=0;j<6;j++) {
        const from=start+j*stride, weight=j===0||j===5?.13:.27;
        for(let k=0;k<stride;k++) {
          const i=from+k;
          tmp[j*stride+k]=p[i]+weight*(p[i-stride]+p[i+stride]-2*p[i]);
        }
      }
      p.set(tmp,start);
    }
    for(let j=0;j<6;j++) {
      const from=start+j*stride;
      centre.setScalar(0);
      for(let k=0;k<stride;k+=3)centre.add(v.fromArray(p,from+k));
      centre.multiplyScalar(3/stride);
      for(let k=0;k<stride;k+=3) {
        const i=from+k;
        // Restore the triceps volume lost to the crease, tapering into
        // the forearm just beyond the olecranon.
        v.fromArray(p,i).sub(centre).multiplyScalar(1.035+.104*(1-blend(j,1,4))).add(centre).toArray(p,i);
      }
    }
    for(let i=start;i<start+6*stride;i+=3) {
      const k=(i-start)%stride;
      a.fromArray(p,k===stride-3?i-stride+3:i+3).sub(v.fromArray(p,k?i-3:i+stride-3));
      b.fromArray(p,i+stride).sub(v.fromArray(p,i-stride));
      a.cross(b).normalize();
      v.fromArray(n,i);
      if(a.dot(v)<0)a.negate();
      v.lerp(a,.75).normalize().toArray(n,i);
    }
  };
}

export function seatedFit(mesh,actor,{side,table}){
  const {rig,afterPose}=actor;
  const elbows=mesh.groups.filter(g=>g.name.startsWith('Forearm')).map(g=>soften(rig,g));
  actor.afterPose=()=>{
    afterPose();
    for(const flex of elbows)flex();
  };
  for(const g of mesh.groups)if(g.name.startsWith('Sleeve'))tuck(mesh,g);
  const {V,man}=mesh,{positions:p}=rig;
  const legs=mesh.groups.filter(g=>g.trouser).map(g=>{
    const s=g.side,inside=s!==side;
    const shoe=mesh.groups.find(f=>f.shoe&&f.side===s);
    const ankle=(inside?.252:.292)+.008*sin(2.1*table+side+(inside?.8:0));
    const shape=drape(mesh,g,inside,ankle);
    const finish=panel(mesh,rig,g);
    return ()=>{
      for(let i=shoe.from;i<shoe.to;i+=3) {
        p[i]+=(man?-.012:.006)*s;
        p[i+2]=.01*V[i+2]+ankle-(man?.05*s:0);
      }
      for(let i=g.from;i<g.to;i+=3) {
        const h=.01*V[i+1],u=i-g.from;
        if(h>.96)continue;
        const hip=blend(h,.62,.80);
        const y=lerp(shape[u+1],p[i+1],hip);
        // The centre of pressure is fixed to the chair. Let the slack
        // above the seat take up the torso shift as each guest leans.
        const fullness=man?.011:0;
        const brace=blend(y,.461+fullness,.613);
        const angle=1.37*min(1,max(0,(.936-h)/.14));
        const seatZ=max(0,.84-h)+cos(angle)*.01*V[i+2];
        p[i]=lerp(shape[u],p[i],hip*brace);
        p[i+2]=lerp(shape[u+2],lerp(seatZ,p[i+2],brace),hip);
        const support=blend(h,.567,.659);
        // Taper pressure towards the rear to soften the
        // corner at the back of the seat.
        const back=blend(-p[i+2],man?.065:.03,.121);
        const press=max(0,y+.021*back-.456-fullness);
        const cushion=press<.021?.4425+press*press/.042:y+.021*back-.024-fullness;
        p[i+1]=lerp(y,cushion,support*(1-blend(y,.48,.591)));
      }
      finish();
    };
  });
  return ()=>{for(const fit of legs)fit();};
}
