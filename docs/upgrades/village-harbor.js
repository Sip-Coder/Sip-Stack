import * as T from 'three';

const {sin,cos}=Math;
const rise=T.MathUtils.smoothstep;
const beat=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
const answerAt=t=>beat(t,6.26,6.83,7.23,7.91)+.64*beat(t,8.04,8.54,8.91,9.93);

// Let the taster consider a single sip before replying. Only the existing
// stem path runs on a shorter clock. Her feet, breathing, blink and posture
// use elapsed time even while the glass is resting.
export const sipTime=t=>T.MathUtils.clamp(t%12-1.93,0,2*Math.PI/1.23);
export function terraceMotion(worker,move) {
  const {pose,grasp}=worker;
  const {goal}=worker.wine;
  const roll=goal.rotation.z;
  let elapsed;
  // On a relaxed wrist the stem sits a little higher and closer to the
  // elbow. Let the grip roll back to the original lip path before contact.
  worker.grasp=()=>{
    const easy=1-rise(goal.position.y,1.13,1.33);
    goal.position.x+=easy*(-.028+.006*sin(elapsed*1.3));
    goal.position.y+=easy*(.054+.005*sin(elapsed*1.91));
    goal.position.z-=easy*(.029+.006*cos(elapsed*1.11));
    goal.rotation.z=roll+.25*easy;
    grasp();
  };
  worker.pose=(_,action)=>pose(elapsed,action);
  return t=>{
    elapsed=t;
    move(sipTime(t));
    // The stem solver releases the free hand to a neutral curl. Open
    // that palm with the reply, letting the little finger follow last.
    const {rig}=worker,{bones,sides}=rig;
    const show=answerAt(t%12);
    rig.curl(0,.309-.168*show+.016*sin(1.87*t));
    for(let k=0;k<4;k++) {
      const [base,mid,tip]=sides[0].fingers[k];
      const pulse=answerAt((t-.037*k)%12);
      const bend=(.053*k-.038)*pulse;
      bones[base].rotation.z+=bend;
      bones[mid].rotation.z+=1.17*bend;
      bones[tip].rotation.z+=.58*bend;
      bones[base].rotation.x+=(k-1.5)*.023*pulse;
    }
  };
}

// The pier hand opens his palm, waits for the verdict and nods. As the
// taster inspects the wine she turns away first with her eyes, then her
// shoulders. Keep the working arm free for the existing grip solver.
export function harborPose(worker,time,line,sway) {
  const {rig}=worker;
  const {bones,hip,chest,spine,head,sides}=rig;
  const t=time%12, tasting=!!worker.wine;
  const lean=beat(t,1.93,3.22,5.41,6.33);
  const load=beat(t,2.43,3.78,5.07,6.06);
  const follow=beat(t,2.26,2.91,3.56,4.59);
  const greet=beat(t,.69,1.23,1.44,2.23);
  const answer=answerAt(t);
  const nod=beat(t,7.51,7.75,7.8,8.05)+.55*beat(t,8.15,8.33,8.36,8.59);
  const approve=beat(t,5.67,5.93,6.01,6.31)+.6*beat(t,8.78,9.06,9.11,9.38);
  const inhale=beat(t,5.87,6.18,6.28,6.72);
  const drift=sin(.81*time+.57);
  const tr=1-load;
  bones[hip].position.x+=tasting?.018*answer-.013*lean+.011*drift:-.018*greet+.014*drift;
  bones[hip].position.y+=tasting?.003*inhale:-.005*nod;
  if(tasting) {
    bones[spine].rotation.x=.033*approve-.026*inhale;
    bones[chest].rotation.set(.013*drift,.157*tr+.027*answer,-.021*answer+.014*drift);
    bones[head].rotation.set(
      tr*(-.117+.137*approve+.044*greet)+.144*cos(1.23*sipTime(t))*load+.119*beat(t,2.42,2.97,3.08,3.77),
      .387*tr+.022*drift+.066*lean,
      .032*tr-.052*approve+.016*drift);
  } else {
    bones[spine].rotation.x=.053*nod+.047*line.point-.026*line.smile;
    bones[chest].rotation.set(.019*drift,-.174-.029*greet+.067*follow,.021*greet-.016*drift);
    bones[head].rotation.set(.135+.149*follow+.104*nod+.018*sin(6*time)*line.speak,
      -.362-.027*drift+.174*follow,-.038*line.smile+.025*greet);
  }
  for(const [i,{s,arm,elbow,hand,fingers}] of sides.entries()) {
    if(tasting && i===1)continue;
    const lead=tasting || i===1;
    const turn=lead?(tasting?answer:greet+.72*beat(t,2.57,2.98,3.33,4.13)):0;
    const lift=lead?(tasting?.446*beat(t,6.22,6.95,9.43,10.41):line.speak*.81):0;
    const rest=.035*sin(time*1.88+i);
    bones[arm].rotation.set(-.114-.27*lift-(tasting?.139:.246)*turn+rest,-s*.09*turn,
      s*(.104+.075*lift+.114*turn));
    bones[elbow].rotation.x=-.297-.514*lift-(tasting?.369:.505)*turn+.028*sway;
    bones[hand].rotation.set(-.036-.076*turn,s*(.14+.49*lift+.44*turn),
      s*(.051+.119*turn+.031*drift));
    if(tasting)continue;
    rig.curl(i,.305-.07*lift-.071*turn+.018*sin(time*2.11+i));
    if(!lead)continue;
    // Leave a cupped shape on the pier hand’s open palm.
    for(let k=0;k<4;k++) {
      const [base,mid,tip]=fingers[k];
      const curve=(.065*k-.062)*turn;
      bones[base].rotation.z-=s*curve;
      bones[mid].rotation.z-=s*curve*1.14;
      bones[tip].rotation.z-=s*curve*.71;
      bones[base].rotation.x+=(k-1.5)*.022*turn;
    }
  }
}
