import {roots,backLocks} from './hair-roots.js';
import {applyHatHair} from './hat-hair.js';
import {hairTier} from './hair-fibre.js';
// Both campus editions have the same high-resolution facial patches. These
// edits happen before skinning in the selected studio copy's own cm frame.
import {ears} from './campus-ear.js';
import {flexNape,trimNape} from './nape.js';
import {articulation} from './campus-speech.js';
import {cartilage,movingNormals} from './campus-relief.js';
import {groom} from './campus-groom.js';
import {comb} from './campus-comb.js';
import {sculpt,mouth,lidSkin} from './campus-countenance.js';
import * as T from 'three';
import {lowerTravel,lidArc} from './orbital-motion.js';
import {easeJaw} from './jaw-contour.js';
import {looseHair} from './campus-locks.js';
import {contours,finish,filaments,lowerCheek} from './campus-features.js';
import {cup} from './campus-conversation.js';
import {blinkAmount,saccade} from './campus-life.js';

const {abs,sin,cos,exp,min,max,PI}=Math;
const bell=x=>exp(-x*x);
const clamp=(x,a,b)=>min(b,max(a,x));
function ease(x) {
  const a=clamp(x,0,1);
  return a*a*(3-2*a);
}

// Decode the private rows of the tour mesh from its triangle strips. The
// number of piercings, stray locks and facial hair patches varies by actor.
function patches(m,name='Portrait') {
  const I=m.indices, face=m.groups.find(g=>g.name===name), out=[];
  for(let j=face.start;j<face.end;) {
    const first=I[j], width=max(I[j+1],I[j+2])-first;
    const wrap=I[j+(width-1)*6]===first+width-1;
    const step=(wrap?width:width-1)*6;
    if(step<=0) throw Error('Invalid portrait strip');
    let rows=1;
    do {j+=step;rows++;} while(j<face.end&&I[j]===first+width*(rows-1));
    out.push({from:3*first,to:3*(first+width*rows),width,rows});
  }
  return out;
}

// Soften the sharp tip and the step under the lower lip in the authored
// profile. Work in the identity's unscaled facial coordinates so the
// nostrils, lips and facial hair all follow the underlying skin.
function profile({V,N,head,man,spec},base,end) {
  const {width,length,drop,bridge,nose,bulb,chin}=spec.identity;
  // The rings under the cheekbone also form the back of the skull.
  // Let the jaw climb towards the ear instead of carrying the full
  // cheek contour straight back into the neck. Work in cm, keeping
  // the cheekbones, chin, lip corners and brow in their own frames.
  const breadth=ease((spec.identity.jaw-.92)/.18);
  for(let i=base.from;i<end;i+=3) {
    const z=V[i+2];
    const x=V[i]/width, y=(V[i+1]-head)/(V[i+1]<head?length:1);
    const jaw=bell((y+8.46)/2.71)*ease((abs(x)-2)/3);
    V[i]*=1-.059*jaw;
    if(y< -2.57) {
      const rear=ease((3.85-z)/10.52);
      const under=ease((-y-2.82)/6.74);
      const side=ease((abs(x)-3.35)/2.54)*ease((5.99-z)/3.48);
      const arc=bell((y+6.88)/3.06)*ease((-y-2.57)/2.74);
      V[i]-=Math.sign(x)*width*side*arc*(.128+.277*breadth);
      V[i+1]+=length*rear*under*1.28;
      V[i+2]+=rear*under*.86;
    }
    if(z<=.3) continue;
    const gate=ease((z-.3)/4);
    const tip=bell(x/(1.14*bulb))*bell((y+3.1+drop)/.85);
    const root=bell(x/1.16)*bell((y+1.31)/2.16);
    const fold=bell(x/2.64)*bell((y+7.91)/.68);
    const point=bell(x/3.43)*bell((y+9.64)/1.38);
    const columella=bell(x/.6)*bell((y+3.89+drop)/.63);
    V[i+2]+=gate*(.18*columella+.31*fold-(.22+.46*chin)*point-
      (man?.64:.57)*nose*tip-(man?.54:.31)*bridge*root);
  }
  easeJaw(V,base,end);
  // Rebuild the surface normals on the wrapped facial grid. The features
  // are separate meshes and retain their own surfaces.
  const {from,to,width:w}=base;
  const d=3*w,dx=new T.Vector3(),dy=new T.Vector3(),q=new T.Vector3();
  for(let i=from+d;i<to-d;i+=3) {
    const u=(i-from)%d;
    dx.fromArray(V,i+(u===d-3?3-d:3)).sub(q.fromArray(V,i+(u?-3:d-3)));
    dy.fromArray(V,i+d).sub(q.fromArray(V,i-d));
    dx.cross(dy).normalize().toArray(N,i);
  }
}

function eyelids(parts,index,rest,V) {
  const eye=parts[index], glint=parts[index+1];
  // A fixed white bead on the exported eye cannot follow the cornea.
  // Recess it and use a reflection inside the visible eye surface instead.
  for(let i=glint.from;i<glint.to;i+=3) V[i+2]-=1.42;
  const columns=[];
  for(let col=0;col<eye.width;col++) {
    const first=eye.from+col*3, last=first+3*eye.width*(eye.rows-1);
    columns.push([first,rest[last+1]-rest[first+1],lidArc(col/(eye.width-1))]);
  }
  // Retain the upper lash. Hide the four legacy wire outlines behind the
  // skin bands, which now join the changing opening to the cheek and brow.
  const rims=[];
  for(let j=2;j<=6;j++) {
    const {from,to,width,rows}=parts[index+j];
    if(j!==4) {
      for(let i=from;i<to;i+=3)V[i+2]-=1.25;
      continue;
    }
    for(let i=from;i<to;i+=3) {
      const u=Math.floor((i-from)/(3*width))/(rows-1);
      const span=columns[Math.round(u*(eye.width-1))][1];
      rims.push([i,span,rest[i+2]-.139*sin(u*PI),lidArc(u)]);
    }
  }
  return (blink,squint,smileClose)=>{
    const close=blink+(1-blink)*clamp(squint,0,.81);
    const bottom=lowerTravel(close,smileClose,blink,.22);
    for(const [first,span,arc] of columns) {
      for(let j=0;j<eye.rows;j++) {
        const i=first+j*3*eye.width;
        const v=j/(eye.rows-1);
        const h=bottom+v*(1-close);
        const u=h*(eye.rows-1), row=min(Math.floor(u),eye.rows-2);
        const a=first+row*3*eye.width, b=a+3*eye.width;
        V[i]=rest[a]+(u-row)*(rest[b]-rest[a]);
        V[i+1]=rest[first+1]+h*span+arc*(1-close);
        // Project the changing aperture onto the bulge of the eye. The
        // pupil's coordinates stay spherical as the lids cover it.
        V[i+2]=rest[a+2]+(u-row)*(rest[b+2]-rest[a+2])-.026*blink*blink;
      }
    }
    for(const [i,span,z,arc] of rims) {
      V[i+1]=rest[i+1]-span*(close-bottom)+arc*(1-close);
      V[i+2]=z+.031*close*span;
    }
  };
}

// Trace each lock along its authored tube. A periodic phase around the
// section avoids pinching stripes where the first and last ring meet.
function hairAndEyes(m,actor,eyes,locksAndBeard) {
  const geometry=actor.body.geometry;
  const locks=new T.BufferAttribute(new Int16Array(m.V.length),3,true);
  const axis=new T.BufferAttribute(new Int8Array(m.V.length),3,true);
  const basis=new T.Matrix3();
  const d=new T.Vector3(),p=new T.Vector3();
  for(const eye of eyes) {
    for(let i=eye.from;i<eye.to;i+=3) {
      const j=(i-eye.from)/3;
      locks.setXYZ(i/3,j%eye.width/(eye.width-1),Math.floor(j/eye.width)/(eye.rows-1),-1);
    }
  }
  for(const [k,g] of locksAndBeard.entries()){
    const rgb=m.colors, a=g.from;
    const swatch=(rgb[a]<<16)|(rgb[a+1]<<8)|rgb[a+2];
    if(swatch===m.spec.scarf||swatch===m.spec.leather) continue;
    if (!g.beard && g.width<=11 && g.rows>=9) {
      // Fair successive hair rings along the strand, keeping the part
      // and the ends fixed. Preserve the thickness of each section.
      const step=g.width*3;
      for (let pass=0;pass<2;pass++) {
        const centers=[];
        for(let i=g.from;i<g.to;i+=step) {
          const center=new T.Vector3();
          for(let j=i;j<i+step;j+=3) center.add(p.fromArray(m.V,j));
          centers.push(center.divideScalar(g.width));
        }
        for(let j=1;j<g.rows-1;j++) {
          // Keep fitted sides and the nape against the scalp. Most of
          // the visible angular breaks are in the swept fringe.
          const fringe=ease((centers[j].z-2)/5);
          if(!fringe) continue;
          d.lerpVectors(centers[j-1],centers[j+1],.5).sub(centers[j]).multiplyScalar(.54*fringe).clampLength(0,.22);
          const row=g.from+step*j;
          for(let i=row;i<row+step;i+=3) p.fromArray(m.V,i).add(d).toArray(m.V,i);
        }
      }
    }
    for(let i=g.from;i<g.to;i+=3){
      const j=(i-g.from)/3;
      const u=(g.width===49?8:2)*PI*(j%g.width)/g.width;
      const v=Math.floor(j/g.width)/(g.rows-1);
      locks.setXYZ(i/3,cos(u+k*.716),sin(u+k*.716),.6+.4*v);
      const step=3*g.width;
      d.fromArray(m.V,i+step<g.to?i+step:i).sub(p.fromArray(m.V,i-step>=g.from?i-step:i)).normalize();
      axis.setXYZ(i/3,d.x,d.y,d.z);
    }
  }
  geometry.setAttribute('locks',locks);
  geometry.setAttribute('shaft',axis);
  const material=actor.body.material, source=material.onBeforeCompile;
  const original=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>original+'-portrait-5';
  material.onBeforeCompile=(shader,renderer)=>{
    source(shader,renderer);
    // cloth.z selects skin (-1) or iris (-2). On a silhouette an MSAA
    // pixel centre can lie outside the covered triangle, extrapolating
    // a skin boundary into the iris shader. Sample inside the coverage.
    for(const stage of ['vertexShader','fragmentShader']) {
      shader[stage]=shader[stage].replace('varying vec4 cloth;', 'centroid varying vec4 cloth;')
        .replace('varying vec3 trim;', 'centroid varying vec3 trim;');
    }
    shader.uniforms.hairBasis={value:basis};
    shader.vertexShader='attribute vec3 locks,shaft; centroid varying vec3 campusLock,fiberAxis; uniform mat3 hairBasis;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', `
        #include <begin_vertex>
        campusLock=locks;
        // The eyes and hair occupy disjoint patches. Use the same head
        // matrix for a corneal normal, centred on each animated pupil.
        vec3 localAxis=shaft;
        if(locks.z<-.5) {
          vec2 iris=stitch.xy*.0001;
          localAxis=vec3(iris,sqrt(max(.11,.95-dot(iris,iris))));
        }
        fiberAxis=normalMatrix*hairBasis*localAxis;
      `
    );
    shader.fragmentShader='#define LAB_CAMPUS_HAIR\ncentroid varying vec3 campusLock,fiberAxis;\n'+shader.fragmentShader
      .replace('#include <alphatest_fragment>',`
        if(campusLock.z<-.5) {
          // Curved limbus, radial striae and a warmer collarette
          // surrounding the pupil. Filter the smallest details by size.
          vec2 iris=cloth.xy*1.48;
          float r=length(iris),theta=atan(iris.y,iris.x+.00001);
          float aa=clamp(.64*fwidth(r),.007,.17);
          float rays=theta*39.+sin(11.*theta)+.72*sin(r*21.);
          float grain=sin(rays)+.59*cos(2.153*rays+1.3*sin(41.*theta));
          float fibres=grain*(1.-smoothstep(.012,.069,aa));
          float irisRim=smoothstep(.47-aa,.59+aa,r);
          float stroma=smoothstep(.239-aa,.246+aa,r);
          float shade=.79+.89*(1.-smoothstep(-.42,.37,iris.y));
          vec3 colour=pow(trim,vec3(2.2))*(shade+.218*fibres);
          colour+=vec3(.102,.039,.008)*exp(-158.*pow(abs(r-.296-.018*fibres),2.));
          colour=mix(colour,vec3(.014,.013,.014),.92*irisRim);
          colour=mix(vec3(.0031,.0023,.0026),colour,stroma);
          float u=campusLock.x, v=campusLock.y;
          float corner=smoothstep(.21,.5,abs(u-.5));
          float lid=smoothstep(.53,.98,v);
          vec3 sclera=mix(vec3(.62,.568,.511),vec3(.32,.146,.117),.68*corner);
          diffuseColor.rgb=mix(colour,sclera,smoothstep(.579-aa,.587+aa,r))*(1.-.36*lid);
        }
        if(campusLock.z>.5) {
          float v=(campusLock.z-.6)*2.5;
          float x=atan(campusLock.y,campusLock.x+.00001)+.06*sin(8.*v);
          float aa=fwidth(x);
          float wisps=.42*sin(21.*x+2.*sin(7.*x)+1.3*sin(15.*v))*(1.-smoothstep(.06,.22,aa));
          float ribbon=.36*cos(9.*x+sin(9.*v))*(1.-smoothstep(.1,.38,aa));
          float thread=52.*x+3.*sin(13.*v+x)+1.1*cos(9.*x+12.*v);
          float fine=(.40*sin(thread)+.18*cos(1.67*thread+v))*(1.-smoothstep(.55,3.4,fwidth(thread)));
          float shaft=smoothstep(0.,.31,v)*smoothstep(0.,.17,1.-v);
          // The three strand bands can all reach their trough at once.
          // Keep some pigment even in the darkest groove.
          diffuseColor.rgb*=max(.09,.58+.46*shaft+wisps+ribbon+fine);
        }
        #include <alphatest_fragment>
      `)
      .replace('#include <opaque_fragment>',`
        if(cloth.z < -1.5) {
          float edge=1.-smoothstep(.18,.81,length(cloth.xy*1.48));
          float aa=clamp(length(fwidth(cloth.xy)),.01,.45);
          float wet=1.-smoothstep(.009,.069+aa*.12,abs(campusLock.y-.094));
          float bleed=1.-smoothstep(.13,.47,abs(campusLock.x-.5));
          outgoingLight+=vec3(.045,.056,.067)*wet*bleed;
          #if NUM_DIR_LIGHTS > 0
            vec3 lens=normalize(fiberAxis);
            vec3 h=normalize(normalize(vViewPosition)+.61*directionalLights[0].direction);
            float d=max(0.,1.-dot(lens,h));
            float glint=exp(-d/(.00234+aa*aa*.29))+.094*exp(-62.*d);
            // A broad studio fill just above the viewer reflects at a
            // second, cooler point and leaves the pupil as the head turns.
            vec3 card=normalize(normalize(vViewPosition)+vec3(-.148,.139,0.));
            float fill=exp(-max(0.,1.-dot(card,lens))/(.00175+aa*aa*.24));
            vec3 sparkle=.51*directionalLights[0].color*glint+vec3(.53,.62,.71)*fill;
            outgoingLight+=sparkle*edge*(1.-smoothstep(.12,.36,aa));
          #endif
        }
        if(campusLock.z>.5) {
          vec3 tangent=fiberAxis;
          tangent/=max(length(tangent),.0000001);
          vec3 halfDir=normalize(normalize(vViewPosition)+vec3(-.47,.75,.47));
          float tilt=abs(dot(halfDir,tangent));
          float edge=clamp(dot(normal,halfDir),0.,1.);
          outgoingLight+=diffuseColor.rgb*.18*edge*exp(-24.*tilt*tilt);
        }
        #include <opaque_fragment>
      `);
  };
  return basis;
}

function follow(actor,eyes,base,m,locks,id) {
  const {stitch}=actor.body.geometry.attributes;
  stitch.setUsage(T.DynamicDrawUsage);
  const basis=hairAndEyes(m,actor,eyes,locks);
  const p=actor.rig.positions;
  const left=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),forward=new T.Vector3();
  const mid=new T.Vector3(),view=new T.Vector3(),point=new T.Vector3();
  const eyeCenter=eye=>eye.from+3*(Math.floor(eye.rows/2)*eye.width+Math.floor(eye.width/2));
  const a=eyeCenter(eyes[0]), b=eyeCenter(eyes[1]);
  const span=(m.V[b]-m.V[a])*.005;
  // Obtain the pose from a triangle on the rigid skull. The temple line
  // leans differently on each head, so undo its bind orientation before
  // evaluating gaze. This also keeps the hair highlight stable in a blink.
  const ring=base.from+3*base.width*Math.floor(base.rows/2);
  const side=ring+3*base.width/4;
  function headFrame(array,matrix) {
    point.fromArray(array,side);
    right.fromArray(array,side+3*base.width/2).sub(point).normalize();
    up.fromArray(array,side+18*base.width).sub(point);
    forward.crossVectors(right,up).normalize();
    up.crossVectors(forward,right);
    return matrix.set(right.x,up.x,forward.x,right.y,up.y,forward.y,right.z,up.z,forward.z);
  }
  const bind=headFrame(m.V,new T.Matrix3()).transpose();
  // Resolve only the pupils again when the other head has settled.
  // The target is the actual centre of the partner's eye aperture and
  // shifts to the drink surface during the conversational pause.
  let time,scan,glance;
  const paired=actor.spec.seated;
  const drink=new T.Vector3(0,.829,cup);
  if(paired) actor.body.userData.sight={mid,aim(point){
    view.copy(point).lerp(drink,glance).sub(mid);
    project();
  }};
  function project(attention){
    const fixation=attention?.ray;
    stitch.clearUpdateRanges();
    const horizontal=view.dot(right), vertical=view.dot(up), depth=max(.12,view.dot(forward));
    // A pair of short gaze shifts, including the return to fixation.
    const idle=saccade(time,id,paired?.028:.046);
    const hold=fixation ? 1 : 0;
    const flick=fixation ? .006*sin(6.12*time)+.35*idle.x : paired ? idle.x+.004*sin(4*time) : idle.x+scan*(1-hold);
    for(const [k,eye] of eyes.entries()) {
      const x=fixation ? clamp((fixation.x+(k?-span:span))/fixation.z,-.37,.37)+flick
        : clamp((horizontal+(k?-.031:.031))/depth,-.305,.305)+flick;
      const y=fixation ? clamp(fixation.y/fixation.z,-.365,.29)+.004*sin(5.09*time)+.3*idle.y
        : paired ? clamp(vertical/depth,-.374,.24)+idle.y : clamp(vertical/depth,-.26,.23)+idle.y;
      const cx=.5*(actor.spec.man?3.1:2.99)*actor.spec.identity.eyeWidth;
      const first=eye.from;
      for(let i=first;i<eye.to;i+=3) {
        const u=(i-first)/3%eye.width/(eye.width-1);
        const row=i/3*4;
        stitch.array[row]=Math.round(((2*u-1)*(k?cx:-cx)-x)*10000);
        stitch.array[row+1]=Math.round((m.V[i+1]-m.head-.046-y)*10000);
      }
      stitch.addUpdateRange(4*first/3,4*(eye.to-first)/3);
    }
    stitch.needsUpdate=true;
  }
  return (clock,target,reading,cupLook,fixation)=>{
    time=clock;scan=reading;glance=cupLook;
    left.fromArray(p,a);
    right.fromArray(p,b);
    mid.lerpVectors(left,right,.5);
    headFrame(p,basis).multiply(bind);
    basis.extractBasis(right,up,forward);
    const offset=actor.spec.seated ? .27 : 0;
    if(target) view.set(target[0],target[1]-offset,target[2]).sub(mid);
    else view.copy(forward).multiplyScalar(2);
    if(fixation?.printedPoint) {
      // Track the ink on the posed guide, after the arm swing, weight
      // transfer and head turn. Resolve the near point in the eye frame.
      point.copy(fixation.printedPoint()).sub(mid);
      view.set(point.dot(right),point.dot(up),point.dot(forward));
      fixation.ray.lerp(view,fixation.studyArt);
    }
    if(!paired) project(fixation);
  };
}

export function expression(m,actor,id) {
  const {V,N,head,spec}=m;
  const parts=patches(m);
  const indices=m.eyes.map(([from])=>parts.findIndex(p=>p.from===from));
  const eyes=indices.map(i=>parts[i]);
  const lower=parts[indices[1]+9], upper=parts[indices[1]+10];
  const seam=parts[indices[1]+11];
  contours(m,actor,parts,indices);
  sculpt(m,actor,parts,indices);
  cartilage(m,parts.at(-1).to);
  profile(m,parts[0],parts.at(-1).to);
  trimNape(m);
  const locks=patches(m,'Hair');
  const earpieces=ears(m,actor,parts,indices,locks);
  // Beard curls and moustaches are part of the portrait group. They use
  // the hair response and follow their own jaw rather than the static cap.
  if(m.man)for(const patch of parts.slice(indices[1]+12)) {
    const {width,rows}=patch;
    if((width===4&&(rows===9||rows===12))||(width===8&&rows===14)||(width===49&&rows===15)) {
      locks.push({...patch,beard:true});
    }
  }
  const cut=groom(m,actor,locks);
  if(spec.hat) {
    const hair=m.groups.find(g=>g.name==='Hair');
    const hat=m.groups.find(g=>/^(Work cap|Sun hat|Newsboy cap)$/.test(g.name))||actor.hat;
    applyHatHair(m,{hair,hat,tier:hairTier(),host:actor});
    const ink=actor.body.geometry.attributes.color;
    roots(ink,ink,hair.from/3+108,108,i=>[V[3*i],V[3*i+1]-head,V[3*i+2]+1.9],0,parts[0].to/3,-2.6,100);
    if(spec.hat==="straw"||spec.hat==="toque"){
      // Follow the actual mouth of each straw hat, including the
      // shallower Academy ripples. The toque has a tilted flat band.
      const hem=a=>{
        if(hat.isMesh)return head*.01+.024-.004*Math.sin(a);
        const n=Math.max(m.indices[hat.start+1],m.indices[hat.start+2])-hat.from/3;
        const column=Math.round(n*(.5-a/(2*PI)));
        return .01*V[hat.from+column*3+1]-.008;
      };
      backLocks(actor.body.getObjectByName('Ear folds'),ink,hair.from/3+108,.085,.11,-.019,hem,.061);
    }
  }
  const hair=looseHair(m,actor,id);
  const rest=V.slice(0,parts.at(-1).to);
  const lids=indices.map(i=>eyelids(parts,i,rest,V));
  // Disable the source's whole-eye scale blink on this copy alone.
  m.eyes=[[0,0],[0,0]];
  const gaze=follow(actor,eyes,parts[0],m,locks,id);
  const tension=finish(actor,parts,indices);
  const fringe=filaments(actor,parts,indices);
  const strands=comb(actor,locks,m,cut);
  const nape=flexNape(actor.body,m);
  const lining=mouth(actor,lower,upper);
  const cover=lidSkin(m,actor,parts[0],eyes,true,{socket:true});
  const controls=[];
  const {color}=actor.body.geometry.attributes;
  const {length,width,blink,smile,mouth:breadth}=spec.identity;
  const normals=movingNormals(actor,m,parts[0]);
  const lidsSkin=[];
  // When the upper lid comes down, let the orbital tissue cover the
  // corneal dome instead of leaving a hollow between the two lash lines.
  for(const eye of eyes) {
    const cx=rest[eye.from+3*Math.floor(eye.width/2)];
    for(let i=parts[0].from;i<parts[0].to;i+=3) {
      const x=V[i]-cx, y=V[i+1]-head;
      if(V[i+2]<3 || abs(x)>2.5 || abs(y)>2) continue;
      const height=.115*bell(x/1.13)*bell((y-.06)/.76);
      lidsSkin.push([i,height]);
    }
  }
  const half=(m.man?2.435:2.56)*width*breadth;
  for(let i=0;i<rest.length;i+=3) {
    // The scaled ends of the lash and brow tubes contain zero-length
    // normals on some exported faces, producing black triangular specks.
    if(N[i]**2+N[i+1]**2+N[i+2]**2<.01) N[i+2]=1;
    if (V[i+2]<=0 || eyes.some((eye,k)=>i>=eye.from&&i<parts[indices[k]+6].to)) continue;
    const x=V[i], h=(V[i+1]-head)/(V[i+1]<head?length:1), a=abs(x);
    // The hinge turns the underside of the chin as well. Cutting the
    // opening off at the edge of the face folded a row of triangles
    // under the jaw on open vowels. Let the movement die out at the ear.
    const hinge=ease((-h-5.9)/1.5)*ease((6.2-a)/2.8)*ease(V[i+2]/3.31);
    if(V[i+2]<3.31) {
      if(hinge>.002) controls.push([i,x,V[i+1],V[i+2],0,0,0,0,hinge,0]);
      continue;
    }
    const corner=bell((a-half)/1.34)*bell((h+6.12-smile)/1.17);
    const cheek=bell((a-4)/1.81)*bell((h+3.06)/1.72)*ease((V[i+2]-3.31)/1.28);
    const brow=h>.72 ? bell((h-1.87)/.95)*bell((a-2.65)/2.4):0;
    const lip=bell((h+6.33)/.97)*bell(x/half);
    const low=i>=lower.from&&i<lower.to;
    const high=i>=upper.from&&i<upper.to;
    const edge=i>=seam.from&&i<seam.to;
    const shape=max(0,1-(x/half)**2);
    const jaw=low ? shape : high||edge ? -.162*shape : hinge;
    // Lower cheeks follow the nearby mouth corner and jaw.
    // Use the same local field for skin, whiskers and freckles. Fade
    // before the side of the head so a turn never reveals a hard edge.
    const pad=lowerCheek(a/width,h,half/width)*bell((a/width-4.35)/1.83)*
      bell((h+5.36)/1.82)*ease((V[i+2]-3.31)/1.87);
    if(corner+cheek+brow+lip+abs(jaw)+pad>.002) {
      // Reduce permanently raised corners and the sharp centre notch of
      // the bind smile. Drive the cheek lift from the performance instead.
      const soften=.44*smile*corner-.052*lip*bell(x/.97);
      controls.push([i,x,V[i+1]-soften,V[i+2],corner,cheek,brow,lip,jaw,pad]);
      color.array[i+1]*=1-.018*cheek;
      color.array[i+2]*=1-.012*cheek;
    }
  }
  color.needsUpdate=true;
  let clock,look,pageScan,cupLook,focus;
  actor.afterPose=()=>{
    gaze(clock,look,pageScan,cupLook,focus);
    normals();nape();lining();cover();earpieces();
    cut.fall();fringe();strands?.();
    actor.printPage?.();
  };
  return (time,cue,target,reading,attention)=>{
    focus=attention;
    clock=time+id*2.191;
    look=target;
    cupLook=cue.glance;
    pageScan=reading*(.17*sin(4.05*clock)-.08);
    const {voice,listen,emphasis}=cue;
    const shutAmount=blinkAmount(time,id,blink);
    const shut=shutAmount+(1-shutAmount)*(attention?.closeEyes??0);
    const fold=shut*shut;
    // The upper lids ease down with a lowered gaze. A listener's smile
    // tightens the eyes briefly at the crest of a nod.
    const reaction=cue.nod||0, reply=cue.echo||0;
    const intensity=attention?.focus ?? .042*voice+.056*reading+.15*(cupLook||0)+.065*reaction;
    const grin=attention?.grin ?? .154+.44*listen+.19*voice+.116*sin(clock*.79)+.092*reaction;
    const accent=attention?.accent ?? .19*emphasis+.14*listen+.055*sin(clock*1.6)+.19*reply-.09*reaction;
    const {opening,round,spread}=articulation(time,id,voice,attention);
    const pleasure=grin*(.83+.17*sin(clock*1.66));
    const side=.024*sin(.8*clock)+.026*accent;
    tension.set(pleasure,accent,shut,round);
    // Follow a downward work target without changing its gaze solution.
    // Back off when the actor is already deliberately narrowing the eyes.
    const down=attention?.printedPoint&&Number.isFinite(target?.[1]) ? ease((.01*head-target[1]-.096)/.42) : 0;
    const focusLids=.126*down*(1-ease((intensity-.13)/.17));
    const smileClose=.105*pleasure;
    for(const [k,blinkEye] of lids.entries()) blinkEye(shut,smileClose+intensity+focusLids+(k?side:-side),smileClose);
    hair?.(time);
    // The mouth opening lengthens the cheek. Rounded sounds pull in
    // the sides, while a smile rolls the pad up and slightly back.
    const draw=.067*opening+.22*round;
    const rise=.16*pleasure-.14*opening+.36*spread;
    const recess=.076*pleasure+.123*opening+.27*round;
    for(const [i,x,y,z,corner,cheek,brow,lip,jaw,pad] of controls) {
      const lift=grin+side*Math.sign(x);
      V[i]=x*(1+.067*corner*lift+(spread-round)*lip-.012*cheek*pleasure)-Math.sign(x)*pad*draw;
      V[i+1]=y+.347*corner*lift+.223*cheek*pleasure-corner*(.137*voice-.64*spread)+accent*brow*(x>0?.79:1)-opening*jaw+rise*pad;
      V[i+2]=z+.172*cheek*pleasure+.83*round*lip-(.087+.048*opening*voice)*max(0,jaw)*opening-.083*corner*lift-recess*pad;
    }
    for(const [i,height] of lidsSkin) V[i+2]=rest[i+2]+height*fold;
  };
}
