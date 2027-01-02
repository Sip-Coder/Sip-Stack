import {oralBounce,lining as oralShader} from './studio-mouths.js';
// Only the studio copy. Dimensions are centimetres until the head is posed.
import * as T from 'three';
import {lowerCheek} from './campus-features.js';

const {abs,exp,sin,PI,max,min}=Math;
const fall=x=>exp(-x*x);
const gate=T.MathUtils.smoothstep;

// Move attached facial hair and small features with the same underlying
// volumes as the face. Do not move the gaze anchors, crown, ears or brim.
export function sculpt(m,actor,parts,indices) {
  const {V,spec,head}=m, {width,length,nose,bulb,drop,flare,bridge,chin,smile}=spec.identity;
  const {color}=actor.body.geometry.attributes;
  const skin=new T.Color(spec.skin);
  const face=parts[0],lower=parts[indices[1]+9],upper=parts[indices[1]+10],seam=parts[indices[1]+11];
  const half=(m.man?2.435:2.56)*spec.identity.mouth;
  for(let i=face.from;i<parts.at(-1).to;i+=3) {
    const x=V[i]/width,a=abs(x),y=(V[i+1]-head)/(V[i+1]<head?length:1);
    const front=gate(V[i+2],1,5.2);
    if(front===0)continue;
    const ridge=fall(x/1.62)*fall((y+1.26)/2.58);
    const dome=fall(x/(1.23*bulb))*fall((y+3.14+drop)/.94);
    const nostril=fall((a-1.02*flare)/.49)*fall((y+3.88+drop)/.37);
    const wing=fall((a-1.47*flare)/.56)*fall((y+3.54+drop)/.68);
    const groove=fall((a-1.99*flare)/.38)*fall((y+3.39+drop)/.71);
    const bridgeBase=fall(x/.53)*fall((y+3.92+drop)/.53);
    const cheek=fall((a-3.8)/2.09)*fall((y+2.51)/1.48);
    const lipBed=fall(x/2.07)*fall((y+6.11)/1.25);
    const cupid=fall((a-.45)/.235)*fall((y+4.97)/.73);
    const jaw=fall((y+8.68)/1.5);
    const pad=lowerCheek(a,y,half);
    const fullness=fall((a-4.72)/1.93)*fall((y+5.86)/1.92);
    const support=fullness*(1-.84*pad);
    V[i+2]+=front*(.065*ridge*bridge-.318*dome*nose-.19*nostril+.125*wing-.114*groove+
      .216*bridgeBase-.071*cheek+.054*cupid+.163*support+.18*fall((y+7.91)/.77)*fall(x/2.62)
      -.104*lipBed-.108*chin*jaw*fall(x/3));
    // Round the transition from mandible to chin. Keep the nape and jaw
    // near the collar exactly where the role's gesture rig placed them.
    V[i]*=1+front*gate(a,1.3,4.64)*(.035*fullness*(1-.55*pad)-.025*jaw);
    // Alleviate the permanently lifted lip corners, especially on the
    // narrowest mouths. Support the centre of the lower lip at rest.
    const corner=fall((a-half)/1.18)*fall((y+6.04-smile*.7)/.86);
    V[i+1]+=front*(.042*lipBed-.19*smile*corner);
    if(i<face.to) {
      const under=fall((y+4.09+drop)/.65)*fall(a/2.28);
      const eye=fall((a-3.08)/1.99)*fall((y-.25)/1.15);
      const tint=.29*eye+.39*under+.10*cheek;
      color.array[i]*=1+front*(tint+.08*support);
      color.array[i+1]*=1+front*(1.19*tint+.094*cheek+.12*support);
      color.array[i+2]*=1+front*(1.13*tint+.079*cheek+.09*support);
    }
  }
  // The new skin bands replace the old wire rolls. The nostril aperture
  // follows the skin shader, so recess the export's two dark strokes.
  for(const eye of indices) {
    const g=parts[eye+8];
    for(let i=g.from;i<g.to;i+=3)V[i+2]-=.84;
  }
  // Retire the old wire creases on the forehead, lower lids and cheeks.
  // Keep beard sweeps, jewellery and the freckle patches intact.
  for(const g of parts.slice(indices[1]+12)){
    const x=abs(V[g.from]),y=V[g.from+1]-head;
    if(g.width===4&&g.rows===11&&x<5.1&&(y>2.32 || (y>-.9&&y<-.32) ||
      (x>1.68&&x<3.57&&y< -4.92&&y> -7.06))) {
      for(let i=g.from;i<g.to;i+=3)V[i+2]-=.16;
    }
  }
  const lip=new T.Color();
  for(const patch of [lower,upper])for(let i=patch.from;i<patch.to;i+=3) {
    const k=(i-patch.from)/3,t=k%patch.width/(patch.width-1),v=Math.floor(k/patch.width)/(patch.rows-1);
    const centre=sin(t*PI);
    const amount=patch===lower ? .71 : .56;
    // A soft vermilion boundary and a heavier, rolled lower lip.
    lip.fromBufferAttribute(color,i/3).lerp(skin,.045+(.17+.21*(1-centre))*v);
    lip.multiplyScalar(.79+.31*sin(2.68*v));
    color.setXYZ(i/3,lip.r,lip.g,lip.b);
    V[i+2]+=(amount*.19*sin(PI*v)-.045*(1-v))*centre;
  }
  for(let i=seam.from;i<seam.to;i+=3)V[i+2]-=.62;
}

// The interior is built from the posed edges, so nods, consonants and
// a changing smile cannot slide a set of teeth across the face. Avoid
// showing enamel through a closed or nearly closed mouth.
export function mouth(actor,lower,upper) {
  const n=2*lower.width-1, rows=5;
  const geo=new T.BufferGeometry(), triangles=[];
  const p=new T.BufferAttribute(new Float32Array(3*n*rows),3);
  const color=new T.BufferAttribute(new Float32Array(3*n*rows),3);
  const teeth=[];
  for(let i=0;i<n;i++){
    const u=i/(n-1),x=abs(u-.5)*2;
    // The upper central incisors are wider than the laterals. Soften
    // transitions between the crowns with a small falloff in pigment.
    const tooth=x<.32?x/.32:1+(x-.32)/.275;
    const crown=abs(sin(tooth*PI))**.55;
    const side=(1-gate(x,.57,.87))*(.66+.34*crown);
    teeth.push({side,depth:.0019+.00062*crown-.00068*x,x});
    if(i===0)continue;
    for(let j=1;j<rows;j++){
      const v=j*n+i;
      triangles.push(v-n-1,v-1,v,v-n-1,v,v-n);
    }
  }
  geo.setAttribute('position',p.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',color.setUsage(T.DynamicDrawUsage));
  geo.setIndex(triangles);
  const cavity=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  // The enamel row follows the changing reveal. Track physical height
  // through the gap instead of stretching the tongue across a whole row.
  const oralHeight=new T.BufferAttribute(new Float32Array(n*rows),1).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('oralHeight',oralHeight);
  // Tour actors supply a body and rig only. On the stall chef the
  // lower lip covers the incisors and gum throughout normal speech.
  const shaded=actor.spec?.identity?.name==='Stall chef';
  cavity.material.onBeforeCompile=shader=>{
    shader.uniforms.dentalShade={value:shaded?1:0};
    shader.vertexShader='attribute float oralHeight; varying vec2 mouthUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mouthUV=vec2(mod(float(gl_VertexID),41.)/20.-1.,oralHeight);`);
    shader.fragmentShader=oralShader+'uniform float dentalShade; varying vec2 mouthUV;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        float crown=smoothstep(.10,.36,diffuseColor.g);
        diffuseColor.rgb=oralLining(diffuseColor.rgb,mouthUV.x,mouthUV.y,.55*(1.-dentalShade));
        // Shallow contact shadows at the central and lateral incisor
        // boundaries. Fade them out before they become subpixel lines.
        float x=abs(mouthUV.x);
        float tooth=min(x,abs(x-.32));
        float edge=1.-smoothstep(.003,.046,tooth);
        edge*=1.-smoothstep(.025,.10,fwidth(x));
        diffuseColor.rgb*=1.-(.69+.19*edge)*crown*dentalShade;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.069,.064),smoothstep(.89,1.,mouthUV.y));`);
    oralBounce(shader,'true');
  };
  cavity.name='Mouth lining';
  cavity.frustumCulled=false;
  actor.body.add(cavity);
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3();
  // Upper lip, occluded enamel, crowns, recess, lower lip.
  const level=[0,.074,0,0,1],setback=[0,.00032,.00032,.00069,0];
  const pigment=[0,.255,.44,0,0],flesh=[0,0,0,.016,.14];
  const at=(g,i,point)=>{
    const j=g.from+Math.floor(i/2)*3;
    point.fromArray(actor.rig.positions,j);
    if(i%2)point.lerp(v.fromArray(actor.rig.positions,j+3),.5);
  };
  return ()=>{
    const {normals}=actor.rig;
    for(let i=0;i<n;i++) {
      at(upper,i,a);at(lower,i,b);
      normal.fromArray(normals,upper.from+Math.floor(i/2)*3).normalize();
      const gap=a.distanceTo(b), {side,depth,x}=teeth[i];
      const reveal=min(.44,depth/max(.00001,gap));
      const enamel=gate(gap,.0014,.0049)*side;
      const weight=(1-x*x)*min(1,gap/.002);
      const tongue=gate(gap,.0037,.0085)*(1-x*x);
      level[2]=reveal;
      level[3]=reveal+.092;
      for(let j=0;j<rows;j++){
        v.lerpVectors(a,b,level[j]).addScaledVector(normal,-setback[j]*weight);
        oralHeight.setX(j*n+i,1-level[j]);
        p.setXYZ(j*n+i,v.x,v.y,v.z);
        const c=pigment[j]*enamel,red=flesh[j]*tongue;
        color.setXYZ(j*n+i,.047+c+red,.009+.91*c+.28*red,.012+.79*c+.35*red);
      }
    }
    oralHeight.needsUpdate=p.needsUpdate=color.needsUpdate=true;
  };
}

// Join the moving aperture to the actual skin grid. Every column attaches
// to its own edge and an interpolated point on the face. At full closure
// both strips share one edge. No detached crease tubes or floating lids.
export function lidSkin(m,actor,base,eyes,blend=false,{socket=false,occlusion=1}={}) {
  const {V,head,spec}=m,skin=new T.Color(spec.skin);
  const geo=new T.BufferGeometry(),cols=[],triangles=[],rgb=[];
  const source=actor.body.geometry.attributes.color;
  const bands=8;
  const above=[.28,.57,.91,1.02,.85,.78,.95,1],below=[.65,.94,1.06,1.04,.99,.98,.99,1];
  const tmp=new T.Color(),tint=new T.Color();
  for(const eye of eyes)for(const high of [false,true]) {
    const flip=(V[eye.from]>0)!==high;
    const aperture=eye.from+(high?3*eye.width*(eye.rows-1):0);
    for(let j=0;j<eye.width;j++) {
      const u=j/(eye.width-1),w=sin(PI*u);
      const k=aperture+3*j;
      const reach=(high ? .79 : -.62)*(.19+.81*w);
      const y=V[k+1]+reach;
      const ry=(y-head)/(y<head?spec.identity.length:1);
      const row=(ry+11)/22.2*(base.rows-1);
      const lateral=r=>{
        let i=base.from+3*(base.width*r+Math.floor(base.width/4));
        while(V[i+3]<V[k])i+=3;
        return [i,(V[k]-V[i])/(V[i+3]-V[i])];
      };
      const [i,a]=lateral(Math.floor(row)),[next,r]=lateral(Math.floor(row)+1),f=row%1;
      const tip=rgb.length/3;
      cols.push({tip,k,i,a,next,r,f,w,high,brow:tip+eye.width*bands+bands-2});
      tint.fromBufferAttribute(source,i/3).lerp(tmp.fromBufferAttribute(source,i/3+1),a);
      tint.lerp(tmp.fromBufferAttribute(source,next/3).lerp(new T.Color().fromBufferAttribute(source,next/3+1),r),f);
      for(let b=0;b<bands;b++) {
        const t=b/(bands-1);
        const wet=b===0;
        // The key light cannot see the entire upturned shelf under the
        // eyelashes. Ease the occlusion out where the lid meets the cheek.
        const shade=socket&&!high ? T.MathUtils.lerp(1,.45+.31*t*t,occlusion) : 1;
        const tone=(high?above:below)[b]*shade;
        tmp.copy(tint).lerp(skin,.37*(1-t));
        rgb.push(tmp.r*tone*(wet?1.11:1),tmp.g*tone*(wet ? .71 : .94+.06*t),tmp.b*tone*(wet ? .79 : .96+.04*t));
        if(j&&b) {
          const n=tip+b;
          if(flip)triangles.push(n-bands-1,n-bands,n-1,n-bands,n,n-1);
          else triangles.push(n-bands-1,n-1,n,n-bands-1,n,n-bands);
        }
      }
    }
  }
  const p=new T.BufferAttribute(new Float32Array(rgb.length),3);
  geo.setAttribute('position',p.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(triangles);
  const material=blend?new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71}):
    new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x151112,shininess:18});
  material.userData.surfaceDetail={kind:'skin'};
  const lids=new T.Mesh(geo,material);
  lids.name='Upper and lower lids';
  lids.frustumCulled=false;
  actor.body.add(lids);
  const start=new T.Vector3(),end=new T.Vector3(),v=new T.Vector3(),dir=new T.Vector3();
  const highZ=[.003,.027,.066,.081,.05,-.021,-.082,-.14];
  const lowZ=[.003,.011,.016,.008,-.032,-.064,-.091,-.14];
  return ()=>{
    const {positions,normals}=actor.rig;
    for(const {tip,k,i,a,next,r,f,w,high} of cols){
      start.fromArray(positions,k);
      end.fromArray(positions,i).lerp(v.fromArray(positions,i+3),a)
        .lerp(dir.fromArray(positions,next).lerp(v.fromArray(positions,next+3),r),f);
      dir.fromArray(normals,i).lerp(v.fromArray(normals,i+3),a).normalize();
      for(let b=0;b<bands;b++){
        const d=blend&&b===0?0:(high?highZ:lowZ)[b];
        v.lerpVectors(start,end,b/(bands-1)).addScaledVector(dir,d*.01*(.15+.85*w));
        p.setXYZ(tip+b,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=true;
    geo.computeVertexNormals();
    if(blend) {
      // On a pronounced socket the lid meets the cheek at a steeper
      // angle. Ease the outer band normals into the posed cheek surface.
      const n=geo.attributes.normal;
      for(const {tip,i,a,high} of cols) {
        dir.fromArray(normals,i).lerp(v.fromArray(normals,i+3),a).normalize();
        for(let b=0;b<bands;b++) {
          const amount=(high?.18:.43)+.56*gate(b,.15,4.57);
          v.fromBufferAttribute(n,tip+b).lerp(dir,amount).normalize();
          n.setXYZ(tip+b,v.x,v.y,v.z);
        }
      }
      // Each lower strip is followed by its matching upper strip.
      // Blend the socket slopes across the opening, so the lower lid
      // won't catch a second white highlight as the lashes meet.
      if(socket) for(const {tip,high,brow} of cols) {
        if(high) continue;
        dir.fromBufferAttribute(n,brow);
        for(let b=0;b<bands;b++) {
          v.fromBufferAttribute(n,tip+b).lerp(dir,.36-.19*b/(bands-1)).normalize();
          n.setXYZ(tip+b,v.x,v.y,v.z);
        }
      }
    }
  };
}
