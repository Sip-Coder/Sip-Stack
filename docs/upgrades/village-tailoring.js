import * as T from 'three';
import {scarf, skirt} from './village-drape.js';

const {abs,exp,sin,cos} = Math;
const gauss = t => exp(-t*t);
function smooth(a,b,x) {
  const f = Math.min(1, Math.max(0,(x-a)/(b-a)));
  return f*f*(3-2*f);
}

// Shape the shared armhole rim with the sleeve. The limb pivots and the
// palm-to-tool constraints stay in their original skeleton coordinates.
function sculpt(worker,accent) {
  const rig = worker.rig;
  const geo = worker.tiers[0][0].geometry;
  const {position:p,color:c,tissue} = geo.attributes;
  const vest=rig.style==='vest';
  const seams=geo.userData.loops;
  const trim=new T.Color(accent);
  for (let i=0; i<p.count; i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i), type=tissue.getX(i);
    const a=abs(x), s=Math.sign(x);
    const side=rig.sides[x<0 ? 0 : 1];
    const w=abs(side.x);
    let X=x, Y=y, Z=z;
    let tint=1;
    if (y>1.411 && y<1.569 && a<.077 && type===0) {
      // The top ring must terminate inside the new jaw, including turns.
      const neck=gauss((y-1.502)/.048);
      const jaw=smooth(1.519,1.566,y);
      X*=1+.048*neck-.29*jaw;
      Y+=.025*jaw;
      Z*=1-.15*jaw;
      tint-=.13*neck+.12*jaw;
    } else if (type===1 && y>1.213 && y<1.49) {
      const sleeve=x<0
        ? i>=seams.leftForearm[0] && i<=seams.leftShoulder.at(-1)
        : i>=seams.rightForearm[0] && i<=seams.rightShoulder.at(-1);
      if (vest && !sleeve && a<.21 && z>.029 && y>1.286) {
        // Underlay the tailored shoulder line with the matching vest cloth.
        c.setXYZ(i,.08,.061,.042);
      }
      const deltoid=smooth(.062,w+.066,a);
      // Recess the cloth under the arm. A short radial fan from the
      // armpit gives folds enough relief to survive a raised elbow.
      const pit=gauss((a-w+.05)/.048)*gauss((y-1.30)/.054);
      const fan=sin(123*y-49*a+2.1*sin(17*a));
      Z+=Math.sign(z)*pit*(.006*fan-.021);
      tint+=pit*(.13*fan-.14);
      const tuck=smooth(1.213,1.29,y)*(1-smooth(1.29,1.412,y));
      X-=s*.019*deltoid*tuck;
      if(rig.portrait.female && !sleeve) {
        const shaping=gauss((a-.079)/.051)*gauss((y-1.286)/.062)*smooth(.04,.097,z);
        Z+=.022*shaping;
        tint-=.10*shaping*gauss((y-1.237)/.034);
      }
      const top=smooth(1.26,1.445,y);
      // Lower the lateral end of the clavicle, round the deltoid cap,
      // and taper the shoulder into the upper arm.
      Y-=top*(.043*deltoid+.005*gauss((a-w)/.05));
      X-=s*deltoid*(.024*top-.004*gauss((y-1.319)/.076));
      const bicep=smooth(w-.05,w+.016,a)*gauss((y-1.28)/.055);
      Z*=1+.05*bicep;
      tint-=.16*gauss((a-w+.053)/.021)*gauss((y-1.302)/.065);
      if (sleeve && y<1.245) {
        if (y>=1.22) c.setXYZ(i,trim.r,trim.g,trim.b);
        X+=.075*(x-s*(w+.023));
        Y-=.009;
        const seam=gauss((y-1.229)/.012);
        tint-=.28*seam;
        Z*=1+.048*seam;
      }
    } else if (type===0 && y>.92 && y<1.232 && a>w-.034) {
      // Build mass above the wrist band, then taper into the elbow.
      const center=w+.042-.012*smooth(.97,1.2,y);
      const bulge=.115*gauss((y-1.071)/.081)+.066*gauss((y-1.156)/.043);
      X+=s*(a-center)*bulge;
      Z+=(z+.01)*bulge*.74;
      tint-=.082*gauss((y-1.202)/.018);
    } else if (type===2 && x<0 && y>1.06 && y<1.315 && z>.04) {
      // Tuck the loose leather strap inside the side seam.
      X*=.76;
      Z*=.59;
    } else if (type===1 && y>1.035 && y<1.219) {
      const fold=gauss((y-1.093)/.062)*sin(106*y+14*x+2*sin(19*x));
      Z+=.0038*Math.sign(z)*fold;
      tint+=.09*fold;
    } else if(type===1 && y>.80 && y<.978) {
      const hip=gauss((y-.913)/.061);
      X*=1-.073*hip*smooth(.096,.19,a);
      const friction=sin(84*y+35*a)*gauss((y-.843)/.072);
      Z+=.004*friction;
      tint+=.063*friction;
    }
    p.setXYZ(i,X,Y,Z);
    c.setXYZ(i,c.getX(i)*tint,c.getY(i)*tint,c.getZ(i)*tint);
  }
  roundSeams(geo);
  p.needsUpdate=c.needsUpdate=true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

// Relax the irregular triangulation across the sleeve and waist seams.
// Keep the collar, cuff, belt and inseam boundaries pinned.
function roundSeams(geo) {
  const {position:p,tissue} = geo.attributes;
  const region = new Map();
  for (let i=0;i<p.count;i++) {
    const a=abs(p.getX(i)), y=p.getY(i);
    if(tissue.getX(i)!==1) continue;
    if (a>.086 && y>1.232 && y<1.485) {
      region.set(i,{blend:.59*smooth(.086,.153,a)*smooth(1.232,1.303,y),near:[]});
    } else if (a>.046 && y>.75 && y<.987) {
      region.set(i,{blend:.47*smooth(.046,.135,a)*smooth(.75,.865,y)*smooth(.987,.928,y),near:[]});
    }
  }
  const ids=geo.index.array;
  for (let j=0;j<ids.length;j+=3) for (let k=0;k<3;k++)
    region.get(ids[j+k])?.near.push(ids[j+(k+1)%3]);
  const source=p.array.slice();
  for (let pass=0;pass<10;pass++) {
    source.set(p.array);
    for (const [i,{blend,near}] of region) {
      if (!near.length) continue;
      for (let k=0;k<3;k++) {
        let mean=0;
        for (const j of near) mean+=source[j*3+k];
        const u=i*3+k;
        p.array[u]+=blend*(mean/near.length-source[u]);
      }
    }
  }
}

function attach(bone,geometry,material,x=0,y=0,z=0) {
  const part=new T.Mesh(geometry,material);
  part.position.set(x,y,z);
  bone.add(part);
  return part;
}

function collar(rig,accent,service) {
  const chest=rig.bones[rig.chest];
  const cloth=new T.MeshStandardMaterial({color:accent,side:T.DoubleSide,roughness:.82});
  cloth.userData.surfaceDetail={kind:'cotton'};
  const facing=cloth.clone();
  facing.color.multiplyScalar(.69);
  const hardware=new T.MeshStandardMaterial({color:0xe5b777,metalness:.54,roughness:.41});
  const ring=new T.LatheGeometry([
    [.114,1.446],[.113,1.453],[.081,1.488],[.073,1.504],[.063,1.506],[.059,1.489]
  ].map(([r,y])=>new T.Vector2(r,y-1.29)),40);
  const p=ring.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i),z=p.getZ(i),front=Math.max(0,z/Math.hypot(x,z));
    p.setXYZ(i,x,p.getY(i)-.029*front**4,z*.959+.004);
  }
  ring.computeVertexNormals();
  attach(chest,ring,facing);
  if (rig.style==='scarf') {
    const knot=attach(chest,new T.SphereGeometry(.027,20,14),cloth,0,.146,.109);
    knot.scale.set(1.25,.81,.69);
    attach(chest,new T.SphereGeometry(.008,14,10),hardware,0,.146,.127);
    return;
  }
  for (const s of [-1,1]) {
    const points=[.004,1.462,.089, .066,1.493,.043, .104,1.447,.077,
      .056,1.389,.132, .045,1.44,.107];
    for (let i=0;i<points.length;i+=3) {
      points[i]*=s;
      points[i+1]-=1.29;
    }
    const flap=new T.BufferGeometry();
    flap.setAttribute('position',new T.Float32BufferAttribute(points,3));
    flap.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);
    flap.computeVertexNormals();
    attach(chest,flap,cloth);
    if (service) {
      const tie=attach(chest,new T.SphereGeometry(.021,20,12),facing,s*.022,.135,.119);
      tie.scale.set(1.21,.77,.58);
      tie.rotation.z=.23*s;
      if (s>0) attach(chest,new T.SphereGeometry(.011,12,8),hardware,0,.135,.128);
    }
    attach(chest,new T.SphereGeometry(.0055,12,8),hardware,s*.056,.117,.124);
  }
}

function glasses(head) {
  const frame=new T.MeshStandardMaterial({color:0x553324,metalness:.37,roughness:.35});
  for (const s of [-1,1]) {
    const rim=attach(head,new T.TorusGeometry(.030,.0022,7,32),frame,s*.034,.113,.099);
    rim.scale.y=.76;
    rim.rotation.y=.18*s;
    const temple=attach(head,new T.BoxGeometry(.004,.004,.117),frame,s*.078,.114,.039);
    temple.rotation.y=-s*.276;
  }
  attach(head,new T.BoxGeometry(.018,.004,.004),frame,0,.119,.105);
}

// Keep the sewn edge of the short apron on its moving belt.
function waistband(panel) {
  const {cols,rest,target,render,renderPosition:p,geometry} = panel;
  for (let i=0;i<cols;i++) {
    rest[3*i]*=.89;
    rest[3*i+2]*=.76;
  }
  panel.render = (...args) => {
    render(...args);
    p.set(target.subarray(0,cols*3));
    geometry.computeVertexNormals();
  };
}

// A rolled watch cap and a coil of mooring line distinguish the pier worker
// from the cantina guest who shares this base wardrobe.
function deckGear(rig) {
  const knit = new T.MeshStandardMaterial({color:0x254351, roughness:.87});
  knit.userData.surfaceDetail={kind:'cotton'};
  const wool=knit.clone();
  const cap = new T.LatheGeometry([
    [.096,.157],[.101,.153],[.107,.153],[.11,.156],[.111,.16],
    [.111,.188],[.11,.193],[.107,.196],[.1,.195],[.1,.199],
    [.096,.209],[.086,.223],[.076,.238],[.062,.248],[.046,.254],
    [.022,.255],[.011,.252],[.001,.252]
  ].map(([r,y])=>new T.Vector2(r,y)),168);
  // Draw the ribs in at the crown with six decreases. Roll the bottom
  // edge around the forehead instead of a flat cut across both temples.
  const {position,uv}=cap.attributes;
  for(let i=0;i<position.count;i++) {
    const a=uv.getX(i)*2*Math.PI,y=position.getY(i);
    const gathered=T.MathUtils.smoothstep(y,.194,.254);
    const row=a+.069*gathered;
    const r=Math.hypot(position.getX(i),position.getZ(i));
    const folds=(1-Math.cos(row*6))**3;
    const width=r*(1+.009*Math.sin(56*a)-gathered*folds*.0073);
    const drape=(.004*Math.cos(a)-.0045*Math.sin(a))*(1-gathered);
    position.setXYZ(i,width*Math.sin(a)+.009*gathered,y+drape,
      width*Math.cos(a)-.018*gathered);
  }
  cap.computeVertexNormals();
  wool.customProgramCacheKey=()=> 'harbor-knit';
  wool.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 wale;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nwale=uv;');
    shader.fragmentShader='varying vec2 wale;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float u=6.2831853*wale.x;
      float v=wale.y;
      float rib=56.*u;
      float row=137.*v;
      float fuzz=1.-smoothstep(.62,3.6,fwidth(rib));
      float strand=cos(row-1.83*abs(sin(rib*.5)));
      float knit=.24*sin(rib)+.13*strand*(1.-smoothstep(1.,4.,fwidth(row)));
      float turn=1.-smoothstep(.357,.414,v);
      float seam=1.-smoothstep(.015,.076,abs(v-.478));
      diffuseColor.rgb*=1.16+.18*turn-.26*seam+.13*step(.58,v)*sin(6.*u)+knit*fuzz;
      `);
  };
  const hat = attach(rig.bones[rig.head],cap,wool,0,.004,-.01);
  hat.scale.z = 1.13;
  const rope = new T.MeshStandardMaterial({color:0xd8a66a, roughness:.82});
  const hip = rig.bones[rig.hip];
  for (let i=0;i<4;i++) {
    const coil = attach(hip,new T.TorusGeometry(.072,.007,8,36),rope,.144,.016,.107+i*.012);
    coil.scale.y=1.42;
    coil.rotation.z=.1*i;
  }
  attach(hip,new T.BoxGeometry(.033,.052,.073),knit,.136,.116,.126);
}

export function tailorVillage(worker,row) {
  const {rig}=worker;
  const style=rig.style;
  const accent={straw:0xd6b982,vest:0xe8d3af,apron:0x145751,cap:0x334659,skirt:0x773e32,scarf:0x8f3d33};
  const service=/cast-(taster|talk|pier-hand)\./.test(row.image);
  const shade=style==='vest' && service ? 0x426064 : accent[style];
  sculpt(worker,shade);
  if (row.image.endsWith('cast-pier-hand.webp')) deckGear(rig);
  collar(rig,shade,service);
  for (const panel of worker.dynamics.panels) {
    if (panel.kind==='skirt') skirt(panel);
    if (panel.kind==='apron') waistband(panel);
    if (panel.kind==='scarf') scarf(panel,rig);
  }
  if (/cast-(taster|cooper|cantina-guest)\./.test(row.image)) glasses(rig.bones[rig.head]);
}
