import * as T from 'three';
import {pinnaGeometry, seatPinna, earMaterial, tintEar} from './human-ear.js';

// The source pinna ends in an angular point beside the jaw. Replace it
// with a closed pinna seated from the brow line to the base of the nose.
export function earContours(root,head,first) {
  const {index,attributes:{position:p,color,skinIndex}}=root.geometry;
  const rests=[];
  const tone=equipTone(color,skinIndex,first);
  const marks=equipSpan(p,skinIndex,first);
  const positions=[], shades=[], triangles=[];
  for(const side of [-1,1]) {
    const source=first+(side<0 ? 547 : 659);
    for(let i=0;i<index.count;i+=3) {
      const k=index.getX(i);
      if(k>=source && k<source+55) {
        index.setX(i+1,k);
        index.setX(i+2,k);
      }
    }
    const geo=seatPinna(pinnaGeometry(), {...marks, side});
    const offset=positions.length/3;
    const gp=geo.attributes.position, gc=geo.attributes.color;
    const seat=new T.Vector3(0,-Infinity,0);
    for(let i=0;i<gp.count;i++) {
      positions.push(gp.getX(i), gp.getY(i), gp.getZ(i));
      shades.push(gc.getX(i), gc.getY(i), gc.getZ(i));
      if(side*gp.getX(i)>0 && gp.getY(i)>seat.y) seat.set(gp.getX(i), gp.getY(i), gp.getZ(i));
    }
    for(const k of geo.index.array) triangles.push(offset+k);
    rests.push(seat);
    geo.dispose();
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  g.setIndex(triangles);
  g.computeVertexNormals();
  const sculpt=new T.Mesh(g,earMaterial());
  tintEar(sculpt,tone);
  sculpt.name='Ear folds';
  head.add(sculpt);
  spectacles(root,head,first,rests);
}

function equipTone(color, skinIndex, first) {
  const joint=skinIndex.getX(first);
  let best=-1, score=-1;
  for(let i=first;i<color.count;i++) {
    if(skinIndex.getX(i)!==joint) break;
    const r=color.getX(i), g=color.getY(i), b=color.getZ(i);
    // Skin sits warmer than hair or the dark socket paint.
    if(r>g && g>=b && r>.04) {
      const warm=r-b;
      if(warm>score) { score=warm; best=i; }
    }
  }
  const tone=new T.Color();
  if(best>=0) tone.fromBufferAttribute(color,best);
  else tone.setRGB(.45,.28,.2);
  return tone;
}

function equipSpan(p, skinIndex, first) {
  const joint=skinIndex.getX(first);
  let tip=null, base=null, brow=null, side=0, ramus=null;
  for(let i=first;i<p.count;i++) {
    if(skinIndex.getX(i)!==joint) break;
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    if(Math.abs(x)<.01 && (!tip || z>tip.z)) tip={y,z};
  }
  if(!tip) return {top:.17, bottom:.04, x:.068, z:-.008};
  for(let i=first;i<p.count;i++) {
    if(skinIndex.getX(i)!==joint) break;
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    if(Math.abs(x)<.012 && y<tip.y-.006 && y>tip.y-.038 && z>tip.z-.024) {
      if(!base || y<base.y) base={y,z};
    }
    if(Math.abs(x)<.02 && y>tip.y+.04 && y<tip.y+.08 && z>tip.z-.05) {
      if(!brow || y>brow.y) brow={y,z};
    }
    if(base && x>.03 && Math.abs(y-base.y)<.014) {
      if(!ramus || z<ramus.z) ramus={x,y,z};
    }
    if(brow && base && Math.abs(y-(brow.y+base.y)/2)<.012) side=Math.max(side,x);
  }
  const top=brow?.y ?? tip.y+.055;
  const bottom=base?.y ?? tip.y-.04;
  // Temple depth is stable across the staff. The jaw search can land on the occiput.
  const z=p.getZ(first+273)-.006;
  return {top, bottom:Math.min(bottom, top-.07), x:Math.max(Math.abs(p.getX(first+273)), .062), z};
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
      point(seat.x,seat.y,seat.z),point(seat.x-.001*sign,seat.y-.003,seat.z-.012),
      point(seat.x-.007*sign,seat.y-.022,seat.z-.019)],24,.00165);
    append(new T.SphereGeometry(.0011,6,4).translate(seat.x,seat.y,seat.z),dark);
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
