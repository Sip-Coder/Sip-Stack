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
function phrase(t,at,length) {
  return ease((t-at)/.24)*ease((at+length-t)/.35);
}

// Allow a breath after each phrase. The listener gives a nod and smiles
// after a short delay. A smaller follow-up gives the floor back.
export function conversation({side,table},time) {
  const t=(time*(.89+.054*table)+.62)%10;
  const opens=side<0;
  const voice=opens ? phrase(t,.15,2.38)+phrase(t,6.26,1.28) :
    phrase(t,2.91,2.94)+phrase(t,7.94,1.86);
  const listen=opens ? phrase(t,4,1.83)+phrase(t,8.17,1.17) :
    phrase(t,1.37,1.54)+phrase(t,6.49,1.37);
  const glance=opens ? phrase(t,3.16,1.17) : phrase(t,5.61,1.26);
  const emphasis=voice*(.67+.33*cos(2*PI*t*.8));
  const nod=listen*(.5-.5*cos(4*PI*t/1.28));
  return {voice,listen,glance,emphasis,nod};
}

export function respond(pose,cue,time,{side,table},oppositeHeight) {
  const {glance,emphasis,nod}=cue;
  // Eye height is measured before the shared 27 cm seated transform.
  // Both sight lines meet at the other guest, with a glance down at the cup.
  pose.look=[-side*(.589-.57*glance),oppositeHeight-.54*glance,.72-.28*glance];
  // Keep forearms on opposite sides of the table. Open the outside palm
  // toward the listener, then return it to the edge of the saucer.
  const out=side<0 ? 'right':'left';
  const rest=side<0 ? 'left':'right';
  const pace=sin((1.83+.137*table)*time+side);
  const reach=(.129+.012*table)*emphasis;
  const lift=.024*cue.listen*sin(3.1*time+side);
  // Rotate the outer forearm as the palm opens. Give the listener a
  // smaller answering motion after the speaker has finished the gesture.
  pose[out]=[side*(.135+.062*emphasis+.012*pace),1.108+reach+.013*pace+lift,.352+.054*emphasis];
  pose[rest]=[-side*(.141+.016*pace),1.114+.021*nod+.046*cue.listen,.288+.018*pace+.035*cue.listen];
  pose.grip={
    [out]:{axis:[-side*(.34+.28*emphasis),.82-.7*emphasis,.54+.12*pace]},
    [rest]:{axis:[side*(.16+.35*cue.listen),.89,.12-.35*cue.listen]}
  };
  pose.sway=.012*pace;
  pose.bend=.069+.042*emphasis+.035*nod;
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
  pair.userData.animate=t=>{
    first.userData.animate(t);
    other.userData.animate(t);
  };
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
