import {lipRelief} from './studio-mouths.js';
import * as T from 'three';
import {faceAt} from './equip-lids.js';

const {lerp,smoothstep}=T.MathUtils;

// The seven source points across the lips are control points. Expand
// both sides into the surrounding skin and soften the transition from
// the vermilion to the philtrum and the chin during speech.
export function fitLips(root,head,cheeks,lips,speaking) {
  const face=root.getObjectByName('Facial contours');
  const at=faceAt(face.geometry,.035,.09);
  const {index,attributes:{position:p,color,skinWeight:w}}=root.geometry;
  const old=new Set(lips.flat());
  for(let i=0;i<index.count;i+=3) {
    const id=index.getX(i);
    if(old.has(id)) {
      index.setX(i+1,id);
      index.setX(i+2,id);
    }
  }
  const g=new T.BufferGeometry();
  const bind=[],weights=[],colours=[],finish=[],faces=[],columns=[];
  const joint=root.userData.equipPanels.y;
  const rows=15,controls=[0,1,2,3,4,5,6];
  for(const [col,ids] of lips.entries()) {
    const x=p.getX(ids[3]),u=x/p.getX(lips[12][3]),edge=smoothstep(Math.abs(u),.62,1);
    const corners=at(x,p.getY(ids[3]));
    const upper=at(x,.0805);
    const lower=at(x,.047);
    const tint=k=>new T.Vector3().fromBufferAttribute(color,ids[k]);
    const pigment=controls.map(tint);
    const points=Array.from({length:rows},()=>new T.Vector3());
    const anchors=[lower,upper];
    columns.push({ids,x,edge,points,corners,anchors});
    for(let k=0;k<rows;k++) {
      const v=col*rows+k;
      const upperHalf=k>7;
      const slot=Math.min(6,Math.max(0,k-4));
      const border=Math.min(k,rows-1-k);
      const ref=anchors[+upperHalf].color;
      const fade=1-smoothstep(border,2,5);
      const shade=pigment[slot].clone().lerp(ref,fade*.95)
        .lerp(corners.color,.79*edge);
      if(k===7)shade.multiplyScalar(.61+.31*edge);
      colours.push(shade.x,shade.y,shade.z);
      bind.push(joint,0,0,0);
      weights.push(1,0,0,0);
      finish.push(255,0,0,0);
      if(col&&k)faces.push(v-rows-1,v-1,v,v-rows-1,v,v-rows);
    }
  }
  const pos=new T.BufferAttribute(new Float32Array(columns.length*rows*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(bind,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  g.setAttribute('finishMask',new T.Uint8BufferAttribute(finish,4,true));
  g.setAttribute('fabricMask',new T.Uint8BufferAttribute(new Uint8Array(pos.count*2),2,true));
  g.setIndex(faces);
  const mouth=new T.SkinnedMesh(g,face.material);
  mouth.bind(root.skeleton,root.bindMatrix);
  mouth.name='Lip contours';
  mouth.frustumCulled=false;
  root.add(mouth);
  const delta=new T.Vector3(),inverse=new T.Quaternion(),v=new T.Vector3();
  return open=>{
    delta.subVectors(cheeks.position,head.position).applyQuaternion(inverse.copy(head.quaternion).invert()).divide(head.scale);
    for(const [col,{ids,x,edge,points,corners,anchors}] of columns.entries()) {
      for(let j=0;j<7;j++) {
        const i=ids[j];
        const q=points[j+4].fromBufferAttribute(p,i).addScaledVector(delta,1-w.getX(i));
        // Maintain the original attachment to the oral lining, but turn
        // the outermost corners back into the cheek on rounded vowels.
        const z=corners.z+corners.normal.x*(x-q.x)/corners.normal.z-.0004;
        q.z=lerp(q.z,z,edge);
        if(j===3||j===4)p.setZ(i,q.z-delta.z*(1-w.getX(i)));
      }
      if(speaking) {
        // The meeting edges share a narrow dark margin at rest. Ease the
        // jaw into full contact between syllables. Pass the same controls
        // to the inner lining so that it follows in profile too.
        const lo=points[7],hi=points[8];
        const gap=Math.max(.00006,hi.y-lo.y);
        const press=1-smoothstep(open,0,.19);
        const shift=.5*(gap-.00006)*press;
        lo.y+=shift;
        hi.y-=shift;
        p.setY(ids[3],lo.y-delta.y*(1-w.getX(ids[3])));
        p.setY(ids[4],hi.y-delta.y*(1-w.getX(ids[4])));
      }
      for(let side=0;side<2;side++) {
        const anchor=anchors[side],a=side?14:0,d=side?-1:1;
        const rest=points[a].set(x,side?.0805:.047-.0065*open,
          anchor.z-.00082-(side?0:.0016*open));
        const near=points[a+5*d],lip=points[a+4*d];
        // Pull the sharp cut edge of the source towards the valley
        // below the lip. Keep that furrow visible as the chin drops.
        const radius=side?.72:.85;
        lip.z=lerp(lip.z,lerp(rest.z,near.z,.72),radius);
        for(let k=1;k<=3;k++) {
          const t=k*.25;
          const q=points[a+d*k].lerpVectors(rest,lip,t);
          q.z-=(side?.00057:.0009)*Math.sin(Math.PI*t);
        }
      }
      for(let k=0;k<rows;k++) {
        const q=points[k];
        if(k>4&&k<10&&k!==7&&k!==8){
          const relief=lipRelief((col-6)/6,k<7?(k-4)/3:.5,k>8);
          q.z+=relief;
          if(k===9)q.y+=relief;
        }
        if(k>10&&k<14)q.z+=.00036*Math.sin(Math.PI*(k-10)/4)*(Math.abs(col-6)===1?1:col===6?-1:0);
        pos.setXYZ(col*rows+k,q.x,q.y,q.z);
      }
    }
    pos.needsUpdate=true;
    g.computeVertexNormals();
    const n=g.attributes.normal;
    for(const [col,{edge,corners,anchors}] of columns.entries())for(let k=0;k<rows;k++) {
      const id=col*rows+k;
      const fade=1-smoothstep(Math.min(k,rows-1-k),1,5);
      v.fromBufferAttribute(n,id).lerp(anchors[+(k>7)].normal,fade)
        .lerp(corners.normal,edge).normalize();
      n.setXYZ(id,v.x,v.y,v.z);
    }
  };
}
