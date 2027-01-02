import {solveNeck} from './neck-flex.js';
import * as T from 'three';

const {sin,cos,abs,PI,max}=Math;
const {lerp,smoothstep}=T.MathUtils;

// The yoke is a stay, sewn to the rib cage. Do not let the shoulder's
// skinning field pull the stand sideways every time an elbow comes up.
function yoke(body,chest) {
  const {position:p,tissue,skinIndex:ids,skinWeight:w}=body.attributes;
  const neck=tissue.array.indexOf(0);
  // The original four skin rings form the base of the new throat.
  // Remove only the covered cap and the superseded cloth neckband.
  const first=tissue.array.indexOf(1,neck),end=tissue.array.indexOf(0,first);
  const keep=[],triangles=[];
  const verts=Array.from({length:neck},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
  for(let i=0;i<neck;i++) {
    const {x,y,z}=verts[i];
    if(y<1.33)continue;
    const pin=smoothstep(y,1.33,1.38)*(1-smoothstep(abs(x),.121,.166));
    if(!pin)continue;
    let bone=0;
    for(let k=1;k<4;k++)if(ids.getComponent(i,k)===chest)bone=k;
    ids.setComponent(i,bone,chest);
    for(let k=0;k<4;k++)w.setComponent(i,k,lerp(w.getComponent(i,k),k===bone?1:0,pin));
  }
  const ix=body.index.array;
  for(let j=0;j<ix.length;j+=3) {
    const a=ix[j],b=ix[j+1],c=ix[j+2];
    if(a>=first&&a<end)continue;
    const top=first-(first-neck)/4;
    if(a>=top&&a<first&&b>=top&&c>=top)continue;
    keep.push(a,b,c);
    if(a<neck&&b<neck&&c<neck&&p.getY(a)>1.34)triangles.push([verts[a],verts[b],verts[c]]);
  }
  body.setIndex(keep);
  return triangles;
}

// A tapered throat under the jaw, anchored low on the shirt and high
// inside the moving skull. Follow the sternomastoid up behind each ear.
// Reuse the body's dual-quaternion palette through head turns.
function throat(worker) {
  const {chest,neck,neck2,head,portrait:{skin,female}}=worker.rig;
  const body=worker.tiers[0][0];
  const attrs=body.geometry.attributes;
  const first=attrs.tissue.array.indexOf(0),limit=attrs.tissue.array.indexOf(1,first);
  const cols=(limit-first)/4;
  const geo=new T.PlaneGeometry(1,1,cols,16);
  const {position:p,uv}=geo.attributes;
  const color=new T.Float32BufferAttribute(new Float32Array(p.count*3),3);
  const ids=new T.Uint16BufferAttribute(new Uint16Array(p.count*4),4);
  const weights=new T.Float32BufferAttribute(new Float32Array(p.count*4),4);
  const bell=x=>Math.exp(-x*x);
  for(let i=0;i<p.count;i++) {
    const a=-2*PI*uv.getX(i),x=sin(a),z=cos(a),v=.22+.78*(1-uv.getY(i));
    const back=smoothstep(-z,-.25,.86);
    const y=lerp(1.457,1.573+.041*back,v);
    const tuck=smoothstep(y,1.535,1.572+.039*back);
    const rise=smoothstep(y,1.48,1.571);
    const base=1-smoothstep(y,1.46,1.53);
    const tendon=bell((Math.acos(z)-.49-rise*1.02)/.215)*sin(PI*v);
    const larynx=bell(Math.acos(z)/.39)*bell((y-1.514)/.012);
    const radius=(female?.047:.051)+.012*base+.0048*tendon+.003*rise;
    const width=radius+.011*back*rise-.009*tuck;
    const depth=radius+.019*back*rise-.011*tuck;
    const forward=-.015+.024*v+.004*sin(PI*v);
    const zz=forward+z*depth+(female?.002:.004)*larynx;
    p.setXYZ(i,width*x,y,zz);
    const shade=1-.065*rise-.025*back-.035*base-.021*tendon+.023*larynx;
    color.setXYZ(i,skin.r*shade,skin.g*shade,skin.b*shade);
    const lift=smoothstep(y,1.479,1.544);
    const fixed=smoothstep(y,1.511,1.562);
    const foot=.72*(1-smoothstep(y,1.484,1.521));
    ids.setXYZW(i,chest,neck,neck2,head);
    weights.setXYZW(i,foot,(1-foot)*(1-lift),(1-foot)*lift*(1-fixed),(1-foot)*lift*fixed);
  }
  geo.setAttribute('color',color);
  geo.setAttribute('skinIndex',ids);
  geo.setAttribute('skinWeight',weights);
  geo.setAttribute('tissue',new T.Float32BufferAttribute(new Float32Array(p.count),1));
  geo.computeVertexNormals();
  // Match the source patch winding, with a duplicate UV station on
  // the upper sheet. Share rest points, normals and all four influences
  // at the junction so dual-quaternion skinning cannot pull it apart.
  const radial=new T.Vector3();
  for(let col=0;col<cols;col++){
    const angle=2*PI*col/cols,src=col;
    for(let j=0;j<3;j++){
      const i=first+j*cols+src,t=j/3;
      const x=sin(angle),z=cos(angle),side=x*x;
      const ridge=.002*bell((Math.acos(z)-.46-.42*t)/.27);
      attrs.position.setXYZ(i,x*(lerp(.068,.056,t)+ridge),
        lerp(1.433,1.483,t)-.009*side*(1-t),lerp(-.010,-.008,t)+z*(lerp(.050,.052,t)+ridge));
      radial.set(x,.28*side,z).normalize();
      attrs.normal.setXYZ(i,radial.x,radial.y,radial.z);
      attrs.color.setXYZ(i,skin.r*.96,skin.g*.96,skin.b*.96);
      attrs.skinIndex.setXYZW(i,chest,neck,neck2,head);
      attrs.skinWeight.setXYZW(i,1-.28*t,.28*t,0,0);
    }
  }
  const link=(i,k)=>{
    for(const field of ['position','normal','color','skinIndex','skinWeight']){
      attrs[field].copyAt(i,geo.attributes[field],k);
      attrs[field].needsUpdate=true;
    }
  };
  for(let k=0;k<cols;k++)link(first+3*cols+(cols-k)%cols,k);
  const mesh=new T.SkinnedMesh(geo,body.material);
  mesh.name='Throat skin';
  mesh.frustumCulled=false;
  mesh.bind(body.skeleton,body.bindMatrix);
  mesh.onBeforeRender=body.onBeforeRender;
  body.parent.add(mesh);
}

// Trace a ray from the sternum into the shaped bodice. A collar that
// clears the broad porter's shoulders floats over a slimmer neckline.
export function fittedCollar(worker,accent) {
  const {bones,chest,style}=worker.rig;
  throat(worker);
  const shirt=yoke(worker.tiers[0][0].geometry,chest);
  const ray=new T.Ray(new T.Vector3(0,1.4,0)),hit=new T.Vector3();
  const scarf=style==='scarf';
  const N=176,rows=16;
  const cloth=new T.MeshStandardMaterial({color:accent,roughness:.84,side:T.DoubleSide,vertexColors:true});
  cloth.userData.surfaceDetail={kind:'cotton'};
  const geometry=new T.PlaneGeometry(1,1,N,rows);
  const {position:p,uv}=geometry.attributes;
  const col=new T.Float32BufferAttribute(new Float32Array(p.count*3),3);
  geometry.setAttribute('color',col);
  const stud=[new T.Vector3(),new T.Vector3()];
  const edge=[];
  const plane=new T.Plane();
  const ring=new T.Mesh(geometry,cloth);
  ring.name='Turned collar';
  bones[chest].add(ring);
  for(let j=0;j<=N;j++) {
    const a=2*PI*(j/N-.5),x=sin(a),z=cos(a),front=max(0,z);
    const corner=abs(abs(a)-.428);
    const wing=scarf?0:max(0,1-corner/.521)**1.29;
    // A narrower rear collar clears the bound edge of the waistcoat.
    const rise=.585-.22*front**3-.489*wing+(style==='vest' ? .155*(1-front**4) : 0);
    const neck=.067-.003*z*z;
    const slope=(.101-.021*front**4)/neck;
    // Keep only triangles crossing this meridian. All rows of the
    // section then use this much smaller subset of the garment.
    plane.normal.set(z,0,-x);
    edge.length=0;
    for(const tri of shirt) {
      const a=plane.distanceToPoint(tri[0]),b=plane.distanceToPoint(tri[1]),c=plane.distanceToPoint(tri[2]);
      if(a*b<=0||b*c<=0||c*a<=0)edge.push(tri);
    }
    for(let k=0;k<=rows;k++) {
      const i=k*(N+1)+j;
      const v=.5-.5*cos(k*PI/rows);
      const pitch=lerp(rise,slope,v);
      ray.direction.set(x,pitch,z).normalize();
      let radius=0;
      for(const tri of edge)if(ray.intersectTriangle(tri[0],tri[1],tri[2],false,hit))
        radius=max(radius,x*hit.x+z*hit.z);
      const fold=sin(v*PI);
      const wrinkle=.0011*sin(8*a+4*v)+.0009*cos(15*a-3*v);
      const offset=.0042+.0026*wing+.0022*fold+wrinkle*fold;
      const r=k===rows?.046:max(neck-.003*v,radius)+(k===0?-.0008:offset);
      const y=k===rows?.207-.017*front**4:.11+r*pitch;
      p.setXYZ(i,r*x,y,r*z);
      uv.setXY(i,a,v);
      const press=1-.39*(1-smoothstep(abs(a),0,.1));
      const shade=(.84+.13*wing+.055*fold)*press*(k===0?.52:k===rows?.58:1);
      col.setXYZ(i,shade,shade,shade);
      if(abs(j-N/2)===12&&k===3)stud[a<0?0:1].fromBufferAttribute(p,i);
    }
  }
  geometry.computeVertexNormals();
  cloth.customProgramCacheKey=()=> 'village-collar';
  cloth.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 collarUV;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncollarUV=uv;');
    shader.fragmentShader='varying vec2 collarUV;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float u=collarUV.x, v=collarUV.y;
      float hem=min(abs(v-.059),abs(v-.901));
      float stroke=.5+.5*sin(134.*u);
      float fade=1.-smoothstep(.009,.03,fwidth(u));
      float join=1.-smoothstep(.008,.033+fwidth(v),hem);
      diffuseColor.rgb*=1.-join*.32;
      diffuseColor.rgb+=vec3(.29,.196,.101)*join*stroke*fade;
      `);
  };
  return stud;
}
// Share the authored look across the lower neck, atlas and head. Preserve
// the skull transform, including angles outside the normal working range.
export function villageChain({bones,neck,neck2,head}){
  const links=[bones[neck],bones[neck2],bones[head]];
  const original=links.map(b=>b.quaternion.clone()),position=links[2].position.clone();
  const point=new T.Vector3(),total=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ');
  let posed=false;
  function reset(){
    if(!posed)return;
    links.forEach((b,i)=>b.quaternion.copy(original[i]));
    links[2].position.copy(position);
    posed=false;
  }
  function pose(){
    const [base,atlas,skull]=links;
    links.forEach((b,i)=>original[i].copy(b.quaternion));
    position.copy(skull.position);
    point.copy(position).applyQuaternion(atlas.quaternion).add(atlas.position).applyQuaternion(base.quaternion);
    total.copy(base.quaternion).multiply(atlas.quaternion).multiply(skull.quaternion);
    angles.setFromQuaternion(total);
    const [,lower,upper]=solveNeck(angles.y,angles.x,angles.z,point.z/.20).frames;
    base.quaternion.copy(lower.rotation);
    atlas.quaternion.copy(lower.rotation).invert().multiply(upper.rotation);
    skull.quaternion.copy(upper.rotation).invert().multiply(total);
    skull.position.copy(point).applyQuaternion(lower.rotation.invert()).sub(atlas.position)
      .applyQuaternion(total.copy(atlas.quaternion).invert());
    posed=true;
  }
  return {pose,reset};
}
