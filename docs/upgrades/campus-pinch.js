// Sofia's right working hand has 19 palm rings and 16 rings per digit.
// Work in mm from the old grip centre. -Y points out of the wrist, +Z
// runs up the tweezers and +X points across the palm toward the thumb.
import * as T from 'three';
import {cuticles} from './campus-hands.js';

const {sin,cos,PI}=Math;
const {smoothstep:ease}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
const reach=35;
const height=24;

// The hand solver locates the palm, not the contact between the two
// distal pads. Keep the original tool path and back the wrist away.
export function pinchTarget(tool) {
  return V(-.031,0,-.016).applyQuaternion(tool.quaternion).add(tool.position).toArray();
}

function buttons(tool) {
  const clasp=new T.Group();
  tool.add(clasp);
  const shape=new T.CapsuleGeometry(1,2,6,16);
  const grip=new T.MeshStandardMaterial({color:0x315c55,roughness:.58});
  for(const side of [-1,1]){
    const pad=new T.Mesh(shape,grip);
    pad.name=side<0?'Index pad':'Thumb pad';
    pad.scale.set(.002,.006,.004);
    pad.position.set(side*.0045,height*.001,0);
    clasp.add(pad);
  }
  return clasp;
}

// The three supporting fingers curl toward the palm in successively
// shorter arcs. The thumb and index oppose across the spring stem.
function path(d) {
  const thumb=d===4, pinch=thumb||d===0;
  const side=thumb?1:-1;
  const r=[8.2,8.15,7.7,6.7,9.8][d];
  const x=side*(6.5+r+.07);
  const controls=thumb?[[0,45,7],[10,32,17],[19,13,27],[22,-7,28],[x,-23,height]]:
    pinch?[[-7,17,22],[-13,3,28],[-18,-8,31],[-18,-17,28],[x,-23,height]]:
    [[-6,16,[0,6,-8.5,-21.5][d]],[-9,0,0],[-4,-15,0],[11,-20,0],[23,-10,0],[25,5,0]];
  if(!pinch)for(let i=1;i<controls.length;i++){
    const t=i/(controls.length-1);
    controls[i][1]+=(d-1)*5*t;
    controls[i][0]-=(d-1)*1.5*t;
    controls[i][2]=[0,8,-9.5,-25.5][d]-2*t;
  }
  const curve=new T.CatmullRomCurve3(controls.map(p=>V(...p)));
  const centers=Array.from({length:16},(_,j)=>pinch&&j>10?
    V(x,-reach+[7,0,-4,-7,-9][j-11],height):curve.getPointAt(j/(pinch?10:15)));
  return {centers,pinch,side,r};
}

export function pinch(mesh,actor,tool) {
  cuticles(actor);
  const hand=mesh.groups.find(g=>g.name==='Hand R');
  hand.pinch=true;
  const fore=mesh.groups.find(g=>g.name==='Forearm R');
  const {color,stitch}=actor.body.geometry.attributes;
  const {V:bind}=mesh,base=V(...hand.center);
  const clasp=buttons(tool);
  const skin=new T.Color().fromBufferAttribute(color,hand.vert+68);
  const point=V(),n=V(),across=V(),tangent=V();
  // Keep the wrist exactly seated and open the metacarpal arch on the
  // old fist. Each open finger root starts inside the new palm.
  const rows=[
    [-5,39,18,31],[-6,32,17,33],[-6,25,16,35],[-6,20,15,36],
    [-6,15,14,37],[-6,11,13,37],[-6,7,12,37],[-6,4,11,36],
    [-6,1,9,35],[-6,-1,7,34],[-6,-3,5,33],[-6,-4,3,31],[-6,-5,.5,28]
  ];
  for(const [i,[x,y,r,w]] of rows.entries())for(let k=0;k<23;k++){
    const a=k*2*PI/23,z=w*sin(a),ridge=.7+.7*cos(.37*z);
    point.set(x-r*cos(a)-ridge*ease(cos(a),0,1),y+.08*Math.max(0,-z)-ridge,z);
    point.multiplyScalar(.1).add(base).toArray(bind,hand.from+3*((i+6)*23+k));
  }
  const pads=[];
  for(let d=0;d<5;d++){
    const {centers:c,pinch,side,r}=path(d);
    const width=d===4?1.18:d===3?.81:1;
    let distance=0;
    for(let j=15;j>=0;j--){
      if(j<15)distance+=c[j].distanceTo(c[j+1]);
      tangent.subVectors(c[Math.min(15,j+1)],c[Math.max(0,j-1)]).normalize();
      if(pinch)n.set(-side,0,0);
      else n.crossVectors(V(0,0,1),tangent);
      across.crossVectors(tangent,n).normalize();
      n.crossVectors(across,tangent);
      const size=r*(j===0?.36:j===1?.81:j===15?.071:j===14?.62:j===13?.903:
        j===6||j===10?.946:1);
      for(let k=0;k<9;k++){
        const a=k*2*PI/9,idx=hand.vert+437+144*d+9*j+k;
        point.copy(c[j]).addScaledVector(n,size*cos(a)).addScaledVector(across,size*.965*sin(a));
        point.multiplyScalar(.1).add(base).toArray(bind,3*idx);
        if(pinch&&j>4)pads.push([idx*3,point.x,-side*.18*ease(j,4,10)]);
        const back=-cos(a),q=(j===6||j===10?.91:1)*(.967+.051*back);
        color.setXYZ(idx,skin.r*q,skin.g*q,skin.b*q);
        stitch.setXYZW(idx,Math.round(100*size*sin(a)/width),Math.round(distance*100/width),-1,Math.round(-2000-800*back));
      }
    }
  }
  color.needsUpdate=stitch.needsUpdate=true;

  // Recover the palm frame after forearm roll. Transfer only the small
  // residual offset to the wrist, fading it out well before the elbow.
  const a=hand.from+3*23*12,b=a+3*11,c=a-3*23*5;
  const X=V(),Y=V(),Z=V(),o=V(),frame=new T.Matrix4();
  function basis(array){
    o.fromArray(array,a);
    X.fromArray(array,b).sub(o).normalize();
    Z.crossVectors(X,Y.fromArray(array,c).sub(o)).normalize();
    Y.crossVectors(Z,X);
    return frame.makeBasis(X,Y,Z).setPosition(o);
  }
  const rest=basis(bind).clone().invert().multiply(
    new T.Matrix4().makeRotationX(PI/2).setPosition(base.x,base.y-.1*reach,base.z));
  rest.setPosition(o.setFromMatrixPosition(rest).multiplyScalar(.01));
  const prior=actor.afterPose,rotation=new T.Quaternion();
  actor.afterPose=()=>{
    prior();
    const p=actor.rig.positions;
    basis(p).multiply(rest);
    clasp.quaternion.copy(tool.quaternion).invert().multiply(rotation.setFromRotationMatrix(frame));
    o.setFromMatrixPosition(frame).sub(tool.position);
    for(const g of [fore,hand])for(let i=g.from;i<g.to;i+=3){
      const f=g===hand?1:ease((i-g.from)/45,4,15);
      p[i]-=f*o.x;p[i+1]-=f*o.y;p[i+2]-=f*o.z;
    }
  };
  return effort=>{
    for(const [i,x,delta] of pads)bind[i]=x+effort*delta;
    for(const pad of clasp.children){
      pad.position.x=Math.sign(pad.position.x)*(.0045-.0009*effort);
      pad.scale.x=.002-.0009*effort;
    }
  };
}
