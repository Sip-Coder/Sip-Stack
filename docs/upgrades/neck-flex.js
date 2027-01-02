import * as T from 'three';

const {clamp,smoothstep}=T.MathUtils;
const rad=Math.PI/180;
const bell=x=>Math.exp(-x*x);
const point=()=>new T.Vector3();
const quat=()=>new T.Quaternion();

// Radians. Absolute, cumulative frames avoid Euler drift during a seek.
// Positive pitch looks down. Shift is a fraction of head depth.
export function solveNeck(yaw,pitch,roll,protract=0) {
  yaw=clamp(yaw,-70*rad,70*rad);
  pitch=clamp(pitch,-55*rad,45*rad);
  roll=clamp(roll,-35*rad,35*rad);
  const shift=clamp(protract,-.15,.15);
  const turn=[.1,.25,.6,1],nod=pitch<0?[.1,.4,.6,1]:[.1,.45,.65,1];
  const tilt=[.1,.4,.7,1],reach=[.05,.55,.9,1];
  const frames=turn.map((weight,i)=>{
    const bend=shift*[0,.25,.1,-.2][i];
    const e=new T.Euler(nod[i]*pitch+bend,weight*yaw,tilt[i]*roll,'YXZ');
    return {rotation:quat().setFromEuler(e),forward:shift*reach[i]};
  });
  return {yaw,pitch,roll,frames};
}

export function neckFrame(out,pose,t) {
  const u=clamp(t,0,1)*3,k=Math.min(2,Math.floor(u));
  return out.slerpQuaternions(pose.frames[k].rotation,pose.frames[k+1].rotation,u-k);
}

// Shape in the local ring frame, +Z anterior. SCM paths diverge from the
// notch towards the mastoids. Pin the corrections out at both sockets.
export function neckPoint(out,t,a,width,depth,man,pose) {
  const x=Math.sin(a),z=Math.cos(a),u=Math.acos(z);
  const band=Math.sin(Math.PI*t)**2;
  const flare=1-smoothstep(t,.05,.47),jaw=smoothstep(t,.64,.95);
  const {yaw,pitch,roll}=pose;
  const scm=(man?.0028:.0016)*bell((u-.32-1.55*t)/.27)*(1-.65*x*yaw);
  const throat=bell(u/.37)*(man?.003:.0008)*bell((t-.59)/.12);
  const fold=.0015*Math.max(0,z*pitch)*Math.cos(t*32)*bell((t-.48)/.22);
  const ridge=band*(scm+throat+fold+.0015*x*roll-.001*Math.max(0,-pitch*z));
  out.set(x*(width*(1+(man?.38:.32)*flare+.05*jaw-.135*smoothstep(t,.76,1))+ridge),
    -.008*z*jaw+.002*x*roll*band-.016*flare*(1-z),z*(depth*(1-.18*flare+.04*jaw-.105*smoothstep(t,.75,1))+ridge));
  return out;
}

export function flexLoft(parent,man,width,depth,tint,rows=16) {
  const n=36,geo=new T.BufferGeometry(),indices=[];
  const p=new T.BufferAttribute(new Float32Array(rows*n*3),3).setUsage(T.DynamicDrawUsage);
  const col=new T.BufferAttribute(new Float32Array(rows*n*3),3);
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++) {
    const k=j*n+i,r=j*n+(i+1)%n;
    if(j+1<rows)indices.push(k,r,k+n,r,r+n,k+n);
    const c=tint(j/(rows-1),i/n);
    col.setXYZ(k,c.r,c.g,c.b);
  }
  geo.setIndex(indices);
  geo.setAttribute('position',p);
  geo.setAttribute('color',col);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}));
  mesh.name='Flexible neck';
  mesh.frustumCulled=false;
  parent.add(mesh);
  const v=point(),c=point(),q=quat();
  function pose(base,top,drive,shrug=0) {
    for(let j=0;j<rows;j++) {
      const t=j/(rows-1);
      c.lerpVectors(base,top,t);
      c.y+=shrug*(1-smoothstep(t,.1,.58));
      // The endpoints are measured sockets. Add only the residual of the
      // chain translation relative to their straight interpolation.
      const u=t*3,k=Math.min(2,Math.floor(u)),frames=drive.frames;
      const reach=T.MathUtils.lerp(frames[k].forward,frames[k+1].forward,u-k);
      c.z+=.20*(reach-T.MathUtils.lerp(frames[0].forward,frames[3].forward,t))
        +.004*Math.sin(t*Math.PI);
      neckFrame(q,drive,t);
      for(let i=0;i<n;i++) {
        neckPoint(v,t,i*2*Math.PI/n,width,depth,man,drive);
        // Pitch and tilt change the plane of the cut. Limit their
        // displacement on the compressed side while keeping full yaw.
        const vertical=v.y;
        v.applyQuaternion(q);
        v.y=vertical+.54*(v.y-vertical)+shrug*.35*Math.sin(i*2*Math.PI/n)**2*(1-t);
        v.add(c);
        p.setXYZ(j*n+i,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=true;
    geo.computeVertexNormals();
  }
  return {mesh,pose};
}
