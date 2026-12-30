import * as T from 'three';

const {sin,cos,PI,atan2,hypot}=Math;
const {smoothstep:ease,lerp,clamp}=T.MathUtils;
const hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

// Small refixations around a target, each followed by a real hold.
// A changing dwell and the brief return replace a continuous pupil orbit.
export function fixate(t,phase) {
  const u=(t/(2.47+.88*phase)+phase)%1;
  return hold(u,.065,.099,.281,.31)-.72*hold(u,.34,.371,.527,.565)
    +.49*hold(u,.709,.741,.81,.85)+.066*sin(6.7*t+phase*7);
}

// The near edge of the book is at -Z. From behind the eyes, a line
// advances from positive X to negative X. Read four rows of one page
// without jumping across the binding. The short paragraph endings are
// inset 30 mm on one side (see Reading corner in equip-props.js).
export function reading(id,duration) {
  const left=id===33;
  const breaks=left?[0,.238,.517,.722,1]:[0,.276,.49,.76,1];
  const stops=left?[.167,.39,.719]:[.218,.49,.655];
  function row(k) {
    const n=(left?1:2)+k;
    const short=n%4===3;
    return {x:(left?.1:-.1)+(short?.03:0),span:short?.031:.056,z:.615-.016*n};
  }
  const rows=breaks.slice(0,4).map((_,k)=>row(k));
  return (seconds,eye,out)=>{
    const u=((seconds/duration)%1+1)%1;
    const k=breaks.findIndex(v=>v>u)-1;
    const f=(u-breaks[k])/(breaks[k+1]-breaks[k]);
    const a=rows[k],b=rows[(k+1)%4];
    const back=ease(f,eye?.884:.775,1);
    let x=a.x, end=b.x;
    if(eye==='finger') {
      // A finger glides under each line while the eyes make short jumps.
      // Release the page just before returning to the next line.
      const along=.29*ease(f,stops[0]-.079,stops[0]+.123)+
        .386*ease(f,stops[1]-.086,stops[1]+.131)+
        .324*ease(f,stops[2]-.073,stops[2]+.089);
      const reset=ease(f,.825,1);
      x+=a.span*(1-2*along);
      end+=b.span;
      out.set(lerp(x,end,reset),.80565,lerp(a.z,b.z,ease(f,.883,1)));
      return sin(PI*ease(f,.728,1));
    } else if(eye) {
      const progress=.29*ease(f,stops[0],stops[0]+.053)+.386*ease(f,stops[1],stops[1]+.05)
        +.324*ease(f,stops[2],stops[2]+.052);
      x+=a.span*(1-2*progress);
      end+=b.span;
    } else {
      // The neck drifts a few millimetres, without nodding at every word.
      x+=.009*(1-2*ease(f,.15,.76));
      end+=.009;
    }
    out.set(lerp(x,end,back),.80565,lerp(a.z,b.z,back));
  };
}

function receivingGlass(root) {
  const waist=root.userData.equipPanels.x;
  if(waist!==6&&waist!==7)return;
  // All twelve counter pour rigs put the current glass four slots before
  // the hip. The stem, tumbler and teacup have different lip heights.
  const joint=waist-4, glass=root.skeleton.bones[joint];
  const {skinIndex,position}=root.geometry.attributes;
  let rim=-Infinity, height=0;
  for(let i=0;i<position.count;i++) {
    if(skinIndex.getX(i)===joint)rim=Math.max(rim,position.getY(i));
    if(skinIndex.getX(i)===1)height=Math.max(height,position.getY(i));
  }
  const guest=new T.Vector3(.046,1.58,1.7);
  const source=new T.Vector3(),head=root.skeleton.bones[root.userData.equipPanels.y];
  const bottle=root.skeleton.bones[1];
  // Blend directions separately from working distance. Otherwise the
  // long path to the guest forces a rapid turn at the near end.
  const shift=(out,p,f)=>{
    if(f<=0)return;
    const from=out.sub(head.position).length();
    const to=source.copy(p).sub(head.position).length();
    out.normalize().lerp(source.normalize(),f).setLength(lerp(from,to,f)).add(head.position);
  };
  return (seconds,eye,out)=>{
    const t=((seconds%root.userData.duration)+root.userData.duration)%root.userData.duration;
    out.set(0,rim,0).multiply(glass.scale).applyQuaternion(glass.quaternion).add(glass.position);
    // Return the look to the customer only once the serving hand lets go.
    const welcome=hold(t,7.78,8.42,9.66,10.3);
    const pickup=hold(t,9.61,10.36,11.48,12.68);
    const label=height*(.62-.19*ease(t,11.45,12.45));
    const point=source.set(0,label,0).multiply(bottle.scale).applyQuaternion(bottle.quaternion).add(bottle.position);
    shift(out,point,pickup);
    shift(out,guest,welcome);
    return welcome;
  };
}

// Aim from the neck in its current local frame. The socket is 130 mm
// above and 78 mm in front of that pivot. Leave part of the angle to
// the eyes, and keep the head steady when they skip between words.
export function workFocus(root,id,reader) {
  const target=reader?reading(id,root.userData.duration):receivingGlass(root);
  if(!target)return;
  const turn=new T.Quaternion(),inverse=new T.Quaternion(),rotation=new T.Euler(0,0,0,'YXZ');
  return {
    target,
    align(head,local,out) {
      const x=local.x,y=local.y+.13,z=local.z+.078;
      const yaw=atan2(x,z);
      const pitch=atan2(-y,hypot(x,z))+Math.asin(clamp(.13/hypot(x,y,z),-.9,.9));
      const aimX=yaw-.115*Math.tanh(yaw*2.8);
      const aimY=pitch-(reader?.261:.151)*Math.tanh(pitch*2.25);
      turn.setFromEuler(rotation.set(aimY,aimX,-.066*aimX));
      out.copy(head.quaternion).multiply(turn).multiply(inverse.copy(head.quaternion).invert());
    }
  };
}

// An easy inhale with a longer release. A worker under load breathes a
// little faster. The result drives cheek tension and closed lips only.
export function breathing(t,phase,loaded) {
  const u=(t/(loaded?2.93+.49*phase:3.67+.73*phase)+phase)%1;
  return hold(u,0,.329+.079*phase,.43+.064*phase,1);
}

// A blink closes quickly, holds the seam, and reopens more slowly.
// Intervals vary, and some blinks are followed by a second, shorter one.
function blinkCurve(u, close, open) {
  const shut=.028;
  if (u<=0 || u>=close+shut+open) return 0;
  if (u<close) return ease(u,0,close);
  if (u<close+shut) return 1;
  return 1-ease(u,close+shut,close+shut+open);
}

// Cache the 48 intervals per worker. Repeat the sequence on its own
// clock so a blink can cross any recorded motion boundary. Keep the final
// quiet interval before wrapping, including room for a second blink.
const blinks=new Map();
function blinkSchedule(phase,id) {
  const salt=id*1.7+phase*9;
  const hash=n=>{
    const x=sin(n*12.9898+salt)*43758.5453;
    return x-Math.floor(x);
  };
  const starts=new Float64Array(48);
  const twins=new Uint8Array(starts.length);
  let period=0;
  for(let n=0;n<starts.length;n++) {
    starts[n]=period;
    twins[n]=hash(n+19)<.16;
    period+=2.15+2.2*hash(n);
  }
  return {phase,starts,twins,period,delay:.42+.7*((salt*1.618)%1)};
}

export function closure(t,phase,id) {
  let schedule=blinks.get(id);
  if(schedule?.phase!==phase) {
    schedule=blinkSchedule(phase,id);
    blinks.set(id,schedule);
  }
  const {starts,twins,period,delay}=schedule;
  if(t<delay)return 0;
  const time=(t-delay)%period;
  // Find the latest onset directly. A backward scrub, a single step
  // and continuous playback all sample the same eyelid position.
  let n=0,end=starts.length;
  while(n+1<end) {
    const mid=(n+end)>>1;
    if(starts[mid]<=time)n=mid;
    else end=mid;
  }
  const u=time-starts[n],close=.068+.012*((n+id)%3),open=.15+.03*phase;
  const first=blinkCurve(u,close,open);
  return twins[n]?Math.max(first,.92*blinkCurve(u-close-open-.06,close*.9,open)):first;
}
