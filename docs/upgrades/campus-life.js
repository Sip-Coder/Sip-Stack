// Deterministic idle life for Uni and Sip Academy portraits.
// Absolute time keeps pause, single-step and replay identical. No Math.random().
const {sin,abs,min,max,hypot,tanh}=Math;
const PHI=1.6180339887, SQRT2=1.4142135624;

export function hash01(n,salt=0) {
  const x=sin(n*127.1+salt*311.7)*43758.5453;
  return x-Math.floor(x);
}

export function drift(t,seed=0) {
  return .55*sin(t*.73+seed)+.30*sin(t*.73*PHI+seed*2.3)+.15*sin(t*.73*SQRT2*1.7+seed*4.1);
}

export function reducedMotion() {
  return typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function lifeGain() {
  return reducedMotion() ? .18 : 1;
}

function ease(x) {
  const a=min(1,max(0,x));
  return a*a*(3-2*a);
}

// Fast close, brief hold, slower reopen. The close stays long enough that a
// 24 fps lid sample cannot jump more than the feature check allows.
export function blinkShape(u) {
  if(u<0||u>.30) return 0;
  if(u<.11) return ease(u/.11);
  if(u<.13) return 1;
  return 1-ease((u-.13)/.17);
}

// Authored campus blinks. The portrait check samples these closures, so the
// idle schedule keeps them and adds irregular blinks only between them.
export function authoredBlink(time,id,blink) {
  const at=t=>ease((t+.087)/.087)*ease((.172-t)/.151);
  const period=10.18+.149*(id%9);
  const cycle=(time+blink+.73*id)%period;
  return at(cycle-1.29)+at(cycle-4.18-.104*(id%12))+at(cycle-8.57);
}

function nearAuthored(time,id,blink) {
  for(const d of [-.42,-.24,0,.24,.42]) if(authoredBlink(time+d,id,blink)>.001) return true;
  return false;
}

const blinkCache=new Map();
function blinkStarts(id) {
  let starts=blinkCache.get(id);
  if(starts) return starts;
  starts=[.55+.35*hash01(id,3)];
  blinkCache.set(id,starts);
  return starts;
}

function ensureBlinks(id,t) {
  const starts=blinkStarts(id);
  while(starts[starts.length-1]<t+1.2) {
    const i=starts.length, last=starts[i-1];
    const gap=1.85+3.4*hash01(i+id*17,11+id);
    starts.push(last+gap);
    if(hash01(i+id*9,19)<.16) starts.push(last+gap+.26+.04*hash01(i,23));
  }
  return starts;
}

export function blinkAmount(time,id,blink=0) {
  const authored=authoredBlink(time,id,blink);
  const starts=ensureBlinks(id,time);
  let v=authored;
  for(let k=starts.length-1;k>=0&&starts[k]>time-.36;k--) {
    const start=starts[k];
    // Drop an idle blink that would land inside an authored closure.
    // Hiding it only while the authored window is open made the lid jump.
    if(nearAuthored(start,id,blink)||nearAuthored(start+.16,id,blink)) continue;
    v=max(v,blinkShape(time-start));
  }
  return min(1,v);
}

export function saccade(time,id,range=.046) {
  const salt=id*13+5;
  let t=0, n=0, fromX=0, fromY=0, toX=0, toY=0, start=-1, dur=.05;
  const stepTo=target=>{
    while(t<target) {
      n++;
      fromX=toX; fromY=toY;
      toX=(hash01(n,salt)*2-1)*range;
      toY=(hash01(n,salt+3)*2-1)*range*.42;
      const amp=hypot(toX-fromX,toY-fromY);
      dur=.032+.05*min(1,amp/max(range,1e-4));
      start=t;
      t+=.38+1.9*hash01(n,salt+11);
    }
  };
  stepTo(time);
  const u=start<0?1:min(1,(time-start)/dur);
  const k=ease(u);
  const g=lifeGain();
  return {
    x:(fromX+(toX-fromX)*k+.0045*drift(time*3.1,2+id))*g,
    y:(fromY+(toY-fromY)*k+.0032*drift(time*2.7,4+id))*g,
    jumped:hypot(toX-fromX,toY-fromY)>range*.62
  };
}

export function breath(time,id) {
  const rate=13.4+1.8*drift(time*.07,1.7+id*.31);
  const phase=time*rate/60*Math.PI*2+id*.73;
  const s=sin(phase);
  const shaped=Math.sign(s)*Math.pow(abs(s),.86);
  return (.5+.5*shaped)*lifeGain();
}

export function weightShift(time,id) {
  const g=lifeGain();
  const shift=tanh(2.4*drift(time*.11,5+id*.19));
  const micro=.0014*drift(time*.9,9+id);
  return g*(.0072*shift+micro);
}

// Eyes lead. The head follows on a spring that is resimulated from rest on a
// fixed 60 Hz clock, so a reverse seek lands on the same pose as the first visit.
export function followGaze(time,id) {
  const steps=max(0,Math.round(time*60));
  let yaw=0,pitch=0,vy=0,vp=0;
  const w=5.4, dt=1/60;
  for(let i=1;i<=steps;i++) {
    const gaze=saccade(i*dt,id);
    const wantYaw=abs(gaze.x)>.012 ? .42*gaze.x : 0;
    const wantPitch=.28*gaze.y;
    vy+=(w*w*(wantYaw-yaw)-2*w*vy)*dt;
    yaw+=vy*dt;
    vp+=(w*w*(wantPitch-pitch)-2*w*vp)*dt;
    pitch+=vp*dt;
  }
  const g=lifeGain();
  return {
    yaw:g*(yaw+.008*drift(time*.6,12+id)),
    pitch:g*(pitch+.005*drift(time*.5,15+id)),
    tilt:g*.004*drift(time*.4,18+id)
  };
}

export function applyLife(id,time,walk,variant={}) {
  const b=breath(time,id);
  const idle=1-min(1,walk||0);
  const head=followGaze(time,id);
  const lift=.014*b*idle;
  const next={...(variant||{})};
  next.shoulder=(variant.shoulder||0)+lift*(id%2?1:.92);
  next.bank=(variant.bank||0)+.0035*b*idle*(id%2?-.6:.6);
  if(variant.localTurn!=null) next.localTurn=variant.localTurn+head.yaw*idle;
  else next.turn=(variant.turn||0)+head.yaw*idle;
  if(variant.localNod!=null) next.localNod=variant.localNod+head.pitch*idle;
  else next.nod=(variant.nod||0)+head.pitch*idle;
  next.tilt=(variant.tilt||0)+head.tilt*idle;
  return next;
}
