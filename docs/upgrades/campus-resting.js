import {freeLength} from './hand-proportions.js';
// The three students share the studio arm solver. Their tools move with
// the posed palm, including through a direct seek or reverse playback.
import * as T from 'three';
import {fruitHand} from './campus-fruit-hand.js';
import {studyItem} from './campus-samples.js';

const {sin,cos,exp,PI,atan2,hypot}=Math;
const {smoothstep:ease,lerp,clamp}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
const vec=(...a)=>new T.Vector3(...a);
const parts={
  5:{label:'Read a hydrometer sample',period:7.34,side:1},
  6:{label:'Turn and inspect a ripe apple',period:6.58,side:-1},
  8:{label:'Take a coffee break',period:8.13,side:1}
};

// Refit the existing hand rings in the rig's bind cm. X points across
// the palm, -Y out along the fingers, Z toward the index and thumb.
export function grip(m,actor,id,side,object,form) {
  const {V,man}=m;
  const {color,stitch}=actor.body.geometry.attributes;
  const hand=m.groups.find(g=>g.name.startsWith('Hand')&&g.side===side);
  const apple=form ? form.round : id===6;
  const R=form?.radius ?? (id===5?2.5:apple?4.08:3.62), size=man?1.1:1;
  const [x,y,z]=hand.wrist;
  const centre=vec(x-side*(R+1.54*size),y-7.5*size,z+(apple?1.88:0));
  const radius=h=>apple?R*Math.sqrt(Math.max(.02,1-(h/4.19)**2))*(1+.069*h/4.19)
    :id===8?3.48+.28*clamp((h+3.8)/7.3,0,1):R;
  if (apple) {
    const release=fruitHand(m,actor,hand,centre,radius);
    // Two across the sixth palm station and another two stations ahead.
    const at=i=>hand.from+3*i;
    return {...gripFrame(V,actor,object,hand,centre,at(110),at(114),at(154)),release};
  }
  const skin=new T.Color().fromBufferAttribute(color,hand.vert+67);
  const nail=new T.Color(0xe4ae91).lerp(skin,.55);
  const point=vec();
  const bridges=[];
  // Shape the thenar pad and the web around the near side of the sample.
  for(let i=hand.from;i<hand.fingers;i+=3){
    point.fromArray(V,i).sub(centre);
    // Keep the wrist full, narrow the metacarpals toward the little
    // finger and roll the distal arch into each proximal phalanx.
    const h=(y-V[i+1])/size, roll=(V[i+2]-z)/size;
    const back=ease(side*(V[i]-x)/size,-.96,1.53);
    const small=ease(-roll,-.38,3.61),thumb=ease(roll,.74,3.73);
    const fan=ease(h,1.54,4.98),distal=ease(h,3.72,8.91);
    const arch=ease(h,4.89,8.17),crest=cos(3.56*(roll+.87));
    const knuckle=ease(h,3.8,6.1)*back;
    const tuck=(1-ease(h,4.32,6.79))*fan;
    const border=ease(Math.abs(roll),1.69,3.36);
    point.z-=size*(roll*(.129*tuck+.06*distal)+.47*thumb*arch-.536*small*border*arch);
    // Lift the thumb mound into the web. Cup the opposite side
    // until the fleshy pads settle against the object.
    point.z+=size*.318*thumb*tuck;
    point.x-=side*size*.53*ease(h,4.25,6.14)*(1-back);
    point.x-=side*size*back*(.429*fan+.89*distal+.225*small*fan-.145*crest*arch);
    point.x-=side*size*.33*thumb*tuck;
    point.y+=size*distal*(1.18+.723*small-.137*thumb-.21*crest);
    const root=ease(h,3.86,6.96)*back;
    if(root)bridges.push(i,.61*root);
    stitch.setXYZW(i/3,Math.round(1000*roll),Math.round(1000*h),-1,12000+Math.round(4*back));
    const q=radius(point.z)**2-point.y**2;
    if(q>0)point.x=side*Math.max(side*point.x,Math.sqrt(q)-.018);
    point.add(centre).toArray(V,i);
    for(let k=0;k<3;k++) color.array[i+k]*=1+.082*knuckle*crest;
  }
  const first=hand.fingers;
  const columns=form?.bottle?9:8,rows=form?.bottle?16:12;
  // The exposed path begins at the shaped web. A fixed sweep misses
  // the target on narrow shafts because the proximal curve is longer.
  let middle;
  for(const finger of [1,0,2,3,4]){
    const thumb=finger===4,n=thumb&&!form?.bottle?11:rows;
    const start=first+finger*columns*rows*3;
    const thickness=size*[.865,.88,.816,.724,1.058][finger];
    const length=size*(thumb?6.69:8.16*freeLength[finger]);
    const height=thumb?2.13:(1.5-finger)*1.721*size;
    let arc=Math.min(thumb?2.51:2.56,length/(radius(height)+thickness));
    const centres=[],pads=[],widths=[];
    for(let pass=0;pass<6;pass++){
      centres.length=pads.length=widths.length=0;
      for(let j=0;j<n;j++) {
        // Keep the terminal pad rounded. Three short cross sections wrap
        // the nail rather than tapering along the entire distal bone.
        const tail=j-n+4;
        const k=tail<0 ? .864*j/(n-4) : [.864,.925,.978,1][tail];
        const v=thumb?-.64-k*arc:.06+k*arc;
        const fan=thumb?0:[.362,.041,-.085,-.324][finger];
        const h=thumb?height-.81+1.04*sin(k*2.1):height+.084*sin(k*PI)+fan*k;
        const wt=thickness*(1.12-.27*k)*(tail<0?1:[1,.938,.59,.048][tail]);
        const r=radius(h)+Math.max(wt,.872*thickness);
        const tangent=id===8?-.5*(radius(h+.01)-radius(h-.01))/.01:0;
        const pad=vec(side*cos(v),-sin(v),tangent).normalize();
        const c=vec(side*cos(v)*radius(h),-sin(v)*radius(h),h).addScaledVector(pad,r-radius(h));
        if(thumb)c.lerp(vec(side*(R+.82*size),4.51*size,1.37*size),1-ease(k,0,.49));
        else c.lerp(vec(side*(R+.88*size),.65*size,(1.5-finger)*1.79*size),1-ease(k,0,.34));
        centres.push(c.add(centre));
        pads.push(pad);
        widths.push(wt);
      }
      // The first ring is open and must start inside the palm.
      // Tuck the finger roots under the metacarpals, then guide the
      // proximal bone into the fixed pads without folding back on itself.
      const base=vec(x-side*.315*size,y-size*(thumb?3.86:5.07),
        z+size*(thumb?1.08:(1.5-finger)*1.21));
      const web=thumb?Math.round(n*.31):Math.round(n*.25);
      const control=centres[web].clone().lerp(centres[web+1],-.52*web);
      if(thumb)control.z+=size*.331;
      else {
        control.x+=side*size*(.289-.049*finger);
        control.z+=size*[.19,.12,-.034,-.061][finger];
      }
      for(let j=0;j<web;j++) {
        const f=j/web;
        centres[j].lerpVectors(base,control,f).lerp(point.lerpVectors(control,centres[web],f),f);
        widths[j]*=j===0?.34:j===1?.986:1.035;
      }
      // The sewn cellar grip replaces the root. Fit it once in servePalms
      // after welding, leaving the first two sections tangent to the web.
      if(thumb||form?.sewn)break;
      const reach=centres.slice(1).reduce((sum,c,j)=>sum+c.distanceTo(centres[j]),0);
      if(finger===1)middle=reach;
      const error=middle*freeLength[finger]-reach;
      if(Math.abs(error)<.002)break;
      arc+=error/(radius(height)+thickness);
    }
    for(let j=0;j<n;j++){
      const t=j/(n-1);
      const tangent=centres[Math.min(n-1,j+1)].clone().sub(centres[Math.max(0,j-1)]).normalize();
      const across=tangent.clone().cross(pads[j]).normalize();
      const dorsal=across.clone().cross(tangent);
      const crease=j===4||j===7?.896:1;
      const joint=exp(-(((t-.36)/.086)**2))+(thumb?0:.74*exp(-(((t-.61)/.064)**2)));
      for(let k=0;k<columns;k++){
        const a=k*2*PI/columns,v=start+3*(columns*j+k);
        const swell=Math.max(0,cos(a))*joint;
        const root=(1-ease(t,.187,.39))*ease(cos(a),0,.91);
        if(root&&!thumb)bridges.push(v,.68*root);
        const r=widths[j]*(1+.136*swell-.065*exp(-(((t-.459)/.073)**2)));
        point.copy(centres[j]).addScaledVector(dorsal,r*cos(a)).addScaledVector(across,.964*r*sin(a));
        // Keep the thenar web outside the vessel as it rounds the base
        // of the thumb. Let the pads compress by a fraction of a mm.
        const dx=point.x-centre.x,dy=point.y-centre.y;
        const relax=Math.max(0,(radius(point.z-centre.z)-.019)/hypot(dx,dy)-1);
        point.x+=dx*relax;
        point.y+=dy*relax;
        point.toArray(V,v);
        const polish=ease(t,.574,.691)*(1-ease(t,.856,1))*ease(cos(a),.51,.956);
        const tint=skin.clone().lerp(nail,polish).multiplyScalar(crease*(.933+.098*cos(a)));
        color.setXYZ(v/3,tint.r,tint.g,tint.b);
        stitch.setXYZW(v/3,Math.round(1000*sin(a)),Math.round(1000*(1-t)*length*.671),-1,Math.round(-2000-800*cos(a)));
      }
    }
  }
  color.needsUpdate=stitch.needsUpdate=true;
  const width=form?.bottle?23:11;
  const a=hand.from+3*width*10, opposed=a+3*Math.floor(width/2);
  // Match the light across the two surfaces while keeping the creases
  // between fingers. Use the *posed* palm, including any tool rotation.
  const dorsal=vec(),back=vec(),posed=actor.afterPose;
  actor.afterPose=()=>{
    posed();
    const {positions:p,normals:n}=actor.rig;
    dorsal.fromArray(p,a).multiplyScalar(2).sub(back.fromArray(p,opposed))
      .sub(back.fromArray(p,opposed+3)).normalize();
    for(let j=0;j<bridges.length;j+=2){
      const i=bridges[j];
      back.fromArray(n,i).lerp(dorsal,bridges[j+1]).normalize().toArray(n,i);
    }
  };
  return gripFrame(V,actor,object,hand,centre,a,a+3*Math.floor(.4*width),a+3*width*4);
}

function gripFrame(V,actor,object,hand,centre,a,b,c) {
  const first=hand.fingers;
  // Three points in the rigid palm recover its transform after skinning.
  // Avoid reading the blended wrist, which follows the forearm twist.
  const X=vec(),Y=vec(),Z=vec(),o=vec(),matrix=new T.Matrix4();
  const frame=array=>{
    o.fromArray(array,a);
    X.fromArray(array,b).sub(o).normalize();
    Y.fromArray(array,c).sub(o);
    Z.crossVectors(X,Y).normalize();
    Y.crossVectors(Z,X);
    return matrix.makeBasis(X,Y,Z).setPosition(o);
  };
  const base=frame(V).clone();
  base.setPosition(o.multiplyScalar(.01)).invert();
  const target=centre.multiplyScalar(.01);
  // Object Y is the hand's radial axis. Label/leaf face the viewer.
  const tilt=new T.Matrix4().makeRotationX(PI/2);
  // The generic open-hand tip bend would fold the pads through the tool.
  function lock(){hand.fingers=hand.to;}
  function place(){
    hand.fingers=first;
    frame(actor.rig.positions).multiply(base);
    object.position.copy(target).applyMatrix4(matrix);
    object.quaternion.setFromRotationMatrix(matrix.multiply(tilt));
  }
  return {lock,place};
}

export function restingStudent(actor,id) {
  const {period,side,label}=parts[id];
  const {object,update}=studyItem(actor,id);
  const jar=id===5,apple=id===6,coffee=id===8;
  const hand=side>0?'left':'right',free=side>0?'right':'left';
  const eye=vec(), target=[0,0,0], horizon=vec();
  let u,inspect,rise,turn,lean,settle,tool;
  actor.obj.parent.userData.upgradeAction=label;
  function move(pose,time){
    u=(time%period)/period;
    rise=jar?hold(u,.076,.34,.648,.887):apple?hold(u,.018,.255,.629,.941):hold(u,.113,.396,.725,.97);
    inspect=jar?hold(u,.065,.274,.608,.797):apple?hold(u,.039,.189,.595,.77):hold(u,.066,.217,.319,.507);
    turn=apple?hold(u,.227,.481,.594,.811):jar?hold(u,.316,.436,.529,.627):hold(u,.359,.579,.684,.883);
    settle=hold(u,.382,.609,.697,.916);
    lean=.043+.048*inspect+.014*sin(.91*time);
    const x=jar?.176-.022*rise:apple?.155-.023*rise-.061*turn:.17-.048*rise;
    const y=jar?1.16+.38*rise-.007*turn:apple?1.104+.294*rise-.014*turn:1.09+.179*rise;
    const z=jar?.443+.08*rise:apple?.408+.057*rise-.011*turn:.366+.052*rise;
    const angle=apple?-.21-.522*turn-.093*rise:0;
    const axis=apple?[sin(angle),cos(angle),.044-.27*rise]:coffee?[.075*rise,1,-.104*rise]:[0,1,0];
    pose[hand]=[side*x+.008*sin(time*1.42),y+.005*cos(time*1.93),z+.006*sin(time*1.22)];
    pose.grip={[hand]:{axis}};
    // Lift the elbow with the jar to keep the wrist neutral and the
    // meniscus close to eye level without tipping the open vessel.
    pose.pole={[hand]:[side*(.43+(jar?.93:.36)*rise),-.94+(jar?.8:.092)*rise,-.56]};
    pose[free]={free:true,lift:-.104+.047*sin(time*.97),spread:.178+.037*rise,
      bend:.351-.087*rise+.058*sin(1.62*time),drift:-.047,roll:-.088*side,wave:.013,
      open:.336+.102*turn};
    pose.bend=lean;
    pose.sway=side*(.012*rise+.011*sin(.89*time));
    pose.look=pose[hand].slice();
    update?.(time,rise);
  }
  function animate(mesh,action,time,face) {
    if(!tool){
      tool=grip(mesh,actor,id,side,object);
      const gaze=actor.afterPose;
      actor.afterPose=()=>{
        tool.place();
        eye.set(0,jar?.082:apple?.018:.069,0).applyQuaternion(object.quaternion).add(object.position);
        eye.lerpVectors(horizon,eye,inspect).toArray(target);
        gaze();
      };
    }
    tool.lock();
    const f=sin(.79*time), g=sin(1.39*time+.64);
    const shoulder=side*(-.064-.102*rise+.036*turn)+.033*sin(1.13*time);
    const bank=side*(-.021-.023*turn)+.013*sin(1.18*time);
    const h=mesh.head*.01, wave=.123*sin(1.03*time);
    const watch=coffee?-.56*turn+.084:side*(.173-.271*settle);
    horizon.set(2.32*(watch+wave),h+.115*sin(1.27*time),2.32);
    const [x,y,z]=action[hand];
    const shift=action.sway+.006*f;
    const dx=x-shift-side*(jar?.037:.044),dy=y+(jar?.082:apple?.018:.069)-h+.096*lean;
    const dz=z-(h-.955)*lean;
    const yaw=lerp(watch+wave,atan2(dx,dz),inspect);
    const pitch=lerp(.025*cos(1.27*time),atan2(-dy,hypot(dx,dz)),inspect);
    const localTurn=.82*yaw-shoulder+.029*f+(mesh.man?.016:.087);
    const localNod=.84*pitch-.86*lean+.027*g+.073*hold(u,.661,.712,.744,.804);
    const grin=.16+.059*sin(time*1.52)+(.24+id*.037)*settle-.112*inspect;
    const accent=.154*rise+.133*turn-.081*inspect+.056*sin(1.64*time);
    const emotion={grin,accent,focus:.081+.052*inspect+.068*settle,
      breath:.031*settle,purse:.033*inspect};
    face(time,{voice:0,listen:0,emphasis:0},target,0,emotion);
    return {shoulder,bank,localTurn,localNod:clamp(localNod,-.32,.837),
      tilt:side*(.039*turn-.023*inspect)+.018*f};
  }
  return {move,animate};
}
