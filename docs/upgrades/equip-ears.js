import * as T from 'three';

// The source pinna ends in an angular point beside the jaw. Wrap a rounded
// helix around the bowl, turning down into a thicker, softer lobe. Keep the
// temple width and the individual ear height for both sides of each head.
export function earContours(root,head,first) {
  const {index,attributes:{position:p,color}}=root.geometry;
  const points=[], shades=[], triangles=[];
  const rests=[];
  const steps=36;
  const tone=new T.Color().fromBufferAttribute(color,first+270);
  const temple=p.getX(first+273);
  for(const side of [-1,1]) {
    const source=first+(side<0 ? 547 : 659);
    for(let i=0;i<index.count;i+=3) {
      const k=index.getX(i);
      if(k>=source && k<source+55) {
        index.setX(i+1,k);
        index.setX(i+2,k);
      }
    }
    const bottom=p.getY(source+16);
    const length=p.getY(source+6)-bottom;
    const pivot=points.length/3;
    const seat=new T.Vector3(0,0,0);
    rests.push(seat);
    // Radius inside the outline, outward offset in mm, local soft shadow.
    // Start inside the temple and roll over the rim into the concha.
    const rings=[
      [.69,-19,.66],[.9,-5,.92],[1,-.6,1],[1,1.6,1.04],
      [.91,4.4,1.1],[.8,4.1,.95],[.734,1.7,.72],[.62,1.1,.76],
      [.53,2.3,.95],[.44,2.6,1.03],[.35,1.38,.82],[.26,-.45,.64],[.14,-1.5,.55]
    ];
    const face=(a,b,c)=>side<0 ? triangles.push(a,b,c) : triangles.push(b,a,c);
    for(const [ring,[r,d,tint]] of rings.entries()) {
      for(let j=0;j<steps;j++) {
        const t=j*Math.PI*2/steps;
        const h=r*Math.sin(t), f=r*Math.cos(t);
        const lobe=1-T.MathUtils.smoothstep(h,-.83,-.32);
        const tragus=Math.exp(-((f-.53)**2+(h+.13)**2)*22);
        const span=f*(14.8+1.3*h)-h*2.7-1.7*Math.max(0,h);
        // Keep the rear layers behind the lobe even at the bottom.
        const taper=ring<2 ? 0 : ring===2 ? .44*lobe : lobe;
        const height=T.MathUtils.lerp(d,1.7+3.4*(1-r),taper)+2*tragus;
        const x=temple+.0058+.001*(.8*height-.58*span-2.9*lobe);
        const y=bottom+length*(.51+.493*h);
        const z=.001*(-5.7+.58*height+.8*span+3.1*lobe);
        const light=T.MathUtils.lerp(tint,1,lobe);
        points.push(side*x,y,z);
        if(y>seat.y)seat.set(side*x,y,z);
        shades.push(tone.r*1.08*light,tone.g*.91*light,tone.b*.89*light);
        if(ring) {
          const a=pivot+ring*steps+j, b=pivot+ring*steps+(j+1)%steps;
          face(a-steps,b-steps,b);
          face(a-steps,b,a);
        }
      }
    }
    // Cap the floor with the same low, warm tissue colour. The opposite
    // end is buried within the skull on both sides.
    const rim=points.length/3-steps;
    for(let j=1;j<steps-1;j++) {
      face(rim,rim+j,rim+j+1);
      face(pivot,pivot+j+1,pivot+j);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  g.setIndex(triangles);
  g.computeVertexNormals();
  const sculpt=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.65}));
  sculpt.name='Ear folds';
  head.add(sculpt);
  spectacles(root,head,first,rests);
}

// The export uses two 58-point frames directly before the eye patches.
// Their four-sided arms stop in mid-air on the smaller heads. Pass each
// temple over the top of the new ear and hook it gently behind the rim.
function spectacles(root,head,first,rests) {
  const {index,attributes:{position:p,skinIndex:j,color}}=root.geometry;
  let base=first+771;
  while(base<p.count && j.getX(base)===j.getX(first)) base++;
  base-=116;
  if(Math.abs(p.getX(base)+.0094)>.0001 || Math.abs(p.getY(base)-.13)>.0001) return;
  for(let i=0;i<index.count;i+=3) {
    const k=index.getX(i);
    if(k>=base && k<base+116) {
      index.setX(i+1,k);
      index.setX(i+2,k);
    }
  }
  const positions=[], normals=[], colors=[], triangles=[];
  const dark=new T.Color().fromBufferAttribute(color,base+2);
  const trim=dark.clone().lerp(new T.Color(0xbb9259),.61);
  function append(g,tone) {
    const offset=positions.length/3;
    const {position,normal}=g.attributes;
    for(const k of g.index.array) triangles.push(offset+k);
    for(let i=0;i<position.count;i++) {
      positions.push(position.getX(i),position.getY(i),position.getZ(i));
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(tone.r,tone.g,tone.b);
    }
    g.dispose();
  }
  const line=(path,steps,radius,loop=false)=>append(new T.TubeGeometry(
    new T.CatmullRomCurve3(path,loop),steps,radius,6,loop),dark);
  const point=(x,y,z)=>new T.Vector3(x,y,z);
  const tmp=point();
  for(const [i,seat] of rests.entries()) {
    const sign=Math.sign(seat.x);
    const start=base+58*i;
    const path=[];
    // Use the source oval and shallow wrap round the side of each eye.
    for(let k=0;k<14;k++) {
      const mid=point();
      for(let c=0;c<3;c++)mid.add(tmp.fromBufferAttribute(p,start+(k<2 ? k+c*2 : 3*k+c)));
      path.push(mid.multiplyScalar(1/3));
    }
    line(path,42,.00153,true);
    const y=seat.y+.00163;
    line([point(.0598*sign,.133,.093),point(.067*sign,.133,.089),
      point(.077*sign,.136,.046),point(seat.x,y-.00035,.012),
      point(seat.x,y,seat.z),point(seat.x-.001*sign,y-.003,seat.z-.012),
      point(seat.x-.007*sign,y-.022,seat.z-.019)],24,.00165);
    append(new T.SphereGeometry(.00218,8,6).translate(.067*sign,.133,.089),trim);
    // The pad sits on the individual bridge rather than on the lens.
    const z=p.getZ(first+289);
    line([point(.0097*sign,.13,.11),point(.0104*sign,.125,.106),point(.007*sign,.122,z+.001)],7,.00084);
    append(new T.SphereGeometry(1,10,8).scale(.00178,.0041,.0024).translate(.007*sign,.122,z+.001),trim);
  }
  line([point(-.0104,.137,.1096),point(0,.14,.1085),point(.0104,.137,.1096)],12,.00139);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(triangles);
  const frame=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.32}));
  frame.name='Fitted spectacles';
  head.add(frame);
}
