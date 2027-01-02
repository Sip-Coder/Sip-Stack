import {solveNeck} from './neck-flex.js';
import * as T from 'three';
import {shell} from '../characters/sippy-tailoring.js';

const {smoothstep:ease}=T.MathUtils;
const {abs,sin,cos,PI}=Math;

// Rounded yoke set into the shoulder lining. The outer end tapers into
// the moving sleeve cap while the saddle follows the wearer's chest.
function cap(rig,side) {
  if (rig.name==='sippy') return armhole(rig,side);
  const cx=.028;
  const g=shell(32,56,(v,u,inside)=>{
    const a=2*PI*u*side;
    const f=ease(v,.36,1);
    const x=.020+.122*v;
    const join=Math.sqrt(1-.998*f)*(.54+.46*ease(x,.020,.073));
    const shoulder=ease(x,.022,.051);
    const piping=.0013*Math.exp(-(((v-.59)*36)**2));
    const radius=join*(.067+.004*shoulder+piping-.0018*inside);
    // The gold cape already covers the upper chest. Slip the front and
    // inner edges of the yoke beneath its stitched border.
    const top=cos(a);
    const depth=.76-.16*ease(sin(a),.05,.8);
    return [side*x,.125+radius*top,cx+depth*radius*sin(a)*(.90+.065*sin(a))];
  },true);
  const data=[],base=new T.Color(0xd49a3c),seam=new T.Color(0x87511e);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const v=uv.getY(i);
    const line=v>.58&&v<.61;
    const c=base.clone().lerp(seam,line?.54:.05);
    data.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(data,3));
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
  material.userData.surfaceDetail={kind:'cotton'};
  const m=new T.Mesh(g,material);
  m.name='Set-in shoulder '+side;
  rig.chest.add(m);
}

// The sleeve and saddle share a ring anchored to the chest.
// The low side turns up into the underarm. The leather lies on the unchanged
// inner shelf, then the cut angles out toward the crown of the shoulder.
function armhole(rig,sign) {
  const side=sign===1?'L':'R';
  const arm=rig['upperArm'+side];
  const sleeve=rig.garments.surfaces['sleeve-'+side][0];
  const {columns,along}=sleeve.geometry.userData.pattern;
  const seamRows=20;
  const saddle=shell(seamRows,columns,(v,u,inside)=>{
    const angle=2*PI*u*sign;
    const top=cos(angle),front=sin(angle);
    const under=ease(-top,-.09,1);
    const x=.020+(.066-.018*under)*v;
    const binding=ease(v,.756,1);
    const pressure=.0015*ease(x,.044,.05)*(1-ease(x,.064,.070));
    const rise=.0011*Math.exp(-(((v-.93)*30)**2));
    const radius=(.067+.004*ease(x,.022,.051)-pressure+rise-.00145*inside)*
      (.68+.32*ease(x,.020,.047));
    return [sign*x,.125+top*(radius-binding*(.007+.033*under)-.022*under*(1-binding)),
      .035+(radius-.016*binding-.009*under*ease(v,.52,.91))*front*(.90+.065*front)];
  },true);
  const cloth=new T.MeshStandardMaterial({color:0x8b2239,roughness:.84});
  cloth.userData.surfaceDetail={kind:'cotton'};
  const mesh=new T.Mesh(saddle,cloth);
  mesh.name='Set-in shoulder '+sign;
  rig.chest.add(mesh);
  // Pin the top row to the chest in the actual upper-arm bind frame.
  // Leave the original nine articulation bones active below the cut.
  const {position:p,skinIndex,skinWeight}=sleeve.geometry.attributes;
  const {bones,boneInverses}=sleeve.skeleton;
  const inverse=sleeve.bindMatrix.clone().invert().premultiply(
    new T.Matrix4().makeTranslation(arm.position.x,arm.position.y,arm.position.z));
  sleeve.skeleton=new T.Skeleton([...bones,rig.chest],[...boneInverses,inverse]);
  const start=20,plane=(along+1)*columns;
  // Round the creases at the elbow and feed a little more fabric into
  // the underside of the upper arm, clear of the embroidered crest.
  const old=p.clone();
  for(let inner=0;inner<2;inner++)for(let i=0;i<columns;i++)for(let row=6;row<=start;row++) {
    const index=inner*plane+row*columns+i;
    const a=i*2*PI/columns;
    const stretch=ease(row,13,18);
    const easeBack=.0055*stretch*(1-ease(sign*sin(a),.08,.84));
    const smooth=.58*ease(row,6,11)*(1-ease(row,16,18));
    const x=(old.getX(index-columns)+old.getX(index+columns))*.5;
    const z=(old.getZ(index-columns)+old.getZ(index+columns))*.5;
    p.setX(index,p.getX(index)*(1-smooth)+x*smooth+easeBack*sin(a));
    p.setZ(index,p.getZ(index)*(1-smooth)+z*smooth+easeBack*cos(a));
  }
  for(let inner=0;inner<2;inner++)for(let i=0;i<columns;i++){
    const a=PI*2*i/columns, outside=sign*sin(a);
    const lift=ease(outside,-.75,.9);
    const edge=(columns+sign*columns/4-i)%columns;
    const k=(inner*(seamRows+1)+seamRows)*columns+edge;
    const end=new T.Vector3().fromBufferAttribute(saddle.attributes.position,k).sub(arm.position);
    const foot=new T.Vector3().fromBufferAttribute(p,inner*plane+start*columns+i);
    const seam=end.clone();
    seam.x+=sign*(.004+.041*lift);
    seam.y-=.004+.002*lift;
    seam.z-=.015*cos(a)+.017*ease(-cos(a),.1,.98);
    const bend=foot.clone();
    bend.y+=.008+.048*lift;
    bend.z+=.012*cos(a)-.013*ease(-cos(a),.05,1);
    bend.x+=sign*(.002+.011*lift);
    const curve=new T.CubicBezierCurve3(foot,bend,seam,end);
    for(let row=start+1;row<=along;row++){
      const u=(row-start)/(along-start);
      const point=curve.getPoint(u);
      const influence=ease(u,.18,.966);
      const index=inner*plane+row*columns+i;
      p.setXYZ(index,point.x,point.y,point.z);
      skinIndex.setXYZW(index,0,bones.length,0,0);
      skinWeight.setXYZW(index,1-influence,influence,0,0);
    }
  }
  sleeve.geometry.computeVertexNormals();
  rig.garments.surfaces['shoulder-'+side][0].visible=false;
}

// Cast the threads onto just the bicep span of the new pattern. In the
// crest frame their depth is the needle relief plus a cylindrical backing.
export function embroider(sleeve) {
  const crest=sleeve.parent.getObjectByName('Embroidered sleeve vine');
  const geometry=sleeve.geometry;
  const p=geometry.attributes.position;
  const {columns}=geometry.userData.pattern;
  crest.updateMatrix();
  const toCrest=crest.matrix.clone().invert();
  const grid=[];
  for(let i=14*columns;i<24*columns;i++)
    grid[i]=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(toCrest);
  const ray=new T.Ray(),point=new T.Vector3(),index=geometry.index;
  // The shell interleaves two outside and two inside triangles per quad.
  // Test only the outside triangles that face the embroidery.
  function patch(x,y) {
    const begin=(14*columns)*12,end=23*columns*12;
    ray.origin.set(x,y,.035);
    for(let j=begin;j<end;j+=12)for(let t=j;t<j+6;t+=3){
      const a=grid[index.getX(t)],b=grid[index.getX(t+1)],c=grid[index.getX(t+2)];
      if(ray.intersectTriangle(a,b,c,true,point))return point.z;
    }
    return 0;
  }
  const offset=patch(0,0)+.00055;
  for(const mesh of crest.children){
    const g=mesh.geometry, pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i);
      const relief=pos.getZ(i)+.5*x*x/.04;
      pos.setZ(i,patch(x,y)+.00029+relief*.8-offset);
    }
    g.computeVertexNormals();
  }
  crest.translateZ(offset);
}

// The original strap follows the torso cross section as it turns through
// the armhole. This turns its width through 90 degrees and back within two
// rows. Lay the leather over the shoulder instead. Both the pack attachment
// and the animated lower belt remain on the source grid.
function bridge(strap,side) {
  const g=strap.geometry;
  const p=g.attributes.position;
  const {columns,along}=g.userData.pattern;
  const plane=columns*(along+1);

  const dx=new T.Vector3(),dn=new T.Vector3(),q=new T.Vector3();
  const sign=Math.sign(p.getX(4*columns)-p.getX(4*columns+8));
  for(let j=5;j<=13;j++){
    const a=PI*(j-9)/10;
    const axis=new T.Vector3(0,-.073*sin(a),.066*cos(a));
    dn.set(0,axis.z,-axis.y).normalize();
    dx.crossVectors(axis,dn).normalize().multiplyScalar(sign);
    const origin=new T.Vector3(side*(.057+.009*(sin(a)**2)),.125+.0735*cos(a),
      .035+.0735*sin(a)*(.90+.065*sin(a)));
    for(let i=0;i<columns;i++)for(let b=0;b<2;b++){
      const k=b*plane+j*columns+i;
      const u=i/4-1;
      q.copy(origin).addScaledVector(dx,.0096*u).addScaledVector(dn,.00075*(1-u*u)-b*.002);
      p.setXYZ(k,q.x,q.y,q.z);
    }
  }
  p.needsUpdate=true;
  g.computeVertexNormals();
  const cloth=document.createElement('canvas');
  cloth.width=96;cloth.height=2048;
  const c=cloth.getContext('2d');
  c.fillStyle='#9d5426';
  c.fillRect(0,0,96,2048);
  for(const i of [9,87]){
    c.lineWidth=9;
    c.strokeStyle='#753a21';
    c.setLineDash([]);c.beginPath();c.moveTo(i,0);c.lineTo(i,2048);c.stroke();
    c.lineWidth=3.3;c.strokeStyle='#ffcc84';c.setLineDash([10,6]);c.stroke();
  }
  const map=new T.CanvasTexture(cloth);
  map.flipY=false;
  map.colorSpace=T.SRGBColorSpace;
  strap.material=new T.MeshStandardMaterial({map,roughness:.58});
  strap.material.userData.surfaceDetail={kind:'leather'};
}

// Carry the armhole through every layer. A broad upper torso used to
// protrude through the sleeve and the webbing at the top of the deltoid.
export function fitShoulder(rig) {
  const chest=rig.anatomy.joints.chest;
  const torso=rig.root.getObjectByName('Subcutaneous torso and neck');
  function fit(mesh,torsoSpace=false) {
    const g=mesh.geometry;
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-(torsoSpace?chest.x:0);
      const y=p.getY(i)-(torsoSpace?chest.y:0);
      const z=p.getZ(i)-(torsoSpace?chest.z:0);
      // The last torso stations belong to the neck. They need the
      // whole cross-section for the head turn, even below a raised arm.
      if(mesh===torso && p.getY(i)>=rig.anatomy.joints.head.y-.046)continue;
      const arm=ease(abs(x),.036,.111);
      const narrowing=ease(y,.036,.144)*(1-ease(y,.192,.222));
      const crown=ease(y,.134,.197);
      // The coarser hoodie pattern can peek through the vest below the
      // armpit. Leave a little more space between those two grid sizes.
      const underVest=mesh.name==='sippy-hoodie' ? .016*ease(y,.050,.081)*(1-ease(y,.096,.118)) : 0;
      p.setX(i,p.getX(i)-x*arm*((.248+.161*crown)*narrowing+underVest));
      p.setZ(i,p.getZ(i)-(z-.032)*(.1+.23*crown)*arm*narrowing);
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  }
  fit(torso,true);
  // A separate cervical driver can follow a fraction of the head turn
  // without changing the parent frame used by the face and accessories.
  const {position,skinWeight,skinIndex}=torso.geometry.attributes;
  const {bones,boneInverses}=torso.skeleton;
  const head=bones.indexOf(rig.head),chestId=bones.indexOf(rig.chest);
  const joint=new T.Bone();
  joint.name='Cervical joint';
  rig.chest.add(joint);
  joint.position.copy(rig.head.position).y-=.03;
  const inverse=new T.Matrix4().makeTranslation(-joint.position.x,-joint.position.y,-joint.position.z)
    .multiply(boneInverses[chestId]);
  torso.skeleton=new T.Skeleton([...bones,joint],[...boneInverses,inverse]);
  const base=rig.anatomy.joints.head.y-.046;
  for(let i=0;i<position.count;i++){
    if(position.getY(i)<base)continue;
    const t=ease(position.getY(i),base,base+.048);
    const tip=ease(t,.45,1);
    skinIndex.setXYZW(i,chestId,bones.length,head,0);
    skinWeight.setXYZW(i,(1-t)*(1-tip),t*(1-tip),tip,0);
  }
  torso.normalizeSkinWeights();
  skinWeight.needsUpdate=skinIndex.needsUpdate=true;
  const angles=new T.Euler(0,0,0,'YXZ');
  rig.driveNeck=()=>{
    angles.setFromQuaternion(rig.head.quaternion);
    const drive=solveNeck(angles.y,angles.x,angles.z,rig.head.position.z-joint.position.z);
    joint.quaternion.copy(drive.frames[2].rotation);
  };
  torso.userData.driveNeck=rig.driveNeck;
  fit(rig.root.getObjectByName('Ribbed shirt collar'),true);
  for (const side of [-1,1]) cap(rig,side);
  const roma=rig.name==='roma';
  const pieces=rig.garments?.surfaces;
  // Taper the sleeve head into the padding while it travels with the arm.
  // Match the lining and skin proxy to it, including when the wearer waves.
  for(const side of ['L','R']) {
    const joint=rig.anatomy.joints['upperArm'+side];
    const skin=rig.root.getObjectByName((side==='L'?'Left':'Right')+' arm skin');
    const lining=rig.root.getObjectByName('Sleeve lining '+side);
    tuck(skin.geometry,joint,roma?.67:.74,roma?0:.22);
    tuck(lining.geometry,joint,roma?.45:.83,roma?0:.35);
  }
  if(roma) {
    // Both explorers use the same fabric cut on the torso. Roma's two
    // front panels and sleeve tops share a single cached garment buffer.
    const coat=rig.root.getObjectByName('Roma tailored explorer clothes');
    coat.geometry=coat.geometry.clone();
    const g=coat.geometry;
    const {position:p,skinIndex:j}=g.attributes;
    for(let i=0;i<p.count;i++){
      if(p.getY(i)<=chest.y+.060)continue;
      const bone=coat.skeleton.bones[j.getX(i)].name;
      if(bone.startsWith('upperArm'))tuckPoint(p,i,rig.anatomy.joints[bone],.39);
      else {
        const x=p.getX(i)-chest.x, y=p.getY(i)-chest.y;
        const w=ease(abs(x),.045,.105)*ease(y,.060,.157);
        p.setX(i,p.getX(i)-x*.30*w);
        p.setZ(i,p.getZ(i)-(p.getZ(i)-chest.z-.028)*.24*w);
      }
    }
    g.computeVertexNormals();
    return;
  }
  // Seat the vest and ends of the two zipper tapes beneath the folded cowl.
  for (const mesh of rig.chest.children) {
    if (!/^sippy-(quilted-vest|zipper-plackets|lapel-topstitch|jacket-front-binding)$/.test(mesh.name))continue;
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=abs(pos.getX(i)),z=pos.getZ(i),y=pos.getY(i);
      const front=z>.035;
      const close=ease(y,front?.145:.135,front?.173:.162)*(1-ease(x,.036,.054));
      pos.setZ(i,z+(front?-.024:.022)*close);
    }
    mesh.geometry.computeVertexNormals();
  }
  for(const part of ['shirt','hoodie','quilted-vest']) for(const m of pieces[part])fit(m);
  for(const side of [-1,1])bridge(rig.chest.getObjectByName('Sippy leather pack strap '+side),side);
}


function tuck(g,offset,weight,inset) {
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++) tuckPoint(p,i,offset,weight,inset);
  p.needsUpdate=true;
  g.computeVertexNormals();
}

function tuckPoint(p,i,offset,weight,inset=0) {
  const y=p.getY(i)-offset.y;
  const under=ease(y,inset?-.083:-.042,inset?.001:.029);
  // The rear margin of the scanned arm sits behind the garment during a
  // sprint. Move only the inner layers forward as they enter the armhole.
  const pull=inset*ease(y,-.157,-.122)*(1-under);
  if(!under&&!pull)return;
  const back=inset?.011*(1-ease(p.getZ(i)-offset.z,-.035,-.01))*ease(y,-.103,-.059):0;
  const factor=1-weight*under;
  p.setXYZ(i,offset.x+(p.getX(i)-offset.x)*(1-pull)*factor,p.getY(i)-.014*under,
    offset.z+((p.getZ(i)-offset.z)*(1-pull)+back)*factor);
}

// Run after Roma's belt pass recomputes the full skin normals.
export function settleCervicalNormals(rig){
  const torso=rig.root.getObjectByName('Subcutaneous torso and neck');
  const {position}=torso.geometry.attributes;
  const base=rig.anatomy.joints.head.y-.046;
  // Average only across the cervical skin. Shoulder and clothing
  // boundaries have intentionally distinct shading.
  const {normal}=torso.geometry.attributes,ix=torso.geometry.index.array;
  const field=new Map(),v=new T.Vector3();
  for(let i=0;i<normal.count;i++)if(position.getY(i)>=base)
    field.set(i,new T.Vector3().fromBufferAttribute(normal,i).multiplyScalar(4));
  for(let i=0;i<ix.length;i++){
    const a=ix[i],b=ix[i%3===2?i-2:i+1];
    if(field.has(a)&&field.has(b))field.get(a).add(v.fromBufferAttribute(normal,b));
  }
  for(const [i,dir] of field){
    dir.normalize();
    normal.setXYZ(i,dir.x,dir.y,dir.z);
  }
  normal.needsUpdate=true;
}
