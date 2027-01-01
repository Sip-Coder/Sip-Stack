import {fitArm} from './fit.mjs';
import {sweep} from './sweep.mjs';
import {audit} from './audit.mjs';
import {distance,separation} from './geometry.mjs';

const policy = {
  start:'carry',end:'settled',maxStep:.010001,maxSpeed:1.4,
  limits:{stem:[0,.0001],wall:[0,1],other:[0,10],floor:[-.0001,.0001],clear:[.02,10]},
  states:{
    carry:{require:['stem','wall','other'],support:['stem'],arms:['pinch'],next:['drop']},
    drop:{require:['wall','other'],support:[],flight:true,next:['land']},
    land:{require:['wall','other','floor'],support:['floor'],next:['settled']},
    settled:{require:['wall','other','floor','clear'],support:['floor'],next:[]}
  }
};

// Rendering slots swap at the wrap. Match the deposited bunch to the other
// slot at 5.30 s rather than silently accepting a jump back up to the vine.
export function checkPicker(rows) {
  if (rows.length!==531) throw Error('Expected 5.30 s at 100 Hz including wrap');
  const contact=rows.findIndex((r,i)=>i>265 && r.floor<=.0001);
  if (contact<0 || contact>=310) throw Error('Missing landing');
  let elbowError=0;
  const frames = rows.map(({t,boxes,stem,wall,arm,floor,count},i)=>{
    if (t!==i/100 || boxes.length!==2 || !boxes.every(b=>b.length===6 &&
        b.every(Number.isFinite) && b.slice(3).every(v=>v>0))) throw Error('Invalid picker sample '+i);
    const fit=fitArm(arm);
    if (fit.ok) elbowError=Math.max(elbowError,distance(fit.elbow,arm.pole));
    else throw Error('Unsolvable picker arm at '+t+' '+fit.reason);
    const wrap = i===530;
    const b = boxes[Number(wrap)];
    // After release, use the measured first resting sample as landing.
    const state = i<=265?'carry':i<contact?'drop':i<310?'land':'settled';
    const gap = wrap ? b[1]-b[4]-.3155 : floor;
    return {id:'picked',visible:count>0,position:b.slice(0,3),t,state,arms:{pinch:arm},
      velocity:[0,0,0],gaps:{wall,other:separation(...boxes),stem,floor:gap,
        clear:wrap?distance(b.slice(0,3),arm.wrist)-Math.hypot(...b.slice(3)):stem}};
  });
  const result = audit(policy,frames);
  result.elbowError=elbowError;
  result.contactTime=rows[contact].t;
  if (elbowError>.0001) result.failures.push({reason:'elbow mismatch',value:elbowError});
  const other = i=>rows[i].boxes[i===530?0:1].slice(0,3);
  const tracked=i=>i===530?[rows[i].boxes[1],rows[i].boxes[0]]:rows[i].boxes;
  result.swept=0;
  result.unresolved=[];
  for (let i=1;i<rows.length;i++) {
    const jump = distance(other(i-1),other(i));
    if (jump>.014 && !result.failures.some(f=>f.reason==='inventory discontinuity'))
      result.failures.push({reason:'inventory discontinuity',i,t:rows[i].t,value:jump});
    // Never invent a continuous path across a replacement or teleport.
    if (jump>.014 || distance(frames[i-1].position,frames[i].position)>.01400001) {
      result.unresolved.push(i);
      continue;
    }
    result.swept++;
    const hit=sweep(...tracked(i-1),...tracked(i));
    if (hit?.overlap && !result.failures.some(f=>f.reason==='swept overlap'))
      result.failures.push({reason:'swept overlap',i,t:rows[i-1].t+.01*hit.enter});
  }
  result.ok = !result.failures.length;
  return result;
}
