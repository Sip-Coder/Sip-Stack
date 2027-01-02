import {fitReach} from './equip-reach.js';
import {pipBreadth} from './hand-proportions.js';
import {knuckleWeb} from './equip-knuckles.js';
import {readingHand} from './equip-reading-hand.js';
import {padStudy} from './equip-touch.js';
import {palmStudy,nailStudy} from './equip-palm.js';
import {fingerGirth, knuckleShift} from './equip-hand-fit.js';
import * as T from 'three';

// The exported digits are two open pentagonal tubes with independently
// animated pivots. Sweep a continuous pad through their recorded joints,
// so a tight fist does not expose the cut between the two phalanges.
const radial=12;
const finger=[.94,1.07,1,.96,.94,.86,.93,.83,.82,.65,.36,0];
// Keep the bearing pad and its contact calibration. Vary the proximal
// sections independently, with a shallow waist on either side of each joint.
const fingerGirthProfile=fingerGirth.map((radius,f)=>{
  const girth=.008*pipBreadth[3-f]/radius;
  return finger.map((r,i)=>i<5?r*girth*(i===2?1.035:i===3?.973:1):r);
});
// Redistribute exposed skin around fixed grip contacts. The tip is
// rounder in profile, broad across the pad and narrower at the nail.
const taper=[0,0,0,0,0,0,0,.027,.045,.068,.04,0];
const retreat=[0,0,0,0,0,0,0,0,.063,.10,.059,0];
const sleeve=[35,43,45,45.5,45,45.4,44.8,42,36,28];
const circle=Array.from({length:radial},(_,i)=>[Math.cos(i*2*Math.PI/radial),Math.sin(i*2*Math.PI/radial)]);
const local=(v,b)=>v.multiply(b.scale).applyQuaternion(b.quaternion).add(b.position);
const points=n=>Array.from({length:n},()=>new T.Vector3());
const origin=new T.Vector3(), tangent=new T.Vector3(), across=new T.Vector3(), axis=new T.Vector3();

export function handStudy(actor,sides,fingers,rolled) {
  const {index,attributes:{position,skinIndex,color}}=actor.geometry;
  const omit=new Set(), updates=[], colors=[], faces=[];
  const geometry=new T.BufferGeometry();
  const palms=[],nails=[];
  const reading=actor.userData.action==='Follow a line of text';
  const carrying=actor.userData.action.startsWith('Carry');
  const fitGrip=carrying||['Pour wine by the stem','Steam milk and pour latte art'].includes(actor.userData.action);
  const slots=[];
  let pressure;
  function tube(profile,paint,shape,fan=false,heel=null,touch=null) {
    const start=colors.length/3;
    const bridges=fan?points(4):null;
    const path=points(profile.length), normal=new T.Vector3(), seat=new T.Vector3();
    for(let i=0;i<profile.length;i++) for(let j=0;j<radial;j++) {
      const a=start+i*radial+j, b=start+i*radial+(j+1)%radial;
      const c=paint(i,j);
      colors.push(c.r,c.g,c.b);
      if(i) faces.push(a-radial,b-radial,b,b,a,a-radial);
    }
    updates.push((buffer,normals)=>{
      const size=shape(path,normal,seat,bridges);
      // The first ring of the four fingers belongs to the shared web.
      for(let i=fan?1:0;i<path.length;i++) {
        const lo=Math.max(0,i-1),hi=Math.min(path.length-1,i+1);
        tangent.subVectors(path[hi],path[lo]);
        const slope=(profile[lo]-profile[hi])*size/Math.max(.0001,tangent.length());
        tangent.normalize();
        if(fan) {
          axis.crossVectors(normal,tangent).normalize();
          across.crossVectors(tangent,axis);
        } else {
          across.crossVectors(tangent,normal).normalize();
          axis.crossVectors(across,tangent);
        }
        const radius=profile[i]*size;
        for(let j=0;j<radial;j++) {
          const [cos,sin]=circle[j], offset=3*(start+i*radial+j);
          origin.copy(path[i]).addScaledVector(axis,radius*cos).addScaledVector(across,radius*sin);
          if(fan && i<4 && cos>0) {
            // Drape a tapered knuckle over the back of the bend. On a
            // curled grip the joint turns before the fingertip appears
            // to emerge from the side of the palm.
            const q=cos*cos*[.95,.78,.42,.16][i];
            origin.addScaledVector(bridges[i],q)
              .addScaledVector(axis,-radius*q).addScaledVector(across,radius*.14*sin*q);
          }
          const load=touch ? touch.load(origin) : 0;
          pressure.array[offset/3]=load;
          if(i>=6 && (fan || heel)) {
            // Slight blanching at the contact patch, with the neighbouring
            // soft tissue spreading outwards on either side. Limit the
            // indentation so a closed grip stays seated on its handle.
            const relief=1-T.MathUtils.smoothstep(load,.08,.72);
            const peak=load*load*load*load;
            const indent=.000053*peak*peak;
            const spread=.00048*16*load*load*(1-load)*(1-load);
            const inset=radius*(taper[i]+(i>6?.071*sin*sin:0))*relief+indent-spread;
            const retraction=size*retreat[i]*relief;
            if(radius)origin.addScaledVector(axis,-inset*cos).addScaledVector(across,-inset*sin)
              .addScaledVector(tangent,-retraction);
          }
          origin.toArray(buffer,offset);
          if(radius) origin.copy(axis).multiplyScalar(cos).addScaledVector(across,sin).addScaledVector(tangent,slope).normalize();
          else origin.copy(tangent);
          // Ease the thumb base into the outward normal of the thenar pad.
          if(fan && i<4) origin.lerp(seat,Math.max(0,cos)*[.98,.89,.49,.12][i]).normalize();
          if(heel && i<=3) origin.lerp(seat,[.91,.78,.49,.22][i]).normalize();
          origin.toArray(normals,offset);
        }
      }
    });
  }
  const center=(start,end,n=5)=>{
    const v=new T.Vector3();
    for (const i of (n===5?[0,1,4,6,8]:[0,1,4,6,8,10])) v.add(new T.Vector3().fromBufferAttribute(position,start+i+(end? (i<2?2:1):0)));
    return v.multiplyScalar(1/n);
  };
  const thumbShape=[1.23,1.35,1.22,1.13,1,.93,.95,.86,.82,.65,.36,0];
  const rounded=new T.Vector3();
  for(const {sign,arm,grip} of sides) {
    const [hand,curl]=grip, thumb=grip.at(-1);
    // Gongfu tea clips give the index finger its own hinge.
    const independent=grip.length===4, n=independent?6:5;
    const first=actor.skeleton.bones.indexOf(hand);
    const vertices=k=>{
      const indices=[];
      for(let i=0;i<skinIndex.count;i++) if(skinIndex.getX(i)===k) indices.push(i);
      return indices;
    };
    const palm=vertices(first), tips=vertices(first+1), opposed=vertices(first+grip.length-1);
    if(independent) tips.push(...vertices(first+2));
    const forearm=vertices(first-2);
    if(palm.length!==88 || tips.length!==16*n || opposed.length!==20) throw Error('Unknown Equip hand');
    const skin=new T.Color().fromBufferAttribute(color,palm[16]);
    const glove=skin.b>skin.r;
    const start=colors.length/3;
    // Watches and leather bands are interleaved with the forearm rings.
    // Retain those accessories and the row shared with the elbow.
    const elbow=forearm.findIndex(i=>position.getY(i)===Math.fround(-.048));
    const bare=elbow>=36;
    for(const i of [...palm,...tips,...opposed,...forearm.slice(0,36)]) omit.add(i);
    if(bare) for(const i of forearm.slice(elbow-36,elbow)) omit.add(i);
    const touch=padStudy(actor,sign);
    if(touch)updates.push(touch.pose);
    const extend=reading && readingHand({hand,sign,skin,colors,faces,updates,start});
    if(!reading)for(let f=0;f<5;f++) {
      const big=f===4, joint=big?thumb:independent&&f===3?grip[2]:curl;
      const base=big?opposed[0]:tips[4*n*f];
      const root=big?center(base,false):center(palm[48+10*f],false);
      const m=big?5:n;
      const bend=center(base,false,m), middle=center(base,true,m), end=center(base+2*m,true,m);
      const size=big ? .0106 : fingerGirth[f];
      const paint=i=>skin.clone().multiplyScalar([.96,1,1.02,.94,.99,.91,.97,.91,.95,.97,.97,.96][i]);
      tube(big ? thumbShape : touch ? finger : fingerGirthProfile[f],paint,(p,n,seat,bridges)=>{
        local(p[0].copy(root),big?joint:hand);
        local(p[2].copy(bend),joint);
        local(p[6].copy(middle),joint);
        local(p[9].copy(end),joint);
        if(!big)seat.set(sign,-.26,0).normalize().applyQuaternion(hand.quaternion);
        if(big) {
          // Lower the thumb onto the palm and turn the pad outward.
          seat.set(-.78*sign,-.18,.62).normalize().applyQuaternion(hand.quaternion);
          p[2].lerp(p[6],.28);
          p[0].lerp(hand.position,.62);
          p[0].y -= .0045*hand.scale.y;
        }
        fingers.flex(hand,sign,f,p,size*joint.scale.y);
        // Orient the nail away from the pad, even on a tightly curled grip.
        n.set(0,0,big ? 1 : sign).applyQuaternion(hand.quaternion);
        p[1].lerpVectors(p[0],p[2],.64);
        p[3].lerpVectors(p[2],p[6],.31);
        p[2].lerp(rounded.lerpVectors(p[1],p[3],.5),.41);
        p[4].lerpVectors(p[2],p[6],.45);
        p[5].lerpVectors(p[2],p[6],.83);
        p[7].lerpVectors(p[6],p[9],.24);
        p[8].lerpVectors(p[6],p[9],.69);
        p[10].lerpVectors(p[6],p[9],1.13);
        p[11].lerpVectors(p[6],p[9],1.18);
        if(!big) {
          for(let k=1;k<4;k++) {
            const out=[.011,.014,.009,.005][k];
            // Follow the fitted knuckle arc so the dorsal bridge stays on the joint.
            local(bridges[k].set(sign*out,-[.016,.026,.035,.039][k]+knuckleShift[f],root.z),hand).sub(p[k]);
          }
        }
        return size*joint.scale.y;
      },!big,big,touch);
    }
    slots.push([start,colors.length/3]);
    const lower=arm[1];
    const armSkin=bare ? new T.Color().fromBufferAttribute(color,forearm[elbow]) : skin;
    // The tasting and measuring rigs use the same rolled sleeve as the
    // growers. Keep watches on the lower arm, and replace the visible
    // rigid hinge only where the cuff leaves a bare forearm.
    const upper=bare && (rolled || actor.userData.action==='Inspect a sample') ? arm[0] : null;
    if(upper) {
      // The sleeve roll covers the bare upper arm between -262 and
      // -285 mm. Leave the cuff intact and replace the skin beneath it.
      for(const i of vertices(first-3).slice(108,132))omit.add(i);
      for(const i of vertices(first-1)) omit.add(i);
      for(const i of forearm.slice(elbow))omit.add(i);
    }
    const palmShell=palmStudy({hand,lower,upper,sign,skin,armSkin,bare,glove,colors,faces,updates,reading,carrying});
    palms.push(()=>{
      const shell=palmShell();
      if(extend)extend(shell);
      else knuckleWeb({shell,hand,sign,start,faces,updates,colors,skin,carrying,fitGrip});
      if(fitGrip)updates.push(fitReach(start,touch,hand));
      return shell;
    });
    if(!glove) nails.push(()=>nailStudy({start,skin,colors,faces,updates,reading,sign}));
    if(forearm.length===156) {
      const trim=new T.Color().fromBufferAttribute(color,forearm[38]);
      tube(sleeve,(i,j)=>trim.clone().multiplyScalar([.58,.84,.91,.86,.62,1.1,.84,.8,.6,.34][i]*(1+.06*(j%2))),
        (p,n)=>{
          n.set(1,0,0).applyQuaternion(lower.quaternion);
          for (let i=0;i<p.length;i++) local(p[i].set(0,-.001*[211,216,220,228,230,231,236,239,240,237][i],0),lower);
          return .001*lower.scale.x;
        });
    }
  }
  for(let i=0;i<index.count;i+=3) if(omit.has(index.getX(i))) {
    index.setX(i+1,index.getX(i));
    index.setX(i+2,index.getX(i));
  }
  const shells=palms.map(build=>build());
  const nailOffset=faces.length;
  const plates=nails.map(build=>build());
  const positions=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage);
  const normals=positions.clone();
  pressure=new T.BufferAttribute(new Float32Array(positions.count),1).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('pressure',pressure);
  geometry.setAttribute('normal',normals);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(faces);
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:plates.length ? .62 : .51,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,skin);
  if(plates.length) {
    const keratin=skin.clone();
    keratin.roughness=.39;
    geometry.addGroup(0,nailOffset,0);
    geometry.addGroup(nailOffset,faces.length-nailOffset,1);
    mesh.material=[skin,keratin];
  }
  mesh.frustumCulled=false;
  mesh.name='Fingertips';
  mesh.userData.digits=slots;
  mesh.userData.palms=shells;
  mesh.userData.nails=plates;
  actor.add(mesh);
  return ()=>{
    for(const update of updates) update(positions.array,normals.array,pressure.array);
    pressure.needsUpdate=true;
    positions.needsUpdate=true;
    normals.needsUpdate=true;
    return mesh;
  };
}
