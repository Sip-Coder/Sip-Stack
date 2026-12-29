import * as T from 'three';
import {shell} from '../characters/sippy-tailoring.js';

const {smoothstep:ease}=T.MathUtils;
const {abs,sin,cos,PI}=Math;

// Rounded yoke set into the shoulder lining. The outer end tapers into
// the moving sleeve cap while the saddle follows the wearer's chest.
function cap(rig,side) {
  const roma=rig.name==='roma';
  const cx=roma?.028:.035;
  const g=shell(32,56,(v,u,inside)=>{
    const a=2*PI*u*side;
    const f=ease(v,.36,1);
    const x=.020+(roma?.122:.113)*v;
    const join=Math.sqrt(1-.998*f)*(roma ? .54+.46*ease(x,.020,.073) : .68+.32*ease(x,.020,.047));
    const shoulder=ease(x,.022,.051);
    const pressure=roma?0:.0015*ease(x,.044,.05)*(1-ease(x,.064,.070));
    const piping=.0013*Math.exp(-(((v-.59)*36)**2));
    const radius=join*(.067+.004*shoulder-pressure+piping-.0018*inside);
    // The gold cape already covers the upper chest. Slip the front and
    // inner edges of the yoke beneath its stitched border.
    const top=cos(a);
    const depth=roma?.76-.16*ease(sin(a),.05,.8):1;
    return [side*x,.125+radius*top,cx+depth*radius*sin(a)*(.90+.065*sin(a))];
  },true);
  const data=[],base=new T.Color(roma?0xd49a3c:0x872039),seam=new T.Color(roma?0x87511e:0x571325);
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
      const arm=ease(abs(x),.036,.111);
      const narrowing=ease(y,.036,.144)*(1-ease(y,.192,.222));
      const crown=ease(y,.134,.197);
      p.setX(i,p.getX(i)-x*(.248+.161*crown)*arm*narrowing);
      p.setZ(i,p.getZ(i)-(z-.032)*(.1+.23*crown)*arm*narrowing);
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  }
  fit(torso,true);
  fit(rig.root.getObjectByName('Ribbed shirt collar'),true);
  for (const side of [-1,1]) cap(rig,side);
  const roma=rig.name==='roma';
  const pieces=rig.garments?.surfaces;
  // Taper the sleeve head into the padding while it travels with the arm.
  // Match the lining and skin proxy to it, including when the wearer waves.
  const origin=new T.Vector3();
  for(const side of ['L','R']) {
    const joint=rig.anatomy.joints['upperArm'+side];
    const skin=rig.root.getObjectByName((side==='L'?'Left':'Right')+' arm skin');
    const lining=rig.root.getObjectByName('Sleeve lining '+side);
    tuck(skin.geometry,joint);
    tuck(lining.geometry,joint,roma?.45:.67);
    if(!roma)for(const key of ['sleeve-','shoulder-']) tuck(pieces[key+side][0].geometry,origin);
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
  for(const part of ['shirt','hoodie','quilted-vest']) for(const m of pieces[part])fit(m);
  for(const side of [-1,1])bridge(rig.chest.getObjectByName('Sippy leather pack strap '+side),side);
}


function tuck(g,offset,weight) {
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++) tuckPoint(p,i,offset,weight);
  p.needsUpdate=true;
  g.computeVertexNormals();
}

function tuckPoint(p,i,offset,weight=.67) {
  const under=ease(p.getY(i)-offset.y,-.042,.029);
  if(!under)return;
  const factor=1-weight*under;
  p.setXYZ(i,offset.x+(p.getX(i)-offset.x)*factor,p.getY(i)-.014*under,
    offset.z+(p.getZ(i)-offset.z)*factor);
}
