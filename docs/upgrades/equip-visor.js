import * as T from 'three';

// The soft work cap has a gathered crown and a separate, narrower
// binding. Register both to the binding's own twenty stations. Peaked
// caps and the growers' straw brims use different profiles.
export function fitHeadwear(root,headIndex,first) {
  const {position:p,normal,color,skinIndex}=root.geometry.attributes;
  const cap=first+853, trim=cap+100;
  if(trim+39>=p.count || skinIndex.getX(trim)!==headIndex ||
    p.getY(cap)!==Math.fround(.158) || p.getY(trim)!==Math.fround(.156) ||
    p.getY(trim+2)!==Math.fround(.164))return;

  // The first two pairs are interleaved to start the triangle strip.
  const at=i=>i<4?[0,2,1,3][i]:i;
  const edge=[],vertices=[],colours=[],triangles=[];
  const tint=new T.Color(),tone=new T.Color();
  for(let i=0;i<40;i+=2) {
    const a=at(i), b=at(i+1);
    const band=new T.Vector3().fromBufferAttribute(p,trim+a);
    const welt=new T.Vector3().fromBufferAttribute(p,trim+b);
    const shoulder=new T.Vector3().fromBufferAttribute(p,cap+b);
    const radial=band.clone().setY(0).normalize();
    // Raise the front, retaining the height above the ears and the nape.
    const rise=.006*T.MathUtils.smoothstep(band.z,-.033,.094);
    band.y+=rise;
    welt.y+=rise;
    const base=band.clone().lerp(welt,.25).addScaledVector(radial,-.0023);
    const t=(welt.y-base.y)/(shoulder.y-base.y);
    const top=base.clone().lerp(shoulder,t);
    // Some crown panels flare earlier than others. Seat their entire
    // lower seam behind the tape without narrowing the rest of the hat.
    const extra=Math.max(0,.00187+top.clone().sub(welt).dot(radial));
    base.addScaledVector(radial,-extra/(1-t));
    top.addScaledVector(radial,-extra-.0004);
    const write=(i,v)=>p.setXYZ(i,v.x,v.y,v.z);
    write(trim+a,band);
    write(trim+b,welt);
    write(cap+a,base);
    normal.setXYZ(cap+a,radial.x*.925,-.38,radial.z*.925);
    edge.push({band,welt,top,radial,a});
  }
  // Turn the tape into the crown above and toward the forehead below.
  // Close both raw edges, including in a low-angle orbit. The raised
  // piping shares the binding's original dye and moves with the head.
  const rows=8;
  for(const {band,welt,top,radial,a} of edge) {
    tint.fromBufferAttribute(color,trim+a);
    const ring=(point,out,rise,shade)=>{
      tone.copy(tint).multiplyScalar(shade);
      const k=vertices.length/3,j=k%rows;
      vertices.push(point.x+out*radial.x,point.y+rise,point.z+out*radial.z);
      colours.push(tone.r,tone.g,tone.b);
      if(j && j!==4) {
        const next=(k+rows)%(rows*edge.length);
        triangles.push(k-1,next-1,next,next,k,k-1);
      }
    };
    ring(band,-.029,.001,.27);
    ring(band,0,-.00038,.52);
    ring(band,.00051,.00016,.93);
    ring(band,.00018,.00118,.63);
    ring(welt,-.00018,-.00117,.70);
    ring(welt,.00043,-.00051,1.16);
    ring(welt,0,.00034,.90);
    ring(top,-.0004,.00027,.54);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  const seam=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}));
  seam.name='Cap binding';
  root.skeleton.bones[headIndex].add(seam);
  p.needsUpdate=normal.needsUpdate=true;
}
