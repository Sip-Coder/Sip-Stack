import {setback,freeLength} from './hand-proportions.js';
import {joinPalm} from './village-palms.js';
import * as T from 'three';

const ease=T.MathUtils.smoothstep;
const bell=t=>Math.exp(-t*t);

// These creases live in the bind mesh. A wrist turn must turn the palmar
// folds, nail and cuticle along with the underlying finger, at any zoom.
function finish(mesh,details) {
  mesh.geometry.setAttribute('handDetail',new T.BufferAttribute(details,4));
  const shared=mesh.material;
  const skin=mesh.material=shared.clone();
  skin.customProgramCacheKey=()=>shared.customProgramCacheKey()+'-village-pads';
  skin.onBeforeCompile=(shader,renderer)=>{
    shared.onBeforeCompile(shader,renderer);
    shader.vertexShader='attribute vec4 handDetail; varying vec4 finger;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nfinger=handDetail;'
    );
    shader.fragmentShader='varying vec4 finger;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      if(finger.w>.99){
        float nick=0.,fold=0.,tone=0.;
        vec3 hand=finger.xyz;
        if(finger.w<1.5) {
          // Wrist, thenar fold and shallow transverse palmar creases.
          float palm=1.-smoothstep(-13.,-4.,hand.x);
          float life=hand.z-6.-.43*hand.y-.009*pow(abs(hand.y-39.),2.);
          float crease=hand.y-63.-.19*hand.z+5.*sin(hand.z*.044);
          float wrist=hand.y-9.-.003*hand.z*hand.z;
          float taper=smoothstep(24.,45.,abs(hand.z));
          life=abs(life)+smoothstep(49.,66.,hand.y)+1.-smoothstep(11.,22.,hand.y);
          nick=min(abs(wrist),mix(1.,min(life,abs(crease)+.48*taper),palm));
          float broad=exp(-pow(abs(hand.y-75.)*.085,2.));
          tone=.065*palm-.064*broad;
          tone+=.048*cos(.274*hand.z+1.7)*broad;
          tone+=.042*cos(.29*hand.z+.03*hand.y)*smoothstep(6.,18.,hand.x);
          fold=(palm*.145+.017)*(1.-taper);
        } else if(finger.w<2.5) {
          float bend=abs(hand.y-3.);
          nick=(abs(bend-1.)-.064)*18.+.39*sin(.58*hand.z);
          tone=-.091*exp(-6.*pow(abs(bend-1.),2.));
          fold=mix(.29,.145,smoothstep(-7.,4.,hand.x));
        } else {
          float edge=smoothstep(.77,1.,-hand.y);
          float moon=smoothstep(.47,.85,hand.y-.23*hand.z*hand.z);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.55,.40),.26+.40*edge+.17*moon);
          nick=8.*(hand.y+.19*hand.z*hand.z-.86);
          fold=.17;
        }
        float aa=max(.1,fwidth(nick));
        float line=(1.-smoothstep(.17,.58+aa,abs(nick)))/(1.+.53*aa);
        diffuseColor.rgb*=1.+tone-fold*line;
      }`
    ).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      if(finger.w>2.5)roughnessFactor=.38;`);
  };
}

// Refit in bind space, then translate each inverse by that joint's
// cumulative displacement (the DIP and MCP no longer move together).
function arc(worker,side,digits,p,skinIndex,loaded) {
  const {rig,tiers}=worker,{bind,bones}=rig;
  const skeletons=new Set([worker.skeleton,rig.skeleton,...tiers.flat().map(m=>m.skeleton)]);
  const moved=new Set();
  const length=([,mid,end])=>-bones[mid].position.y-1.72*bones[end].position.y;
  const middle=length(side.fingers[1]);
  const shifts=side.fingers.slice(0,4).map((chain,d)=>{
    const base=bones[chain[0]],origin=bind[chain[0]].y;
    // Keep the index and little pads long enough to support a loaded shaft.
    // Restore the part buried by the sloping web in the straight bind.
    const reach=loaded?[.899,1,.94,.739][d]:freeLength[d]+[.029,0,.013,.064][d];
    const scale=middle*reach/length(chain);
    const depth=.0824-(.0824+middle)*setback[d];
    const dy=loaded?0:-depth-base.position.y;
    let shift=0;
    for(const id of chain){
      const bone=bones[id],delta=bone===base?dy:bone.position.y*(scale-1);
      bone.position.y+=delta;
      shift+=delta;
      bind[id].y+=shift;
      for(const skeleton of skeletons){
        const slot=skeleton?.bones.indexOf(bone)??-1;
        if(slot<0)continue;
        const inverse=skeleton.boneInverses[slot];
        if(moved.has(inverse))continue;
        inverse.multiply(new T.Matrix4().makeTranslation(0,-shift,0));
        moved.add(inverse);
      }
    }
    return {dy,scale,origin};
  });
  for(let i=0;i<p.count;i++){
    const fit=shifts[digits.get(skinIndex.getX(i))];
    if(fit)p.setY(i,fit.origin+fit.dy+(p.getY(i)-fit.origin)*fit.scale);
  }
}

export function sculptHands(worker,name) {
  const mesh=worker.tiers[0][0],geo=mesh.geometry;
  const {skinIndex,skinWeight,position:p,uv,tissue,color}=geo.attributes;
  const {sides,bind}=worker.rig;
  const details=new Float32Array(p.count*4);
  const radii=[.0101,.0104,.0097,.0083,.0114];
  for(const side of sides) {
    const {hand,s,fingers}=side;
    const wrist=bind[hand];
    const palm=Array.from({length:9},()=>[]),roots=fingers.map(()=>[]);
    const thumbLoops=Array.from({length:4},()=>[]);
    const opposed=!!worker.wine && s>0;
    const digits=new Map();
    for(const [d,chain] of fingers.entries()) for(const id of chain)digits.set(id,d);
    for(let i=0;i<p.count;i++) {
      const id=skinIndex.getX(i),d=digits.get(id);
      const x=s*(p.getX(i)-wrist.x),y=wrist.y-p.getY(i),z=p.getZ(i)-wrist.z;
      if(id===hand && tissue.getX(i)===0 && y>-.03) {
        // The near sleeve has 36 intervals, starting at the palm.
        const band=Math.round(uv.getY(i)*36);
        if(band<palm.length)palm[band].push(i);
        // Carry the relief over the back of the metacarpals.
        const spread=ease(y,.019,.083);
        const ridge=Math.cos((z-.04)*Math.PI*2/.023);
        const back=ease(x,0,.012);
        p.setX(i,p.getX(i)+s*back*spread*(.002*ridge+.0013));
        details.set([1000*x,1000*y,1000*z,1],4*i);
      }
      if(d===undefined)continue;
      const [base,middle,end]=fingers[d],thumb=d===4;
      const a=bind[base],b=bind[middle],c=bind[end];
      const r=radii[d],t=thumb?.8:.72;
      const cx=c.x+(c.x-b.x)*t*.48;
      const cy=c.y+(c.y-b.y)*t*.48;
      const cz=c.z+(c.z-b.z)*t*.48;
      // Refit the original oval to the curved dorsal surface. A common
      // nail size otherwise floats off the smallest finger.
      const u=(s*(p.getX(i)-cx)-.007)/.0022;
      const v=(p.getY(i)-cy)/.0064, w=(p.getZ(i)-cz)/.0056;
      if(id===end && Math.abs(u*u+v*v+w*w-1)<.001) {
        // Match the tapered pad section at each point of the nail.
        // The distal section runs from 0.89 to 0.78 finger radii.
        const fraction=.45-.306*v;
        const pad=.89-.11*fraction/.76;
        const arc=(1-Math.abs(.574*w/(.96*pad))**(2/.86))**(.89/2);
        const radius=r*pad*arc+.00014+.00079*u;
        // In opposition the pulp faces the glass. Turn the nail with
        // the distal pad so the hard plate cannot become the contact.
        const dorsal=opposed && thumb ? -1:1;
        p.setXYZ(i,c.x+(c.x-b.x)*fraction*t+s*radius*dorsal,
          c.y+(c.y-b.y)*fraction*t,c.z+(c.z-b.z)*fraction*t+.574*r*w*dorsal);
        details.set([u,v,w,3],4*i);
        continue;
      }
      const row=Math.round(6*uv.getY(i));
      const angle=uv.getX(i)*2*Math.PI, sn=s*Math.sin(angle),cs=Math.cos(angle);
      if(row===6)roots[d].push(i);
      if(thumb && row>=3) {
        thumbLoops[6-row].push(i);
      } else if(row===6) {
        // Tilt the base under each knuckle. Leave the grasp pads alone.
        skinIndex.setXYZW(i,base,hand,0,0);
        skinWeight.setXYZW(i,.75,.25,0,0);
        p.setX(i,a.x+s*r*sn*1.07);
        p.setY(i,a.y-.006+.0015*sn+.002*(d/3)**2);
      } else if(row===4 || row===2) {
        // Preserve the inside contact surface but soften the raised edge
        // of the flexed joint on the outside of the finger.
        const mix=.38*ease(sn,0,.85);
        const proximal=row===4?base:middle;
        skinIndex.setY(i,proximal);
        skinWeight.setX(i,1-mix);
        skinWeight.setY(i,mix);
        p.setX(i,p.getX(i)+s*mix*.003);
      }
      const warm=.10*bell((row-1)/2)+.068*bell((row-4)/.85);
      color.setXYZ(i,color.getX(i)*(1+warm),color.getY(i)*(1-warm*.57),color.getZ(i)*(1-warm*.4));
      details.set([r*1000*sn*(thumb&&opposed?-1:1),row,r*1000*cs,2],4*i);
    }
    // Keep closed constraints on their calibrated sockets. The opposite
    // hand still receives the arc for gestures.
    const loaded=opposed||worker.motion?.tread||name==="oarsman"||name==="porter"||
      (worker.harvest&&side===sides[0]);
    arc(worker,side,digits,p,skinIndex,loaded);
    joinPalm(geo,side,wrist,palm,roots,thumbLoops,loaded);
    for(const ring of palm)for(const i of ring) {
      details.set([1000*s*(p.getX(i)-wrist.x),1000*(wrist.y-p.getY(i)),
        1000*(p.getZ(i)-wrist.z),1],4*i);
    }
  }
  geo.computeVertexNormals();
  finish(mesh,details);
}

// Flexion in radians for the three finger joints. The shorter little
// finger must clear the diameter at the bend, not curl through the shaft.
const basket=[[.842,.944,.776],[.858,1.064,.791],[.856,.965,.787],[.839,.668,.748]];
const crate=[[.903,.969,.794],[.916,1.10,.812],[.915,.994,.805],[.912,.661,.741]];

export function wrapHandle({bones,sides},i,hamper,pressure) {
  const {s,fingers}=sides[i];
  const bend=hamper?basket:crate;
  for(let d=0;d<4;d++) {
    const [a,b,c]=fingers[d],pose=bend[d];
    bones[a].rotation.set(0,0,-s*pose[0]);
    bones[b].rotation.set(0,0,-s*(pose[1]+.009*pressure));
    bones[c].rotation.set(0,0,-s*(pose[2]+.026*pressure));
  }
  const [a,b,c]=fingers[4];
  bones[a].rotation.set(.135,-s*.531,-s*(hamper?.464:.43));
  bones[b].rotation.set(hamper?.451:.553,-s*(hamper?.404:.43),s*((hamper?.006:-.017)-.002*pressure));
  bones[c].rotation.set(.389,-s*.305,-s*(.061+.009*pressure));
}

// Rest on the outside of the rail, trailing the little finger. The rail
// runs much closer to the long axis of the hand on the descent, so the
// index opens and the ring finger takes more of the supporting load.
const ascending=[[.389,.595,.351],[.718,.588,.20],[.923,.638,.144],[.86,.78,.34]];
const descending=[[.10,.402,.304],[.422,.553,.146],[.859,.616,.163],[.89,.72,.35]];

export function railSlide(worker) {
  const {motion,rig,palms,reach}=worker;
  const {bones,sides}=rig;
  const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),basis=new T.Matrix4();
  const q=new T.Quaternion(),e=new T.Euler();
  worker.reach=(targets,i,blend)=>{
    const {s,fingers}=sides[i],rail=targets[i],down=motion.direction<0;
    // Align the hand to the flight's actual slope. Roll takes place about
    // the axis of the rail, keeping the wrist out of sideways extension.
    z.set(0,motion.direction,0).applyQuaternion(rail.quaternion);
    x.set(0,0,s).applyQuaternion(rail.quaternion);
    y.crossVectors(z,x);
    rail.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
    rail.rotateZ(s*.69);
    rail.rotateX(down?-.897:-.60);
    rail.position.copy(motion.railCenter);
    rail.userData.orientPalm=true;
    palms[i].position.set(-s*.043,-.069,.009);
    const {arm,elbow,hand}=sides[i];
    // At a landing, raise the elbow before moving the hand sideways.
    // Direct interpolation through the walking swing crosses the brass.
    // The stronger lift clears the uphill edge when coming onto a flight.
    const climbing=!down && !!motion.tread(Math.floor(motion.step)+1);
    if(blend<1) {
      // Linear lift with a tangent quadratic shoulder near full extension.
      const rate=1.42,corner=.59,tail=1-corner*rate;
      const step=blend<corner?blend*rate:1-tail*Math.max(0,1-(blend-corner)*rate/(2*tail))**2;
      const cross=ease(blend,climbing?.52:.41,.9);
      const pitch=down?0:climbing?-.79:-.54;
      const swing=(down||climbing?1.13:.93)*cross-.06;
      const flex=down?1.54:climbing?2.15:1.95;
      const extend=climbing?.72:down?.47:0;
      bones[arm].quaternion.slerp(q.setFromEuler(e.set(pitch,climbing?s*.72*cross:0,s*swing)),step);
      bones[elbow].quaternion.slerp(q.setFromEuler(e.set(-flex,0,0)),step);
      bones[hand].quaternion.slerp(q.setFromEuler(e.set(0,0,s*extend)),step);
    }
    reach(targets,i,ease(blend,climbing?.36:.27,1));
    rig.curl(i,.24);
    const fit=down?descending:ascending;
    for(let d=0;d<4;d++)for(let k=0;k<3;k++){
      const angle=bones[fingers[d][k]].rotation;
      angle.set(angle.x*(1-blend),0,T.MathUtils.lerp(angle.z,-s*fit[d][k],blend));
    }
    const [base,middle,tip]=fingers[4];
    const guide=(id,a,b,c)=>{
      const turn=bones[id].rotation;
      turn.set(T.MathUtils.lerp(turn.x,a,blend),T.MathUtils.lerp(turn.y,s*b,blend),
        T.MathUtils.lerp(turn.z,s*c,blend));
    };
    guide(base,down?-.037:-.134,down?-.317:-.262,down?-.314:-.37);
    guide(middle,down?.161:.101,down?-.169:-.155,down?-.059:-.086);
    guide(tip,.12,-.09,-.15);
  };
}
