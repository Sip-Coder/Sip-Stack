import {equipNeck} from './equip-neck.js';
import {fitStaff} from './equip-proportions.js';
import {shoulderFit} from './equip-shoulder.js';
import {aisleWalk, aisleTrousers} from './equip-aisle.js';
import {walkingCoat} from './equip-lab-coat.js';
import {sampleCup} from './equip-cup.js';
import {cargo} from './equip-carry.js';
import {fingerMotion} from './equip-grips.js';
import {pageContact} from './equip-reading-hand.js';
import {handStudy} from './equip-hands.js';
import {fitEquipHands} from './equip-hand-fit.js';
import * as T from 'three';
import {expressionStudy} from './equip-expression.js';
import { serviceSetting, cooperTools, sampleTask } from './equip-props.js';

// Equip's tracks are absolute transforms, including the face, grips and props.
// Find the panels by their first two rest rings (as in check-equip-arms).
// Counts before the waist and after each hand depend on the tools in the clip.
function staffRig(root) {
  const {position, skinIndex} = root.geometry.attributes;
  const bones = root.skeleton.bones;
  let waist;
  const arms = [];
  for (let i = 0; i < position.count - 2; i++) {
    if (position.getX(i) || position.getX(i+2)) continue;
    const a = position.getY(i), b = position.getY(i+2);
    if (a === Math.fround(.041) && b === Math.fround(.080)) waist = skinIndex.getX(i);
    if (a === Math.fround(-.262) && b === Math.fround(-.240)) arms.push(skinIndex.getX(i));
  }
  const stride = arms[1] - arms[0], neck = arms[0] - 8;
  if (arms.length !== 2 || ![10,11].includes(stride) || ![2,3].includes(neck-waist)) {
    throw new Error('Unknown staff rig');
  }
  root.userData.equipPanels = new T.Vector4(waist,neck,...arms);
  const sides = arms.map((i,index) => ({
    sign: index ? 1 : -1,
    leg: bones.slice(i-4,i),
    arm: bones.slice(i,i+3),
    grip: bones.slice(i+3,i+stride-4)
  }));
  return {
    torso: bones.slice(waist,neck),
    face: bones.slice(neck,neck+4),
    sides
  };
}

const down = new T.Vector3(0,-1,0);
const axis = new T.Vector3(), bend = new T.Vector3(), ray = new T.Vector3();

// Rotate each pair around its original bend plane. Bone lengths are authored
// per actor and per frame (e.g. the last inch of a reach over a worktop).
// Let the clavicle travel for the last few mm instead of stretching the arm.
function solve([upper, lower, joint], anchor, target, sign, hand, pole) {
  const upperLength = (sign ? .311 : .445) * upper.scale.y;
  const lowerLength = (sign ? .261 : .434) * lower.scale.y;
  axis.subVectors(target, anchor);
  const distance = axis.length();
  axis.normalize();
  const length = Math.min(distance, upperLength + lowerLength - .00035);
  const along = (upperLength**2 - lowerLength**2 + length**2) / (2 * length);
  const radius = Math.sqrt(Math.max(0, upperLength**2 - along**2));

  // Use the recorded elbow/knee as a pole. A little extra outward rotation
  // of the humerus leaves room for sleeves as the ribcage turns.
  bend.subVectors(pole || lower.position,anchor);
  if (!pole && sign) {
    bend.x += sign * .046;
    // Let the elbow follow the palm around a handle. Bias the pole
    // behind the wrist to limit radial deviation on raised utensils.
    bend.addScaledVector(ray.copy(down).applyQuaternion(hand.quaternion),-.112);
  } else if (!sign) bend.z += .042;
  bend.addScaledVector(axis, -bend.dot(axis)).normalize();
  upper.position.copy(target).addScaledVector(axis,-length);
  lower.position.copy(upper.position).addScaledVector(axis,along).addScaledVector(bend,radius);
  joint.position.copy(lower.position);
  upper.quaternion.setFromUnitVectors(down,ray.subVectors(lower.position,upper.position).normalize());
  lower.quaternion.setFromUnitVectors(down,ray.subVectors(target,lower.position).normalize());
  joint.quaternion.slerpQuaternions(upper.quaternion,lower.quaternion,.5);
}

function turn(bone, pivot, rotation, shift) {
  bone.position.sub(pivot).applyQuaternion(rotation).add(pivot).add(shift);
  bone.quaternion.premultiply(rotation);
}

// Anchor the supporting hands at the actual page or table surface. The
// guests have different heights and hand scales. Measure the lower edge
// of each resting grip before adding gestures, then solve the arms to it.
function tableContact(root,sides,id,digits) {
  if(root.userData.action==='Follow a line of text')return pageContact(root,sides,id);
  const sample=root.userData.animate;
  sample(id===34 ? 4 : 0);
  root.updateMatrixWorld(true);
  const point=new T.Vector3(), pivot=new T.Vector3(), move=new T.Vector3();
  const q=new T.Quaternion(),euler=new T.Euler();
  const {skinIndex}=root.geometry.attributes;
  const mesh=digits();
  const hands=sides.map(({grip},side)=>{
    const start=root.skeleton.bones.indexOf(grip[0]);
    let lowest=Infinity;
    const [a,b]=mesh.userData.digits[side];
    for(let i=a;i<b;i++) lowest=Math.min(lowest,mesh.geometry.attributes.position.getY(i));
    for (let i=0;i<skinIndex.count;i++) {
      const j=skinIndex.getX(i)-start;
      if (j===0 && root.geometry.attributes.position.getY(i)>-.04)
        lowest=Math.min(lowest,root.getVertexPosition(i,point).y);
    }
    return {grip,neutral:grip[0].position.y,correction:.78515-lowest};
  });
  sample(0);
  return cycle=>{
    for (const {grip,neutral,correction} of hands) {
      const hand=grip[0];
      const lift=T.MathUtils.smoothstep(hand.position.y-neutral,.018,.125);
      // As a hand leaves the table, turn the palm inward and sweep the
      // wrist slightly on the stressed beats. Release back into the rest.
      const accent=Math.sin(cycle*4+.44*Math.sin(cycle*3));
      q.setFromEuler(euler.set(.066*lift*accent,-.102*lift,.12*lift));
      pivot.set(0,.056*hand.scale.y,0).applyQuaternion(hand.quaternion).add(hand.position);
      move.set(.026*lift*accent,correction*(1-lift),-.014*lift);
      for (const part of grip) turn(part,pivot,q,move);
    }
  };
}

// Some visitors have a cross-body pouch on the negative X hip. Only
// its outer leather gusset projects beyond the buckle at x = -183 mm.
// Slim this panel over the belt and scale its normals by the inverse.
// The strap and buckle keep their original positions and skin weights.
function fitSatchel(root) {
  const {skinIndex, position, normal} = root.geometry.attributes;
  const waist = root.userData.equipPanels.x;
  const factor = .383;
  const n = new T.Vector3();
  let fitted = false;
  for (let i=0; i<position.count; i++) {
    const joint=skinIndex.getX(i), x=position.getX(i);
    if ((joint!==waist && joint!==waist+1) || x>=-.19 || position.getY(i)>.16) continue;
    position.setX(i, -.17 + factor*(x+.17));
    n.fromBufferAttribute(normal,i);
    n.x/=factor;
    n.normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
    fitted = true;
  }
  return fitted;
}

export function upgradeStaff(root, row) {
  fitEquipHands(root);
  const {action, duration} = root.userData;
  const {torso, face, sides} = staffRig(root);
  const animate = root.userData.animate = fitStaff(root,row);
  const [hips, chest] = torso;
  const [head] = face;
  const sample = action === 'Inspect a sample';
  const carry = action.startsWith('Carry');
  const walking = action === 'Walk the aisle';
  const stride = walking && aisleWalk(root,hips,chest,face,sides);
  const counterPour=[
    'Pour a cup','Pour from a can','Pour horchata','Pour milk','Pour mineral water',
    'Pull a pint','Serve cultured milk','Serve juice','Shake and pour','Steep and pour',
    'Work the soda tap'
  ].includes(action);
  const satchel = walking && fitSatchel(root);
  const seated = action === 'Talk and listen' || action === 'Follow a line of text';
  const lab = sample && /technician|dairy specialist/i.test(row.role);
  const aroma = sample && /Barista|Tea specialist|Brewer/.test(row.role);
  const grower = row.role === 'Grower';
  const id = Number(row.image.match(/shots-(\d+)/)[1]);
  const bias = id % 2 ? 1 : -1;
  // Fit the jacket over a flexing knee. Short aprons and the wrap skirt
  // already have enough ease, but the long lab coat follows the thigh.
  const coat = /coat/i.test(row.look);
  const setting = serviceSetting(root, action, seated, root.userData.equipPanels.x, sides);
  const held = sample ? root.skeleton.bones[0] : carry ? root.skeleton.bones.at(-1) : null;
  const tray=action==='Carry a tray';
  const drape=coat && tray ? walkingCoat(root,hips,sides) : null;
  const shoulders=shoulderFit(root,chest,sides);
  const trousers=walking ? aisleTrousers(root,hips,sides) : null;
  if(carry) cargo(root,row,held);
  const cooper = row.role === 'Cooper' ? cooperTools(root, held, sides) : null;
  const useTool = sample && !cooper && sampleTask(root,row,held,sides[1]);
  const pivot = new T.Vector3(), delta = new T.Vector3(), shift = new T.Vector3();
  const pole = new T.Vector3(), across = new T.Vector3();
  const neck = new T.Vector3(), shoulder = new T.Vector3(), wrist = new T.Vector3();
  const turnHand = new T.Quaternion(), q = new T.Quaternion(), angles = new T.Euler();
  const rotation = (x,y,z) => q.setFromEuler(angles.set(x,y,z));
  const [left,right] = sides.map(side => side.grip[0]);

  // Filter vertical movement around this actor's own average carrying
  // height. The sloshing-sensitive tray gets more damping than a crate.
  let carryHeight=0;
  if(carry) {
    for(let k=0;k<24;k++) {
      animate(k*duration/24);
      carryHeight+=held.position.y/24;
    }
    animate(0);
  }
  const cup=sample && !cooper ? sampleCup(root,held,sides,!useTool) : null;
  const twoHands=cup && !useTool;
  const inspection=sample && !cooper;
  const stir=useTool && row.location.endsWith('Process');
  const localReach=new T.Vector3(), chestInverse=new T.Quaternion();
  const scent=twoHands && aroma;
  const expression = expressionStudy(root,face,sides,held,id,scent);
  // All staff share one source mesh. Use the common 15–18 degree
  // overlap unless a fitted profile has been supplied.
  const profile=root.userData.neckProfile??(id===36?'female':id===4?'male':'standard');
  const flex=equipNeck(root,chest,head,profile);
  const delayed=new T.Quaternion();
  const lagSeconds=.11;
  const fingers=fingerMotion(root,sides,id,cup);
  const tap=action==='Work the flight taps';
  const fineService=id===18 || id===25 || id===38;
  const digits=handStudy(root,sides,fingers,grower || fineService);
  const seat = seated && tableContact(root,sides,id,digits);
  const perform = (time,preview=false) => {
    // Everything is rebuilt from one sample. No previous frame is needed
    // for a paused pose, a jump around the loop, or a split comparison.
    animate(time);
    const load = walking && stride(time);
    setting?.(time % duration);
    const cycle = time * 2 * Math.PI / duration;
    if (seat) seat(cycle,time);
    fingers.pose(time);
    const scale = hips.scale.y;
    const footA = sides[0].leg[3].position, footB = sides[1].leg[3].position;
    const step = (footA.z - footB.z) / scale;
    const support = (walking ? load : footA.y - footB.y) / scale;
    const beat = Math.sin(cycle * Math.max(1,Math.round(duration/4)) + id);
    // Different attendants pause at the top of the lift for different
    // lengths of time. The phase change fades to zero at the loop seam.
    const beatShift=twoHands ? .22*Math.sin(id*1.47)*(1-Math.cos(cycle)) : 0;
    const samplePhase=cycle+.14+beatShift;
    const lift=.5+.5*Math.sin(samplePhase);
    const inspect=scent ? T.MathUtils.smoothstep(lift,.09,.98) : lift*lift;
    const inhale=scent ? T.MathUtils.smoothstep(lift,.88,1) : 0;
    // During a two-handed lift, roll the handle towards the working
    // forearm. The elbow trails the rising hand instead of folding the
    // wrist back on itself. Keep the support palm in the vessel frame.
    const ease=.12+.88*inspect;
    const tilt = (right.position.y - left.position.y) / scale;
    const travel = (left.position.x + right.position.x) / (2 * scale);
    // Keep the cup and its supporting hand in one frame. A free hand
    // can leave that frame to grasp a probe or mixing rod independently.
    const strike = cooper?.(cycle);
    if (held && !cooper) {
      pivot.copy(held.position);
      if (sample) {
        const arc = Math.cos(samplePhase);
        if (useTool) {
          // Leave room for the other hand and the probe above the rim.
          delta.set(.04+.031*arc,-.082*lift-.039,.069);
          rotation(.023*arc-.048,.12*arc+.124,0);
        } else if (grower) {
          delta.set(.103*arc,.014*inspect-.017,.058+.032*(1-lift));
          rotation(.15*arc-.048*ease-.097,.34*arc+.113*ease+.06,.11*beat);
        } else if (aroma) {
          delta.set(.04+.024*arc,.101*inspect-.044,.104-.049*inspect);
          rotation(-.142*inspect-.034,.15*arc+.405*ease+.06,.028*beat);
        } else {
          delta.set(.068*arc+bias*.018*inspect,(lab ? .112 : .084)*inspect+.007*beat-.044,.054*(1-lift)+.078*ease+.03);
          // A wider ceramic cup needs less tilt at the top of the lift
          // to retain clearance between the liquid and the near lip.
          const angle=.062*arc-(cup.beaker ? .111 : .037)*ease-.097;
          rotation(angle,.23*arc+.37*ease+.06,.083*beat);
        }
      } else {
        // Counter the gait with the shoulders, keeping the load level.
        const recoil=(carryHeight-held.position.y)/scale;
        delta.set(-.013*step+.021*support,(tray?.68:.49)*recoil,.006-.005*step**2);
        rotation(0,-.036*step,0);
      }
      delta.multiplyScalar(scale);
      turn(held,pivot,q,delta);
      for (const side of sides) for (const part of side.grip) turn(part,pivot,q,delta);
      if (carry) for (const side of sides) {
        // Wrap around the outer grips, leaving both side boards solid.
        shift.set(.04657*side.sign,.012,0).multiply(held.scale).applyQuaternion(held.quaternion);
        for(const joint of side.grip) joint.position.add(shift);
      }
      cup?.pose(inspect);
      if (useTool) useTool(cycle);
      held.userData.levelSample?.(cycle);
    }

    // Load the supporting hip, flex both knees and counter-rotate the chest.
    // Seated guests stay on their seat. Service tools stay at the counter.
    const moving = walking || carry;
    const lean = cooper ? .103-.086*strike : sample ? .026 + (scent ? .09 : .036) * inspect : moving ? .018 : .018 + .015 * beat;
    const swivel = cooper ? .108*strike : sample ? .08 * Math.cos(cycle) : moving ? -.118 * step : .27 * travel + .09 * tilt;
    const weight = moving ? .145 * support : sample ? .026 * Math.cos(cycle-.42) : .015 * beat + .044 * tilt;
    shift.set(weight, moving ? -.004 : -.013 - .005 * beat, moving ? 0 : -.008);
    shift.multiplyScalar(seated ? 0 : scale);
    pivot.copy(chest.position);
    rotation(lean,swivel,weight * .78 + tilt * .045);
    hips.position.add(shift);
    chest.position.add(shift);
    // A small, shared rise of the chest, shoulders and neck accompanies
    // the breath. Leave the cup steady and solve down to each wrist.
    if(scent) {
      chest.position.y+=.006*inhale*scale;
      shift.y+=.006*inhale*scale;
    }
    chest.quaternion.premultiply(q);
    if (torso[2]) {
      const hem = torso[2];
      hem.position.add(shift);
      if (coat) hem.scale.z *= 1.10;
    }
    // Load the working side just ahead of the lift. The probe needs a
    // quiet reading interval while the stirrer follows the tool's path.
    const prepare=.5+.5*Math.sin(samplePhase+.24);
    if(inspection)chestInverse.copy(chest.quaternion).invert();
    if (moving) across.set(1,0,0).applyQuaternion(chest.quaternion);
    neck.copy(head.position).sub(pivot).applyQuaternion(q).add(pivot).add(shift);
    for (const {sign,leg,arm,grip} of sides) {
      if (!seated) solve(leg,shoulder.copy(leg[0].position).add(shift),leg[3].position,0);
      shoulder.copy(arm[0].position).sub(pivot).applyQuaternion(q).add(pivot).add(shift);
      if (moving) {
        // Carry the load on a lightly braced, protracted shoulder.
        // Ease each side independently as the opposite foot swings.
        const rise = carry ? (tray ? .005 : .008) + .021*support*sign : .037*support*sign;
        const reach = carry ? .009+.008*sign*step : -.018*sign*step;
        shoulder.add(delta.set(.002*sign,rise,reach).multiply(chest.scale).applyQuaternion(chest.quaternion));
      }
      if (walking) {
        if (satchel && sign<0) {
          const passage=Math.abs((arm[1].position.z-hips.position.z)/scale-.026);
          shoulder.x-=.009*scale*(1-T.MathUtils.smoothstep(passage,.046,.208));
        }
        // Let the hands follow the shoulder arc, trailing the stride.
        delta.copy(shoulder).sub(arm[0].position);
        delta.x += sign * (satchel && sign<0 ? .032 : .001);
        delta.y += .006;
        delta.z += .024 * sign * step;
        for (const part of grip) part.position.add(delta);
      }
      const hand = grip[0];
      wrist.set(0,.056 * hand.scale.y,0).applyQuaternion(hand.quaternion).add(hand.position);
      if(inspection) {
        // Slide the scapula around the ribs as the hand reaches forward.
        // Rest the unloaded shoulder lower and closer to the shirt seam.
        localReach.subVectors(wrist,shoulder).applyQuaternion(chestInverse).divide(chest.scale);
        const extension=T.MathUtils.smoothstep(localReach.z,.16,.48);
        const active=useTool && sign>0;
        const load=active ? (stir ? .75 : .42) : prepare;
        const elevation=T.MathUtils.smoothstep(localReach.y,-.26,.06);
        delta.set(-sign*(.009-.004*load),.009*elevation+.004*load-.007,
          .016*extension+.005*load);
        shoulder.add(delta.multiply(chest.scale).applyQuaternion(chest.quaternion));
      }
      // Guide the elbow before solving the two arm segments. Let the
      // supporting elbow turn in with the palm, and keep the mallet
      // well outside the line of the shaft during the striking arc.
      if(twoHands) {
        arm[1].position.z-=(sign<0 ? .108 : .019)*(.25+.75*inspect)*scale;
        if(sign>0) arm[1].position.x-=(scent ? .052 : .028)*scale*inspect;
      }
      if(counterPour) {
        // Estimate where the elbow would sit with a neutral wrist.
        // Let the clavicle take a small share of the reach error.
        delta.copy(down).applyQuaternion(hand.quaternion)
          .multiplyScalar(-.261*arm[1].scale.y).add(wrist).sub(shoulder);
        const error=delta.length()/arm[0].scale.y-.311;
        delta.normalize().multiplyScalar(.022*scale*Math.tanh(error/.08));
        // Let the fitted shoulder settle back at counter height. As the
        // wrist rises above it, reserve room behind the raised sleeve.
        const lift=T.MathUtils.smoothstep((wrist.y-shoulder.y)/scale,.08,.18);
        // At the top of the pour let the elbow track the palm instead.
        arm[1].position.addScaledVector(ray.copy(down).applyQuaternion(hand.quaternion),-.065*lift*scale);
        delta.y=Math.max((-.010+.008*lift)*scale,delta.y);
        delta.z=Math.max((-.012+.008*lift)*scale,delta.z);
        shoulder.add(delta);
      }
      if(sign>0 && useTool) arm[1].position.x+=.018*scale;
      if(cooper) arm[1].position.x+=(sign<0 ? -.093 : -.032)*scale;
      if (carry) {
        // The post fixes hand location, but the load is easiest to
        // support with elbows near the ribcage. Let the upper arm
        // follow the torso twist while the bundle stays level.
        pole.set(sign * (tray ? .274 : .266),.109,.042)
          .multiply(chest.scale).applyQuaternion(chest.quaternion).add(chest.position);
        const lateral=delta.subVectors(wrist,chest.position).dot(across)/scale;
        pole.addScaledVector(across,.44*(lateral-sign*.277)*scale);
      } else if (walking) {
        // A swinging elbow stays close to the side seam but the natural
        // crease turns behind the swinging wrist at mid-stride.
        pole.copy(arm[1].position);
        const wide=delta.subVectors(pole,chest.position).dot(across)/scale;
        const outside=satchel && sign<0 ? .326 : .246;
        pole.addScaledVector(across,.86*(sign*outside-wide)*scale);
        pole.z-=.035*scale;
      }
      if(fineService) {
        // Leave space between the biceps and forearm on the way back
        // from the counter. Ease into a longer arc only for deep bends.
        delta.subVectors(wrist,shoulder);
        const d=delta.length()/arm[0].scale.y;
        if(d<.312) {
          const extra=d<.24 ? .276-d : (.312-d)**2/.144;
          delta.normalize().multiplyScalar(extra*arm[0].scale.y);
          wrist.add(delta);
          for(const part of grip)part.position.add(delta);
        }
      }
      if(tap) {
        // Reach across the counter with the shoulder before the arm
        // straightens. Keep the elbow tracking a point beside the ribs
        // as the palm turns from the lever back to the glass.
        const extension=T.MathUtils.smoothstep(wrist.distanceTo(shoulder)/arm[0].scale.y,.36,.57);
        shoulder.add(delta.set(-.005*sign,.006*extension,.022*extension)
          .multiply(chest.scale).applyQuaternion(chest.quaternion));
        pole.set(.315*sign,.155,.04).multiply(chest.scale)
          .applyQuaternion(chest.quaternion).add(chest.position);
        pole.lerp(arm[1].position,.5);
        pole.addScaledVector(ray.copy(down).applyQuaternion(hand.quaternion),-.158*arm[0].scale.y);
      }
      solve(arm,shoulder,wrist,sign,hand,(moving || tap) && pole);
      if(fineService) {
        // Roll the palm about the knuckles rather than levering it away
        // from the handle. Preserve the recorded digit bones and solve
        // again for the new wrist, using the same plane for the elbow.
        across.copy(down).applyQuaternion(hand.quaternion);
        delta.copy(down).applyQuaternion(arm[1].quaternion);
        const angle=across.angleTo(delta);
        if(angle>.21) {
          turnHand.setFromAxisAngle(axis.crossVectors(across,delta).normalize(),.44*(angle-.21));
          hand.position.addScaledVector(across,.022*hand.scale.y);
          hand.quaternion.premultiply(turnHand);
          across.copy(down).applyQuaternion(hand.quaternion);
          hand.position.addScaledVector(across,-.022*hand.scale.y);
          wrist.copy(hand.position).addScaledVector(across,-.056*hand.scale.y);
          solve(arm,shoulder,wrist,sign,hand,arm[1].position);
        }
      }
      if(inspection) {
        // Axial rotation carries the sleeve crease toward the working
        // hand without displacing either end of the solved upper arm.
        const inward=T.MathUtils.clamp(-sign*localReach.x/.32,-1,1);
        arm[0].rotateY(-sign*.12*inward);
        arm[2].quaternion.slerpQuaternions(arm[0].quaternion,arm[1].quaternion,.5);
      }
      // Ease the sleeve over the deltoid and into the inner elbow.
      // The long axis is reserved for reach, so grips stay registered.
      arm[0].scale.x *= 1.055;
      arm[0].scale.z *= 1.05;
      arm[1].scale.x *= .976;
      arm[1].scale.z *= .976;
      arm[2].scale.x *= .958;
      arm[2].scale.z *= .958;
    }

    // Keep the head and facial attachments on the neck pivot. The gaze
    // and expression pass can then track each work target independently.
    const glance = sample ? .155 * Math.cos(cycle+.24) : swivel + .042 * beat;
    const nod = cooper ? .163-.1*strike : useTool ? .058*inspect :
      (grower ? -.125 : 0) + (lab ? -.12 : aroma ? .045 : -.042) * inspect;
    pivot.copy(head.position);
    delta.subVectors(neck,pivot);
    if (moving) rotation(.014*step,.32*swivel,.021*beat);
    else rotation(nod + .037 * beat,glance, .038 * beat - .19 * glance);
    for (const part of face) turn(part,pivot,q,delta);
    drape?.();
    shoulders();
    trousers?.();
    digits();
    expression(time,inhale);
    if(preview){
      delayed.copy(chest.quaternion).invert().multiply(head.quaternion);
      return;
    }
    if(flex){
      const shrug=T.MathUtils.clamp(.5*(left.position.y+right.position.y)-chest.position.y-.32*scale,0,.16);
      flex(delayed,.04*shrug,.06*inhale);
    }
  };
  root.userData.animate=time=>{
    const lagTime=((time-lagSeconds)%duration+duration)%duration;
    if(flex)perform(lagTime,true);
    perform(time);
    root.userData.neckTiming={time,lagTime,lagSeconds};
  };
  root.userData.animate(0);
  root.updateMatrixWorld(true);
  return root;
}
