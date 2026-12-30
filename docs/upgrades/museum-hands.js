import * as T from 'three';
import {fitHand} from './campus-fingers.js';

const vec=()=>new T.Vector3();

// Round the eight-sided phalanges once. Each edge owns one new vertex,
// including the webs and the rim where the thumb flows into the palm.
// Keep the original 681 control points and the rig's other index ranges.
function refine(geometry,hand,cage) {
  const {position,normal,stitch,color}=geometry.attributes;
  const {vert,start,end}=hand;
  const index=geometry.index.array;
  const edges=new Map(), neighbours=Array.from({length:681},()=>[]);
  const mid=(a,b,c)=>{
    const key=681*(Math.min(a,b)-vert)+Math.max(a,b)-vert;
    let e=edges.get(key);
    if(e)e.d=c;
    else {
      e={i:vert+681+edges.size,a,b,c,d:null};
      edges.set(key,e);
      neighbours[a-vert].push(b);
      neighbours[b-vert].push(a);
      for(const attr of [stitch,color]) {
        for(let k=0;k<attr.itemSize;k++) {
          const v=(attr.getComponent(a,k)+attr.getComponent(b,k))/2;
          attr.setComponent(e.i,k,v);
        }
      }
    }
    return e.i;
  };
  let cursor=start;
  for(let k=0;k<cage.length;k+=3) {
    const a=cage[k],b=cage[k+1],c=cage[k+2];
    const u=mid(a,b,c),v=mid(b,c,a),w=mid(c,a,b);
    index.set([a,u,w, u,b,v, w,v,c, u,v,w],cursor);
    cursor+=12;
  }
  // Park unused indices at one point. This keeps the entire visitor in
  // one draw without renumbering any of the following garment or prop groups.
  index.fill(vert,cursor,end);
  const p=position.array,n=normal.array;
  const smooth=new Float32Array(681*3);
  const split=Array.from(edges.values()),u=vec(),v=vec(),w=vec();
  const firstRows=vert+42;
  const seam=split.filter(({a,b})=>a<firstRows&&b<firstRows);
  return ()=>{
    for(const {a,b,c,d,i} of split) {
      for(let j=0;j<3;j++) {
        const half=.5*(p[3*a+j]+p[3*b+j]);
        p[3*i+j]=d==null?half:.75*half+.125*(p[3*c+j]+p[3*d+j]);
      }
    }
    for(let i=0;i<681;i++){
      // Soften the tight saddle where two proximal phalanges diverge.
      const web=i===215||i===311||i===407;
      const links=neighbours[i],beta=i<10||!links.length?0:(web?.49:.375)/links.length;
      for(let j=0;j<3;j++) {
        const value=p[3*(i+vert)+j];
        let step=0;
        for(const a of links)step+=p[3*a+j]-value;
        smooth[3*i+j]=value+beta*step;
      }
    }
    p.set(smooth,hand.from);
    const stop=hand.from+3*(681+split.length);
    // Retain the wrist normals fitted to the adjoining forearm.
    n.fill(0,3*firstRows,stop);
    for(let i=start;i<cursor;i+=3) {
      w.fromBufferAttribute(position,index[i]);
      u.fromBufferAttribute(position,index[i+1]).sub(w).cross(v.fromBufferAttribute(position,index[i+2]).sub(w));
      for(let j=i;j<i+3;j++) {
        const a=index[j]*3;
        if(a<3*firstRows)continue;
        n[a]+=u.x; n[a+1]+=u.y; n[a+2]+=u.z;
      }
    }
    for(const {a,b,i} of seam)
      u.fromBufferAttribute(normal,a).add(v.fromBufferAttribute(normal,b)).toArray(n,3*i);
    for(let j=3*firstRows;j<stop;j+=3){
      u.fromArray(n,j);
      if(!u.lengthSq())u.fromArray(n,hand.from); // unused control aliases
      u.normalize().toArray(n,j);
    }
  };
}

// The guide pinch is already fitted on both sides of the folded paper.
// Blend the skin normals across the buried roots in bind centimetres.
// The existing pose still owns every contact, from the cuff to the pads.
function reader(geometry,hand,V,N) {
  const {color,stitch}=geometry.attributes;
  const base=hand.to/3-5*528;
  const skin=vec().fromBufferAttribute(color,base);
  const roots=[];
  for(let f=0;f<5;f++) {
    const x=f===4?53:(1.5-f)*17.6;
    for(let k=0;k<=32;k++) {
      // The opposed thumb only has one interphalangeal joint.
      const y=k>=20?139+21*(k-20)/12:f===4?121+.9*k:
        k<12?88+28*k/12:116+23*(k-12)/8;
      for(let j=0;j<16;j++) {
        const i=base+f*528+16*k+j, t=j*Math.PI/8;
        const d=Math.cos(t),light=1-.025*Math.sin(t)**2;
        color.setXYZ(i,skin.x*light,skin.y*light,skin.z*light);
        stitch.setXYZW(i,100*(x+8.57*Math.sin(t)),100*y,-1,-20000-800*d);
        if(k<=10)roots.push(3*i);
      }
    }
  }
  const n=vec(),m=vec(),a=vec(),b=vec();
  const result=N.slice(hand.from,hand.to);
  for(let i=hand.from;i<base*3;i+=3) {
    a.fromArray(V,i);
    n.fromArray(N,i);
    for(const j of roots) {
      const square=a.distanceToSquared(b.fromArray(V,j));
      if(square>2.25||n.dot(m.fromArray(N,j))<-.12)continue;
      const weight=Math.exp(-2.4*square);
      for(let k=0;k<3;k++) {
        result[i-hand.from+k]+=.28*weight*N[j+k];
        result[j-hand.from+k]+=.88*weight*N[i+k];
      }
    }
  }
  for(let i=hand.from;i<hand.to;i+=3)n.fromArray(result,i-hand.from).normalize().toArray(N,i);
}

export function museumHands(mesh,{groups,man,V,N}) {
  const {geometry,material}=mesh;
  const {position,normal,labRest}=geometry.attributes;
  // Own the upgraded index buffer and chain the existing portrait shader.
  geometry.setIndex(geometry.index.clone());
  const stitch=new T.BufferAttribute(new Int16Array(4*position.count),4);
  geometry.setAttribute('stitch',stitch);
  const compile=material.onBeforeCompile;
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer);
    shader.vertexShader='attribute vec4 stitch; varying vec4 cloth;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncloth=vec4(stitch.xy/14800.,stitch.zw);');
    shader.fragmentShader='varying vec4 cloth;\n'+shader.fragmentShader;
  };

  const hands=[];
  const scale=man?1.1:1;
  for(const hand of groups) {
    if(!hand.name.startsWith('Hand '))continue;
    if(hand.held){reader(geometry,hand,V,N);continue;}
    if(hand.to-hand.from!==3*3568||hand.end-hand.start!==20736)
      throw Error('Unexpected gallery hand layout');
    const {from,vert}=hand;
    const frame={origin:vec(),X:vec(),Y:vec(),Z:vec(),scale};
    const cage=new Uint32Array(3780);
    const actor={body:mesh,rig:{positions:position.array,normals:normal.array,indices:cage,groups}};
    const g={...hand,to:from+3*681,start:0,end:cage.length};
    const fit=fitHand(actor,g,man,frame);
    const round=refine(geometry,hand,cage);
    const {origin,X,Y,Z}=frame;
    const a=vec();
    const point=(v,i)=>v.fromBufferAttribute(position,vert+i);
    let first=true;
    hands.push((time,walk,cycle,rest)=>{
      // The arm solver supplies a new palm each frame. Its first two
      // opposing points lie 17.6 mm above the wrist on the 32-sided ring.
      // Use row five for the tangent, before the palm starts to cup.
      point(origin,0).lerp(point(a,16),.5);
      point(Y,160).lerp(point(a,176),.5).sub(origin).normalize();
      point(X,8).sub(point(a,24)).projectOnPlane(Y).normalize();
      Z.crossVectors(X,Y).multiplyScalar(g.side);
      origin.addScaledVector(Y,.0176*scale);
      fit(time,walk,cycle,rest,0);
      round();
      if(first) {
        labRest.array.set(position.array.subarray(from,hand.to),from);
        first=false;
      }
    });
  }
  return (...params)=>{for(const pose of hands)pose(...params);};
}
