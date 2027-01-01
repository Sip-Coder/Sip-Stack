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

const reduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)');
export function reducedMotion() {
  return reduced && reduced.matches;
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

// One finite rhythm per identity. The intervals repeat after several
// minutes, while gaze targets keep changing and the authored blink cycle
// runs on its own clock. No per-frame list grows with time or seek depth.
const rhythms=new Map();
function rhythm(id) {
  let r=rhythms.get(id);
  if(r)return r;
  const gaze=new Float64Array(321);
  for(let i=1;i<gaze.length;i++)
    gaze[i]=gaze[i-1]+(.38+1.9*hash01(i,id*13+16));
  const blinks=[.55+.35*hash01(id,3)];
  while(blinks.length<128) {
    const i=blinks.length, last=blinks[i-1];
    const gap=1.85+3.4*hash01(i+id*17,11+id);
    blinks.push(last+gap);
    if(hash01(i+id*9,19)<.16) blinks.push(last+gap+.26+.04*hash01(i,23));
  }
  // Start a repeat after a full interval, never through a double blink.
  const last=blinks[blinks.length-1];
  const period=last+1.85+3.4*hash01(blinks.length+id*17,11+id)-blinks[0];
  r={gaze,blinks,period};
  rhythms.set(id,r);
  return r;
}

// Index of the last event at or before t, or -1 before the first.
function preceding(events,t) {
  let lo=0,hi=events.length;
  while(lo<hi) {
    const k=(lo+hi)>>1;
    if(events[k]<=t)lo=k+1;
    else hi=k;
  }
  return lo-1;
}

export function blinkAmount(time,id,blink=0) {
  const {blinks,period}=rhythm(id);
  const local=time%period;
  let v=authoredBlink(time,id,blink);
  for(let k=preceding(blinks,local);k>=0&&blinks[k]>local-.30;k--) {
    const age=local-blinks[k],start=time-local+blinks[k];
    // Drop a whole blink when it would overlap an authored closure.
    if(nearAuthored(start,id,blink)||nearAuthored(start+.16,id,blink))continue;
    v=max(v,blinkShape(age));
  }
  return min(1,v);
}

function sampleEyes(time,id,range,g) {
  const salt=id*13+5;
  const {gaze}=rhythm(id);
  const count=gaze.length-1, period=gaze[count];
  const cycle=Math.floor(max(0,time)/period);
  const local=max(0,time-cycle*period);
  const k=min(count-1,preceding(gaze,local));
  const n=cycle*count+k;
  // The first fixation begins straight ahead. At a seam the previous
  // target is the last target in the preceding block of intervals.
  const fromX=n?(hash01(n,salt)*2-1)*range:0;
  const fromY=n?(hash01(n,salt+3)*2-1)*range*.42:0;
  const x=(hash01(n+1,salt)*2-1)*range;
  const y=(hash01(n+1,salt+3)*2-1)*range*.42;
  const amp=hypot(x-fromX,y-fromY);
  const dur=.032+.05*min(1,amp/max(range,1e-4));
  const u=ease((local-gaze[k])/dur);
  return {
    x:(fromX+(x-fromX)*u+.0045*drift(time*3.1,2+id))*g,
    y:(fromY+(y-fromY)*u+.0032*drift(time*2.7,4+id))*g,
    jumped:time>0&&amp>range*.62
  };
}

export function saccade(time,id,range=.046) {
  return sampleEyes(time,id,range,lifeGain());
}

export function breath(time,id) {
  // Integrate the varying rate instead of multiplying the current rate
  // by the whole session length. The latter eventually reversed breaths.
  const seed=1.7+id*.31, w=.07*.73;
  const area=(omega,offset)=>(Math.cos(offset)-Math.cos(omega*time+offset))/omega;
  const modulation=.55*area(w,seed)+.30*area(w*PHI,seed*2.3)+.15*area(w*SQRT2*1.7,seed*4.1);
  const phase=(13.4*time+1.8*modulation)/60*Math.PI*2+id*.73;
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

// A second of head poses per identity, computed on a fixed 60 Hz grid.
// This damped spring forgets a previous pose to floating-point precision
// in eight seconds. Always start at the same aligned tick on a cache miss,
// so reverse seeks and ordinary playback give exactly the same pose.
const heads=new Map();
function spring(time,id,g) {
  const hz=60,dt=1/hz,w=5.4;
  const frame=max(0,Math.round(time*hz)), start=frame-frame%hz;
  let block=heads.get(id);
  if(!block || block.start!==start || block.g!==g) {
    const samples=block?.samples ?? new Float64Array(2*hz);
    let yaw=0,pitch=0,vy=0,vp=0;
    for(let i=max(1,start-8*hz);i<start+hz;i++) {
      const gaze=sampleEyes(i*dt,id,.046,g);
      const wantYaw=abs(gaze.x)>.012 ? .42*gaze.x : 0;
      const wantPitch=.28*gaze.y;
      vy+=(w*w*(wantYaw-yaw)-2*w*vy)*dt;
      yaw+=vy*dt;
      vp+=(w*w*(wantPitch-pitch)-2*w*vp)*dt;
      pitch+=vp*dt;
      if(i>=start) {
        const k=2*(i-start);
        samples[k]=yaw;
        samples[k+1]=pitch;
      }
    }
    if(!start)samples[0]=samples[1]=0;
    block={start,g,samples};
    heads.set(id,block);
  }
  const k=2*(frame-start);
  return {yaw:block.samples[k],pitch:block.samples[k+1]};
}

export function followGaze(time,id) {
  const g=lifeGain();
  const {yaw,pitch}=spring(time,id,g);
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
