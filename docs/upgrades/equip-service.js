import * as T from 'three';

const smooth=T.MathUtils.smoothstep;
const axis=new T.Vector3(1,0,0);
const forward=new T.Quaternion().setFromAxisAngle(axis,-Math.PI/2);

export function handleService(actor,sides,id) {
  if(id!==25 && id!==38)return null;
  const espresso=id===25;
  const {bones}=actor.skeleton;
  const wheel=espresso && bones[45];
  const anchor=new T.Vector3(),goal=anchor.clone(),to=anchor.clone();
  const spin=new T.Quaternion(),frame=spin.clone();
  const cups=espresso ? [bones[0],bones[1]] : [bones[2],bones[6]];
  const open=espresso ? [6.09,6.63] : [2.78,9.72];
  const close=espresso ? [9.39,21.47] : [11.92,12.35];
  const pressure=(side,lag=0)=>1-smooth(time,open[side]+lag,open[side]+.14+lag)
    +smooth(time,close[side]-.17-lag,close[side]-lag);
  let time,turn,pass,back;
  const release=[0,0];
  return {
    pose(t) {
      time=t;
      for(let side=0;side<2;side++) {
        // Support the decanter with the fingers when the wrist rolls
        // inwards over the flight. Keep the heel off the far handle.
        const lift=!espresso && side ? smooth(t,3,4)*(1-smooth(t,8.77,9.4)) : 0;
        const gap=espresso ? side?.0018:.0026 : .0036+.00265*lift;
        const dir=sides[side].sign*(espresso?-1:1);
        const x=dir*pressure(side)*gap;
        const a=t-open[side],b=close[side]-t;
        // Unhook the fingers before sweeping the wrist past the post.
        const arc=smooth(a,-.04,.15)*(1-smooth(a,.25,.53))+
          smooth(b,-.05,.16)*(1-smooth(b,.25,.5));
        release[side]=.034*arc;
        const reach=anchor.set(dir*release[side],0,(espresso ? side ? -.037:-.019 : .018)*arc).applyQuaternion(cups[side].quaternion);
        for(const joint of sides[side].grip)joint.position.add(reach);
        sides[side].grip[0].position.add(anchor.set(x,0,0).applyQuaternion(cups[side].quaternion));
      }
      if(!espresso)return;
      // Reach to the right edge of the wheel, then turn with the spindle.
      // Start the lateral movement before reaching the end of the wand.
      turn=smooth(t,11.15,11.7)*(1-smooth(t,18.29,18.78));
      if(!turn)return;
      const {grip}=sides[1],hand=grip[0];
      anchor.copy(hand.position);
      frame.copy(wheel.quaternion).multiply(forward);
      spin.copy(hand.quaternion).slerp(frame,turn).multiply(frame.copy(hand.quaternion).invert());
      const space=.028*(1-smooth(t,11.49,11.71)+smooth(t,18.25,18.47));
      goal.set(.069+space,-.004,-.04).applyQuaternion(wheel.quaternion).add(wheel.position);
      goal.lerp(anchor,1-turn);
      // Approach the exposed rim from the outside. Lead the opening
      // with the thumb, then let the fingers close around the far edge.
      pass=smooth(t,11.15,11.424)*(1-smooth(t,11.424,11.82))+
        smooth(t,18.15,18.565)*(1-smooth(t,18.565,18.78));
      back=smooth(t,11.4,11.565)*(1-smooth(t,11.565,11.819))+
        smooth(t,18.15,18.365)*(1-smooth(t,18.365,18.57));
      goal.add(to.set(.108*pass,0,-.038*back).applyQuaternion(wheel.quaternion));
      for(const joint of grip) {
        joint.position.sub(anchor).applyQuaternion(spin).add(goal);
        joint.quaternion.premultiply(spin);
      }
    },
    fit(sign,f,p,pad,pulse) {
      if(!turn||sign<0) {
        // The outward-pointing handles on the coffee rig are mirrored in
        // the vessel frames. Use the actual vertical returns of the two
        // handles and lift the index finger over their upper bends.
        const left=sign<0;
        const side=left?0:1,object=cups[side];
        const dir=espresso ? -sign : sign;
        const strength=pressure(side,.011*f);
        if(!strength)return;
        const set=(k,x,y,z)=>p[k].lerp(to.set(dir*(x+.51*release[side]),y,espresso?-z:z)
          .multiply(object.scale).applyQuaternion(object.quaternion).add(object.position),strength);
        const handle=espresso ? left?.084:.079 : left?.097:.083;
        const y=(espresso ? left?.027:.022 : .034)+.016*f;
        if(f===4) {
          const high=espresso ? left?.087:.081 : .107;
          set(2,handle+.008,high-.005,-.030);
          set(6,handle-.006,high,-.017);
          set(9,handle-.019,high+(espresso ? left?-.0042:-.0023 : .0032),-.007+.00045*pulse);
        } else {
          const lift=espresso ? (f===3 ? left?.00005:.0016 : f===0?.00005:-.00055)
            : (f===0?-.0006:-.0003);
          set(2,handle+.019,y+.002,.021+.00038*pulse);
          set(6,handle+.001,y,.01555+lift);
          set(9,handle-.012,y-.001+.00052*pulse,.0093+lift);
        }
        if(f<4) {
          // Follow part of the outward arc while lifting the hooked
          // tips tangentially clear of the handle's vertical return.
          const spread=2.5*strength*(1-strength)+1.25*release[side]/.034*strength;
          const over=anchor.set(0,0,(espresso?-.016:.016)*spread).applyQuaternion(object.quaternion);
          for(const j of [2,6,9])p[j].add(over);
        }
        return;
      }
      const grip=smooth(time,11.525,11.82)*(1-smooth(time,18.15,18.475));
      if(!grip)return;
      const set=(i,x,y,z)=>p[i].lerp(to.set(x+.101*pass,y,f===4 ? z-.017*(1-grip) : z-.024*back).applyQuaternion(wheel.quaternion).add(wheel.position),grip);
      if(f===4) {
        set(2,.055,.022,-.049);
        set(6,.037,.029,-.045);
        set(9,.018,.018,-.042);
      } else {
        const y=(f-1.5)*.017-.004;
        const x=Math.sqrt((.049+pad)**2-y*y);
        set(2,x+.003,y,-.002);
        set(6,x+.0011,y,.019);
        set(9,x-.0026,y,.036+.00036*pulse);
      }
    }
  };
}
