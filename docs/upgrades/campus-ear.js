// Ear relief is continuous from the back of the pinna to the bowl. Use
// the guest's head frame so a glance, nod or seated lean carries the
// whole surface. The source ear wire and cheek badges are separate parts.
import * as T from 'three';
const {sin,cos,PI,exp,hypot}=Math,step=T.MathUtils.smoothstep;
const fall=x=>exp(-x*x);

function cartilage(mesh,side,points,pigment,indices) {
  const {head,spec}=mesh;
  const {width,length,age}=spec.identity;
  const skin=new T.Color(spec.skin);
  const across=46,rows=36,start=points.length/3;
  const mature=step(age,27,71);
  for(let row=0;row<=rows;row++){
    const v=PI*(row/rows-.5), y=sin(v), r=cos(v);
    for(let k=0;k<across;k++){
      // Put two thirds of the meridians on the outer face.
      const t=2*PI*(k/across-.5),a=t-.55*sin(t);
      const z=r*sin(a), face=r*cos(a);
      const relief=step(face,.01,.37);
      const rim=fall((hypot(y,z)-.841)/.125)*step(y,-.81,-.40);
      // The inner fold branches into two crura above the ear canal.
      const rise=step(y,-.18,.66);
      const bank=fall((z+.372-.29*y*y-.32*rise)/.153)*step(y,-.612,-.272)*(1-step(y,.43,.78));
      const fork=fall((y-.26+.34*z)/.098)*step(z,-.48,-.15)*(1-step(z,.068,.37));
      const concha=fall((z-.085)/.34)*fall((y+.111)/.28);
      const meatus=fall((z-.176)/.163)*fall((y+.183)/.111);
      const tragus=fall((z-.426)/.133)*fall((y+.111)/.127);
      const antitragus=fall((z+.179)/.16)*fall((y+.36)/.11);
      const lobe=fall((y+.794)/.23);
      const fold=.31*rim+.251*bank+.152*fork+.259*tragus+.181*antitragus;
      const depth=relief*(fold-.208*concha-.093*meatus+.16*lobe);
      // Brow to nose-base, width half the height, long axis tipped back.
      const top=2.72*length, bottom=-4.28*length;
      const half=(top-bottom)/2, mid=(top+bottom)/2;
      const tilt=17.5*Math.PI/180;
      const along=y*half;
      const h=mid+along*Math.cos(tilt)-.12*mature*lobe;
      const earW=half; // front-to-back = half the brow-to-nose height
      const x=(7.22+.28*y+face*(face>0?1.12:1.28)+depth-.06*z)*width;
      const front=.42-.18*y+z*(earW*.92+.16*y-.12*lobe)-along*Math.sin(tilt);
      points.push(side*x*.01,(head+h)*.01,front*.01);
      const hollow=fall((hypot(y,z)-.655)/.114)*step(y,-.41,.2);
      const shade=1+relief*(.256*fold-.31*concha-.218*meatus-.133*hollow-.07+.07*lobe);
      const warmth=.6*relief+.27*rim+.25*lobe;
      pigment.push(skin.r*shade*(1+.062*warmth),skin.g*shade*(1-.127*warmth),skin.b*shade*(1-.088*warmth));
      if(!row)continue;
      const i=start+(row-1)*across+k, j=k+1<across?i+1:i+1-across;
      if(side>0)indices.push(i,i+across,j,j,i+across,j+across);
      else indices.push(i,j,i+across,j,j+across,i+across);
    }
  }
}

export function ears(mesh,actor,parts,eyes,locks) {
  const {V,spec,head}=mesh;
  const {width,length}=spec.identity;
  // Tuck the hair behind the rim at the temple. Leave loose ends,
  // jewellery and spectacle frames in their authored positions.
  for(const patch of locks)for(let i=patch.from;i<patch.to;i+=3) {
    const h=V[i+1]-head;
    const t=hypot((V[i+2]-.56)/1.74,(h/(h<0?length:1)+1)/3.11);
    const x=Math.abs(V[i])/width;
    const amount=1-step(t,.68,1.395);
    // Ease back onto the scalp above the upper rim.
    const scalp=7.07+.66*step(h,-.53,1.72);
    V[i]-=Math.sign(V[i])*Math.max(0,x-scalp)*width*amount;
  }
  const points=[],pigment=[],indices=[];
  for(const [k,side] of [-1,1].entries()){
    cartilage(mesh,side,points,pigment,indices);
    // Recess the legacy balls and line loop. Studs and temple arms keep
    // their original transforms. Do not change any source topology.
    const start=k?eyes[0]+9:1;
    for(let q=start;q<start+3;q++) {
      const part=parts[q];
      for(let i=part.from;i<part.to;i+=3)V[i]*=.66;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x181211,shininess:22});
  material.userData.surfaceDetail={kind:'skin'};
  const shape=new T.Mesh(geo,material);
  shape.name='Ear folds';
  shape.matrixAutoUpdate=false;
  actor.body.add(shape);

  // Four non-coplanar skull vertices reproduce the affine skinning of
  // the head, including its small bank. Stay behind the animated cheeks.
  const row=parts[0].from+3*parts[0].width*31;
  const origin=new T.Vector3(),x=origin.clone(),y=x.clone(),z=x.clone();
  const frame=new T.Matrix4();
  function bone(p,unit) {
    origin.fromArray(p,row).multiplyScalar(unit);
    x.fromArray(p,row+3*18).multiplyScalar(unit).sub(origin);
    y.fromArray(p,row+3*72*9).multiplyScalar(unit).sub(origin);
    z.fromArray(p,row+3*54).multiplyScalar(unit).sub(origin);
    return frame.makeBasis(x,y,z).setPosition(origin);
  }
  const bind=bone(V,.01).clone().invert();
  return ()=>{
    shape.matrix.multiplyMatrices(bone(actor.rig.positions,1),bind);
    shape.matrixWorldNeedsUpdate=true;
  };
}
