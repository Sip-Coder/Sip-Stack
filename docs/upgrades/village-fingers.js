import * as T from 'three';
import {conversation} from './village-portrait.js';
import {harborTurn} from './village-harbor.js';

const {lerp,smoothstep}=T.MathUtils;
const {sin,cos,PI}=Math;

// Index through little finger. Each row gives spread, knuckle, middle
// and distal joint angles in radians. Let the ring and little fingers
// curl farther into the palm, even while the index is making a point.
const rest=[
  [-.052,.198,.362,.147],[-.007,.251,.491,.231],
  [.019,.316,.609,.299],[.066,.397,.706,.35]
];
const open=[
  [-.147,.052,.079,.046],[-.038,.063,.115,.068],
  [.046,.094,.188,.095],[.164,.166,.30,.146]
];
const point=[
  [-.092,.026,.053,.036],[-.018,.483,.918,.442],
  [.016,.603,1.05,.511],[.035,.634,1.08,.539]
];

const delay=[0,.034,.061,.107];
// A cupped invitation from the pier. The taster answers with two fingers
// while keeping the others tucked. The cantina guest opens the whole palm.
const invite=[.95,.82,.72,.67],reply=[1,.92,.49,.34];

// Pose only the fingers. The wrist, arm and prop sockets are already
// solved. The thumb leads an opening, the little finger follows the index
// and the pads settle just after the knuckles. Sample by time so a seek,
// pause or frame skip needs no stored previous pose.
export function freeFingers(worker,name) {
  const {rig,motion,harvest}=worker;
  const {sides,bones}=rig;
  const guest=name==='cantina-guest',talk=guest||name==='talk';
  const terrace=name==='terrace-taster',dock=terrace||name==='pier-hand';
  const stairs=!!motion?.tread;
  if(!talk&&!dock&&!stairs&&!harvest&&name!=='taster')return;

  function response(t,lead,s,lag) {
    const breath=.034*sin(1.49*t+.81*s);
    if(talk) {
      const line=conversation(t,guest);
      if(!lead)return .103+breath+.185*line.speak+.151*line.acknowledge;
      return .057+breath+.17*line.inhale+.09*line.speak+.79*line.point+.16*line.nod;
    }
    if(dock) {
      if(!lead)return .112+breath+.17*harborTurn(t,false)+.14*harborTurn(t,true);
      return .09+breath+(terrace?.85:.75)*harborTurn(t,terrace);
    }
    if(stairs||harvest) {
      const stride=stairs?PI*motion.step:2*PI*rig.studioWalk.cycle;
      return .181+breath+.135*s*sin(stride-.26-lag*5);
    }
    // The cantina host eases the fingers as the glass reaches the lip.
    return .195+breath-.15*cos(1.23*t-.33);
  }

  return time=>{
    for(const [i,{s,fingers}] of sides.entries()) {
      if((worker.wine && i===1)||(harvest && i===0))continue;
      // Hand control passes back to the grip solver early in the reach.
      // Always take the incoming pose from this frame, never a previous one.
      const contact=stairs && motion.railSide===s ? smoothstep(motion.contact,0,.36)
        : harvest ? smoothstep(rig.studioWalk.reach,0,.68) : 0;
      if(contact===1)continue;
      const lead=(guest||terrace)?i===0:i===1;
      const pointing=name==='talk'&&lead;
      const release=dock && lead ? (terrace?reply:invite) : null;
      const turn=(id,x,y,z)=>{
        const r=bones[id].rotation;
        if(contact)r.set(lerp(x,r.x,contact),lerp(y,r.y,contact),lerp(z,r.z,contact));
        else r.set(x,y,z);
      };
      for(let d=0;d<4;d++) {
        const lag=delay[d],t=time-lag,amount=release?.[d]??1;
        const extent=amount*response(t,lead,s,lag);
        const settle=amount*response(t-.048,lead,s,lag+.048);
        const accent=pointing?conversation(t,false).emphasize:0;
        const pad=pointing?conversation(t-.048,false).emphasize:0;
        const bend=(j,amount,weight)=>lerp(lerp(rest[d][j],open[d][j],amount),point[d][j],weight);
        const [knuckle,middle,tip]=fingers[d];
        turn(knuckle,bend(0,extent,accent),0,-s*bend(1,extent,accent));
        turn(middle,0,0,-s*bend(2,(extent+settle)*.5,(accent+pad)*.5));
        turn(tip,0,0,-s*bend(3,settle,pad));
      }
      const [base,mid,end]=fingers[4];
      const spread=t=>response(t,lead,s,time-t)*(pointing?1-.76*conversation(t,false).emphasize:1);
      const start=spread(time+.061),finish=spread(time-.047);
      turn(base,.15-.331*start,-s*(.25-.09*start),-s*(.198-.12*start));
      turn(mid,.188-.119*finish,-s*(.109-.064*finish),-s*(.064-.042*finish));
      turn(end,.139-.091*finish,-s*.067,-s*(.071-.043*finish));
    }
  };
}
