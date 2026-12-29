import * as T from 'three';

// Millimetres in the sample vessel. Each lot is stable across seeks and
// revisions. Build the pile once, using a single indexed draw for all pieces.
export function harvest(held,line) {
  const berry=line==='Winery', citrus=line==='Juice', fruit=berry||citrus;
  const leaf=line==='Tea'||line==='Health', bean=line==='Coffee';
  const shades=berry?[0x30213e,0x763856]:citrus?[0xf27b13,0xfcc342]:
    leaf?[0x2e5218,0x7b9f35]:bean?[0x35170d,0x814225]:[0xa36324,0xf4ce79];
  const [dark,light]=shades.map(x=>new T.Color(x));
  let seed=831+line.charCodeAt(0);
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const xyz=[], rgb=[], faces=[];
  const point=new T.Vector3(), shade=new T.Color();
  const {PI,sin,cos}=Math;
  // Packed material below the two visible layers absorbs light through
  // their gaps. Keep its perimeter well below the vessel's rolled rim.
  const packed=dark.clone().multiplyScalar(.35);
  xyz.push(0,.037,0);
  rgb.push(packed.r,packed.g,packed.b);
  for(let i=0;i<32;i++) {
    const a=PI*i/16;
    xyz.push(.0393*sin(a),fruit?.029:.033,.0393*cos(a));
    rgb.push(packed.r,packed.g,packed.b);
    faces.push(0,i+1,1+(i+1)%32);
  }
  const bloom=new T.Color(0x665e85);
  const kernel=bean?new T.Vector3(5.8,4.24,7.45):new T.Vector3(3.33,2.92,5.34);
  const rings=leaf?[1,6,11,15]:fruit?[1,6,12]:bean?[1,5,10,16]:[1,6,12,18,24,30];
  for(let layer=0;layer<2;layer++) {
    for(const [ring,count] of rings.entries()) {
      const f=ring/(rings.length-1),radius=f*(leaf?29:fruit?30:bean?32:34);
      for(let j=0;j<count;j++) {
        const turn=(j+.44*layer+random()*.14)*2*PI/count+ring*.71;
        const x0=radius*sin(turn), z0=radius*cos(turn);
        const y0=44+(1-f*f)*8+2*random()-(1-layer)*(fruit?12:leaf?4:bean?7:5);
        const pitch=(random()-.5)*(leaf?1:fruit?2.8:.63);
        const roll=(random()-.5)*(bean||fruit?1.5:.94);
        const rot=new T.Euler(pitch,turn+PI*random(),roll,'YXZ');
        const tone=dark.clone().lerp(light,random()*.96).multiplyScalar(layer?1:.36);
        const size=.9+.1*random(), first=xyz.length/3;
        // Across the crown, concentrate vertices on the seam. For a leaf
        // the same strip follows a folded blade with a raised central vein.
        const cuts=!layer?[-1,-.7,-.35,0,.35,.7,1]:
          fruit?[-1,-.75,-.5,-.3,-.15,-.07,0,.07,.15,.3,.5,.75,1]:
          leaf?[-1,-.66,-.28,-.06,0,.06,.28,.66,1]:
          [-1,-.72,-.46,-.22,-.075,-.024,0,.024,.075,.22,.46,.72,1];
        const rows=!layer?4:fruit||bean?8:leaf?10:5;
        for(let i=0;i<=rows;i++) {
          const t=(i/rows-.5)*PI, w=cos(t), v=sin(t);
          for(const [k,u] of cuts.entries()) {
            const a=PI*u, side=Math.abs(u);
            shade.copy(tone);
            if(leaf) {
              const width=line==='Tea'?5.5:7.2;
              const fold=side*w*(2+sin(7*v))+(u===0?.69*w:0);
              point.set(width*u*w*w+1.1*sin(3*v),fold+3*v*v,13*v);
              if(!u) shade.lerp(light,.52).multiplyScalar(1.9);
              else shade.multiplyScalar((i%2?.89:1.05)*(u>0?1:.79));
            } else if(fruit) {
              point.set(8.1*sin(a)*w,7.5*cos(a)*w,8.7*v);
              // Skin dimple and a soft waxy bloom on the shoulders.
              if(i===rows/2 && !u) {
                point.y-=1.55;
                shade.set(berry?0x493020:0x818535);
              } else if(berry) shade.lerp(bloom,.23*w*(layer?1:.3));
            } else {
              const seam=layer&&side<.03, bend=.115*sin(3.6*v)*w;
              point.set((sin(a)+bend)*w,(cos(a)-(seam?(u?.19:.33):0))*w,v);
              point.multiply(kernel);
              if(seam) shade.multiplyScalar(bean?(u?.31:.1):.58);
              else if(side<.1) shade.multiplyScalar(1.26);
            }
            point.multiplyScalar(size).applyEuler(rot);
            // Ambient occlusion toward the foot of each seed or blade.
            shade.multiplyScalar(T.MathUtils.clamp(.86+point.y*.085,.42,1));
            const x=x0+point.x,z=z0+point.z;
            const fit=Math.min(1,39.3/Math.hypot(x,z));
            xyz.push(x*fit*.001,(y0+point.y)*.001,z*fit*.001);
            rgb.push(shade.r,shade.g,shade.b);
            if(i&&k) {
              const q=first+i*cuts.length+k,p=q-cuts.length;
              if(i>1) faces.push(p-1,q-1,p);
              if(i<rows) faces.push(p,q-1,q);
            }
          }
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({
    vertexColors:true,roughness:berry?.43:bean?.54:.68,side:leaf?T.DoubleSide:T.FrontSide
  }));
  mesh.name='Harvest sample';
  held.add(mesh);
  return fruit?'fruit':leaf?'leaves':bean?'beans':'grain';
}
