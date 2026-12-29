// Six two-product demonstrations from the Terrace Market. Live alone on
// the upgraded side. The shopper's eye line stays fixed as the body moves.
import * as T from 'three';
import {fingerFit} from './campus-grading.js';
import {pads} from './campus-palms.js';
import {heldDigits} from './campus-hands.js';
import {cutGarments} from './campus-walkwear.js';
import {samples} from './campus-stall.js';

const {sin,cos,atan2,hypot}=Math;
const {smoothstep:ease}=T.MathUtils;
const up=new T.Vector3(0,1,0);
const v=(...args)=>new T.Vector3(...args);
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
export const market={
  92:{label:'Show the peel and fresh orange juice',seconds:9.54,visitor:-.24},
  93:{label:'Check the milk and kefir seals',seconds:10.18,visitor:.24,bottleFirst:true},
  94:{label:'Compare the aromas of beans and brew',seconds:10.72,visitor:.196},
  95:{label:'Compare kombucha and ruby hibiscus',seconds:11.49,visitor:-.314,bottleFirst:true},
  96:{label:'Offer still water before lime soda',seconds:9.72,visitor:-.137},
  97:{label:'Show the exposed guaraná seed',seconds:10.96,visitor:.27}
};

export function vendor(actor,id) {
  const {visitor,label,seconds,bottleFirst}=market[id];
  actor.obj.parent.userData.upgradeAction=label;
  const {drink,other,a,b}=samples(actor,id);
  const round=id===92,male=actor.spec.man;
  const arm={obj:other,centre:v(),side:1,key:'left',hold:1,angle:.766};
  const lot={round,radius:round?4.08:3.6};
  const focus=v(),one=v(),two=v(),target=v(),customer=v(visitor,1.635,1.836);
  const attention={ray:v(),printedPoint:()=>focus,studyArt:1};
  let elapsed,u,from,to,sway,lean,turn,load,ask,explain,inhale,pressure,fit,compare;
  function move(p,t) {
    elapsed=t-actor.phase;
    u=(elapsed%seconds)/seconds;
    const beat=(a,b,c,d)=>hold(u,a,b,c,d);
    const first=beat(.049,.189,.359,.505),second=beat(.391,.528,.801,.948);
    const right=bottleFirst?first:second,left=bottleFirst?second:first;
    const detail=beat(.172,.238,.299,.398);
    const show=beat(.504,.591,.653,.743);
    const present=beat(.638,.756,.829,.936);
    const pair=beat(.315,.416,.503,.592);
    ask=beat(.023,.046,.064,.114)+beat(.707,.776,.854,.91);
    explain=beat(.125,.163,.264,.343)+beat(.451,.522,.617,.686);
    inhale=id===94?beat(.492,.581,.637,.702):0;
    compare=beat(.376,.45,.517,.581);
    const lead=left-right;
    sway=p.sway=.018*lead+.006*sin(1.68*t+.22*id);
    lean=p.bend=.064+.053*pair+.052*present+.041*inhale+.013*sin(t*1.87);
    turn=-.116*lead+.014*cos(t*1.49);
    load=.306+.396*right+.223*present;

    let x=-.18+.073*right,y=1.142+.184*right,z=.362+.071*right;
    let angle=-.067-.143*right,roll=.044*right;
    let ox=.156-.05*left,oy=1.157+.179*left,oz=.353+.061*left;
    let pitch=-.126-.147*left,bank=-.071*left,twist=.04;
    switch(id){
      case 92:
        // Turn the calyx across the shopper's view before offering juice.
        twist+=.375*detail;
        bank-=.241*detail;
        pitch+=.313*detail;
        x+=.033*show;
        roll+=.069*sin(4.4*t)*show;
        break;
      case 93:
        // Compare unbroken closures at the same height.
        y+=.034*detail-.048*pair;
        oy+=.042*show+.024*pair;
        angle-=.108*detail;
        bank-=.147*show;
        oz+=.03*show;
        break;
      case 94:
        // Smell the fresh roast and then the brew. Draw it down below
        // the mouth before offering it forward.
        ox-=.029*detail;oy+=.036*detail;oz-=.073*detail;
        x+=(-.039-x)*inhale;y+=(1.442-y)*inhale;z+=(.272-z)*inhale;
        angle-=.108*inhale;
        pitch+=.276*detail;
        break;
      case 95:
        // Show the live tea seal first, then the colour of the infusion.
        angle-=.098*detail;roll+=.159*detail;
        ox+=.048*show;
        oy+=.053*show;oz+=.027*show;
        break;
      case 96:
        // Hold the tumblers together before lifting just the soda.
        x+=.021*pair;
        ox-=.016*pair;
        y+=.039*show;
        roll+=.081*show;
        pitch+=.123*detail;
        break;
      case 97:
        // Present the pale aril and dark seed in a shallow dish.
        pitch+=.49*detail;bank-=.117*detail;
        ox-=.041*detail;oz+=.063*detail;
        y-=.045*show;
        break;
    }
    const h=male?.068:0;
    x+=.021*pair;
    z+=.023*pair;
    y+=.06*pair;
    ox-=.021*pair;
    oy+=.062*pair;
    oz+=.023*pair;
    if(bottleFirst) {
      oy-=.076*present;oz+=.086*present;
      pitch+=.136*present;
    } else {
      y-=.086*present;z+=.118*present;
      angle+=.142*present;
    }
    // The arm at rest settles beside the ribcage between lifts.
    // Keep the weight of the hands at different heights,
    // especially under heavy sealed bottles.
    const ready=1-.98*pair;
    const lowR=(1-right)*ready, lowL=(1-left)*ready;
    x+=.022*lowR;
    y-=(bottleFirst?.086:.107)*lowR;
    oy-=(round?.054:.078)*lowL;
    z-=.021*lowR;
    oz-=.019*lowL;
    drink.position.set(x,y+h+.003*sin(2.307*t),z);
    other.position.set(ox,oy+h+.004*sin(2.141*t-.26),oz);
    drink.rotation.set(angle,0,roll,'ZXY');
    other.rotation.set(pitch,twist,bank,'ZXY');

    const axis=up.clone().applyQuaternion(other.quaternion);
    const offset=lot.radius*.01+.0154*(male?1.1:1);
    const palm=v(cos(arm.angle),0,sin(arm.angle)).applyQuaternion(other.quaternion);
    arm.centre.copy(other.position);
    p.left=palm.multiplyScalar(offset).add(arm.centre).addScaledVector(axis,round?-.0188:0).toArray();
    p.right=drink.position.toArray();
    const rightAxis=up.clone().applyQuaternion(drink.quaternion);
    p.grip={right:{axis:rightAxis.toArray()},left:{axis:axis.toArray(),close:1}};
    p.pole={right:[-1.04-.392*right-.356*inhale-(male?.243:0)+.691*lowR,-1,-.354],
      left:[1.054-.704*lowL+.426*left+.247*pair+(id===94?.293*detail:0),-1+.158*left,-.391]};
    one.copy(drink.position).addScaledVector(rightAxis,a.height);
    two.copy(other.position).addScaledVector(axis,b.height);
    from=bottleFirst?one:two;
    to=bottleFirst?two:one;
    p.look=from.toArray();
  }

  // The neck follows after the initial saccade. Interpolate in sight
  // direction so a near-to-far look stays smooth at either endpoint.
  function animate(mesh,p,t,face) {
    if(!fit) {
      fit=cutGarments(mesh,actor);
      pressure=pads(mesh,-1,4.2);
      heldDigits({...mesh,groups:mesh.groups.filter(g=>g.side<0)},actor);
      fingerFit(mesh,actor,lot,arm);
      const post=actor.afterPose;
      const hand=mesh.groups.find(g=>g.name==='Hand R');
      const row=hand.vert+14*23,knuckle=v(),vertex=v(),inv=new T.Quaternion();
      actor.afterPose=()=>{
        arm.fit();
        post();
        knuckle.set(0,0,0);
        for(let n=row;n<row+23;n++)knuckle.add(vertex.fromArray(actor.rig.positions,3*n));
        knuckle.divideScalar(23).sub(drink.position).applyQuaternion(inv.copy(drink.quaternion).invert());
        drink.rotateY(atan2(knuckle.x,knuckle.z)+1.38);
        a.update?.(elapsed);
        b.update?.(elapsed);
      };
    }
    fit(0,0);
    pressure(load);
    arm.lock();
    const eye=v(sway,mesh.head*.01-.149*lean,.076+.529*lean);
    const look=(clock,out)=>{
      const mix=hold(clock,.367,.465,.835,.956);
      const near=hold(clock,.089,.177,.647,.747);
      out.lerpVectors(from,to,mix).sub(eye);
      const far=customer.clone().sub(eye);
      const dist=1/((1-near)/far.length()+near/out.length());
      out.normalize().lerp(far.normalize(),1-near).setLength(dist);
    };
    look(u,focus);look(u-.012,target);
    const yaw=.76*atan2(target.x,target.z);
    const pitch=.774*atan2(-target.y,hypot(target.x,target.z));
    focus.add(eye);
    const blink=hold(u,.547,.583,.637,.683)*inhale;
    const nod=.065*hold(u,.745,.79,.805,.857);
    Object.assign(attention,{grin:.179+.321*ask+.126*inhale+.062*cos(1.38*t),
      focus:.067+.723*blink+.067*compare,accent:.194*ask+.157*explain,
      breath:.052+.047*inhale+.025*cos(1.73*t)+explain*(1-inhale)*(.157+.134*sin(14.73*t))});
    face(t,{voice:explain*(1-inhale),listen:ask,emphasis:ask},null,0,attention);
    return {shoulder:turn,bank:.021*sin(.863*t)-.48*sway,tilt:-.021+.049*compare+.025*ask,
      localTurn:yaw-turn+(male?.016:.087),localNod:pitch-.86*lean+nod};
  }
  return {move,animate};
}
