import * as T from 'three';

// Pair the guests from each café table in the two campus rosters.
// The two rigs share a conversation clock, even when opened from the other
// guest's study. Each still owns its own buffers, blink rate and expressions.
export const offset=.492, angle=.91, cup=.443;
const tables = [[12,13],[84,85],[99,100],[101,102]];
export function seat(id) {
  const table=tables.findIndex(pair=>pair.includes(id));
  if (table<0) return;
  const partner=tables[table][0]===id ? 1 : 0;
  return {partner:tables[table][partner],side:partner ? -1 : 1,table};
}

const {sin,cos,PI} = Math;
function ease(x) {
  x=Math.min(1,Math.max(0,x));
  return x*x*(3-2*x);
}
function phrase(t,at,length,rise=.24,fall=.35) {
  return ease((t-at)/rise)*ease((at+length-t)/fall);
}

// Each pair has a different response delay, gesture size and tempo.
// Move the handovers between exchanges, always preserving a small gap
// for the listener. The clock is absolute so scrubbing cannot add drift.
const readings=[
  [.89,.47,.96], [.94,.68,1.07], [1.01,.39,.71], [.96,.82,.84]
];
export function conversation({side,table},time) {
  const [rate,delay,size]=readings[table];
  const clock=time*rate+.62+.26*table;
  const round=Math.floor(clock/10), t=clock-10*round;
  const variation=sin(1.9*table+round*2.17);
  const opens=side<0;
  const handoff=2.81+.21*variation;
  const reply=6.26+.23*cos(table+round*2.17);
  const first=opens ? .15:handoff;
  const second=opens ? reply:8.02;
  const voice=phrase(t,first,(opens?handoff-.31:reply-.35)-first)+
    phrase(t,second,(opens?7.73:9.78)-second);
  const response=(opens?handoff:.15)+delay+.27;
  const follow=(opens?8.02:reply)+delay*.57;
  const listen=phrase(t,response,1.43,.33,.48)+phrase(t,follow,1.09,.28,.44);
  const nod=phrase(t,response+.09,.72,.28,.44)+
    (.29+.16*variation)*phrase(t,response+.71,.49,.20,.29)+
    .56*phrase(t,follow+.06,.63,.29,.34);
  // A small nod after a remark and a glance away during the handover.
  // Shift fixation first, then follow the eyes with a slower head turn.
  const glanceAt=(opens?handoff:reply-1.03)+.14*variation;
  const glance=phrase(t,glanceAt,1.64,.49,.56);
  const chin=phrase(t,glanceAt+.048,1.66,.492,.59);
  const broad=opens?size:1.67-size;
  const beat=t-first-.13*variation;
  const emphasis=broad*(.84*phrase(beat,.09,.98,.42,.56)+
    (.46+.18*variation)*phrase(beat,1.21,.88,.34,.54));
  const echo=(1-.18*variation)*phrase(t,second+.04,1.06,.4,.66);
  return {voice,listen,glance,chin,emphasis,echo,nod};
}

export function respond(pose,cue,time,{side,table},man) {
  const {chin,emphasis,nod,echo}=cue;
  // Give the head and pupils to the paired pose controllers instead of
  // aiming at the tour's default camera target.
  pose.look=null;
  // Keep forearms on opposite sides of the table. Open the outside palm
  // toward the listener, then return it to the edge of the saucer.
  const out=side<0 ? 'right':'left';
  const rest=side<0 ? 'left':'right';
  const pace=sin((1.83+.137*table)*time+side);
  // There is no handle in either hand. The tool solver projects the
  // palm across a shaft and can point the hand back toward the elbow.
  // Use the free gesture rig instead, pronating along the forearm, and
  // let the fingertips follow the same pitch as the wrist.
  const restPitch=man ? 1.605 : 1.708;
  // The hand eases into a conversational flourish more slowly than
  // the lips form a syllable. Average four nearby beats so seeking to
  // any point on the shared clock reproduces the same gesture.
  const beat=t=>conversation({side,table},t).emphasis;
  const offer=.4*emphasis+.2*(beat(time-.21)+beat(time-.105)+beat(time+.105))+.09*cue.listen;
  // Give the shorter follow-up to the other hand. The cup-side hand
  // turns up over the tabletop without passing through the cup.
  const reply=echo*(.73+.069*table);
  const raised=.048*nod+(.065+.019*table)*cue.listen+.35*reply;
  const lift=.033+.033*pace+.046*offer;
  pose[out]={
    free:true, lift, spread:.207+(.14-.026*table)*offer,
    bend:restPitch-lift+.44*offer+.022*pace,
    drift:-.142+.038*pace-.062*cue.listen, wave:.043*sin(2.1*time+side),
    roll:side*(.81-(1.74-.15*table)*offer), open:.14+.54*offer
  };
  pose[rest]={
    free:true, lift:-.038+.065*reply, spread:.207+.08*reply,
    bend:restPitch+.07+raised-.022*pace,
    drift:-.102-.024*pace, wave:-.033*pace,
    roll:-side*(.96-.44*cue.listen-1.51*reply), open:.19+.27*cue.listen+.44*reply
  };
  pose.sway=.008*pace-side*(.008*cue.listen+.009*emphasis);
  pose.bend=.052+.05*emphasis+.042*cue.listen+.019*nod+.057*chin+.028*echo;
}

export function sitTogether(first,other,side,label) {
  for (const [guest,s] of [[first,side],[other,-side]]) {
    guest.position.set(offset*s,0,0);
    guest.rotation.y=-s*angle;
  }
  // Keep the two transformations siblings. A child's chair would otherwise
  // inherit the selected actor's yaw and track the wrong eye line.
  const pair=new T.Group();
  pair.add(first,other);
  pair.userData.action=first.userData.action;
  pair.userData.duetSide=side;
  pair.userData.upgradeAction='Conversation with '+label;
  // Resolve the two targets in the same frame, without relying on the
  // previous tick. Selecting the other participant must give the same shot.
  const bodies=[first,other].map(guest=>guest.getObjectByName('Mouth lining').parent);
  const target=new T.Vector3();
  function focus(body,other) {
    target.copy(other.userData.sight.mid);
    body.worldToLocal(other.localToWorld(target));
    body.userData.sight.aim(target);
  }
  pair.userData.animate=t=>{
    first.userData.animate(t);
    other.userData.animate(t);
    focus(bodies[0],bodies[1]);
    focus(bodies[1],bodies[0]);
  };
  pair.userData.animate(0);
  return pair;
}

// The isolated source stool uses an upright shin at z=.36. Angle each
// lower leg back under the seat and keep both soles flat on the floor.
export function seatLegs({positions:p,groups},side) {
  for(const g of groups) {
    if(!g.shoe&&!g.trouser) continue;
    const inside=side!==g.side;
    const foot=inside ? .102 : .065;
    for(let i=g.from;i<g.to;i+=3) {
      const y=p[i+1],z=p[i+2];
      const shin=g.shoe ? 1:ease((.475-y)/.32);
      const knee=ease((z-.08)/.24)*(inside?.061:.023);
      p[i+2]-=knee+(foot-knee)*shin;
    }
  }
}
