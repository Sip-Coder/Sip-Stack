import {handleService} from './equip-service.js';
import {toolGrip} from './equip-tool-grip.js';
import {wrapHandle} from './equip-carry.js';
import * as T from 'three';

// Cross sections measured on the serving rigs, in metres. The source
// offsets include the stems, flared rims and off-centre handles.
const actions={
  'Pour wine by the stem': {stem:true},
  'Pour a tasting flight': {square:true},
  'Pour mineral water': {},
  'Serve juice': {spout:true},
  'Pour milk': {},
  'Serve cultured milk': {teacup:true},
  'Pour from a can': {can:true},
  'Shake and pour': {shaker:true},
  'Pull a pint': {tap:true},
  'Work the soda tap': {tap:true},
  'Steep and pour': {handle:.082,teacup:true},
  'Pour horchata': {handle:.090}
};

const smooth=T.MathUtils.smoothstep;
const v=new T.Vector3(),target=new T.Vector3(), axis=new T.Vector3();
const rotation=new T.Quaternion(), up=new T.Vector3(0,1,0);

function profile(actor,joint,square) {
  const {skinIndex,position}=actor.geometry.attributes;
  // Collect the lathed rings. Omit small details like printed labels.
  const levels=new Map();
  for(let i=0;i<position.count;i++) if(skinIndex.getX(i)===joint) {
    const y=position.getY(i);
    if(!levels.has(y)) levels.set(y,[]);
    levels.get(y).push(Math.hypot(position.getX(i),position.getZ(i)));
  }
  const rings=Array.from(levels).filter(([,a])=>a.length>=8)
    .map(([y,a])=>[y,square?Math.min(...a):Math.max(...a)]).sort((a,b)=>a[0]-b[0]);
  return (y,angle)=>{
    let i=1;
    while(i<rings.length-1 && y>rings[i][0]) i++;
    const [y0,r0]=rings[i-1], [y1,r1]=rings[i];
    let r=T.MathUtils.clamp((y-y0)/(y1-y0),0,1)*(r1-r0)+r0;
    if(square) r*=1+.155*Math.sin(2*angle)**2;
    return r;
  };
}

// Rotate around the lip, rather than the base: the stream stays centred
// in the receiving glass. Tip only narrow-necked vessels. Kettles, taps
// and jugs deliver from their own offset spouts.
function pour(actor,sides,config) {
  const {bones}=actor.skeleton, waist=actor.userData.equipPanels.x;
  const bottle=bones[1], stream=bones[waist-2];
  const objects=[bones[waist-4],bottle];
  const radii=[profile(actor,waist-4,false),config.handle?()=>.009:profile(actor,1,config.square)];
  const inverse=[new T.Quaternion(),new T.Quaternion()];
  const tilt=[bottle,...sides[1].grip];
  // The two hands put objects down at different times. Holds end before
  // the reach home. Tap handles take a little longer to grasp again.
  const release=[7.44,config.tap ? 4.19 : 5.29];
  const close=[10.79,config.tap ? 12.27 : 10.46];
  let time;
  if(config.shaker) tilt.push(bones[2]);
  return {
    pose(t) {
      time=t;
      if(!config.tap && !config.handle) {
        const weight=smooth(t,0,.65)*(1-smooth(t,3.14,3.85));
        const turn=config.shaker || config.spout ? .298 : config.can ? .365 : .224;
        rotation.setFromAxisAngle(axis.set(0,0,1),weight*turn);
        const origin=stream.position;
        for(const part of tilt) {
          part.position.sub(origin).applyQuaternion(rotation).add(origin);
          part.quaternion.premultiply(rotation);
        }
      }
      for(let j=0;j<2;j++) inverse[j].copy(objects[j].quaternion).invert();
      // Lower the thumb below the lip of the short cups. Leave space
      // below the wide wine bowl for the pinching thumb and forefinger.
      const drop=config.stem ? .008 : config.teacup ? .017 : 0;
      const shift=drop*(1-smooth(time,7.73,8.12)+smooth(time,10.43,10.82));
      for(const part of sides[0].grip) part.position.y-=shift;
      // Withdraw to the outside before passing the vessel on the way
      // back. A straight pull home passes through the back of the bottle.
      for(let j=0;j<2;j++) {
        const a=t-release[j], b=close[j]-t;
        if(config.stem) {
          // The palm heel sits beside the wine stem and the bottle's
          // label. Keep the four fingertips registered independently.
          const offset=j?.0042:-.005;
          const seat=1-smooth(a,.1,.42)+smooth(-b,-.5,-.16);
          sides[j].grip[0].position.add(v.set(offset*seat,0,0).applyQuaternion(objects[j].quaternion));
        }
        if(config.square) {
          // The corner of the square bottle stands proud of the label,
          // especially when the arm rolls inwards for the pour.
          const object=objects[j];
          const hand=sides[j].grip[0];
          v.subVectors(hand.position,object.position).applyQuaternion(inverse[j]);
          const roll=smooth(-v.z,.008,.038);
          const outset=j ? .004+.012*roll+.005*smooth(-v.z,.035,.044) : .0044;
          const seat=1-smooth(a,.12,.43)+smooth(-b,-.52,-.21);
          hand.position.add(target.set(sides[j].sign*outset*seat,0,0).applyQuaternion(object.quaternion));
        }
        const arc=smooth(a,.03,.39)*(1-smooth(a,.47,.83))
          +smooth(b,-.29,.025)*(1-smooth(b,.18,.55));
        const width=j ? (config.tap ? .042 : .05) : config.stem ? .044 : .052;
        for(const part of sides[j].grip) part.position.x+=sides[j].sign*width*arc;
      }
    },
    fit(sign,f,p,pad,pulse) {
      const j=sign<0?0:1, object=objects[j];
      const x=j && config.handle || 0;
      const toLocal=pt=>pt.sub(object.position).applyQuaternion(inverse[j]);
      const fromLocal=pt=>pt.applyQuaternion(object.quaternion).add(object.position);
      // Lift each fingertip before the arm retracts, then close the hand
      // once it has arrived. Locking over the entire reach stretches digits.
      const lag=.014*f;
      const pressure=1-smooth(time,release[j]+lag,release[j]+lag+.275)
        +smooth(time,close[j]-lag,close[j]-lag+.275);
      if(!pressure) return;
      const thumb=f===4, stem=!j && config.stem;
      const r=radii[j];
      if(stem) {
        // Pinch the narrow stem. Oppose the thumb, curl the outer fingers
        // underneath, and clear the foot of the glass as it goes down.
        const height=.021+.017*f;
        const point=(i,x,y,z)=>p[i].lerp(fromLocal(target.set(x,y,z+
          (thumb?-.009:.022)*(1-pressure))),pressure);
        if(thumb) {
          point(2,-.018,.071,-.035);
          point(6,-.005,.076,-.029);
          point(9,.001,.068,-.0085);
        } else {
          const flex=(f<2 ? .002 : .0005)*pulse+(f%2?.00024:0);
          point(2,-.009,height,.026+flex);
          point(6,.004-.002*f,height-.001,.013+flex-(f===3 ? .00135 : 0));
          point(9,f===3 ? .0106 : .012,height-.002,.001+.002*f+flex);
        }
        return;
      }
      // Let each finger wrap a different arc according to its length and
      // initial knuckle position. Use a shallower arc as it releases.
      const a=toLocal(target.copy(p[2]));
      let theta=Math.atan2(a.z,sign*(a.x-x));
      const rim=r(a.y,theta)+pad;
      const flex=thumb ? -1 : 1;
      const spread=flex*(.002*pulse+.001*(f-1.5))/rim;
      const arc=flex*Math.min(.83,(f===0 ? .016 : .020)/rim);
      const project=(k,angle,allowance)=>{
        const pt=toLocal(v.copy(p[k]));
        const ease=config.square ? (thumb ? .034 : .008) : config.stem ? .015 : 0;
        const clearance=((thumb ? .019 : .006)+ease)*(1-pressure);
        // Leave room below the bowl where the little finger rests.
        let extra=config.stem && thumb ? .00038 : 0;
        if(config.square) {
          if(j) {
            extra=thumb ? .00195 : f===0 ? -.00064 : f===1 ? .00004 : f===3 ? .00082 : .00025;
            const tipped=1-smooth(time,3.1,4.1)+smooth(time,12.3,13.3);
            extra-=tipped*(f===2 || f===3 ? .00088 : .00063);
          }
          // The shorter little finger sits closer to the glass foot.
          else extra=!f ? .00855 : thumb ? .00135 : .00053;
        }
        const radius=r(pt.y,angle)+pad+allowance+clearance+extra;
        target.set(x+sign*radius*Math.cos(angle),pt.y,radius*Math.sin(angle));
        p[k].lerp(fromLocal(target),pressure);
      };
      if(thumb) theta=Math.min(theta,-.62);
      project(2,theta,.0025);
      project(6,theta+arc+spread,.00035);
      project(9,theta+arc*1.67+spread,-.0004);
    }
  };
}

export function fingerMotion(actor,sides,id,cup) {
  const {action,duration}=actor.userData;
  const config=actions[action];
  const service=config ? pour(actor,sides,config) : handleService(actor,sides,id);
  const tool=action==='Inspect a sample' && toolGrip(actor);
  const load=action.startsWith('Carry') && actor.skeleton.bones.at(-1);
  const table=action==='Talk and listen' || action==='Follow a line of text';
  const walking=action==='Walk the aisle';
  let cycle=0;
  return {
    pose(time) {
      const t=time%duration;
      cycle=t*2*Math.PI/duration;
      service?.pose(t);
    },
    flex(hand,sign,f,p,pad) {
      // Sequential flexion: index leads, ring and little finger follow.
      // Use independent proximal and distal turns with fixed segment lengths.
      const phase=Math.round(duration/2+.5)*cycle+.61*id+.9*sign-.67*f;
      const pulse=Math.sin(phase+.27*Math.sin(cycle+f));
      if(load) return wrapHandle(load,sign,f,p,pulse);
      if(cup && sign<0) return cup.fit(f,p,pulse);
      if(tool && (sign>0 || id===6)) return tool(hand,sign,f,p,pad,pulse);
      if(cup) return cup.support(f,p,pulse);
      const free=walking ? 1 : service ? 1-smooth(hand.position.y,.92,1.17) : 0;
      const lift=table ? smooth(hand.position.y,.85,.96) : 0;
      // Held grips keep the previous curl. The reading rest rises from the
      // index to the little finger, and the ring follows the little finger.
      const cascade=table && f<4 ? [1.22,1.10,1.00,.88][f] : f===4 ? .55 : 1;
      const linked=table && f===1 ? .06 : table && f===0 ? .03 : 0;
      const rest=table ? .11*(1-.35*lift) : 0;
      const amplitude=table ? rest+.16*lift : .069+.141*free;
      // A seated curl stays still. The table contact is set from one pose,
      // and a curl pulse would push a fingertip through the page or table.
      const wave=table && lift<.2 ? 0 : pulse;
      const sway=table && lift<.2 ? pulse : wave;
      const shape=table ? (.52+.55*wave+linked+.08*(2-Math.min(f,3))) : (.48+.9*pulse+.16*(2-f));
      const angle=-sign*amplitude*shape*cascade;
      axis.set(0,0,1).applyQuaternion(hand.quaternion);
      rotation.setFromAxisAngle(axis,angle);
      const turn=(pt,pivot)=>pt.sub(pivot).applyQuaternion(rotation).add(pivot);
      turn(p[6],p[2]); turn(p[9],p[2]);
      const dip=table && f===0 ? .57 : table ? .75 : .6;
      rotation.setFromAxisAngle(axis,angle*dip-.027*sign*Math.sin(phase-.7)*(table?lift:1));
      turn(p[9],p[6]);
      if(table) {
        const gap=f===0 ? .056 : f===1 ? .030 : f===3 ? .046 : .034;
        rotation.setFromAxisAngle(up,(1-lift)*gap*sway);
        turn(p[6],p[2]); turn(p[9],p[2]);
      }
      service?.fit(sign,f,p,pad,pulse);
    }
  };
}
