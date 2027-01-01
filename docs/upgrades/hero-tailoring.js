import {joinTrousers} from './hero-threads.js';
import {embroider} from './hero-shoulder.js';
import {collar} from './hero-collar.js';
import {exteriorPoint, exteriorSkinWeights} from '../characters/human-exterior.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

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
    // Rake the elbow folds diagonally towards the inside of the bend.
    // Skinning compresses these with the forearm while the cuff stays put.
    const bias=coat ? .93*bend*sin(angle+side*.72) : 0;
    const wrinkle = .5+.5*cos(57*u+1.42*sin(angle*2)+side+bias);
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

function waveBracelet(beads) {
  // Follow the eleven bead centres from Roma's field kit, using the
  // first bead's plum colour. Leave the cached source batch untouched.
  const cord=new T.TorusGeometry(.023,.0007,6,44);
  cord.scale(1,.018/.023,1).rotateX(PI/2).translate(0,-.002,0);
  cord.deleteAttribute('uv');
  const color=cord.attributes.position.clone();
  for(let i=0;i<color.count;i++)color.copyAt(i,beads.geometry.attributes.color,0);
  cord.setAttribute('color',color);
  beads.geometry=mergeGeometries([beads.geometry,cord]);

  // The waving wrist is wider along the thumb axis (+Z). Turn the
  // oval and seat it just below the cuff through both beats.
  beads.rotation.set(0,PI/2,-.18,'ZYX');
  beads.scale.set(1.02,1,1.06);
  beads.position.set(-.001,-.0029,.0021);
}

export function heroTailoring(rig) {
  if (rig.name!=='hummin') {
    lineShoulders(rig);
    collar(rig);
  }
  if (rig.name==='roma') {
    waveBracelet(rig.handL.getObjectByName('Roma handL'));
    const clothes=rig.root.getObjectByName('Roma tailored explorer clothes');
    // The shoulder fit already isolated the studio garment from the cached pattern.
    gather(clothes,true);
    fitRomaWaist(rig,clothes);
    joinTrousers(rig);
    return;
  }
  const pieces = rig.garments.surfaces;
  if (rig.name==='sippy') {
    // The fitted, full-length trouser lining shares the leg weights.
    // It bridges the separate rise and leg panels through deep flexion.
    for (const leg of pieces.body) {
      if (leg.name.endsWith(' arm skin')) {
        leg.name = leg.name.replace('skin','liner');
        leg.material = new T.MeshStandardMaterial({color:0x812237,roughness:.86});
      }
      if (!leg.name.endsWith(' leg skin')) continue;
      leg.name = leg.name.replace('skin','liner');
      leg.material = pieces['trouser-rise'][0].material;
    }
    for (const side of ['L','R']) {
      const sleeve = pieces['sleeve-'+side][0];
      gather(sleeve,false);
      embroider(sleeve);
      gather(pieces['trousers-'+side][0],false);
      // Hold the top edge at the waistband as the runner pitches forward.
      // The lower ring stays bound to the thigh through the stride.
      const seat=pieces['trousers-'+side][1];
      seat.skeleton.bones[1]=rig.hips;
      rig.hips.updateWorldMatrix(true,false);
      seat.skeleton.boneInverses[1].copy(rig.hips.matrixWorld).invert();
      facing(sleeve,'#8e233a');
    }
    facing(pieces.hoodie[0],'#791b2b');
    joinTrousers(rig);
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

// The exterior shell extends above the open jacket and through the top
// of the armholes on reach. Fit a continuous inner yoke around the measured
// sections of the torso, then bind the sleeve linings to the upper arms.
function lineShoulders(rig) {
  const roma=rig.name==='roma';
  const main=roma ? 0xd1973c : 0x812237;
  const liner=new T.MeshStandardMaterial({color:main,roughness:.84});
  liner.userData.surfaceDetail={kind:'cotton'};
  const source=rig.root.getObjectByName('Subcutaneous torso and neck');
  const {joints}=rig.anatomy;
  const ink=new T.Color();
  function panel(name,region,lo,hi,count,rows,edge) {
    const vertices=[],indices=[],colors=[],bones=[],weights=[];
    for(let j=0;j<=rows;j++) {
      const v=j/rows;
      for(let i=0;i<count;i++) {
        const angle=i*2*PI/count;
        const front=Math.max(0,cos(angle));
        const y=lo+(hi-lo)*v-(edge ? .008*front*v : 0);
        const [a,b,w]=exteriorSkinWeights(rig,region,y);
        const ease=edge ? .002+.0028*bell((v-.91)/.063) : .0032;
        vertices.push(...exteriorPoint(rig,region,y,angle,ease));
        bones.push(rig.joints.indexOf(rig[a]),rig.joints.indexOf(rig[b]),0,0);
        weights.push(w,1-w,0,0);
        if(edge) {
          const light=roma && front>.90;
          const stripe=v>.879 && v<.94;
          ink.set(light ? 0xf1dec1 : main).multiplyScalar(stripe?.74+.24*(i%2):1);
          colors.push(ink.r,ink.g,ink.b);
        }
        if(j>0) {
          const l=(j-1)*count+i,r=(j-1)*count+(i+1)%count;
          indices.push(l,r,l+count,r,r+count,l+count);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    g.setIndex(indices);
    g.computeVertexNormals();
    const mat=edge?liner.clone():liner;
    if(edge) {
      mat.vertexColors=true;
      mat.color.set(0xffffff);
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    }
    mat.side=T.DoubleSide;
    const panel=new T.SkinnedMesh(g,mat);
    panel.name=name;
    panel.frustumCulled=false;
    panel.bind(source.skeleton,source.bindMatrix);
    rig.root.add(panel);
  }
  panel('Ribbed shirt collar','torso',joints.chest.y+.13,joints.upperArmL.y+.029,64,23,true);
  for(const side of ['L','R']) {
    const region='arm'+side;
    panel('Sleeve lining '+side,region,joints['upperArm'+side].y-.110,
      rig.exterior[region].at(-1)[0],40,32,false);
  }
}

// The jogger seat and leather belt arrive as one rigid hip batch. Bind the
// lower panels to the same thigh gradient as the legs and taper the open
// edge inside them. All of the fitting happens once, in the neutral pose.
function fitRomaWaist(rig,clothes) {
  const {hips,joints}=rig;
  const origin=rig.anatomy.joints.hips;
  const hip=joints.indexOf(hips);
  const ramp=T.MathUtils.smoothstep;
  const thigh=y=>1-ramp(y,-.079,.018);
  const seat=hips.children.find(m=>m.name==='Roma hips'&&m.material.metalness<.1);
  const buckle=hips.children.find(m=>m.name==='Roma hips'&&m!==seat);
  const g=seat.geometry.clone();
  const {position:p,color}=g.attributes;
  const bones=[],weights=[],rims=[[],[]];
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const belt=color.getX(i)>color.getY(i);
    if(belt) rims[+(y>.07)].push(i);
    const fork=1-ramp(Math.abs(x),.005,.048);
    const inset=ramp(-y,.014+.019*fork,.084);
    const factor=belt ? 1.033 : 1-.175*inset;
    const hem=y+inset*(.007+.005*fork);
    p.setXYZ(i,origin.x+x*factor,origin.y+hem,
      origin.z+z*(factor-.37*inset)-.01*inset);
    const left=ramp(x,-.036,.036),w=thigh(hem);
    bones.push(hip,joints.indexOf(rig.thighL),joints.indexOf(rig.thighR),0);
    weights.push(1-w,w*left,w*(1-left),0);
  }
  // Roll each leather edge back inside the trousers. Follow the sampled
  // waist cross sections, including the taper between the two rows.
  const positions=Array.from(p.array),colors=Array.from(color.array);
  const index=Array.from(g.index.array);
  for(const [row,rim] of rims.entries()) {
    for(let k=0;k<rim.length;k++) {
      const i=rim[k],j=positions.length/3;
      positions.push(origin.x+.86*(p.getX(i)-origin.x),
        p.getY(i)+(row ? .001 : -.001),origin.z+.86*(p.getZ(i)-origin.z));
      colors.push(.113,.044,.017);
      bones.push(hip,0,0,0);
      weights.push(1,0,0,0);
      if(k) index.push(rim[k-1],i,j,j,j-1,rim[k-1]);
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setIndex(index);
  g.deleteAttribute('normal');
  g.computeVertexNormals();
  const panel=new T.SkinnedMesh(g,seat.material);
  panel.name='Roma fitted trouser rise and belt';
  panel.frustumCulled=false;
  panel.castShadow=panel.receiveShadow=true;
  panel.bind(clothes.skeleton,clothes.bindMatrix);
  rig.root.add(panel);
  hips.remove(seat);
  buckle.position.z+=.006;
  const harness=rig.chest.children.find(m=>m.name==='Roma chest'&&m.material.metalness<.1);
  harness.geometry=harness.geometry.clone();
  const tether=harness.geometry.attributes.position;
  for(let k=0;k<tether.count;k++) {
    const y=tether.getY(k),z=tether.getZ(k);
    const tucked=ramp(-y,.014,.059)*(1-ramp(z,.02,.06));
    tether.setZ(k,z+.053*tucked);
    tether.setY(k,y+.021*tucked);
  }
  harness.geometry.computeVertexNormals();

  // Tuck both torso layers below the belt. The skin, jacket and trousers
  // yield to the chest and thighs progressively outside this narrow seam.
  for(const part of [clothes,...['Subcutaneous torso and neck','Left leg skin','Right leg skin']
      .map(name=>rig.root.getObjectByName(name))]) {
    const {position,skinIndex,skinWeight}=part.geometry.attributes;
    for(let i=0;i<position.count;i++) {
      const y=position.getY(i)-origin.y;
      if(y<-.1||y>.145) continue;
      const bone=joints[skinIndex.getX(i)];
      if(bone===hips||bone===rig.chest) {
        const w=ramp(y,.059,.145)*ramp(y,-.025,.211);
        skinIndex.setXYZW(i,hip,joints.indexOf(rig.chest),0,0);
        skinWeight.setXYZW(i,1-w,w,0,0);
        const strap=part===clothes && part.geometry.attributes.color.getY(i)<.1;
        const scale=part===clothes ? strap ? 1+.054*(1-ramp(y,.08,.14)) :
          1-.06*(1-ramp(y,.067,.089)) : 1-.23*(1-ramp(y,.006,.086));
        if(part!==clothes) position.setY(i,position.getY(i)+.033*ramp(-y,.006,.068));
        position.setX(i,position.getX(i)*scale);
        position.setZ(i,position.getZ(i)*scale);
      } else if(bone===rig.shinL||bone===rig.shinR||bone===rig.thighL||bone===rig.thighR) {
        const w=thigh(y);
        skinIndex.setXYZW(i,hip,joints.indexOf(rig['thigh'+bone.name.at(-1)]),0,0);
        skinWeight.setXYZW(i,1-w,w,0,0);
      }
    }
    part.geometry.computeVertexNormals();
  }
}
