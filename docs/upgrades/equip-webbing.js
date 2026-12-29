import * as T from 'three';

// The packing uniform has two isolated five-sided tubes on each side,
// terminating in open rings in front of and behind the shoulder. Refit
// them as flat webbing over the actual shirt, retaining the original dye.
export function fitBraces(root,add,quad) {
  const {index,attributes:{position:p,skinWeight,color}}=root.geometry;
  const chest=root.userData.equipPanels.x+1;
  // The shirt precedes both lapels on all fifteen packing skins. Leave
  // the lapels (410–421 and 462–473), placket and buttons intact.
  const brace=i=>i>=422 && i<462 || i>=474 && i<514;
  const surface=[];
  const point=i=>new T.Vector3().fromBufferAttribute(p,i);
  for(let i=0;i<index.count;i+=3) {
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    if(brace(a) && brace(b) && brace(c)) {
      index.setX(i+1,a);
      index.setX(i+2,a);
    }
    if(Math.min(a,b,c)>=32 && Math.max(a,b,c)<224) {
      const tri=new T.Triangle(point(a),point(b),point(c));
      const span=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);
      surface.push({tri,span,a,b,c});
    }
  }

  const ray=new T.Ray(),hit=new T.Vector3(),weights=new T.Vector3(),v=new T.Vector3();
  const fabric=new T.Color().fromBufferAttribute(color,422);
  const edge=fabric.clone().multiplyScalar(.47);
  const thread=fabric.clone().multiplyScalar(1.35);
  const buckle=new T.Color(0x51422f),glint=new T.Color(0xc39655);
  // Shoot a fan through the chest and shoulder, then follow the back
  // down. Transfer the local waist/chest blend so both ends flex with
  // the underlying shirt. Each hem rolls back into the cloth.
  function project(x,y,angle,depth) {
    const dy=Math.sin(angle), dz=Math.cos(angle);
    ray.origin.set(x,y,0);
    ray.direction.set(0,dy,dz);
    let distance=0,blend;
    for(const {tri,span,a,b,c} of surface) {
      if(x<span.min.x || x>span.max.x || y>span.max.y)continue;
      if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit))continue;
      const d=hit.distanceTo(ray.origin);
      if(d<distance)continue;
      distance=d;
      tri.getBarycoord(hit,weights);
      blend=weights.x*skinWeight.getX(a)+weights.y*skinWeight.getX(b)+weights.z*skinWeight.getX(c);
    }
    if(!distance)throw Error('Missing packing shoulder');
    ray.at(distance+depth,v);
    if(y===.095)v.y=.083;
    return blend;
  }
  function stitch(x,y,angle,depth,dye) {
    const blend=project(x,y,angle,depth);
    return add(v,dye,chest,blend);
  }

  // The old broad chest pocket poked through the webbing immediately
  // above the buckle. Recut it as a narrow pen pocket clear of the strap.
  // Both the patch and the original piping follow the actual shirt.
  for(let i=614;i<=630;i++) {
    const x=.536*p.getX(i)+.002;
    const piping=i>=623;
    const depth=piping ? .006+[-.004,0,-.004,0,.004,.004,0,0][i-623] : .004;
    project(x,p.getY(i),0,depth);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  const upright=[.095,.11,.14,.16,.183,.203,.21,.214,.22,.224,.232,.24,.244,.25,.254,.265,.279,.301];
  const path=upright.map(y=>[y,0]);
  for(let i=0;i<=32;i++)path.push([.32,i*Math.PI/32]);
  for(const y of upright.slice().reverse())path.push([y,Math.PI]);
  const profile=[[-19,-1],[-19,3],[-17,4],[-16,4],[-15,5],[-14,4],[-8,4],[0,4],[8,4],
    [14,4],[15,5],[16,4],[17,4],[19,3],[19,-1]];
  for(const side of [-1,1]) {
    let previous;
    for(const [y,angle] of path) {
      const buckleRow=angle===0 && y>=.214 && y<=.25;
      const row=profile.map(([x,depth])=>{
        const hem=Math.abs(x);
        let ink=hem>=18?edge:hem===15?thread:fabric;
        if(buckleRow && (hem>=16 || y<=.22 || y>=.244)) {
          ink=hem===17 || y===.22?glint:buckle;
          depth+=2.4;
        }
        const taper=(.32-y)*.047;
        return stitch(side*(.098-taper)+x*.001,y,angle,depth*.001,ink);
      });
      if(previous)for(let i=1;i<row.length;i++)quad(previous[i-1],previous[i],row[i],row[i-1]);
      previous=row;
    }
  }
}

// The same ID card appears on the packing uniform and laboratory coat.
// Sit the rigid card against the tangent of the material it clips to.
// Keep its clasp, inset and printing together as a single unit.
export function pinCard(root,braces) {
  const {normal,skinIndex,position:p}=root.geometry.attributes;
  const chest=root.userData.equipPanels.x+1;
  const v=new T.Vector3();
  const angles=braces ? new T.Euler(-.202,.564,0,'YXZ') : new T.Euler(-.159,.278,0,'YXZ');
  const seat=new T.Quaternion().setFromEuler(angles);
  for(let i=0;i<p.count;i++) {
    if(skinIndex.getX(i)!==chest || p.getX(i)<.044 || p.getX(i)>.113 ||
      p.getY(i)<.304 || p.getY(i)>.373 || p.getZ(i)<.139)continue;
    const clip=p.getX(i)>.071 && p.getX(i)<.087 && p.getY(i)>.353 && p.getZ(i)<.149;
    v.set(p.getX(i)-.079,p.getY(i)-.332,p.getZ(i)-.144-(clip ? .012 : 0)).applyQuaternion(seat);
    p.setXYZ(i,(braces ? .095 : .079)+v.x,.332+v.y,(braces ? .116 : .138)+v.z);
    v.fromBufferAttribute(normal,i).applyQuaternion(seat);
    normal.setXYZ(i,v.x,v.y,v.z);
  }
}
