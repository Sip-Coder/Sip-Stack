import {pocketHand} from './guide-pocket.js';
import * as T from 'three';
import {fitHand} from './campus-fingers.js';

// The gesture packet contains a single continuous run of skin, a 24-sided
// forearm followed by the palm, finger tubes and nail beads. Retain eight
// forearm rows, all cuff and jewellery vertices, and the pocket pose.
const columns=24, stride=columns*6;
const count=681, indices=3780;
const vec=()=>new T.Vector3();

function handMesh(arm,first,frame) {
  const geometry=new T.BufferGeometry();
  const attribute=(name,size)=>{
    const a=new T.BufferAttribute(new Float32Array((count+columns)*size),size);
    geometry.setAttribute(name,a);
    return a;
  };
  const position=attribute('position',3),normal=attribute('normal',3);
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  const color=attribute('color',3),stitch=attribute('stitch',4);
  const skin=arm.geometry.attributes.color;
  color.copyAt(67,skin,first); // fitHand reads the skin tone at the palm
  const index=new Uint16Array(indices+3*(columns+10));
  geometry.setIndex(new T.BufferAttribute(index,1));
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 stitch; varying vec4 cloth;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncloth=vec4(stitch.xy/14800.,stitch.zw);');
    shader.fragmentShader='varying vec4 cloth;\n'+shader.fragmentShader;
  };
  const body=new T.Mesh(geometry,material);
  body.name='Guide hand';
  body.frustumCulled=false;
  arm.add(body);
  const rig={positions:position.array,normals:normal.array,indices:index,groups:[]};
  const group={side:1,vert:0,from:0,to:3*count,start:0,end:indices};
  const pose=fitHand({body,rig},group,false,frame);

  // Bridge the original wrist to the narrower hand without a second
  // sleeve or a buried cap. The first point sits on the little-finger side.
  let cursor=indices,a=0,b=0;
  while(a<columns||b<10) {
    index[cursor++]=count+a%columns;
    if((2*a+1)*10<=(2*b+1)*columns) {
      index[cursor++]=count+(++a)%columns;
      index[cursor++]=b%10;
    } else {
      index[cursor++]=(b+1)%10;
      index[cursor++]=b++%10;
    }
  }
  for(let j=0;j<columns;j++) {
    color.copyAt(count+j,skin,first);
    stitch.setXYZW(count+j,0,-1800,-1,-20000);
  }
  return {pose,position,normal,material};
}

export function guideHand(root,roma) {
  const arm=root.children.find(n=>n.userData.bend);
  const g=arm.geometry;
  const {position:p,normal:n,astraSurface}=g.attributes;
  // Keep the original vertices as a pose reference but skip the old
  // hand triangles when drawing each material group.
  const begin=astraSurface.array.indexOf(0),end=astraSurface.array.lastIndexOf(0)+1;
  if(begin<0 || end-begin!==8856 || g.groups.length!==1) throw Error('Unknown Villa Solara sleeve');
  const first=begin+8*stride;
  g.clearGroups();
  g.addGroup(0,first,0);
  g.addGroup(end,p.count-end,0);

  const frame={origin:vec(),X:vec(),Y:vec(),Z:vec(),scale:roma?.86:.88};
  const {pose,position,normal,material}=handMesh(arm,first,frame);
  pocketHand(root,material);
  const bend=arm.userData.bend;
  let open=0;
  arm.userData.bend=part=>{
    bend(part);
    open=part.open;
  };
  const {X,Y,Z,origin}=frame;
  const q=vec(),u=vec(),v=vec();
  const rim=j=>first+6*((18+j)%columns);
  const palm=j=>first+8*stride+6*j;
  return time=>{
    origin.setScalar(0); Y.setScalar(0);
    for(let j=0;j<columns;j++) {
      position.copyAt(count+j,p,rim(j));
      normal.copyAt(count+j,n,rim(j));
      origin.add(q.fromBufferAttribute(p,rim(j)));
      Y.add(q.fromBufferAttribute(p,palm(j)));
    }
    // Follow the actual posed forearm and the back of the old palm.
    origin.divideScalar(columns);
    Y.divideScalar(columns).sub(origin).normalize();
    X.fromBufferAttribute(p,palm(6)).sub(q.fromBufferAttribute(p,palm(18))).projectOnPlane(Y).normalize();
    Z.crossVectors(X,Y);
    origin.addScaledVector(Y,.015);
    // Keep the slight finger lag periodic over the 24-second tour loop.
    const phase=2*Math.PI*time/6;
    pose(.89*Math.sin(phase),0,0,0,open);
    // Blend the first two rings into the animated wrist. The hand turns
    // as it opens, but the wrist remains sewn to the edge of the sleeve.
    for(let k=0;k<22;k++) {
      const t=k<10?k/10:(k-10)/12;
      const a=Math.floor(t*columns),f=t*columns-a;
      const b=(a+1)%columns;
      u.fromBufferAttribute(p,rim(a)).lerp(v.fromBufferAttribute(p,rim(b)),f);
      const to=22+Math.round(20*t)%20;
      u.lerp(v.fromBufferAttribute(position,to),k<10?.40:.70);
      position.setXYZ(k,u.x,u.y,u.z);
      u.fromBufferAttribute(n,rim(a)).lerp(v.fromBufferAttribute(n,rim(b)),f);
      u.lerp(v.fromBufferAttribute(normal,to),k<10?.40:.70).normalize();
      normal.setXYZ(k,u.x,u.y,u.z);
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}
