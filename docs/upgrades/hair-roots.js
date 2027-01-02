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
