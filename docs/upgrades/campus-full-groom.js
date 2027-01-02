import * as T from 'three';
import {TourPeople} from '../campus/people.js?v=carry1';

// Construct the same uncovered cut for both the live and Academy editions.
// Only retain Hair. The recorded costume, portrait and gestures stay local.
export function uncovered(spec){
  let mesh;
  TourPeople.createCrew({...spec,hat:null,studioPose:m=>{mesh=m;}});
  return mesh;
}

export function dressHair(a,base,full){
  const group=m=>m.groups.find(g=>g.name==='Hair');
  const h=group(base),u=group(full);
  const dv=(u.to-u.from-h.to+h.from)/3,di=u.end-u.start-h.end+h.start;
  const offset=u.from/3-h.from/3;
  function splice(array,size,source){
    const out=new array.constructor(array.length+dv*size);
    const start=h.from/3*size;
    out.set(array.subarray(0,start));
    if(source)out.set(source,start);
    out.set(array.subarray(h.to/3*size),start+(u.to-u.from)/3*size);
    return out;
  }
  const m={...base,headEnd:base.headEnd+3*dv};
  for(const k of ['V','N','colors'])m[k]=splice(base[k],3,full[k].subarray(u.from,u.to));
  m.indices=new Uint32Array(base.indices.length+di);
  m.indices.set(base.indices.subarray(0,h.start));
  for(let j=u.start;j<u.end;j++)m.indices[h.start+j-u.start]=full.indices[j]-offset;
  for(let j=h.end;j<base.indices.length;j++)m.indices[j+di]=base.indices[j]+dv;
  m.groups=base.groups.map(g=>{
    if(g===h)return {...g,to:g.to+3*dv,end:g.end+di};
    if(g.from<h.to)return g;
    // Digit boundaries are absolute component offsets in the same buffer.
    const digits={};
    for(const key of ["fingers","thumb"])if(g[key]!=null)digits[key]=g[key]+3*dv;
    return {...g,...digits,from:g.from+3*dv,to:g.to+3*dv,vert:g.vert+dv,start:g.start+di,end:g.end+di};
  });
  const geo=a.body.geometry,old=a.rig.positions,support=a.support;
  const rig=TourPeople.fromMesh(m);
  a.body.userData.uncoveredCount=(u.to-u.from)/3;
  Object.assign(a.rig,rig);
  geo.setIndex(new T.BufferAttribute(m.indices,1));
  for(const [key,attr] of Object.entries(geo.attributes)){
    const array=key==='position'?rig.positions:key==='normal'?rig.normals:
      splice(attr.array,attr.itemSize,key==='color'?Float32Array.from(full.colors.subarray(u.from,u.to),
        v=>T.ColorManagement.toWorkingColorSpace(new T.Color(v/255,0,0),T.SRGBColorSpace).r):null);
    geo.setAttribute(key,new T.BufferAttribute(array,attr.itemSize,attr.normalized).setUsage(attr.usage));
  }
  // The factory's support closure owns the original buffer. Transfer its
  // rigid head displacement and weighted neck updates without moving a hat.
  const neck=base.groups.find(g=>g.name==='Neck'),p=rig.positions;
  const delta=new T.Vector3(),v=new T.Vector3();
  a.support=()=>{
    old.set(p.subarray(0,h.from));
    old.set(p.subarray(h.to+3*dv,neck.to+3*dv),h.to);
    support();
    delta.fromArray(old).sub(v.fromArray(p));
    p.set(old.subarray(0,h.from));
    for(let i=h.from;i<h.to+3*dv;i+=3)v.fromArray(p,i).add(delta).toArray(p,i);
    p.set(old.subarray(h.to,neck.to),h.to+3*dv);
  };
  if(a.hat){
    const stride=Math.max(m.indices[1],m.indices[2]),row=stride*(stride===72?24:30);
    const point=i=>new T.Vector3().fromArray(p,3*(row+i));
    function basis(){
      const right=point(Math.round(stride/4)),left=point(Math.round(stride/4)+stride/2);
      const center=right.clone().lerp(left,.5),x=left.sub(right).normalize();
      const y=center.clone().sub(point(0)).cross(x).normalize();
      return new T.Matrix4().makeBasis(x,y,x.clone().cross(y)).setPosition(center);
    }
    const bind=basis().invert().multiply(a.hat.matrix);
    a.followHead=()=>{
      a.hat.matrix.multiplyMatrices(basis(),bind);
      a.hat.matrixWorldNeedsUpdate=true;
    };
  }
}
