import * as T from 'three';

// The jacket carries the tucked hand. Use its last skin patch, from
// forearm row seven to the hidden edge inside the trouser pocket. The
// thumb follows the same rigid transform as the jacket on every frame.
export function pocketHand(root,material){
  const body=root.children[1],g=body.geometry;
  const {astraSurface,color,position:p}=g.attributes;
  const end=astraSurface.array.lastIndexOf(0)+1;
  const first=end-4488; // 22 × 28 quads, then 792 thumb and nail vertices
  const start=first+7*28*6;
  if(first<0||astraSurface.getX(first-1)===0||g.groups.length!==1)throw Error('Pocket hand changed');
  g.clearGroups();
  g.addGroup(0,start,0);g.addGroup(end,p.count-end,0);
  const points=[],indices=[],skin=[],coords=[];
  function point(v,x=0,y=0,d=0) {
    skin.push(color.getX(first),color.getY(first),color.getZ(first));
    coords.push(100*x,100*y,y?-1:0,-20000-800*d);
    points.push(v);
    return points.length-1;
  }
  // Weld the repeated quad corners into rings. Leave an opening
  // across six rows and eight columns for the root of the thumb.
  const grid=(k,j)=>(k-7)*28+(j+28)%28;
  for(let k=7;k<=22;k++)for(let j=0;j<28;j++){
    const index=first+6*(Math.min(k,21)*28+j)+(k===22?5:0);
    point(new T.Vector3().fromBufferAttribute(p,index));
    if(k===22 || (k>=11 && k<17 && (j>=26 || j<6)))continue;
    const a=grid(k,j),b=grid(k,j+1),c=grid(k+1,j+1),d=grid(k+1,j);
    indices.push(a,c,b,a,d,c);
  }
  const rim=[];
  for(let j=2;j<6;j++)rim.push(grid(11,j));
  for(let k=11;k<17;k++)rim.push(grid(k,6));
  for(let j=6;j>-2;j--)rim.push(grid(17,j));
  for(let k=17;k>11;k--)rim.push(grid(k,-2));
  for(let j=-2;j<2;j++)rim.push(grid(11,j));
  let prev=rim;
  function bridge(row){
    for(let j=0;j<28;j++){
      const next=(j+1)%28;
      indices.push(prev[j],row[next],prev[next],prev[j],row[j],row[next]);
    }
    prev=row;
  }
  // The original cord contributes three 12-sided segments. Fit through
  // its last joint and the centre of the old tip to keep the pocket hook.
  const thumb=end-792;
  const center=(offset,n=12,step=6)=>{
    const c=new T.Vector3();
    for(let j=0;j<n;j++)c.add(new T.Vector3().fromBufferAttribute(p,thumb+offset+step*j));
    return c.divideScalar(n);
  };
  const joint=center(144),tip=center(216,360,1);
  const axis=tip.clone().sub(joint).normalize();
  const base=joint.clone().addScaledVector(axis,-.008);
  base.z+=.0028;
  const curve=new T.CatmullRomCurve3([base,joint,tip]);
  // Fraction of arc, pad radius in mm, longitudinal skin coordinate.
  const rows=[[0,12.5,118],[.15,11.9,129],[.27,11.7,136],[.37,11.4,139],[.48,10.6,143],
    [.69,10.2,150],[.89,9.75,154],[1,9.1,155],[1.12,8,157],[1.22,6,159],[1.29,3,160]];
  for(const [t,r,along] of rows){
    const c=curve.getPointAt(Math.min(t,1)),y=curve.getTangentAt(Math.min(t,1));
    if(t>1)c.addScaledVector(y,(t-1)*curve.getLength());
    const z=new T.Vector3(-.23,0,1).projectOnPlane(y).normalize();
    const x=z.clone().cross(y).normalize();
    bridge(rim.map((_,j)=>{
      const a=2*Math.PI*j/28,u=Math.sin(a),v=Math.cos(a);
      const at=c.clone().addScaledVector(z,.0009*r*v).addScaledVector(x,.001*r*u);
      return point(at,53+r*u*.84,along,v);
    }));
  }
  for(let j=1;j<27;j++)indices.push(prev[0],prev[j+1],prev[j]);
  // Soften the joint into the palm. Keep both ends of the skin patch
  // and the distal thumb rings fixed.
  const neighbours=points.map(()=>new Set());
  for(let k=0;k<indices.length;k++){
    const a=indices[k],b=indices[k%3===2?k-2:k+1];
    neighbours[a].add(b);
    neighbours[b].add(a);
  }
  for(let pass=0;pass<8;pass++){
    const q=points.map(v=>v.clone());
    for(let i=28;i<28*18;i++){
      if((i>=28*14&&i<28*16)||!neighbours[i].size)continue;
      const c=new T.Vector3();
      for(const j of neighbours[i])c.add(q[j]);
      points[i].lerp(c.divideScalar(neighbours[i].size),.48);
    }
  }
  const geometry=new T.BufferGeometry().setFromPoints(points);
  geometry.setIndex(indices);
  geometry.setAttribute('color',new T.Float32BufferAttribute(skin,3));
  geometry.setAttribute('stitch',new T.Float32BufferAttribute(coords,4));
  geometry.computeVertexNormals();
  // The double-sided sleeve patch has inward normals. The new surface
  // faces outward, so match the normals visible from outside the sleeve.
  const fit=new T.Vector3();
  for(let j=0;j<28;j++){
    fit.fromBufferAttribute(g.attributes.normal,start+6*j).negate();
    geometry.attributes.normal.setXYZ(j,fit.x,fit.y,fit.z);
  }
  const mesh=new T.Mesh(geometry,material);mesh.name='Pocket hand';body.add(mesh);
}
