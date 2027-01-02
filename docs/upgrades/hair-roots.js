import * as T from 'three';
import {fibreMaterial} from './hair-fibre.js';
// Fine roots at the skin surface fill the spaces between raised locks.
// Sample pigment from the wearer. Keep the front, ears and nape exposed.
export function roots(skin,hair,start,count,point,from,to,hem,unit=1) {
  const pigment=[0,0,0];
  for(let i=start;i<start+count;i++){
    pigment[0]+=hair.getX(i)/count;
    pigment[1]+=hair.getY(i)/count;
    pigment[2]+=hair.getZ(i)/count;
  }
  for(let i=from;i<to;i++){
    const [x,y,z]=point(i);
    if(z>-.008*unit)continue;
    const a=Math.atan2(x,-z);
    const phase=37*a+42*y/unit;
    const edge=hem+unit*(.011*Math.abs(Math.sin(a))+.002*Math.sin(phase));
    const f=Math.min(1,Math.max(0,(y-edge)/(.009*unit)),(-z/unit-.008)/.021);
    if(!f)continue;
    const k=f*(.8+.16*Math.sin(phase)+.08*Math.cos(phase*2.31));
    skin.setXYZ(i,skin.getX(i)*(1-f)+k*pigment[0],
      skin.getY(i)*(1-f)+k*pigment[1],skin.getZ(i)*(1-f)+k*pigment[2]);
  }
  skin.needsUpdate=true;
}

// Combed short back locks. Their irregular free ends disappear into the
// long groom. Taper the roots inwards immediately below the binding.
export function backLocks(parent,ink,start,rx,rz,cz,hem,length) {
  const n=128,rows=10,p=[],color=[],index=[],along=[],tangent=[];
  const {sin,cos}=Math;
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const t=j/rows,u=i/n,a=(u-.5)*3.05;
    const edge=T.MathUtils.smoothstep(Math.abs(a),1.21,1.525);
    const b=a+(.045*sin(3*a)+.028*sin(13*a))*(1-t);
    const phase=51*b+4*t;
    const taper=.009*edge+.014*(1-T.MathUtils.smoothstep(t,0,.32))+.009*t**12;
    const ridge=.0012*sin(phase)+.0007*cos(1.71*phase)-taper;
    const drop=length*(.88+.13*sin(17*a)+.11*sin(7*a)-.27*edge);
    const y=hem(a)-drop*(1-t);
    p.push((rx+ridge)*sin(b),y,cz-(rz+ridge)*cos(b));
    const k=start+Math.floor(17*u),f=.77+.21*sin(phase)+.14*cos(1.71*phase)+.11*sin(117*b-2*t);
    color.push(f*ink.getX(k),f*ink.getY(k),f*ink.getZ(k));
    along.push(1-t);
    const l=j*(n+1)+i;
    if(i<n&&j<rows)index.push(l,l+n+1,l+1,l+1,l+n+1,l+n+2);
  }
  const geo=new T.BufferGeometry(),v=new T.Vector3(),w=v.clone();
  for(let k=0;k<p.length/3;k++){
    v.fromArray(p,3*Math.min(k+n+1,rows*(n+1)+k%(n+1)));
    v.sub(w.fromArray(p,3*(k>n?k-n-1:k))).normalize();
    tangent.push(v.x,v.y,v.z);
  }
  geo.setIndex(index);
  for(const [key,data] of Object.entries({position:p,color,strandRoot:along,strandTangent:tangent}))
    geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='strandRoot'?1:3));
  geo.computeVertexNormals();
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0});
  mat.userData.surfaceDetail={kind:'hair'};
  fibreMaterial(mat,{key:'back-locks'});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Brim locks';
  parent.add(mesh);
}

// Full rear groom in head space. Each arched lock has its own edges,
// comb direction and free tip. No triangles bridge adjacent tips.
export function workerLocks(parent,ink,start,packing=false) {
  const rows=14,cols=8,locks=17,p=[],color=[],index=[],along=[];
  const {sin,cos,PI}=Math, smooth=T.MathUtils.smoothstep;
  // Let the part, sweep and stagger vary with the original pigment.
  const phase=ink.getX(start)*23+ink.getY(start)*13;
  const tape=[.154,.155,.16,.17,.19,.217];
  for(let bundle=0;bundle<2*locks;bundle++){
    // A small offset companion splits away from each main lock,
    // following its comb without sharing triangles across the part.
    const i=bundle%locks,split=bundle>=locks;
    const a=(i-8)*.166+.019*sin(5*i);
    const side=smooth(Math.abs(a),.38,1.5);
    const wave=sin(2.63*i+phase);
    const end=(packing ? .056 : .059)+.021*side+.010*wave+.005*cos(1.3*i)
      +(split ? .009*cos(i*4)+.004 : 0);
    const k=start+i;
    for(let j=0;j<=rows;j++){
      const y=packing ? (j<=8 ? end+(.151-end)*j/8 : tape[j-9])
        : end+(.217-end)*j/rows;
      const t=(y-end)/(.217-end);
      const arc=1-.20*(1-smooth(y,.05,.128))-.46*smooth(y,.129,.244);
      const radius=packing ? arc-.025*smooth(y,.133,.154) : arc;
      const sweep=a*(1-.12*(1-t)**2)+.10*sin(2*a+6*t+phase)*(1-t)
        +.125*cos(4*i+phase)*(1-t)**3
        +(.045+.058*sin(i*1.8))*(1-smooth(t,0,.23))
        +side*Math.sign(a)*(.11*smooth(y,.12,.157)-.06*sin(t*8))
        +(split ? .062+.042*sin(5*i+7*t) : 0);
      // Closed oval sections give each lock a rounded flank and a
      // separate tip. Stagger the ends below the overlapping roots.
      const taper=.07+.93*smooth(t,0,.28+.065*wave)**(.43+.12*cos(2*i));
      const width=(.091+.016*cos(3*i))*taper*(split ? .37 : 1);
      const offset=.004*wave+.001*sin(PI*t)-.003*side+.004*side*cos(4*i+phase)-.003*smooth(y,.132,.153)
        +(split ? .004 : 0)-.005*(1-smooth(t,0,.24));
      for(let c=0;c<cols;c++){
        const angle=2*PI*c/cols;
        const b=sweep+width*sin(angle);
        const depth=offset+(split ? .003 : .008)*taper*cos(angle);
        const v=p.length/3;
        p.push(((packing ? .086 : .091)*radius+depth)*sin(b),y,
          -.004-((packing ? .113 : .111)*radius+depth)*cos(b));
        const f=.64+.21*cos(angle)+.12*cos(3*i)+.11*sin(5*angle+3*t);
        color.push(f*ink.getX(k),f*ink.getY(k),f*ink.getZ(k));
        along.push(1-t);
        const next=v-c+(c+1)%cols;
        if(j<rows)index.push(v,v+cols,next,next,v+cols,next+cols);
        if(c>0&&c<cols-1){
          if(j===0)index.push(v-c,v,next);
          if(j===rows)index.push(v-c,next,v);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(index);
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setAttribute('strandRoot',new T.Float32BufferAttribute(along,1));
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0});
  mat.userData.surfaceDetail={kind:'hair'};
  fibreMaterial(mat,{key:'back-locks'});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Brim locks';
  parent.add(mesh);
  // Fit after construction. Recompute the fibre direction on the fitted
  // surface without sampling a neighbouring lock at either end.
  return fit=>{
    const position=geo.attributes.position;
    fit(position.array,{from:0,to:p.length});
    const v=new T.Vector3(),w=v.clone(),tangent=[];
    for(let i=0;i<position.count;i++){
      const row=Math.floor(i/cols)%(rows+1);
      v.fromBufferAttribute(position,row===rows?i:i+cols)
        .sub(w.fromBufferAttribute(position,row===0?i:i-cols)).normalize();
      tangent.push(v.x,v.y,v.z);
    }
    geo.setAttribute('strandTangent',new T.Float32BufferAttribute(tangent,3));
    geo.computeVertexNormals();
  };
}
