import {profile} from './explorer-profile.js';
import {margin,browHair,followArch} from './explorer-lashes.js';
import {cornealLight} from './corneal-light.js';
import {explorerHair} from './explorer-hair.js';
import {fitWatch} from './hero-watch.js';
import {roundEyes} from './explorer-orbit.js';
import {jawStudy} from './explorer-jaw.js';
import {earStudy} from './explorer-ear.js';
import * as T from 'three';

// The original eyelids, lashes and eye opening are a single moving mesh.
// Build the iris in physical eye coordinates on that opening so neither
// the limbus nor the round pupil is compressed into a strip by the blink.
function romaEye(head,side) {
  const eye=head.getObjectByName('eye '+side);
  const gaze=eye.getObjectByName('eye iris '+side);
  const white=eye.getObjectByName('Roma eye '+side);
  // The first 26 by 11 cells are the cornea. The remaining vertices
  // form the rim and lashes, and must stay outside the iris shader.
  const geometry=white.geometry=white.geometry.clone();
  const patch=new Uint8Array(geometry.attributes.position.count);
  patch.fill(1,0,27*12);
  geometry.setAttribute('cornea',new T.BufferAttribute(patch,1));
  gaze.visible=false;
  margin(white,side,true,true);
  margin(white,side,false,true);
  const material=white.material=white.material.clone();
  material.userData.blueprintId='sclera';
  material.customProgramCacheKey=()=> 'explorer-cornea-v2';
  material.onBeforeCompile=shader=>{
    shader.uniforms.apertureScale={value:eye.scale};
    shader.uniforms.irisOffset={value:gaze.position};
    shader.vertexShader='attribute float cornea; varying vec3 orbital;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\norbital=vec3(position.xy,cornea);');
    shader.fragmentShader='uniform vec3 apertureScale,irisOffset; varying vec3 orbital;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      if(orbital.z>.5) {
        vec2 eyeAt=orbital.xy*vec2(1.,apertureScale.y);
        // Keep the eye moving behind the lid as the upper margin descends.
        vec2 p=(eyeAt-irisOffset.xy+vec2(.0007,-.00098))/.01085;
        float r=length(p), a=atan(p.y,p.x);
        float aa=clamp(.54*fwidth(r),.008,.39);
        float band=.5+.5*sin(45.*a+3.*sin(9.*a)+7.*r)*sin(19.*a-4.*r);
        float upper=smoothstep(.001,.013,orbital.y);
        vec3 iris=mix(vec3(.064,.028,.014),vec3(.232,.111,.039),
          clamp(.46-.39*p.y+.3*band,0.,1.));
        iris=mix(iris,vec3(.024,.013,.009),smoothstep(.8,.978,r));
        iris=mix(vec3(.009,.006,.004),iris,smoothstep(.555-aa,.555+aa,r));
        float inner=1.-smoothstep(-.0198,-.011,orbital.x);
        float lower=1.-smoothstep(.0,.0026,abs(orbital.y+.0087));
        vec3 sclera=mix(diffuseColor.rgb*vec3(.82,.79,.75),vec3(.47,.241,.174),inner*.63);
        diffuseColor.rgb=mix(iris,sclera,smoothstep(1.-aa,1.+aa,r))*(1.-.39*upper);
        diffuseColor.rgb+=lower*.035*(1.-inner);
      }`);
    cornealLight(shader,{
      uniforms:'uniform vec3 apertureScale,irisOffset;',
      xy:'(position.xy*vec2(1.,apertureScale.y)-.42*irisOffset.xy+vec2(.0007,-.00098))/.0145',
      mask:'orbital.z*smoothstep(.05,.48,apertureScale.y)*(1.-smoothstep(.009,.015,length(orbital.xy*vec2(1.,apertureScale.y)-irisOffset.xy)))'
    });
  };
}

// Interpolate the tip between the original rings. Share each midpoint
// across the two adjacent triangles, including where the new curvature
// falls to zero. Keep every authored vertex, colour and attachment.
function roundTip(g) {
  const p=g.attributes.position, n=g.attributes.normal, index=g.index.array;
  const attrs=Object.entries(g.attributes).filter(([key])=>key!=='normal');
  const data=Object.fromEntries(attrs.map(([key,a])=>[key,Array.from(a.array)]));
  const triangles=[], edges=new Map(), d=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3();
  function split(i,j) {
    const id=Math.min(i,j)*p.count+Math.max(i,j);
    if(edges.has(id))return edges.get(id);
    const next=data.position.length/3;
    for(const [name,v] of attrs) for(let c=0;c<v.itemSize;c++)
      data[name].push((v.array[i*v.itemSize+c]+v.array[j*v.itemSize+c])*.5);
    const [x,y,z]=data.position.slice(-3);
    const fade=1-T.MathUtils.smoothstep(Math.hypot(x,y-.052),.007,.018);
    if(z>.044 && fade>0) {
      d.fromBufferAttribute(p,j).sub(a.fromBufferAttribute(p,i));
      a.fromBufferAttribute(n,i);
      b.fromBufferAttribute(n,j);
      const bow=(b.z*d.dot(b)-a.z*d.dot(a))*.125;
      data.position[next*3+2]+=fade*T.MathUtils.clamp(bow,-.001,.001);
    }
    edges.set(id,next);
    return next;
  }
  for(let i=0;i<index.length;i+=3) {
    const x=index[i],y=index[i+1],z=index[i+2];
    const xy=split(x,y),yz=split(y,z),zx=split(z,x);
    triangles.push(x,xy,zx,xy,y,yz,zx,yz,z,xy,yz,zx);
  }
  for(const [key,v] of attrs)
    g.setAttribute(key,new T.Float32BufferAttribute(data[key],v.itemSize));
  g.deleteAttribute('normal');
  g.setIndex(triangles);
  g.computeVertexNormals();
  g.computeBoundingSphere();
}

function softenProfile(head) {
  const face=head.getObjectByName('sippy-face-sculpt');
  const g=face.geometry=face.geometry.clone();
  const p=g.attributes.position;
  // Soften the peak over the centre vertex, retaining the bridge, lip,
  // cheek width and eye sockets. Distances are head-local.
  const at=(x,w)=>Math.exp(-(x*x)/(w*w));
  for(let i=0;i<p.count;i++) {
    const x=Math.abs(p.getX(i)), y=p.getY(i), z=p.getZ(i);
    if(z<.035 || x>.022 || y<.039 || y>.073) continue;
    const peak=at(x,.006)*at(y-.053,.0062);
    const wing=at(x-.0084,.0048)*at(y-.05,.0059);
    p.setZ(i,z-.00447*peak+.00155*wing);
  }
  g.computeVertexNormals();
  roundTip(g);
  // Re-seat each nostril on the revised triangular surface.
  const hit=new T.Vector3(), a=hit.clone(), b=hit.clone(), c=hit.clone();
  for (const m of face.parent.children) {
    const {x,y}=m.position;
    if(Math.abs(Math.abs(x)-.0065)>.00001 || Math.abs(y-.0478)>.00001) continue;
    const ray=new T.Ray(new T.Vector3(x,y,.14),new T.Vector3(0,0,-1));
    const ids=g.index.array, samples=g.attributes.position;
    let depth=0;
    for(let i=0;i<ids.length;i+=3) {
      a.fromBufferAttribute(samples,ids[i]);
      b.fromBufferAttribute(samples,ids[i+1]);
      c.fromBufferAttribute(samples,ids[i+2]);
      if(ray.intersectTriangle(a,b,c,false,hit))depth=Math.max(depth,hit.z);
    }
    if(depth>0) m.position.z=depth;
  }
}

export function explorerFace(rig) {
  explorerHair(rig);
  if(rig.name==='sippy') softenProfile(rig.head);
  else for(const side of [-1,1])romaEye(rig.head,side);
  const roma=rig.name==='roma';
  // Use the socket plane in the fitted face. Hair, lids and pupils move
  // independently of this reference, even through a wink.
  const face=rig.head.getObjectByName(roma?'face and band':'sippy-head');
  earStudy(face,roma);
  for(const side of [-1,1])browHair(rig.head,roma,side);
  if(!roma) {
    const dial=fitWatch(rig);
    rig.watchFocus=roundEyes(face,dial);
  }
  if(roma) {
    const shell=face.children.find(n=>n.name==='Roma face and band'&&n.material.metalness<.1).geometry;
    roundTip(shell);
    const depth=profile(shell.attributes.position,shell.index,72*46*6*4,shell.attributes.normal,128);
    const left=followArch(rig.head,1,depth),right=followArch(rig.head,-1,depth);
    rig.seatBrows=()=>{left();right();};
  }
  jawStudy(face,roma);
  rig.root.userData.eyeLine=out=>{
    face.updateWorldMatrix(true,false);
    return out.set(0,roma?.081:.075,roma?.06:.049).applyMatrix4(face.matrixWorld);
  };
}
