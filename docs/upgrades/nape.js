import {flexLoft,neckFrame,solveNeck} from './neck-flex.js';
import {campusFlex} from './campus-flex.js';
// The head and torso solve independently. Join the actual moving sockets,
// not a point inferred from a gaze target (the eyes often lead the nod).
import * as T from 'three';
const {sin,cos,PI,exp}=Math;
const {smoothstep:ease}=T.MathUtils;
const vec=()=>new T.Vector3();
const bell=x=>exp(-x*x);

// On the estate the worker is a streamed triangle soup, while the face
// lives in a separate rotating mesh. Use the *posed* shirt frame for the
// lower edge and bury the opposite edge inside the occipital bone.
export function estateNape(head,pigment,man) {
  const rows=14, count=36, size=(rows+1)*count;
  const profile=[],tone=new T.Color(pigment),tint=tone.clone();
  const jawBlend=Array.from({length:rows+1},(_,j)=>ease(j/rows,.18,.48));
  // Reuse the shared topology and chain. The estate has a separately
  // calibrated shirt socket, vertex colour falloff and skull-space normals.
  const {mesh}=flexLoft(head,man,.051,.055,(t,u0)=>{
    const j=Math.round(t*rows),flare=1-ease(t,0,.35),taper=ease(t,.55,1);
    const width=(man?.051:.045)+.012*flare-.009*taper;
    const depth=(man?.055:.051)+.009*flare-.01*taper;
    // The two sternomastoids fan out behind the ears from the
    // sternum. Keep the hollow between them distinct from the larynx.
    const a=2*PI*u0, x=sin(a), z=cos(a), u=Math.min(a,2*PI-a);
    const line=(u-.23-2.08*t)/.248;
    const band=bell((t-.45)/.39)*ease(t,0,.17);
    const ridge=band*(.0031*bell(line)-.0019*bell(line-1.64));
    const throat=(man?.0034:.0015)*bell((t-.33)/.105)*bell(u/.294);
    const back=.004*ease(t,0,.17)*bell((t-.53)/.29)*bell((u-PI)/.92);
    profile.push([(width+ridge)*x,(depth+ridge+back)*z+throat]);
    // Ease the baked shadow where the normals now turn under the jaw.
    const shadow=.93+.13*jawBlend[j]-.23*bell((t-.45)/.41)*ease(z,-.63,.78)
      -.115*bell((u-PI)/.89)*t-.18*bell((t-.148)/.12)+ridge*19;
    return tint.copy(tone).multiplyScalar(shadow);
  },rows+1);
  const geo=mesh.geometry,position=geo.attributes.position;
  geo.setAttribute('astraSurface',new T.BufferAttribute(new Float32Array(size),1));
  mesh.material.roughness=.72;
  mesh.name='Cervical bridge';
  const angles=new T.Euler(0,0,0,'YXZ'),chain=new T.Quaternion();
  const frame=new T.Matrix4(), local=new T.Matrix4();
  const base=vec(),x=vec(),y=vec(),z=vec(),pt=vec(),c=vec(),through=vec();
  const tilt=new T.Quaternion(),rot=new T.Quaternion(),straight=new T.Quaternion();
  const end=vec().set(0,.008,-.017);
  mesh.visible=false;
  function collar(torso,py) {
    // The linen collar ends at +62 mm. Nest the skin 22 mm inside it.
    base.fromArray(torso(0,py+.04));
    x.fromArray(torso(1,py+.04)).sub(base).normalize();
    z.fromArray(torso(0,py+.04,1)).sub(base).normalize();
    y.crossVectors(z,x).normalize();
    frame.makeBasis(x,y,z).setPosition(base);
    mesh.visible=true;
  }
  function pose(body) {
    if(!mesh.visible)return;
    local.copy(head.matrix).invert().multiply(body).multiply(frame);
    base.setFromMatrixPosition(local);
    tilt.setFromRotationMatrix(local).normalize();
    angles.setFromQuaternion(chain.copy(tilt).invert());
    const drive=solveNeck(angles.y,angles.x,angles.z,T.MathUtils.clamp((end.z-base.z)/.2,-.15,.15));
    // A shallow curve through the back of the upper cervical spine.
    // Keep the first rings coaxial with the collar through deep nods.
    through.set(0,.073,-.004).applyMatrix4(local);
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      c.copy(base).multiplyScalar((1-t)**2).addScaledVector(through,2*t*(1-t)).addScaledVector(end,t*t);
      const phase=ease(t,.08,.96);
      neckFrame(chain,drive,phase).premultiply(tilt);
      rot.slerpQuaternions(tilt,straight,phase).slerp(chain,.6*sin(PI*t));
      for(let i=0;i<count;i++){
        const k=j*count+i,[sx,sz]=profile[k];
        pt.set(sx,0,sz).applyQuaternion(rot).add(c).toArray(position.array,3*k);
      }
    }
    position.needsUpdate=true;
    geo.computeVertexNormals();
    // The bridge lives in skull space. Roll the lighting down towards
    // the jaw underside, leaving the rows inside the linen collar alone.
    const normal=geo.attributes.normal;
    for(let j=0;j<=rows;j++){
      const roll=.65*jawBlend[j];
      if(!roll)continue;
      for(let i=j*count;i<(j+1)*count;i++){
        pt.fromBufferAttribute(normal,i);
        pt.y-=roll;
        pt.normalize().toArray(normal.array,3*i);
      }
    }
  }
  return {collar,pose};
}

// Both visiting casts use the same four-ring loft. Work on their live
// position and normal buffers, preserving the lower two rows where the
// neck meets the shoulder and the fitted collars. Each solve starts from
// the current unmodified shoulder and skull, including for a seek.
export function flexNape(mesh,m,skullFrame) {
  const {indices:I,groups,man}=m;
  const {position,normal,color}=mesh.geometry.attributes;
  const p=position.array,n=normal.array;
  const neck=groups.find(g=>g.name==='Neck');
  const face=groups.find(g=>g.name==='Portrait');
  const width=g=>Math.max(I[g.start+1],I[g.start+2])-g.vert;
  const count=width(neck), stride=count*3, end=neck.to-stride;
  const anchor=end-2*stride, f=width(face);
  // On both topologies, take a ring 21 mm below the eyes. The two
  // temple samples straddle the centre even on a broad cheek or beard.
  const row=face.from+3*f*(f===72?24:30), temple=row+3*Math.round(f/4);
  const left=vec(),right=vec(),front=vec(),up=vec(),base=vec(),skull=vec();
  const temp=vec(),a=vec(),b=vec(),c=vec(),mid=vec();
  const frame=new T.Matrix4(), low=new T.Quaternion(), high=new T.Quaternion();
  const roll=new T.Quaternion();
  const profile=[];
  for(let k=0;k<count;k++){
    const angle=2*PI*k/count,x=sin(angle),z=cos(angle);
    const u=Math.min(angle,2*PI-angle);
    const tendon=bell((u-.966)/.318);
    const hollow=bell((u-1.41)/.34);
    const rise=.0025*tendon-.0018*hollow;
    const larynx=(man?.0032:.0012)*bell(u/.29);
    profile.push([x,z,rise,larynx]);
    // The stock loft has a baked line of dark under-jaw shadow that
    // faces forwards even after a turn. Soften its hard transition.
    for(const start of [end-stride,end]){
      const amount=.93+.239*ease(z,-.51,.77)+.078*tendon-.053*hollow;
      const point=start+3*k;
      for(let ch=0;ch<3;ch++)color.array[point+ch]*=amount;
    }
  }
  color.needsUpdate=true;
  const surface=campusFlex(mesh,neck,count,man,m.spec?.museum);
  return ()=>{
    base.set(0,0,0);
    for(let k=0;k<stride;k+=3)base.add(temp.fromArray(p,anchor+k));
    base.divideScalar(count);
    // The first vertex is anterior. Symmetric side samples cancel the
    // slight forward bias of the odd number of segments in this loft.
    const side=3*Math.round(count/4);
    right.fromArray(p,anchor+side).sub(left.fromArray(p,anchor+stride-side)).normalize();
    front.fromArray(p,anchor).sub(base);
    up.crossVectors(front,right).normalize();
    front.crossVectors(right,up);
    low.setFromRotationMatrix(frame.makeBasis(right,up,front));
    left.fromArray(p,temple);
    right.fromArray(p,temple+3*f/2);
    skull.lerpVectors(left,right,.5);
    right.sub(left).normalize();
    front.copy(skull).sub(temp.fromArray(p,row));
    up.crossVectors(front,right).normalize();
    front.crossVectors(right,up);
    high.setFromRotationMatrix(frame.makeBasis(right,up,front));
    skullFrame?.setFromMatrix4(frame);
    // Transfer pitch and torsion gradually. The upper seam sits well
    // inside the head. The throat stays behind the angle of the jaw.
    // Both spinal tangents act on a single free ring. Limit their
    // leverage so a deep nod doesn't leave a kink under the jaw.
    // A pure glance adds no bend.
    const lever=Math.min(.011,base.distanceTo(skull)*.13);
    mid.lerpVectors(base,skull,.488).addScaledVector(front,-.002)
      .addScaledVector(temp.set(0,1,0).applyQuaternion(low),lever)
      .addScaledVector(up,-lever);
    roll.slerpQuaternions(low,high,.40);
    const turn=low.angleTo(high);
    for(let k=0;k<count;k++) {
      const [x,z,rise,larynx]=profile[k];
      const r=rise*(1+.41*turn);
      const i=end+k*3;
      // Raise the posterior curve into the short hairline. Hair roots
      // below the ears need skin underneath them as the head bows.
      const nape=ease(-z,.06,.90);
      temp.set(.038*x,0,(.042-.005*nape)*z).applyQuaternion(high).add(skull).toArray(p,i);
      temp.set(x*((man?.051:.045)+r),0,z*((man?.054:.049)+r-.007*nape)+larynx)
        .applyQuaternion(roll).add(mid).toArray(p,i-stride);
    }
    for(let j=anchor;j<=end;j+=stride)for(let k=0;k<stride;k+=3){
      const i=j+k;
      a.fromArray(p,j+(k+3)%stride).sub(b.fromArray(p,j+(k+stride-3)%stride));
      c.fromArray(p,j===end?i:i+stride).sub(b.fromArray(p,i-stride));
      a.cross(c).normalize();
      // The museum neck catches the key light under the jaw. Tilt its
      // upper normals down the posed column toward the skull underside.
      // The campus loft already has that shadow baked into its colours.
      if(m.spec?.museum&&j>anchor)a.addScaledVector(c.normalize(),j===end?-.72:-.40).normalize();
      a.toArray(n,i);
    }
    surface(low,high,base,skull);
  };
}

// Let the short lower locks turn gently out over the curve of the neck.
// Only the rear hem moves in bind space. Anchor both the scalp and loose
// lengths, and apply the same shear to surface normals before combing.
export function trimNape({groups,V,N,head}) {
  const hair=groups.find(g=>g.name==='Hair');
  const curve=(x,y,z)=>1.34*ease(-y,5.17,8.25)*(1-ease(-y,9.75,13.68))
    *bell(x/3.95)*ease(-z,2,5.12)*(1-ease(-z,6.36,10.14));
  for(let i=hair.from;i<hair.to;i+=3) {
    const x=V[i],y=V[i+1]-head,z=V[i+2],shift=curve(x,y,z);
    if(!shift)continue;
    V[i+2]-=shift;
    const dx=(curve(x+.01,y,z)-shift)*100;
    const dy=(curve(x,y+.01,z)-shift)*100;
    const dz=(curve(x,y,z+.01)-shift)*100;
    const nz=N[i+2]/(1-dz), nx=N[i]+nz*dx, ny=N[i+1]+nz*dy;
    const scale=1/(Math.hypot(nx,ny,nz)||1);
    N[i]=nx*scale;N[i+1]=ny*scale;N[i+2]=nz*scale;
  }
}
