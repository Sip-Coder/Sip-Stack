import * as T from 'three';
import {shell} from '../characters/sippy-tailoring.js';

const {sin,cos,PI,abs,max}=Math;
const ridge=(x,c,w)=>Math.exp(-(((x-c)/w)**2));

// Both explorers wear a folded hood at the base of the neck. The original
// neckline crosses the shoulder and exposes the underside of the lining.
// Cut the new fold in the chest frame, clear of the jaw through a nod.
export function collar(rig) {
  const roma=rig.name==='roma';
  const shoulder=rig.anatomy.joints.upperArmL.y;
  const chest=rig.anatomy.joints.chest;
  if(roma) {
    // The first grid of the rigid chest batch is the hood (32 by 8).
    // Keep the cords and jewellery in the rest of the shared pattern.
    const hoodie=rig.chest.children.find(m=>m.name==='Roma chest' && m.material.metalness<.1);
    hoodie.geometry=hoodie.geometry.clone();
    hoodie.geometry.setDrawRange(32*8*6,hoodie.geometry.index.count-32*8*6);
  } else {
    // Tuck the vest into the armhole. The sleeves follow the upper arm
    // and the vest is chest-bound, so the armhole has to clear both.
    const ease=T.MathUtils.smoothstep;
    for (const part of ['quilted-vest']) {
      for (const piece of rig.garments.surfaces[part]) {
        const p=piece.geometry.attributes.position;
        for(let i=0;i<p.count;i++) {
          const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
          const yoke=ease(y,.012,.112)*(1.-ease(y,.138,.182));
          const cut=ease(abs(x),.051,.119)*yoke;
          p.setX(i,x*(1-.174*cut));
          p.setZ(i,z-(z-.036)*.14*cut);
        }
        piece.geometry.computeVertexNormals();
      }
    }
    // Give the visible facing of the undershirt the same burgundy
    // binding as the outer hoodie where the two approach the throat.
    for(const shirt of rig.garments.surfaces.shirt){
      shirt.material=new T.MeshStandardMaterial({color:0x762131,roughness:.82});
      shirt.material.userData.surfaceDetail={kind:'cotton'};
    }
    for(const part of ['collar','hood'])
      for(const piece of rig.garments.surfaces[part])piece.visible=false;
  }
  const rows=26, cols=136;
  const g=shell(rows,cols,(v,u,inner)=>{
    const a=u*PI*2;
    const x=sin(a), z=cos(a), front=max(0,z), rear=max(0,-z);
    const notch=ridge(x,.04,.29)*front;
    const welt=sin(7*a+v)*.026+.009*cos(10*a-v);
    const lip=.0011*ridge(v,.876,.071)+.0008*ridge(v,.132,.063)
      +.0019*ridge(v,.416+welt,.154)-.0023*ridge(v,.632+welt,.137);
    const wave=.001*cos(3*a+.4)*sin(3*v)+.0009*cos(2*a+v)*(1-v);
    const roll=.0018*sin(PI*v)+wave+lip-.0023*inner;
    const floor=shoulder-(roma?.028:.014)*front-.016*rear+.003-.006*notch;
    const top=shoulder+.033-.002*front-.002*notch;
    const arch=.011*x*x*sin(PI*v);
    const y=floor+(top-floor)*v+arch;
    const w=(roma?.115-.068*v:.051-.01*v)+roll;
    const d=(roma?.068-.018*v:.075-.014*v)+roll+.0015*sin(a*2)*sin(v*PI);
    return [w*x-chest.x,y-chest.y,(roma?.001:.003)+z*d-chest.z];
  },true);
  const rgb=[];
  const knit=new T.Color(roma?0xc58b34:0x802138), trim=new T.Color(roma?0xcf9e55:0xc67750);
  const {uv}=g.attributes;
  const shade=new T.Color();
  for (let i=0;i<uv.count;i++) {
    const u=uv.getX(i), v=uv.getY(i);
    const hem=.73*ridge(v,.118,.024)+.82*ridge(v,.88,.027);
    const rib=.048*cos(u*2*PI*68)+.09*ridge(v,.446,.084);
    shade.copy(knit).lerp(trim,.87*hem).multiplyScalar(.89+rib+.088*sin(PI*v)-.28*ridge(v,.22,.061));
    rgb.push(shade.r,shade.g,shade.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,map:edging(roma)});
  mat.userData.surfaceDetail={kind:'cotton'};
  const cowl=new T.Mesh(g,mat);
  cowl.name='Folded knit collar';
  rig.chest.add(cowl);
}

// Directional stitches run in hood coordinates, including the folded ends.
// One small mipmapped swatch per study keeps the thread quiet at a distance.
function edging(roma) {
  const cloth=document.createElement('canvas');
  cloth.width=1536;
  cloth.height=192;
  const ctx=cloth.getContext('2d');
  ctx.fillStyle='#fdfbf9';
  ctx.fillRect(0,0,1536,192);
  ctx.lineCap='round';
  for(const y of [16,28,165,176]){
    ctx.strokeStyle=roma?'#905837':'#622128';
    ctx.lineWidth=3;
    ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1536,y);ctx.stroke();
    ctx.strokeStyle='#ffe3ad';
    ctx.lineWidth=2;
    ctx.setLineDash([6,4]);
    ctx.beginPath();ctx.moveTo(0,y-1);ctx.lineTo(1536,y-1);ctx.stroke();
  }
  ctx.setLineDash([]);
  for(let j=0;j<24;j++) {
    ctx.save();
    ctx.translate(j*64,94);
    ctx.strokeStyle=roma?'#a76938':'#8f454e';
    ctx.fillStyle=roma?'#bc8249':'#a34048';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(0,16);
    ctx.quadraticCurveTo(14,16,32,0);
    ctx.quadraticCurveTo(48,-16,64,16);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(19,-6,6,15,-.64,0,PI*2);
    ctx.ellipse(42,12,6,13,.84,0,PI*2);
    ctx.fill();
    ctx.restore();
  }
  const tex=new T.CanvasTexture(cloth);
  tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=T.RepeatWrapping;
  return tex;
}
