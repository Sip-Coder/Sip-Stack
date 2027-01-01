import * as T from 'three';

// The original apron used a pair of coarse ribbons whose horizontal
// upper edge stood above the shoulder. Measure each shirt independently,
// from the front of the bib over the shoulder and back under the belt.
export function fitHarness(actor,shirt,add,quad) {
  const {index,attributes:{position:p,color,skinIndex,skinWeight}}=actor.geometry;
  const chest=actor.userData.equipPanels.x+1;
  const shirtFaces=[],belt=[],bib=[];
  const point=i=>new T.Vector3().fromBufferAttribute(p,i);
  const fraction=i=>skinIndex.getX(i)===chest?skinWeight.getX(i):0;
  // A turned waistband covers the gap between the return of the
  // straps and the trousers. The inside edge seats in the shirt.
  const {normal,restPosition}=actor.geometry.attributes;
  for(let j=0;j<16;j++) {
    const upper=j<2?2+j:2*j+1;
    const edge=shirt+296+upper,inside=shirt+328+j;
    p.setY(edge,.083);
    const seat=point(shirt+upper);
    p.setXYZ(inside,seat.x*.96,.078,seat.z*.96);
    const n=point(edge).setY(0).normalize();
    normal.setXYZ(edge,.875*n.x,.484,.875*n.z);
    normal.setXYZ(inside,-.15*n.x,.989,-.15*n.z);
    restPosition.copyAt(edge,p,edge);
    restPosition.copyAt(inside,p,inside);
  }
  for(let i=0;i<index.count;i+=3) {
    const a=index.getX(i),k=a-shirt;
    if(k>=389 && k<440 || k>=455 && k<506) {
      // Keep vertex order and masks for all original garment pieces.
      index.setX(i+1,a);
      index.setX(i+2,a);
      continue;
    }
    if(k<0 || k>=389 || k>=224 && k<296)continue;
    const b=index.getX(i+1),c=index.getX(i+2);
    const tri=new T.Triangle(point(a),point(b),point(c));
    const box=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);
    const group=k<224?shirtFaces:k<344?belt:bib;
    group.push({tri,box,wa:fraction(a),wb:fraction(b),wc:fraction(c)});
  }
  const ray=new T.Ray(),hit=new T.Vector3(),v=hit.clone(),bary=hit.clone();
  function surface(group,x,y,angle,depth=0) {
    ray.origin.set(x,y,0);
    ray.direction.set(0,Math.sin(angle),Math.cos(angle));
    let d=0,weight;
    for(const {tri,box,wa,wb,wc} of group) {
      if(x<box.min.x || x>box.max.x || y>box.max.y)continue;
      if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit))continue;
      const r=hit.distanceTo(ray.origin);
      if(r<=d)continue;
      d=r;
      tri.getBarycoord(hit,bary);
      weight=wa*bary.x+wb*bary.y+wc*bary.z;
    }
    if(!d)throw Error('Missing apron support at '+[x,y,angle]);
    ray.at(d+depth,v);
    return weight;
  }
  // Stitch the brass facing and the two studs directly to the bib.
  // Some uniforms also have raised vertical piping down the corners.
  for(let i=shirt+521;i<shirt+539;i++) {
    surface(bib,p.getX(i),p.getY(i),0,.0018);
    p.setZ(i,v.z);
  }
  let studs;
  for(let i=shirt+800;i<p.count;i++)
    if(skinIndex.getX(i)===chest && Math.abs(p.getX(i)+.102)<.001 && Math.abs(p.getY(i)-.361)<.001) {
      studs=i;
      break;
    }
  if(studs===undefined)throw Error('Missing apron rivets');
  for(let k=0;k<2;k++) {
    surface(bib,k?.102:-.102,.370,0,.0011);
    const offset=v.z-.121;
    for(let i=studs+k*24;i<studs+(k+1)*24;i++)p.setZ(i,p.getZ(i)+offset);
  }
  if(skinIndex.getX(studs+48)===chest && Math.abs(p.getY(studs+48)-.187)<.001) {
    for(let i=studs+48;i<studs+80;i++) {
      const mod=(i-studs)%8;
      const depth=mod===1||mod===3?.0036:mod>5?-.0004:.0016;
      const w=surface(bib,p.getX(i),p.getY(i),0,depth);
      p.setZ(i,v.z);
      skinWeight.setXY(i,w,1-w);
      restPosition.copyAt(i,p,i);
    }
  }

  // Keep the current panel coordinates in sync with its surface detail.
  for(let i=shirt+521;i<shirt+539;i++)restPosition.copyAt(i,p,i);
  for(let i=studs;i<studs+48;i++)restPosition.copyAt(i,p,i);

  const {smoothstep}=T.MathUtils;
  const fabric=new T.Color().fromBufferAttribute(color,shirt+390);
  const dye=fabric.clone(),front=v.clone();
  const widths=[-14,-14,-13.5,-12,-11.4,-10.8,-6,0,6,10.8,11.4,12,13.5,14,14];
  const relief=[.2,2.9,3.6,3.9,4.2,3.9,4.15,4.25,4.15,3.9,4.2,3.9,3.6,2.9,.2];
  const base=.369,begin=.68,pi=Math.PI;
  // Cross the straps on the back. Widen their horizontal cut on the
  // diagonal and allow room for one thickness at the overlap.
  function back(y) {
    // Let the diagonal run down to the waistband. A short path here
    // produces a sharp elbow halfway down the back.
    const t=T.MathUtils.clamp((.421-y)/.310,0,1);
    return .104-.215*t*t*(3-2*t);
  }
  for(const sign of [-1,1]) {
    let previous;
    function strip(fn) {
      const row=widths.map((w,j)=>{
        const depth=relief[j]*.001;
        const blend=fn(w*.001,depth);
        const shade=j===0||j===14?.38:j===1||j===13?.59:j===2||j===12?.76:j===4||j===10?1.29:.91;
        dye.copy(fabric).multiplyScalar(shade);
        return add(v,dye,chest,blend);
      });
      if(previous)for(let j=1;j<row.length;j++)quad(previous[j-1],previous[j],row[j],row[j-1]);
      previous=row;
    }
    const widthAt=y=>Math.hypot(1,(back(y+.001)-back(y-.001))/.002);
    const shoulder=(w,depth,angle)=>{
      const y=base+.111*Math.sin(angle);
      const x=angle<=pi/2?.104:back(y);
      return surface(shirtFaces,sign*x+w*widthAt(y),base,angle,depth);
    };
    // The first edge sits inside the bib. The short span to the top
    // of the chest is in tension while the front carries the apron.
    for(const t of [-1,0,.22,.5,.79])strip((w,h)=>{
      surface(bib,sign*.1+w,t<0?.362:.3859,0,h-.0053);
      if(t<=0)return 1;
      front.copy(v);
      shoulder(w,h,begin);
      v.lerp(front,1-t);
      return 1;
    });
    for(let i=0;i<=48;i++)strip((w,h)=>shoulder(w,h,begin+(pi-begin)*i/48));
    for(let i=1;i<=49;i++) {
      const y=base-(base-.094)*i/49;
      const x=back(y);
      const over=sign===1?.0047*(1-smoothstep(Math.abs(x),.030,.052)):0;
      strip((w,h)=>surface(shirtFaces,sign*x+w*widthAt(y),y,pi,h+over));
    }
    strip((w,h)=>surface(belt,sign*back(.08)+w,.080,pi,h-.006));
  }
}
