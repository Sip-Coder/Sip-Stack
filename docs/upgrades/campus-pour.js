import * as T from 'three';
import {fingerFit} from './campus-grading.js';
import {cuticles} from './campus-hands.js';
import {service} from './campus-decanters.js';
import {pourLiquid} from './campus-flow.js';
import {campusGripPass} from './grip-campus.js';

const {sin,cos,atan2,hypot,PI}=Math;
const {smoothstep:ease,lerp,clamp}=T.MathUtils;
const hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const vec=(...args)=>new T.Vector3(...args);
const jobs={
  50:{name:'Cask',word:'BLENDED WHISKY',label:'Check a whisky blend',base:.093,lip:.157,
    ml:36,duration:1.67,angle:1.91,velocity:.196,coat:0x673015,cap:0x362c31,liquid:0xb85912},
  60:{name:'Extract',word:'ENERGY   /   LOT 04',label:'Measure a botanical extract',base:.089,lip:.145,
    ml:70,duration:2.63,angle:1.956,velocity:.174,coat:0x234858,cap:0xbcc4b6,liquid:0x946213,lab:true},
  69:{name:'Orchard',word:'PRESSED CIDER',label:'Offer a cider tasting',base:.104,lip:.174,
    ml:87,duration:2.28,angle:1.831,velocity:.234,coat:0x234232,cap:0xc88434,liquid:0xdb8728,stem:true},
  86:{name:'Solenne',word:'RÉSERVE   /   ROUGE',label:'Serve a red wine flight',base:.113,lip:.186,
    ml:96,duration:2.41,angle:1.893,velocity:.23,coat:0x172f25,cap:0x712b3e,liquid:0x742032,stem:true,wine:true}
};

// Both editions have a 23-column bottle palm with 16 rings on each
// finger. Mirror the spare hand's metacarpals into that grid, then fit
// the new grip surface from the wrist instead of bending at the shaft.
export function bottlePalm(m,actor,arm,radius=3.85){
  const hands=m.groups.filter(g=>g.wrist);
  const right=hands.find(g=>g.side<0),left=hands.find(g=>g.side>0);
  const {V}=m;
  for(let j=0;j<19;j++){
    for(let i=0;i<23;i++){
      const u=i*11/23,k=Math.floor(u);
      const a=left.from+3*(11*j+k),b=left.from+3*(11*j+(k+1)%11);
      const out=right.from+3*(23*j+i);
      for(let c=0;c<3;c++)V[out+c]=(c?1:-1)*lerp(V[a+c],V[b+c],u-k);
    }
  }
  right.fingers=right.from+3*23*19;
  cuticles(actor);
  fingerFit(m,actor,{radius,bottle:true},arm);
  campusGripPass(m,actor,86,{grip:'bottle-pour',seat:false,radius});
}

function prepare(m,actor,sides,id){
  bottlePalm(m,actor,sides[0]);
  fingerFit(m,actor,{radius:3.6},sides[1]);
  campusGripPass(m,actor,id,{grip:jobs[id].stem?'wine-glass-stem':'bottle-pour',seat:false,radius:3.6});
  const after=actor.afterPose;
  actor.afterPose=()=>{
    for(const arm of sides)arm.fit();
    after();
  };
}

export function pourService(actor,id,kit){
  const job=jobs[id], {angle,duration,lip,velocity,base}=job;
  const station=service(actor,kit,job);
  const flow=pourLiquid(actor.obj,station,job);
  const {decanter,cup,dock,z,rim}=station;
  const sides=[{obj:decanter,side:-1,key:'right',centre:vec(),angle:.337},
    {obj:cup,side:1,key:'left',centre:vec(),angle:.789}];
  const mouth=vec(),focus=vec(),head=vec(),eyes=vec(),axis=vec(),normal=vec();
  const xAxis=vec(1,0,0),guest=vec(.162,1.607,2.114);
  const reaction={printedPoint:()=>eyes,ray:vec(),studyArt:1};
  const cycle=duration+11.28;
  actor.obj.parent.userData.upgradeAction=job.label;
  actor.body.userData.service={cycle,duration,ml:job.ml};
  let pour,show,lift,bank,shoulder,check,emphasis,reply,tilt;
  function move(p,time){
    actor.stream.visible=actor.tool.visible=false;
    const t=time%cycle, late=t-duration;
    const start=3.08;
    const transfer=hold(late,7.033,7.904,9.66,10.55);
    const gate=hold(late,6.473,7,7.941,8.444)+hold(late,9.074,9.63,10.6,11.173);
    const trackX=station.serviceDoor(gate,transfer);
    const receive=hold(t,.96,2.13,duration+4.856,duration+6.051);
    show=hold(late,3.814,4.704,4.876,5.948);
    const heldY=dock+.05;
    const high=job.lab?.153:job.wine?.101:.128;
    cup.position.set(lerp(trackX,.045,receive)+.035*show,heldY+.018*receive+high*show,z);
    check=hold(t,.77,1.52,duration+4.136,duration+5.29);
    lift=hold(t,.718,1.96,duration+4.196,duration+4.895);
    pour=hold(t,1.474,3.067,duration+3.315,duration+4.596);
    const theta=angle*pour;
    // Aim at the centre of the receiving surface, allowing for the
    // horizontal speed the stream inherits from the inclined neck.
    mouth.set(.045-.162*velocity*sin(angle),heldY+.018+rim+(job.lab?.051:.078),z);
    const tx=mouth.x-lip*sin(angle)-.001*cos(angle);
    const ty=mouth.y-lip*cos(angle)+.001*sin(angle);
    decanter.position.set(lerp(-.196,tx,pour),lerp(.936+base,ty,lift*(.64+.36*pour))-.008*sin(PI*pour),z);
    // Roll with the forearm on the way up. This leaves the wrist
    // behind the bottle even at full tilt and keeps the pads fixed.
    decanter.rotation.set(0,-.84*pour,-theta,'ZXY');
    const surface=flow(t-start-(late>8.72?cycle:0),mouth,late>3.612&&late<=8.72);
    p.grip={};p.pole={};
    const rest=hold(late,6.572,7.044,10.581,11.161);
    // Once the glass is clear, take the weight off the wrists. The lab
    // check ends with a small confirmation, the flight with a courteous
    // nod. The two tasting invitations have a different timing and hand.
    const delay=job.lab?.26:job.wine?.09:job.stem?-.19:0;
    const beat=late-delay;
    const settle=hold(late,7.05,7.96,9.63,10.46);
    emphasis=hold(beat,7.59,8.31,8.48,9.31);
    reply=hold(beat,8.28,8.58,8.72,9.17);
    const sign=job.lab||job.wine?-1:1;
    tilt=sign*(.037*settle-.062*emphasis);
    for(const arm of sides) {
      const {obj,side,key,centre}=arm;
      const right=side<0;
      const load=right?lift:receive;
      const close=right?hold(t,.047,.693,duration+4.93,duration+5.578):
        hold(t,.327,.936,duration+6.069,duration+6.545);
      arm.hold=close;
      const free=1-close;
      const moveOut=right?1-hold(t,0,.497,duration+5.63,duration+6.132):
        1-hold(t,.037,.634,duration+6.29,duration+6.68);
      if(!right)arm.angle=.789-.542*moveOut;
      centre.copy(obj.position);
      if(!right)centre.x-=trackX-.17;
      centre.x+=side*(.029*free+(right?.054:.062)*moveOut);
      centre.z+=right?.011*free-.007*moveOut:.031*free-.022*moveOut;
      if(!right)centre.z-=.154*hold(late,6.606,7.079,10.481,11.055);
      centre.y+=(right?.083:.097)*moveOut+.008*moveOut*sin(1.94*time+side);
      if(right){
        centre.z-=.12*settle;
        centre.y-=.072*settle;
        centre.x-=.018*settle;
      }else{
        centre.x-=.058*settle;
        centre.y+=emphasis*(job.lab?.016:job.wine?.066:job.stem?.12:.091);
        centre.z+=emphasis*(job.stem?.034:.015);
      }
      axis.set(0,1,0).applyQuaternion(obj.quaternion);
      normal.set(side*cos(arm.angle),0,sin(arm.angle)).applyQuaternion(obj.quaternion);
      const grip=(right?.0385:.036)+.0154*(actor.spec.man?1.1:1);
      p[key]=normal.multiplyScalar(grip).add(centre).toArray();
      const slope=(.163-.11*close)*(1-load);
      axis.z-=right?.174*settle:.229*emphasis;
      axis.z-=right?lift*(.605-1.09*pour):0;
      p.grip[key]={axis:axis.applyAxisAngle(xAxis,slope).toArray(),close};
      p.pole[key]=right?[-.867+lift*(.961-.18*pour),-.94+.42*lift,-.313-.21*lift]:
        [.847+.138*receive,-.936+.412*show,-.33];
    }
    p.bend=.154+.042*check-.117*show-.081*rest+.071*reply+.014*sin(.84*time);
    p.sway=-.021*lift+.012*show+.029*sign*settle+.009*sin(1.134*time);
    bank=.023*lift-.038*show+.034*sign*settle+.013*cos(time);
    shoulder=.083*lift-.068*show-.104*emphasis+.027*sin(1.367*time);
    const eyeHeight=actor.spec.man?1.65:1.58;
    const filling=hold(t,2.19,2.99,duration+3.13,duration+3.521);
    focus.copy(cup.position);focus.y+=surface;
    const label=hold(t,.007,.859,1.192,2.489);
    focus.lerp(decanter.position,label);
    focus.y+=label*.084;
    focus.lerp(mouth,.31*filling);
    focus.x=Math.min(.319,focus.x);
    const approach=job.lab?.14:.97;
    const offer=approach*hold(late,3.802,4.69,4.773,5.758)+hold(late,7.253,8.304,9.37,10.336);
    head.set(p.sway,eyeHeight-.125*p.bend,.063+.57*p.bend);
    const ratio=head.distanceTo(focus)/head.distanceTo(guest);
    eyes.copy(focus).lerp(guest,ratio*offer/(1-offer+ratio*offer));
    p.look=eyes.toArray();
  }
  move.serve=(m,time,action,face)=>{
    if(!sides[0].fit)prepare(m,actor,sides,id);
    for(const arm of sides)arm.lock();
    head.subVectors(eyes,head);
    const a=atan2(head.x,head.z),b=atan2(-head.y,hypot(head.x,head.z));
    reaction.grin=.107+.049*cos(1.069*time)+(job.lab?.22:.462)*show;
    reaction.grin+=(job.lab?.085:job.stem?.402:.297)*emphasis;
    reaction.breath=.028+.014*sin(1.6*time)+.082*reply;
    reaction.accent=.13*emphasis-.059*reply+.096*lift+.14*show-.092*pour;
    reaction.focus=.089*check+.027*pour;
    reaction.purse=.025*pour;
    face(time,{voice:0,listen:0,emphasis:0},action.look,0,reaction);
    return {shoulder,bank,tilt:tilt+.036*show-.031*pour+.017*cos(.941*time),
      localTurn:.71*a-shoulder+(m.man?.016:.087)+.019*sin(1.17*time),
      localNod:clamp((job.wine?.121:.074)*reply+.821*b-.86*action.bend-.054+.014*cos(time*1.31),-.178,.951)};
  };
  return move;
}
