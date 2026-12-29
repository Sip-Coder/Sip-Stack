// Both campus editions have the same high-resolution facial patches. These
// edits happen before skinning in the selected studio copy's own cm frame.
import * as T from 'three';
import {looseHair} from './campus-locks.js';
import {contours,finish,filaments} from './campus-features.js';
import {cup} from './campus-conversation.js';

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
  for(let i=base.from;i<end;i+=3) {
    const z=V[i+2];
    const x=V[i]/width, y=(V[i+1]-head)/(V[i+1]<head?length:1);
    const jaw=bell((y+8.46)/2.71)*ease((abs(x)-2)/3);
    V[i]*=1-.059*jaw;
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
    columns.push([first,rest[last+1]-rest[first+1]]);
  }
  // Each rim controls a lash, a roll of skin and, above, the lid crease.
  const rims=[];
  for(let j=2;j<=6;j++) {
    const {from,to,width,rows}=parts[index+j];
    for(let i=from;i<to;i+=3) {
      const u=Math.floor((i-from)/(3*width))/(rows-1);
      const span=columns[Math.round(u*(eye.width-1))][1];
      rims.push([i,j>=4?-.78:.22,span,j===6?.26:j===5?.77:1]);
    }
  }
  return (blink,squint)=>{
    const close=blink+(1-blink)*squint;
    for(const [first,span] of columns) {
      for(let j=0;j<eye.rows;j++) {
        const i=first+j*3*eye.width;
        const v=j/(eye.rows-1);
        const h=v+(.22-v)*close;
        const u=h*(eye.rows-1), row=min(Math.floor(u),eye.rows-2);
        const a=first+row*3*eye.width, b=a+3*eye.width;
        V[i]=rest[a]+(u-row)*(rest[b]-rest[a]);
        V[i+1]=rest[first+1]+h*span;
        // Project the changing aperture onto the bulge of the eye. The
        // pupil's coordinates stay spherical as the lids cover it.
        V[i+2]=rest[a+2]+(u-row)*(rest[b+2]-rest[a+2])-.15*blink*blink;
      }
    }
    for(const [i,side,span,weight] of rims) {
      V[i+1]=rest[i+1]+side*span*weight*close;
      V[i+2]=rest[i+2]+.024*close*span;
    }
  };
}

// The lip surfaces close along the same edge in the source. Follow both
// posed edges with a recessed oral cavity and a narrow band of upper teeth.
// Its vertices are sampled AFTER the head, spine and seat transforms.
function mouth(actor,lower,upper) {
  const width=lower.width, rows=5;
  const geo=new T.BufferGeometry(), triangles=[];
  const p=new T.BufferAttribute(new Float32Array(3*width*rows),3);
  const color=new T.BufferAttribute(new Float32Array(3*width*rows),3);
  for(let j=0;j<rows;j++) for(let i=0;i<width;i++) {
    const v=j*width+i, u=i/(width-1);
    const enamel=Math.pow(sin(PI*u),1.86)*(.37+.105*cos(23*PI*u));
    const c=j===1||j===2 ? enamel : 0;
    color.setXYZ(v,.046+c,.008+.86*c,.013+.67*c);
    if(j&&i) triangles.push(v-width-1,v-1,v,v-width-1,v,v-width);
  }
  geo.setAttribute('position',p.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',color);
  geo.setIndex(triangles);
  const cavity=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  cavity.name='Mouth lining';
  cavity.frustumCulled=false;
  actor.body.add(cavity);
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3();
  return ()=>{
    const {positions,normals}=actor.rig;
    for(let i=0;i<width;i++) {
      a.fromArray(positions,upper.from+i*3);
      b.fromArray(positions,lower.from+i*3);
      n.fromArray(normals,upper.from+i*3).normalize();
      const reveal=min(.34,.0019/max(.0001,a.distanceTo(b)));
      const weight=sin(PI*i/(width-1));
      for(let j=0;j<rows;j++) {
        const fraction=j===0?0:j===1?.079:j===2?reveal:j===3?reveal+.096:1;
        v.lerpVectors(a,b,fraction).addScaledVector(n,j===3?-.0006*weight:-.0002*weight);
        p.setXYZ(j*width+i,v.x,v.y,v.z);
      }
    }
    p.needsUpdate=true;
  };
}

// Trace each lock along its authored tube. A periodic phase around the
// section avoids pinching stripes where the first and last ring meet.
function hairAndEyes(m,actor,eyes) {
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
  for(const [k,g] of patches(m,'Hair').entries()){
    const rgb=m.colors, a=g.from;
    const swatch=(rgb[a]<<16)|(rgb[a+1]<<8)|rgb[a+2];
    if(swatch===m.spec.scarf||swatch===m.spec.leather) continue;
    if (g.width<=11 && g.rows>=9) {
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
      const u=2*PI*(j%g.width)/g.width;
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
  material.customProgramCacheKey=()=>original+'-portrait-3';
  material.onBeforeCompile=(shader,renderer)=>{
    source(shader,renderer);
    shader.uniforms.hairBasis={value:basis};
    shader.vertexShader='attribute vec3 locks,shaft; varying vec3 campusLock,fiberAxis; uniform mat3 hairBasis;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\ncampusLock=locks;fiberAxis=normalMatrix*hairBasis*shaft;'
    );
    shader.fragmentShader='#define LAB_CAMPUS_HAIR\nvarying vec3 campusLock,fiberAxis;\n'+shader.fragmentShader
      .replace('#include <alphatest_fragment>',`
        if(campusLock.z<-.5) {
          // Light falling under the brow and the wet edge of the lower lid.
          float u=campusLock.x, v=campusLock.y;
          float corner=smoothstep(.22,.5,abs(u-.5));
          diffuseColor.rgb*=1.-.32*corner-.25*smoothstep(.47,1.,v);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.087,.069),.42*corner);
        }
        if(campusLock.z>.5) {
          float v=(campusLock.z-.6)*2.5;
          float x=atan(campusLock.y,campusLock.x+.00001)+.06*sin(8.*v);
          float aa=fwidth(x);
          float wisps=.21*sin(21.*x+2.*sin(7.*x)+1.3*sin(15.*v))*(1.-smoothstep(.036,.144,aa));
          float ribbon=.116*cos(9.*x+sin(9.*v))*(1.-smoothstep(.058,.27,aa));
          float shaft=smoothstep(0.,.31,v)*smoothstep(0.,.17,1.-v);
          diffuseColor.rgb*=.75+.29*shaft+wisps+ribbon;
        }
        #include <alphatest_fragment>
      `)
      .replace('#include <opaque_fragment>',`
        if(cloth.z < -1.5) {
          vec2 delta=cloth.xy*1.48-vec2(-.16,.174);
          float aa=clamp(fwidth(delta.x)+fwidth(delta.y),.04,.58);
          float glint=1.-smoothstep(.036,.087+.24*aa,length(delta));
          float rim=1.-smoothstep(.02,.12,abs(campusLock.y-.12));
          outgoingLight+=vec3(.043,.047,.05)*rim;
          outgoingLight+=vec3(1.,.98,.93)*glint*(1.-smoothstep(.19,.58,aa));
        }
        if(campusLock.z>.5) {
          vec3 tangent=fiberAxis;
          tangent/=max(length(tangent),.0000001);
          vec3 halfDir=normalize(normalize(vViewPosition)+vec3(-.47,.75,.47));
          float tilt=abs(dot(halfDir,tangent));
          float edge=clamp(dot(normal,halfDir),0.,1.);
          outgoingLight+=vec3(.056,.046,.038)*edge*exp(-17.*tilt*tilt);
        }
        #include <opaque_fragment>
      `);
  };
  return basis;
}

function follow(actor,eyes,base,m) {
  const {stitch}=actor.body.geometry.attributes;
  stitch.setUsage(T.DynamicDrawUsage);
  const basis=hairAndEyes(m,actor,eyes);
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
    const s=time%3.46;
    const jump=ease((s-.23)/.084)-ease((s-.88)/.102);
    const flick=fixation ? .006*sin(6.12*time) : paired ? .019*jump+.008*sin(4*time) : .058*jump+.016*sin(time*6.2)+scan;
    for(const [k,eye] of eyes.entries()) {
      const x=fixation ? clamp((fixation.x+(k?-span:span))/fixation.z,-.37,.37)+flick
        : clamp((horizontal+(k?-.031:.031))/depth,-.305,.305)+flick;
      const y=fixation ? clamp(fixation.y/fixation.z,-.365,.29)+.004*sin(5.09*time)
        : paired ? clamp(vertical/depth,-.374,.24)+.009*jump : clamp(vertical/depth,-.26,.23)+.026*jump;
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
  const detailed=spec.job==='sort' || [0,1,2,5,6,8,31,32,33,37,38,39,41,47,49,54,61,64,67,68,83].includes(id);
  if(detailed) contours(m,actor,parts,indices);
  profile(m,parts[0],parts.at(-1).to);
  const hair=looseHair(m,actor,id);
  const rest=V.slice(0,parts.at(-1).to);
  const lids=indices.map(i=>eyelids(parts,i,rest,V));
  // Disable the source's whole-eye scale blink on this copy alone.
  m.eyes=[[0,0],[0,0]];
  const gaze=follow(actor,eyes,parts[0],m);
  if(detailed) finish(actor,parts,indices);
  const fringe=detailed && filaments(actor,parts,indices);
  const lining=mouth(actor,lower,upper);
  const controls=[];
  const {color}=actor.body.geometry.attributes;
  const {length,width,blink,smile,mouth:breadth}=spec.identity;
  const lidsSkin=[];
  // When the upper lid comes down, let the orbital tissue cover the
  // corneal dome instead of leaving a hollow between the two lash lines.
  for(const eye of eyes) {
    const cx=rest[eye.from+3*Math.floor(eye.width/2)];
    for(let i=parts[0].from;i<parts[0].to;i+=3) {
      const x=V[i]-cx, y=V[i+1]-head;
      if(V[i+2]<3 || abs(x)>2.5 || abs(y)>2) continue;
      const height=.353*bell(x/1.13)*bell((y-.06)/.76);
      lidsSkin.push([i,height,N[i],N[i+1],N[i+2],2*x/1.28,2*(y-.06)/.58]);
    }
  }
  const half=(m.man?2.435:2.56)*width*breadth;
  for(let i=0;i<rest.length;i+=3) {
    // The scaled ends of the lash and brow tubes contain zero-length
    // normals on some exported faces, producing black triangular specks.
    if(N[i]**2+N[i+1]**2+N[i+2]**2<.01) N[i+2]=1;
    if (V[i+2]<3.31 || eyes.some((eye,k)=>i>=eye.from&&i<parts[indices[k]+6].to)) continue;
    const x=V[i], h=(V[i+1]-head)/(V[i+1]<head?length:1), a=abs(x);
    const corner=bell((a-half)/1.34)*bell((h+6.12-smile)/1.17);
    const cheek=bell((a-4)/1.81)*bell((h+3.06)/1.72);
    const brow=h>.72 ? bell((h-1.87)/.95)*bell((a-2.65)/2.4):0;
    const lip=bell((h+6.33)/.97)*bell(x/half);
    const low=i>=lower.from&&i<lower.to;
    const high=i>=upper.from&&i<upper.to;
    const edge=i>=seam.from&&i<seam.to;
    const shape=max(0,1-(x/half)**2);
    const jaw=low ? shape : high||edge ? -.162*shape : ease((-h-5.9)/1.5)*ease((6.2-a)/2.8);
    if(corner+cheek+brow+lip+abs(jaw)>.002) {
      // Reduce permanently raised corners and the sharp centre notch of
      // the bind smile. Drive the cheek lift from the performance instead.
      const soften=.51*smile*corner-.17*lip*bell(x/.92);
      controls.push([i,x,V[i+1]-soften,V[i+2],corner,cheek,brow,lip,jaw]);
      color.array[i+1]*=1-.049*cheek;
      color.array[i+2]*=1-.028*cheek;
    }
  }
  color.needsUpdate=true;
  let clock,look,pageScan,cupLook,focus;
  actor.afterPose=()=>{
    gaze(clock,look,pageScan,cupLook,focus);
    lining();
    if (fringe) fringe();
    actor.printPage?.();
  };
  return (time,cue,target,reading,attention)=>{
    focus=attention;
    clock=time+id*2.191;
    look=target;
    cupLook=cue.glance;
    pageScan=reading*(.17*sin(4.05*clock)-.08);
    const {voice,listen,emphasis}=cue;
    const cycle=(time+blink+.73*id)%(10.18+.149*(id%9));
    const at=t=>ease((t+.087)/.087)*ease((.172-t)/.151);
    const blinkAmount=at(cycle-1.29)+at(cycle-4.18-.104*(id%12))+at(cycle-8.57);
    const shut=blinkAmount+(1-blinkAmount)*(attention?.closeEyes??0);
    const fold=shut*shut;
    // The upper lids ease down with a lowered gaze. A listener's smile
    // tightens the eyes briefly at the crest of a nod.
    const reaction=cue.nod||0, reply=cue.echo||0;
    const intensity=attention?.focus ?? .042*voice+.056*reading+.15*(cupLook||0)+.065*reaction;
    const grin=attention?.grin ?? .154+.44*listen+.19*voice+.116*sin(clock*.79)+.092*reaction;
    const accent=attention?.accent ?? .19*emphasis+.14*listen+.055*sin(clock*1.6)+.19*reply-.09*reaction;
    const syllable=ease(.52+.37*sin(18.2*clock)+.24*sin(25.7*clock)+.18*cos(7.2*clock));
    const opening=attention?.breath ?? voice*(.016+.745*syllable);
    const round=attention?.purse ?? voice*.19*ease(.37+.68*cos(13.8*clock-.64));
    for(const blinkEye of lids) blinkEye(shut,.092*grin+intensity);
    hair?.(time);
    for(const [i,x,y,z,corner,cheek,brow,lip,jaw] of controls) {
      V[i]=x*(1+.055*corner*grin-round*lip);
      V[i+1]=y+(.293*corner+.17*cheek)*grin-.177*corner*voice+accent*brow*(x>0?.74:1)-opening*jaw;
      V[i+2]=z+.18*cheek*grin+.97*round*lip-.087*max(0,jaw)*opening;
    }
    for(const [i,height,x,y,z,u,v] of lidsSkin) {
      const raise=height*fold;
      V[i+2]=rest[i+2]+raise;
      const a=x+raise*u,b=y+raise*v;
      const scale=1/(Math.hypot(a,b,z)||1);
      N[i]=a*scale; N[i+1]=b*scale; N[i+2]=z*scale;
    }
  };
}
