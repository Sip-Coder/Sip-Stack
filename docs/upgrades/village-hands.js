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
          float life=hand.z-7.-.43*hand.y+.008*pow(abs(hand.y-42.),2.);
          float crease=hand.y-64.-.26*hand.z+6.*sin(hand.z*.042);
          float wrist=hand.y-9.-.003*hand.z*hand.z;
          nick=mix(wrist,min(abs(wrist),min(abs(life),abs(crease))),palm);
          float broad=exp(-pow(abs(hand.y-75.)*.085,2.));
          tone=.065*palm-.095*broad;
          tone+=.048*cos(.274*hand.z+1.7)*broad;
          tone+=.042*cos(.29*hand.z+.03*hand.y)*smoothstep(6.,18.,hand.x);
          fold=palm*.19+.023;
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

// The base of the thumb has a fleshy, mobile connection to the heel of
// the palm. Span that web in wrist space without changing either joint.
function thumbWeb({bones},{s,hand,fingers},skin) {
  const [base,middle]=fingers[4];
  const geo=new T.SphereGeometry(1,20,12);
  const material=new T.MeshStandardMaterial({color:skin,roughness:.68});
  material.userData.surfaceDetail={kind:'skin'};
  const web=new T.Mesh(geo,material);
  web.name='Thenar pad';
  bones[hand].add(web);
  const p=geo.attributes.position;
  for(let j=0;j<p.count;j++) {
    const t=p.getY(j),taper=1-.18*t;
    p.setXYZ(j,p.getX(j)*taper,t,p.getZ(j)*taper);
  }
  geo.computeVertexNormals();
  const origin=new T.Vector3(-s*.004,-.035,.016);
  const distal=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);
  return ()=>{
    distal.copy(bones[middle].position).applyQuaternion(bones[base].quaternion).add(bones[base].position);
    axis.subVectors(distal,origin);
    const length=axis.length();
    web.position.lerpVectors(origin,distal,.48);
    web.quaternion.setFromUnitVectors(up,axis.normalize());
    web.scale.set(.0115,length*.5+.006,.0115);
  };
}

export function sculptHands(worker) {
  const mesh=worker.tiers[0][0],geo=mesh.geometry;
  const {skinIndex,skinWeight,position:p,uv,tissue,color}=geo.attributes;
  const {sides,bind}=worker.rig;
  const details=new Float32Array(p.count*4);
  const hands=[];
  const radii=[.0101,.0104,.0097,.0083,.0114];
  for(const side of sides) {
    const {hand,s,fingers}=side;
    const wrist=bind[hand];
    const opposed=!!worker.wine && s>0;
    const sample=skinIndex.array.findIndex((id,i)=>i%4===0 && id===hand)/4;
    hands.push(thumbWeb(worker.rig,side,new T.Color().fromBufferAttribute(color,sample)));
    const digits=new Map();
    for(const [d,chain] of fingers.entries()) for(const id of chain)digits.set(id,d);
    for(let i=0;i<p.count;i++) {
      const id=skinIndex.getX(i),d=digits.get(id);
      const x=s*(p.getX(i)-wrist.x),y=wrist.y-p.getY(i),z=p.getZ(i)-wrist.z;
      if(id===hand && tissue.getX(i)===0 && y>-.03) {
        // Arch the straight edge of the original palm back into the
        // metacarpal heads. Taper toward the little finger.
        const spread=ease(y,.019,.083);
        const ridge=Math.cos((z-.04)*Math.PI*2/.023);
        const back=ease(x,0,.012);
        const arc=.0025*Math.max(0,-z/.032);
        const length=y-ease(y,.068,.092)*(.002+arc-.002*ridge);
        p.setX(i,p.getX(i)+s*back*spread*(.002*ridge+.0013));
        p.setY(i,wrist.y-length);
        details.set([1000*x,1000*length,1000*z,1],4*i);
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
        const fraction=.49-.347*v;
        const radius=r*(.88-.117*fraction-.12*w*w)+.00105*u;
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
      if(row===6) {
        // Weight the base of each digit into the palm, especially the
        // thumb web. The mobile pads and grasp sockets are unaffected.
        skinIndex.setXYZW(i,base,hand,0,0);
        skinWeight.setXYZW(i,.28,.72,0,0);
        if(thumb) p.setXYZ(i,wrist.x+s*(-.005+.016*sn),
          wrist.y-.027+.006*cs,wrist.z+.023+.017*cs);
        else {
          p.setX(i,a.x+s*r*sn*1.07);
          p.setY(i,a.y+.004+.003*sn);
        }
      } else if(thumb && row===5) {
        p.setX(i,p.getX(i)+s*.004*sn);
        p.setZ(i,p.getZ(i)-.006+.004*cs);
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
  }
  geo.computeVertexNormals();
  finish(mesh,details);
  return ()=>{for(const update of hands)update()};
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
