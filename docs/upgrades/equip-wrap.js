import * as T from 'three';

// The indigo robe is cut from sixteen panels around the torso. Place each
// stitch on one of the two triangles in its panel, carrying the waist/chest
// blend with it. The upper sash edge should close against the same shirt.
export function fitWrap(root,add,quad) {
  const {index,attributes:{position:p,normal,skinWeight,skinIndex,restPosition,color}}=root.geometry;
  const waist=root.userData.equipPanels.x,chest=waist+1;
  let base;
  for(let i=0;i<p.count;i++) {
    if(skinIndex.getX(i)===waist && !p.getX(i) && p.getY(i)===Math.fround(.041)
      && p.getY(i+2)===Math.fround(.080)){base=i;break;}
  }
  if(base===undefined || p.getY(base+452)!==Math.fround(.169))throw Error('Unknown wrap cut');
  const pos=new T.Vector3(),n=pos.clone(),v=pos.clone(),side=pos.clone(),across=pos.clone();
  const point=i=>v.fromBufferAttribute(p,base+i);
  function position(i,rest=false) {
    p.setXYZ(base+i,pos.x,pos.y,pos.z);
    if(rest)restPosition.setXYZ(base+i,pos.x,pos.y,pos.z);
  }
  // At the top of the sash the shirt blends between pelvis and ribcage.
  // Interpolating one skin weight across an entire fold left a gap on
  // the longest tea pour. Keep the contribution of each joint separately.
  function anchor(u,h) {
    const x=Math.floor(u),y=Math.floor(h);
    const a=y*16+x,b=y*16+((x+1)%16);
    const s=u-x,t=h-y;
    const fixed=new T.Vector3(),moving=fixed.clone();
    let blend=0;
    function sample(i,r) {
      const weight=r*skinWeight.getX(base+i);
      fixed.addScaledVector(point(i),r-weight);
      moving.addScaledVector(v,weight);
      blend+=weight;
    }
    if(s+t<=1){sample(a,1-s-t);sample(b,s);sample(a+16,t)}
    else{sample(b+16,s+t-1);sample(a+16,1-s);sample(b,1-t)}
    moving.divideScalar(blend);
    return {fixed,moving,blend};
  }

  // Retire the detached lapels, the loose under-belt and the small sprig
  // which cut through the embroidered badge. Retain the vertex order for
  // the source garment masks. The binding is rebuilt below with a turned edge.
  for(let i=0;i<index.count;i+=3) {
    const a=index.getX(i),k=a-base;
    if((k>=296 && k<380) || (k>=598 && k<658)) {
      index.setX(i+1,a);
      index.setX(i+2,a);
    }
  }
  // Each band starts with two interleaved rings. Subsequent rows run
  // in order around the waist.
  const strip=(row,i)=>i<2?i+2*row:2*i+row;
  const seam=(row,i)=>380+(row<2?strip(row,i):row*18+i);
  const radial=offset=>{
    side.set(pos.x,0,pos.z).normalize();
    pos.addScaledVector(side,offset);
  };
  const anchors=[];
  for(let i=0;i<18;i++) {
    const angle=i*Math.PI/9;
    const slope=.05*Math.sin(angle)+.055*Math.cos(2*angle);
    const gather=Math.cos(4*angle+.34);
    // Fold the lower hem into the matching skirt panel.
    for(let row=0;row<2;row++) {
      pos.copy(point(862+i)).lerp(point(880+i),row?.63:.29);
      radial(row?.014+.001*gather:-.003);
      position(seam(row,i),true);
    }
    // Match all sixteen shirt edges. The two extra pleats sit on
    // the sides, preventing the return from cutting across a corner.
    const u=i<=4?i:i===5?4.5:i<14?i-1:i===14?12.5:i-2;
    anchors.push([2.95,4.44,4.655].map((h,row)=>anchor(row?u:i*16/18,h+slope)));
  }
  for(let i=912;i<=913;i++) {
    // End the vertical edging inside the lower fold.
    pos.copy(point(i));
    pos.z-=.015;
    position(i,true);
  }
  // Four rings per loop. The short axis pinches near the knot and the
  // lower edge doubles back, leaving a small crease through each lobe.
  const tie=[];
  for(const sign of [-1,1])for(let row=0;row<4;row++)for(let i=0;i<8;i++) {
    const k=(sign<0?506:538)+(row<2?strip(row,i):row*8+i);
    const theta=i*Math.PI/4,fold=i===4;
    const x=[.011,.049,.089,.096][row],y=[.021,.034,.046,.043][row],z=[.01,.019,.016,.007][row];
    const h=-Math.sin(theta)*sign;
    const shade=fold?.74:row===0?.68:row===3?1.17:1;
    v.fromBufferAttribute(color,base+k).multiplyScalar(shade);
    color.setXYZ(base+k,v.x,v.y,v.z);
    tie.push({k,x:sign*(x+.004*h),y:h*y+.075*x+.002*sign,
      z:-.017+.09*x+z*Math.cos(theta)+(fold?.006:0)});
  }
  for(let i=570;i<598;i++) {
    point(i);
    tie.push({k:i,x:v.x*.83,y:(v.y-.125)*.87,z:(v.z+.16)*.58-.016});
  }
  const rear=pos.clone(),up=pos.clone(),front=pos.clone();
  const toHips=new T.Matrix4(),transform=toHips.clone();
  const hips=root.skeleton.bones[waist],top=root.skeleton.bones[chest];
  const normals=Array.from({length:92},()=>pos.clone()),faces=[];
  for(let i=0;i<index.count;i+=3) {
    const a=index.getX(i)-base;
    if(a>=506 && a<598)faces.push([a,index.getX(i+1)-base,index.getX(i+2)-base]);
  }
  for(let i=380;i<598;i++) {
    skinIndex.setXY(base+i,waist,0);
    skinWeight.setXY(base+i,1,0);
  }
  function drape(rest=false) {
    if(!rest)toHips.compose(hips.position,hips.quaternion,hips.scale).invert()
      .multiply(transform.compose(top.position,top.quaternion,top.scale));
    for(let i=0;i<18;i++) {
      let load;
      for(let row=4;row>=2;row--) {
        const {fixed,moving,blend}=anchors[i][row-2];
        pos.copy(moving).applyMatrix4(toHips).multiplyScalar(blend).add(fixed);
        // A shortened side gathers cloth under the upper fold.
        if(row===4)load=1-T.MathUtils.smoothstep(pos.distanceTo(point(seam(1,i))),.082,.117);
        // Leave room for the back panel to bend under the knot when
        // the host leans across the counter.
        const backing=.006*T.MathUtils.smoothstep(-pos.z,.06,.102);
        radial(row===4 ? -.0015 : backing+(row===3 ? .009+.004*load : .015+.002*load));
        position(seam(row,i),rest);
      }
      for(let row=0;row<2;row++) {
        const a=seam(2,i),b=seam(row?3:1,i);
        const t=.0029/point(a).distanceTo(pos.fromBufferAttribute(p,base+b));
        pos.copy(point(a)).lerp(point(b),t);
        radial(.0024);
        position(470+strip(row,i),rest);
      }
    }
    for(let row=0;row<5;row++)for(let i=0;i<18;i++) {
      across.copy(point(seam(row,(i+1)%18))).sub(point(seam(row,(i+17)%18)));
      side.copy(point(seam(Math.min(4,row+1),i))).sub(point(seam(Math.max(0,row-1),i)));
      n.crossVectors(across,side).normalize();
      normal.setXYZ(base+seam(row,i),n.x,n.y,n.z);
      if(row===2)for(let j=0;j<=1;j++)normal.setXYZ(base+470+strip(j,i),n.x,n.y,n.z);
    }
    // The tie follows the rear tangent as the sash twists. Its loops
    // should never swing away from the knot on the turn back to the pot.
    rear.copy(point(seam(2,9))).lerp(point(seam(3,9)),.26);
    across.copy(point(seam(2,8))).sub(point(seam(2,10))).normalize();
    up.copy(point(seam(3,9))).sub(point(seam(1,9)));
    front.crossVectors(across,up).normalize();
    up.crossVectors(front,across);
    for(const {k,x,y,z} of tie) {
      pos.copy(rear).addScaledVector(across,x).addScaledVector(up,y).addScaledVector(front,z);
      position(k,rest);
    }
    for(const v of normals)v.setScalar(0);
    for(const [a,b,c] of faces) {
      side.copy(point(b)).sub(point(a));
      across.copy(point(c)).sub(point(a));
      n.crossVectors(side,across);
      normals[a-506].add(n);normals[b-506].add(n);normals[c-506].add(n);
    }
    for(let i=0;i<normals.length;i++) {
      const v=normals[i].normalize();
      normal.setXYZ(base+506+i,v.x,v.y,v.z);
    }
    p.needsUpdate=normal.needsUpdate=true;
  }
  drape(true);
  const animate=root.userData.animate;
  root.userData.animate=t=>{animate(t);drape()};
  drape();

  // Follow the overlap up from the sash, around the nape and back under
  // the outer lapel. The neck has a different taper on either side.
  // Anchor the binding directly on the facing triangles.
  const surface=[];
  for(let i=0;i<index.count;i+=3) {
    const a=index.getX(i)-base,b=index.getX(i+1)-base,c=index.getX(i+2)-base;
    if(Math.min(a,b,c)<64 || Math.max(a,b,c)>=224)continue;
    const triangle=new T.Triangle(point(a).clone(),point(b).clone(),point(c).clone());
    const box=new T.Box3().setFromPoints([triangle.a,triangle.b,triangle.c]);
    surface.push({a,b,c,triangle,box});
  }
  const weights=v.clone();
  function nearest(target) {
    let distance=Infinity,closest;
    for(const face of surface) {
      if(face.box.distanceToPoint(target)>distance)continue;
      face.triangle.closestPointToPoint(target,v);
      const d=v.distanceTo(target);
      if(d<distance){closest=face;distance=d;pos.copy(v)}
    }
    const {a,b,c,triangle}=closest;
    triangle.getBarycoord(pos,weights);
    n.fromBufferAttribute(normal,base+a).multiplyScalar(weights.x)
      .addScaledVector(v.fromBufferAttribute(normal,base+b),weights.y)
      .addScaledVector(v.fromBufferAttribute(normal,base+c),weights.z).normalize();
    return weights.x*skinWeight.getX(base+a)+weights.y*skinWeight.getX(base+b)+weights.z*skinWeight.getX(base+c);
  }
  const path=[
    [103,149,95],[80,222,101],[48,288,129],[6,366,128],[-31,405,101],
    [-53,432,76],[-67,449,54],[-75,464,32],[-85,472,0],[-82,470,-34],
    [-50,469,-60],[0,470,-68]
  ];
  for(let j=path.length-2;j>=4;j--){
    const [x,y,z]=path[j];
    path.push([-x,y,z]);
  }
  path.push([5,367,125]);
  const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(x*.001,y*.001,z*.001)));
  const shadow=new T.Color(0x836039),trim=new T.Color(0xc29055);
  const ivory=new T.Color(0xd9c7aa),thread=new T.Color(0xf9edcc);
  const profile=[[-1,-.0006,shadow],[-1,.0017,shadow],[-.88,.0027,trim],
    [-.79,.0032,thread],[-.71,.0031,ivory],[0,.0043,ivory],
    [.73,.003,ivory],[.82,.0031,thread],[.92,.0026,trim],[1,.0017,shadow],[1,-.0006,shadow]];
  const center=v.clone(),target=v.clone();
  let previous;
  for(let j=0;j<=132;j++) {
    const t=j/132;
    curve.getPointAt(t,center);
    nearest(center);
    curve.getTangentAt(t,side);
    across.crossVectors(side,n).normalize();
    const under=T.MathUtils.smoothstep(t,.887,.985);
    const close=T.MathUtils.smoothstep(t,.982,1);
    const row=profile.map(([s,depth,dye])=>{
      target.copy(center).addScaledVector(across,s*.0135);
      const blend=nearest(target);
      pos.addScaledVector(n,depth*(1-.49*under)-.002*close);
      return add(pos,dye,chest,blend);
    });
    if(previous)for(let i=1;i<row.length;i++)quad(previous[i-1],previous[i],row[i],row[i-1]);
    previous=row;
  }
  surface.length=0;
}
