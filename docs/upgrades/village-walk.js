import * as T from 'three';

const {sin,cos,PI,atan2,hypot}=Math;
const {smoothstep:ease,lerp,clamp}=T.MathUtils;
const stance=.56, half=stance/2, halfSwing=.5-half, strike=-.17;

// In route space each flat footprint is fixed for the whole stance. Roll
// the ankle around the loaded end of the boot, including the last instant
// before lift and the first instant after landing.
function pivot(out,foot,z,pitch) {
  const p=pitch>0?foot.toe:foot.heel;
  out.y=p.z*sin(pitch)-p.y*cos(pitch);
  out.z=z+p.z*(1-cos(pitch))-p.y*sin(pitch);
}

function footsteps(worker,route) {
  const {g,feet,rig,dynamics,hip}=worker;
  const {bones,sides,studioWalk}=rig;
  const {stride}=studioWalk;
  const prints=g.children.filter(m=>m.geometry?.type==='PlaneGeometry');
  const end=new T.Vector3(),aim=new T.Vector3(),bent=new T.Vector3();
  const angles=new T.Euler(),rotation=new T.Quaternion();

  function target(i,travel) {
    const f=feet[i],side=sides[i],sc=g.scale.y;
    const cycle=travel+half+i*.5;
    const p=cycle-Math.floor(cycle);
    const x=side.h*.76;
    let from=(half-p)*stride-.034, to=from+stride;
    // Continue raising the heel through toe-off. Stopping the roll
    // exactly at lift would straighten the knee before the swing.
    let start=.28*ease(p,.407,.662),finish=strike;
    let swing=ease(p,stance,1);
    // The left foot is under the hip at the vine or landing. Shorten
    // the right step into a flat second support, then push off from that
    // same print. Neither foot is suspended while the clock is stopped.
    const stop=Math.round(travel/route)*route-travel;
    const settle=i===1 && Math.abs(stop)<halfSwing;
    if(settle) {
      const rest=stop*stride-.115;
      // Travel ramps quadratically. Blend distance with its square
      // root so the short swing starts gently without rushing the heel
      // down at the end. Leave a moment of double support either side.
      const u=Math.abs(stop)/halfSwing;
      const progress=ease(.5*(u+Math.sqrt(u)),.035,1);
      if(stop>0) {
        to=rest;
        finish=0;
        swing=1-progress;
      } else {
        from=rest;
        start=0;
        swing=progress;
      }
    }
    f.phase=p;
    f.swing=swing;
    f.planted=swing===0 || swing===1;
    f.height=g.position.y;
    f.yaw=g.rotation.y;
    f.from.set(x*sc,g.position.y,g.position.z+from*sc);
    f.target.set(x*sc,g.position.y,g.position.z+lerp(from,to,swing)*sc);
    f.hold.copy(swing===1?f.target:f.from);

    const point=f.model;
    point.x=x;
    if(p<=stance) {
      f.pitch=strike*(1-ease(p,0,.103))+start;
      pivot(point,f,from,f.pitch);
    } else {
      pivot(point,f,from,start);
      pivot(end,f,to,finish);
      end.x=x;
      point.lerp(end,swing);
      const lift=4*swing*(1-swing);
      point.y+=(settle ? .037 : .047)*lift;
      f.pitch=lerp(start,finish,swing)+.092*lift*(1-swing);
    }
    const shadow=prints[i];
    shadow.position.set(x,.003,point.z+.04);
    shadow.rotation.set(0,0,0);
  }

  function leg(i) {
    const s=sides[i],f=feet[i];
    const thigh=bones[s.thigh],shin=bones[s.shin],ankle=f.ankle;
    // The hinge plane leans laterally toward the ankle. Solve the
    // triangle in that plane with the rig's actual (pre-bent) links.
    aim.copy(thigh.position).applyQuaternion(hip.quaternion).add(hip.position);
    aim.subVectors(f.model,aim);
    const a=shin.position,b=ankle.position;
    const rest=atan2(a.z,-a.y)-atan2(b.z,-b.y);
    const flex=Math.acos(clamp((aim.lengthSq()-a.lengthSq()-b.lengthSq())/(2*a.length()*b.length()),-1,1));
    shin.rotation.set(flex-rest,0,0);
    bent.copy(b).applyQuaternion(shin.quaternion).add(a);
    const pitch=atan2(bent.z,-bent.y)-atan2(aim.z,hypot(aim.x,aim.y));
    rotation.setFromEuler(angles.set(pitch,0,atan2(aim.x,-aim.y),'ZXY'));
    thigh.quaternion.copy(hip.quaternion).invert().multiply(rotation);
    ankle.rotation.set(f.pitch,0,0);
    ankle.quaternion.premultiply(rotation.multiply(shin.quaternion).invert());
  }

  return travel=>{
    for(let i=0;i<2;i++) {
      target(i,travel);
      leg(i);
    }
    dynamics.setStance(feet[0].planted,feet[1].planted);
  };
}

// Only the two level studio routes have known, unfolded travel. Keep the
// worker's facial animation, cloth and grasp passes, but sample the load
// and weight transfer by distance, even on a cold seek into mid-swing.
export function carryWalk(worker) {
  const {rig,g,hip,pose,dynamics}=worker;
  const {bones,chest,head,sides,studioPose,studioWalk}=rig;
  const route=worker.harvest?6:19; // whole strides between work stops
  const plant=footsteps(worker,route);
  const torso=bones[chest],face=bones[head];
  const chestAngle=new T.Quaternion(),headAngle=new T.Quaternion();
  let travel,sway,turn,dip;
  rig.studioPose=(t,action,work)=>{
    travel=g.position.z/(g.scale.y*studioWalk.stride);
    const phase=2*PI*travel;
    const drive=studioWalk.lift;
    sway=cos(phase)*drive;
    turn=sin(phase)*drive;
    dip=sin(phase)**2*drive;
    // Counter-rotate the shoulders, and swing the free arm from the
    // shoulder opposite the advancing foot. Ease it down before picking.
    torso.rotation.y=.10*turn;
    torso.rotation.z=-.018*sway;
    face.rotation.z=-.026*sway;
    if(worker.harvest) {
      const {arm,hand}=sides[1];
      bones[arm].rotation.x=.31*turn;
      bones[hand].rotation.y=.1+.06*sway;
    }
    studioPose(t,action,work,sway,true,false);
    // Let the shoulders round under the load, then straighten over the
    // last half stride. Distance gives the same effort on a cold seek.
    const remaining=route-travel%route;
    const effort=ease(travel%route,0,route-.7)*ease(remaining,0,.58);
    const bend=(worker.harvest?.039:.040)*effort;
    torso.rotation.x+=bend;
    face.rotation.x-=.7*bend;
    // Check the path over the case, or find the bunch before reaching.
    if(worker.harvest) {
      const {preview,reach,drop}=studioWalk;
      const watch=preview+reach;
      face.rotation.x=lerp(face.rotation.x,.255+.125*drop,watch);
      face.rotation.y=lerp(face.rotation.y,.50-.72*drop,watch);
    } else {
      const landing=Math.min(remaining,travel%route);
      face.rotation.x+=.115*(1-ease(landing,0,.68));
    }
    chestAngle.copy(torso.quaternion);
    headAngle.copy(face.quaternion);
  };
  worker.pose=(t,action)=>{
    pose(t,action);
    // Replace the free-roaming balance correction before the hands solve
    // to the basket or case. Transfer over the supporting boot, keeping
    // the case close and the hips slightly behind the load.
    torso.quaternion.copy(chestAngle);
    face.quaternion.copy(headAngle);
    const pick=studioWalk.reach||0;
    const lowering=worker.harvest ? .037 : .033;
    hip.position.set(-.047*sway+.012*pick,
      .875-lowering*dip-.019*pick,worker.harvest ? -.012 : -.029);
    hip.rotation.set(0,-.088*turn,.027*sway);
    // The case already rides on the hip. The hanging basket is in
    // actor space, so let it follow part of the sway a little later.
    const lag=dynamics.lag;
    lag[0]=worker.harvest ? -.019*sway-.009*turn : .004*turn;
    lag[1]=-.003-.003*turn*sway-(worker.harvest ? .014*dip : 0);
    lag[2]=.004*sway;
    plant(travel);
    rig.update();
  };
}
