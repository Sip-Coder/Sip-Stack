import {lipFinish} from './studio-mouths.js';
// Close-range adjustments for the working and welcoming portraits. Apply
// the same rest-space warp to the skin, attached details and facial hair.
// Dimensions here are centimetres in the actor's original head frame.
import * as T from 'three';

const {abs,max,exp,sin,cos,PI}=Math;
const bell=x=>exp(-x*x);
const fade=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);

// Only the tissue between a mouth corner and the side of the face.
// Leave the lip seam, chin, eyes and nasal attachments in their own frames.
export function lowerCheek(x,y,half) {
  return fade(x,half+.1,half+2)*fade(y,-8.47,-6.46)*(1-fade(y,-4.57,-1.79));
}

export function contours(m,actor,parts,eyes) {
  const {V,head,spec}=m;
  const {width,length,flare,drop,spacing,age}=spec.identity;
  const color=actor.body.geometry.attributes.color.array;
  const end=parts.at(-1).to;
  const half=(m.man?2.435:2.56)*spec.identity.mouth;
  const temple=3.03+spacing;
  const mature=fade(age,26,68);
  for(let i=parts[0].from;i<end;i+=3){
    const x=V[i]/width,a=abs(x),z=V[i+2];
    const y=(V[i+1]-head)/(V[i+1]<head?length:1);
    // Ease the two sharp corners of the jaw into the chin while
    // retaining the difference between a broad and a tapered face.
    const side=fade(a,1.95,5.5)*fade(z,-2.8,2.1);
    const angle=bell((y+8.48)/1.51);
    // The source already carries the width of the jaw. Leave space for
    // the tissue that moves up towards the cheekbone during a smile.
    const pad=lowerCheek(a,y,half);
    const hollow=bell((y+5.51)/2.08)*(1-.80*pad);
    V[i]*=1+side*(.039*hollow-.046*angle+.036*bell((y+9.94)/.88));
    if(z<.4) continue;
    const front=fade(z,.4,4.4);
    const cheek=bell((a-4.15)/1.94)*bell((y+3.06)/1.74);
    const cheekBase=bell((a-3.47)/2.07)*bell((y+5.02)/1.78);
    const orbit=bell((a-temple)/2.02)*bell((y-.02)/1.41);
    const lid=bell((a-temple)/1.74)*bell((y+1.18)/.67);
    const wing=bell((a-1.49*flare)/.54)*bell((y+3.42+drop)/.88);
    const nose=bell(x/1.39)*bell((y+3.03+drop)/1.57);
    const under=bell((y+4.09+drop)/.56)*bell(a/1.58);
    const fold=bell((a-2.07*flare+.36*(y+4.31))/.52)*bell((y+5.36)/1.55);
    const brow=bell((y-1.69)/.86)*bell((a-temple)/2.46);
    V[i+2]+=front*(.133*cheekBase*(1-.95*pad)-(.175-.15*pad)*cheek-.129*orbit+.131*lid
      -.238*wing+.087*nose+.076*under-(.044+.076*mature)*fold-.097*brow);
    if(i>=parts[0].to) continue;
    const philtrum=bell((a-.44)/.21)*bell((y+4.94)/.69);
    const tint=front*(.21*cheek+.13*lid-.13*orbit+.085*under-.04*fold+.054*philtrum);
    color[i]*=1+tint*.59;
    color[i+1]*=1+tint;
    color[i+2]*=1+1.11*tint;
  }
  // The lashes and fold are separate sweeps on the imported heads.
  // Bring the fold closer to the upper lid, soften the lower outline
  // and break up the single heavy brow before adding individual hairs.
  for(const eye of eyes) {
    const aperture=parts[eye];
    const edge=abs(V[aperture.from]), width=abs(V[aperture.from+3*(aperture.width-1)])-edge;
    const incline=V[aperture.from+3*(aperture.width-1)+1]-V[aperture.from+1];
    for(let i=aperture.from;i<parts[eye+7].to;i+=3) {
      const x=(abs(V[i])-edge)/width-.5;
      // Limit the slant at the outside corner, where the receding
      // socket also foreshortens the sclera during a downward look.
      const brow=i>=parts[eye+7].from;
      // Preserve the medial canthus and iris centre. The outside
      // corner recedes less steeply as the face tips down.
      const outer=fade(x,-.05,.51);
      if(brow) {
        V[i+1]+=.184*(1-2*fade(x,-.65,.59))-.061*outer;
        V[i+2]+=.09*outer;
      } else {
        V[i+1]-=outer*(incline-.068)*.47;
        V[i+2]+=.21*outer;
      }
    }
    for(const offset of [2,4,6,7]) {
      const g=parts[eye+offset];
      const skin=new T.Color(spec.skin);
      const step=g.width*3;
      for(let k=g.from;k<g.to;k+=step) {
        const mean=new T.Vector3();
        for(let j=k;j<k+step;j+=3) mean.add(new T.Vector3().fromArray(V,j));
        mean.divideScalar(g.width);
        const tight=offset===7?.84:offset===4?.78:.74;
        for(let j=k;j<k+step;j+=3) {
          for(let q=0;q<3;q++) V[j+q]=T.MathUtils.lerp(mean.getComponent(q),V[j+q],tight);
          if(offset===6) V[j+1]-=.054;
          if(offset===2||offset===6) {
            const amount=offset===2?.34:.29;
            color[j]=T.MathUtils.lerp(color[j],skin.r,amount);
            color[j+1]=T.MathUtils.lerp(color[j+1],skin.g,amount*.82);
            color[j+2]=T.MathUtils.lerp(color[j+2],skin.b,amount*.82);
          }
        }
      }
    }
  }
}

// Pigment and moisture stay on the moving lip patches. The same unused
// pair of channels carries the local skin coordinates of the front face.
export function finish(actor,parts,eyes) {
  const mesh=actor.body;
  const {locks,stitch}=mesh.geometry.attributes;
  for(let v=parts[0].from/3;v<parts[0].to/3;v++) {
    if(stitch.getZ(v)===-1) locks.setXYZ(v,stitch.getX(v)/12000,stitch.getY(v)/12000,.2);
  }
  for(let j=0;j<2;j++){
    const g=parts[eyes[1]+9+j];
    for(let v=g.from;v<g.to;v+=3) {
      const k=(v-g.from)/3;
      locks.setXYZ(v/3,k%g.width/(g.width-1),Math.floor(k/g.width)/(g.rows-1),j?-.23:-.4);
    }
  }
  // The sweep coordinate starts at the bridge of the nose on both
  // brows. Keep longitudinal fibres registered to the arch as it rises.
  for(const eye of eyes) {
    const g=parts[eye+7];
    for(let v=g.from;v<g.to;v+=3) {
      const k=(v-g.from)/3;
      locks.setXYZ(v/3,Math.floor(k/g.width)/(g.rows-1),sin(2*PI*k/g.width),.36);
    }
  }
  const {material}=mesh;
  const {width,length,flare,drop,age}=actor.spec.identity;
  // The face is a wrapped grid. Map grain by arc and height in metres.
  // Projecting the initial pose onto a plane compresses pores into
  // streaks on the far cheek, especially when seated facing a partner.
  const face=parts[0];
  mesh.userData.mapFaceGrain=rest=>{
    const circumference=2*PI*.068*width;
    for(let i=face.from/3;i<face.to/3;i++){
      const k=i-face.from/3;
      const arc=k%face.width/face.width-.5;
      const height=.222*Math.floor(k/face.width)/(face.rows-1)-.11;
      rest.setXYZ(i,circumference*arc,height*(height<0?length:1),0);
    }
  };
  const size=new T.Vector3(flare*width,drop,fade(age,27,64));
  return stain(material,size);
}

// Shared finish for a fitted face. Width and drop are in centimetres.
export function stain(material,size) {
  const tension=new T.Vector4();
  const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-features';
  material.onBeforeCompile=(shader,renderer)=>{
    prior(shader,renderer);
    lipFinish(shader,'campusLock.z<-.1 && campusLock.z>=-.75 ? vec3(2.*campusLock.x-1.,campusLock.y,campusLock.z<-.31?1.:0.) : vec3(-1.)');
    shader.uniforms.campusCountenance={value:tension};
    shader.uniforms.campusProportions={value:size};
    shader.fragmentShader='uniform vec4 campusCountenance; uniform vec3 campusProportions;\n'+shader.fragmentShader
      .replace('#include <alphatest_fragment>',`
        float zone=campusLock.z;
        float lipFilm=0.;
        float skinFilm=0.;
        float skinRelief=0.;
        vec3 bounce=vec3(0.);
        if(zone>.5) {
          // Follow the authored sweep around each curl. Unresolved
          // streaks merge into the broader lock at full-body distance.
          float a=atan(campusLock.y,campusLock.x+.00001);
          float v=campusLock.z;
          float fibre=11.*a+.95*sin(6.*a+7.*v)+1.36*sin(18.*v+a);
          float detail=1.-smoothstep(.72,3.18,fwidth(fibre));
          float streak=.5+.5*cos(fibre);
          diffuseColor.rgb*=1.+detail*(.36*cos(fibre)+.23*streak*streak-.09);
        } else if(zone<-.75) {
          float v=campusLock.y;
          float edge=abs(campusLock.x-.5)*2.;
          // Dim the whites under the moving lid, keeping a warmer medial
          // corner and a narrow wet highlight above the lower rim.
          float cover=smoothstep(.31,.94,v);
          diffuseColor.rgb*=.79-.23*cover-.17*edge;
          float duct=smoothstep(.71,.96,edge);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.405,.164,.127),.72*duct);
        } else if(zone<-.1) {
          vec2 p=campusLock.xy;
          float u=(p.x-.5)*2.;
          float edge=smoothstep(.68,1.,abs(u));
          float band=(94.+17.*campusCountenance.w)*u+4.2*u*p.y+1.04*sin(41.*u);
          float fine=1.-smoothstep(.45,2.2,fwidth(band));
          float crease=pow(.5+.5*cos(band),5.);
          float contact=1.-smoothstep(0.,.245,p.y);
          diffuseColor.rgb*=vec3(1.04,.95,.96)*(.94+.09*p.y-.19*edge-.15*fine*crease-.38*contact);
          lipFilm=(zone<-.31?1.:.36)*exp(-21.*(p.y-.42)*(p.y-.42))*(1.-edge)*(.92-.3*fine*crease);
        } else if(zone>.35 && zone<.37) {
          float u=campusLock.x;
          float stroke=319.*u-10.*campusLock.y*(.55+.28*cos(6.*u))+sin(177.*u);
          float detail=1.-smoothstep(.7,3.,fwidth(stroke));
          diffuseColor.rgb*=1.11+detail*(.32*cos(stroke)+.16*cos(stroke*1.61));
        } else if(zone>.19&&zone<.21) {
          vec2 cm=12.*campusLock.xy;
          vec2 cheek=vec2((abs(cm.x)-4.2)*.69,(cm.y+2.01)*.81);
          float ridge=exp(-dot(cheek,cheek));
          vec2 bridge=cm*vec2(.74,.32)+vec2(0.,.76);
          skinFilm=.24*ridge+.58*exp(-dot(bridge,bridge));
          // Negative space inside the nostril follows each identity's
          // actual bridge drop and alar width. Keep it under the tip.
          float age=campusProportions.z;
          float noseY=cm.y+3.835+campusProportions.y;
          float sideX=abs(cm.x)/campusProportions.x;
          float dx=sideX-.979;
          float dy=noseY-.056+.59*dx*dx;
          float air=length(vec2(dx*2.16,dy*6.28));
          float border=clamp(fwidth(air),.12,.72);
          float hole=1.-smoothstep(.64-border*.51,1.+border*.41,air);
          float ala=exp(-pow(abs(air-1.41),2.)*5.3)*smoothstep(-.04,.14,dy);
          // Model the folded rim and curved wing in the skin rather
          // than painting a black ellipse on a smooth slope.
          float innerRim=exp(-5.4*(air-1.2)*(air-1.2));
          float grooveX=sideX-1.952+.52*(noseY-.41)*(noseY-.41);
          float groove=exp(-42.*grooveX*grooveX-2.8*(noseY-.46)*(noseY-.46));
          float phil=exp(-9.*cm.x*cm.x-3.*(cm.y+4.89)*(cm.y+4.89));
          float flare=exp(-4.*(sideX-1.46)*(sideX-1.46)-2.*(noseY-.41)*(noseY-.41));
          skinRelief=.00019*innerRim-.00054*hole-.00031*groove+.00085*flare-.00036*phil;
          float sidewall=exp(-2.1*(sideX-1.14)*(sideX-1.14)-.38*(noseY-1.56)*(noseY-1.56));
          diffuseColor.rgb*=1.+.074*ala-.155*groove-.125*sidewall-.094*phil;
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.16,.098,.094),hole);
          float underNose=exp(-noseY*noseY*2.1-pow(abs(cm.x)*.54,2.));
          float underBrow=exp(-pow(abs(cm.y-.13),2.)*.84-pow(abs(abs(cm.x)-3.)*.6,2.));
          bounce=diffuseColor.rgb*(.155*underNose+.045*underBrow)*vec3(.93,.8,.72);
          float side=smoothstep(0.,1.,abs(cm.x)*.29);
          // Smile folds gather from the nostril towards the mouth. The
          // outer lid wrinkles briefly through a blink or a broad smile.
          float grin=clamp(campusCountenance.x,0.,1.);
          float smile=abs(cm.x)-1.91*campusProportions.x+.39*(cm.y+3.81)-.11*grin;
          float dimple=exp(-19.*smile*smile-.56*pow(abs(cm.y+5.22),2.));
          float outer=abs(cm.x)-4.67;
          float crop=smoothstep(0.,.41,outer)*(1.-smoothstep(.53,1.39,outer));
          float crinkle=cm.y+.17+.27*outer;
          float fold=exp(-100.*crinkle*crinkle)+.64*exp(-117.*pow(abs(crinkle+.37),2.));
          float tension=age*.54+.46*grin+.26*campusCountenance.z;
          float brow=cm.y-3.27-.27*campusCountenance.y+.052*cm.x*cm.x;
          float crease=exp(-95.*brow*brow)+.59*exp(-61.*pow(abs(brow-.64),2.));
          diffuseColor.rgb*=1.-(.046+.084*age+.131*grin)*dimple-.183*crop*fold*tension
            -.113*crease*age*(1.-smoothstep(1.73,3.61,abs(cm.x)));
          float shade=exp(-pow(abs(cm.y+1.01-.118*(abs(cm.x)-3.)*(abs(cm.x)-3.)),2.)*7.);
          float socket=exp(-.66*(cm.y-.06)*(cm.y-.06)-.36*pow(abs(abs(cm.x)-3.1),2.));
          float cheekFlush=exp(-.38*(cm.y+2.76)*(cm.y+2.76)-.28*pow(abs(abs(cm.x)-4.3),2.));
          skinFilm+=.31*flare+.095*cheekFlush;
          diffuseColor.rgb*=vec3(1.,1.034,1.052)*(1.-.12*side*shade-.19*socket);
          diffuseColor.rgb*=1.+vec3(.095,-.086,-.093)*cheekFlush;
          skinRelief-=.00074*(.36+.47*age+.71*grin)*dimple+.00029*crop*fold*tension
            +.00021*crease*age*(1.-smoothstep(1.73,3.61,abs(cm.x)))+.00046*side*shade;
          skinRelief-=.00019*socket;
        }
        #include <alphatest_fragment>
      `)
      // Displace the surface normal in the posed tangent frame. Derivatives
      // of interpolated coordinates follow the angle of the turning head.
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        {
          vec2 slope=vec2(dFdx(skinRelief),dFdy(skinRelief));
          vec3 p=dFdx(-vViewPosition),q=dFdy(-vViewPosition);
          vec3 dx=cross(q,normal),dy=cross(normal,p);
          float det=dot(p,dx);
          if(zone>.19&&zone<.21&&abs(det)>1.e-14) {
            vec3 grad=(dx*slope.x+dy*slope.y)/det;
            normal=normalize(normal-grad*min(1.,.34/max(.001,length(grad))));
          }
        }
      `)
      .replace('#include <opaque_fragment>',`
        outgoingLight+=bounce;
        #if NUM_DIR_LIGHTS > 0
        // A small reflected key, broader on skin than on the lip.
        vec3 viewDir=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
        float facing=max(0.,dot(normal,normalize(viewDir+directionalLights[0].direction)));
        outgoingLight+=directionalLights[0].color*
          (.061*lipFilm*pow(facing,23.)+skinFilm*(.033*pow(facing,16.)+.018*pow(facing,67.)));
        #endif
        #include <opaque_fragment>
      `);
  };
  return tension;
}

// Sweep a fine fringe from the real moving lashes and brow. Read the
// post-pose surfaces to keep each root attached through a blink or smile.
export function filaments(actor,parts,eyes) {
  const {geometry}=actor.body, hair=[];
  const pigment=new T.Color(), color=geometry.attributes.color;
  const attributes=[];
  for(const eye of eyes) for(const brow of [false,true]) {
    const g=parts[eye+(brow?7:4)], count=brow?43:24;
    for(let i=0;i<count;i++) {
      const t=(i+.5)/count, u=brow?.041+.887*t:.14+.82*t;
      const row=u*(g.rows-1), a=Math.floor(row);
      const p=g.from/3+a*g.width, span=sin(PI*u)**.55;
      const r=brow?.00024:.00031;
      const len=brow?.0034:.0041;
      hair.push({brow,u,p,width:g.width,f:row-a,
        length:len*span*(1+.17*cos(i*7.1)),rad:r*span});
      pigment.fromBufferAttribute(color,p).multiplyScalar(brow?.71+.41*sin(i*1.91):.38);
      for(let k=0;k<9;k++) attributes.push(pigment.r,pigment.g,pigment.b);
    }
  }
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(attributes.length),3);
  geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',new T.Float32BufferAttribute(attributes,3));
  // The shaft is narrower than the key light. Use its own pigment so a
  // highlight cannot turn a single subpixel lash white in profile.
  const fringe=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  fringe.name='Lashes and brow fibres';
  fringe.frustumCulled=false;
  actor.body.add(fringe);
  const v=geometry.attributes.position;
  const root=new T.Vector3(),tip=new T.Vector3(),middle=new T.Vector3();
  const a=new T.Vector3(),b=new T.Vector3(),across=new T.Vector3();
  const forward=new T.Vector3(),up=new T.Vector3(),edge=new T.Vector3();
  const centre=(p,r,out)=>{
    out.set(0,0,0);
    for(let j=p;j<p+r;j++)out.add(a.fromBufferAttribute(v,j));
    return out.multiplyScalar(1/r);
  };
  return ()=>{
    const face=parts[0], band=(face.from/3)+face.width*Math.floor(face.rows/2);
    const ear=band+face.width/4;
    a.fromBufferAttribute(v,ear);
    across.fromBufferAttribute(v,ear+face.width/2).sub(a).normalize();
    up.fromBufferAttribute(v,ear+6*face.width).sub(a);
    forward.crossVectors(across,up).normalize();
    up.crossVectors(forward,across);
    let n=0;
    const emit=(v,d)=>pos.setXYZ(n++,v.x+d*edge.x,v.y+d*edge.y,v.z+d*edge.z);
    for(const {p,width,f,length,rad,brow,u} of hair) {
      centre(p,width,root);
      centre(p+width,width,b);
      edge.subVectors(b,root).normalize();
      root.lerp(b,f);
      if(brow) {
        const alt=sin(351*u);
        // Rise at the inner end, flatten toward the outside.
        const arch=(1-u)*.69+.12*alt;
        root.addScaledVector(up,(-.00065+.00093*alt)*sin(PI*u));
        let depth=0;
        for(let j=0;j<width;j++) {
          a.fromBufferAttribute(v,p+j).lerp(b.fromBufferAttribute(v,p+width+j),f);
          depth=max(depth,a.sub(root).dot(forward));
        }
        root.addScaledVector(forward,depth*.92);
        middle.copy(root).addScaledVector(edge,length*.39).addScaledVector(up,length*.61*arch)
          .addScaledVector(forward,.00043);
        tip.copy(root).addScaledVector(edge,length).addScaledVector(up,length*arch);
        edge.copy(up);
      } else {
        root.addScaledVector(forward,.00036);
        middle.copy(root).addScaledVector(forward,length*.53).addScaledVector(edge,length*.22);
        tip.copy(root).addScaledVector(forward,length*.89).addScaledVector(edge,length*.46)
          .addScaledVector(up,length*.38);
      }
      emit(root,-rad);emit(root,rad);emit(middle,rad*.68);
      emit(root,-rad);emit(middle,rad*.68);emit(middle,-rad*.68);
      emit(middle,-rad*.68);emit(middle,rad*.68);emit(tip,0);
    }
    pos.needsUpdate=true;
  };
}
