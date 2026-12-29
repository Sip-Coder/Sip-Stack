import * as T from 'three';

const {sin,cos,PI,exp} = Math;
const bell = x => exp(-x*x);

// Add ease to the existing cut pieces in bind space. Skin weights, cuffs,
// joined edges and all the original embroidery stay on their own carriers.
function gather(mesh, roma) {
  const g = mesh.geometry;
  const {position:p, color:c, skinIndex:j, uv} = g.attributes;
  const coat = mesh.name.startsWith('sippy-sleeve');
  for (let i=0;i<p.count;i++) {
    const bone = mesh.skeleton.bones[j.getX(i)].name;
    if (roma && !/^(forearm|shin)/.test(bone)) continue;
    const arm = roma ? bone.startsWith('forearm') : coat;
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const side = bone.endsWith('R') ? -1 : 1;
    const u = roma ? (arm ? (y-.54)/.312 : (y-.092)/.423) : uv.getY(i);
    const cx = roma ? side*(arm ? .105 : .058) : 0;
    const angle = Math.atan2(x-cx,z+.014);
    // Compressed cloth above the ribbing, with a second fan at each joint.
    const cuff = bell((u-.148)/.091), bend = bell((u-.455)/.126);
    const wrinkle = .5+.5*cos(57*u+1.42*sin(angle*2)+side);
    const lift = (cuff+.67*bend)*(.003+.006*wrinkle)
      * T.MathUtils.smoothstep(u,.034,.1)*(1-T.MathUtils.smoothstep(u,.57,.67));
    const lateral = sin(angle);
    const outer = T.MathUtils.smoothstep(side*lateral,-.9,.14);
    p.setX(i,x+lift*lateral*outer);
    p.setZ(i,z+lift*cos(angle));
    if (roma) {
      const cuffEdge = arm ? 0x8c4229 : 0x173c36;
      const stripe = arm ? 0xebba64 : 0xbf9557;
      const ink = new T.Color().fromBufferAttribute(c,i);
      if (u<.095) ink.lerp(new T.Color(u>.038 && u<.069 ? stripe : cuffEdge),.85);
      ink.multiplyScalar(1-.24*(1-wrinkle)*(cuff+bend));
      c.setXYZ(i,ink.r,ink.g,ink.b);
    }
  }
  p.needsUpdate = true;
  if (c) c.needsUpdate = true;
  g.computeVertexNormals();
}

// UV-locked saddle stitches travel with each flexing panel, including the
// split at Hummin's hem. All textures and materials belong to this rig.
function facing(mesh, color, apron=false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0,0,512,512);
  ctx.fillStyle = apron ? '#173650' : '#631629';
  ctx.fillRect(0,apron ? 465 : 0,512,47);
  ctx.strokeStyle = '#f7c978';
  ctx.lineWidth = 3;
  ctx.setLineDash([9,5]);
  for (const y of apron ? [473,500] : [12,40]) {
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(512,y);
    ctx.stroke();
  }
  if (apron) {
    ctx.setLineDash([]);
    for (let n=0;n<11;n++) {
      const x=56+n*40;
      ctx.beginPath();
      ctx.moveTo(x-14,451);
      ctx.quadraticCurveTo(x,427,x+14,451);
      ctx.stroke();
      ctx.fillStyle = n%2 ? '#dfac60' : '#c08974';
      for (const [dx,y] of [[-6,426],[6,426],[0,415]]) {
        ctx.beginPath();
        ctx.arc(x+dx,y,5,0,PI*2);
        ctx.fill();
      }
    }
  }
  const tex = new T.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = T.SRGBColorSpace;
  const source = mesh.material;
  const mat = source.clone();
  mat.onBeforeCompile = source.onBeforeCompile;
  mat.customProgramCacheKey = source.customProgramCacheKey;
  mat.color.setScalar(1);
  mat.map = tex;
  mesh.material = mat;
}

export function heroTailoring(rig) {
  if (rig.name==='roma') {
    gather(rig.root.getObjectByName('Roma tailored explorer clothes'),true);
    return;
  }
  const pieces = rig.garments.surfaces;
  if (rig.name==='sippy') {
    // The fitted, full-length trouser lining shares the leg weights.
    // It bridges the separate rise and leg panels through deep flexion.
    for (const leg of pieces.body) {
      if (!leg.name.endsWith(' leg skin')) continue;
      leg.name = leg.name.replace('skin','liner');
      leg.material = pieces['trouser-rise'][0].material;
    }
    for (const side of ['L','R']) {
      const sleeve = pieces['sleeve-'+side][0];
      gather(sleeve,false);
      gather(pieces['trousers-'+side][0],false);
      facing(sleeve,'#8e233a');
    }
    facing(pieces.hoodie[0],'#791b2b');
    return;
  }
  facing(pieces.apronSkirt[0],'#31536f',true);
  // Preserve the optical display and shell clearance. Raised yarn ribs
  // run across the collar and taper towards the two folded edges.
  const scarf = pieces.scarf[0];
  const {position:p,uv} = scarf.geometry.attributes;
  for (let i=0; i<p.count; i++) {
    const u=uv.getX(i), v=uv.getY(i);
    const relief = 1+.041*(1+cos(PI*96*u+v))*bell((v-.45)/.42);
    p.setX(i,p.getX(i)*relief);
    p.setZ(i,p.getZ(i)*relief);
  }
  scarf.geometry.computeVertexNormals();
  scarf.material.color.set(0xd79845);
}
