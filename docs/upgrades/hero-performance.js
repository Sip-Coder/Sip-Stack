import * as T from 'three';
import {staggerFingers} from './hero-hands.js';

const {sin,cos,PI}=Math;
const ramp=T.MathUtils.smoothstep;
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));

// Pre-compose against the source pose layers. They still animate the
// wardrobe, hair and display after this pass, before floor contact.
function place(node,amount,x,y,z,dx=0,dy=0,dz=0) {
  const r=node.rotation;
  r.set(r.x+amount*(x-r.x)-dx,r.y+amount*(y-r.y)-dy,r.z+amount*(z-r.z)-dz);
}

export function gesture(rig,frame) {
  const u=frame.emote;
  // Acquire the dial during the lift. Release the gaze before the wrist.
  rig.watchFocus?.(pulse(u,.139,.302,.658,.778));
  if(u<0)rig.settleCollar?.(rig.head.rotation.x);
  if(u<0) return;
  const wave=sin(PI*u);
  const reach=pulse(u,.018,.29,.68,.98);
  const focus=pulse(u,.055,.33,.66,.89);
  const arm=rig.upperArmL,fore=rig.forearmL,wrist=rig.handL;
  if(rig.name==='sippy') {
    // Check the watch. The upper arm swings clear before the forearm
    // turns the dial toward the eyes. Release the elbow last.
    const lift=wave**.8,turn=pulse(u,.115,.32,.66,.89);
    // Ease the shoulder down once the eyes acquire the dial.
    const settle=pulse(u,.26,.41,.59,.76);
    place(arm,reach,-.625,-.67,.562-.022*settle,-.47*lift,0,.092*lift);
    place(fore,pulse(u,.06,.32,.67,.935),-1.725,-1.13*turn,0,-1.30*lift);
    place(wrist,turn,.18-.026*settle,-.115,.10);
    place(rig.head,focus,.364,.268,-.035,.18*lift,.32*lift);
    rig.settleCollar(rig.head.rotation.x+.18*lift);
    frame.faceCue.gazeX=.14*focus+.35*(1-focus)*wave;
    frame.faceCue.gazeY=-.94*pulse(u,0,.24,.63,.82);
    frame.faceCue.smile*=1-.57*focus;
    frame.faceCue.smile+=.09*pulse(u,.68,.79,.82,.97);
  } else if(rig.name==='roma') {
    // Spread the fingers and show the palm. Let the wrist lead on the
    // outward beat, then follow the decelerating elbow on the return.
    const greet=pulse(u,.112,.33,.655,.943);
    // A broad hello followed by a smaller answer. Carry the wrist
    // through the turn, then let the forearm bring it home.
    const beat=(u-.305)*PI*8.8-.42*pulse(u,.39,.51,.55,.68);
    const amplitude=1-.34*ramp(u,.42,.69);
    place(arm,reach,-1.018,.393,.807+.067*cos(beat-.56)*greet,-1.18*wave,0,.28*wave);
    place(fore,greet,-1.927+.094*amplitude*sin(beat-.15),-.49,0,-.83*wave);
    place(wrist,greet,-.072,-.094,.219+.22*amplitude*cos(beat)+.04*pulse(u,.7,.78,.8,.93),0,0,wave*(.19+.27*sin(27*u)));
    place(rig.head,focus,.005+.034*pulse(u,.42,.535,.56,.7),.093,-.112,0,.32*wave,-.07*wave);
    frame.faceCue.gazeY=-.104*wave;
    frame.faceCue.gazeX*=1-.81*focus;
    frame.faceCue.smile=Math.max(frame.faceCue.smile,.94*pulse(u,.142,.34,.728,.98));
  } else {
    // Hummin acknowledges the visitor before his service bow. Settle
    // the right palm on the front bib as the old display turns to hearts.
    const bow=sin(PI*T.MathUtils.clamp((u-.18)/.76,0,1))**2;
    const greet=pulse(u,.012,.21,.314,.587);
    // The wrist catches the heavier arm, then brakes before the bow.
    const phase=(u-.23)*PI*9;
    const beat=sin(phase)*(1-.46*ramp(u,.27,.45));
    place(arm,greet,-1.09,.318,.808+.112*beat,0,0,.092*greet);
    place(fore,greet,-1.776,-1.316,.03);
    place(wrist,greet,.318,-.568,.193+.172*sin(phase-.32)*(1-.56*ramp(u,.29,.45)));
    const courtesy=pulse(u,.225,.432,.715,.938);
    place(rig.upperArmR,courtesy,.015,1.054,-.887,0,0,-.085*bow-.092*courtesy);
    place(rig.forearmR,courtesy,-1.629,.121,0,-.58*bow);
    place(rig.handR,courtesy,-.46,.428,.018);
    rig.head.rotation.y+=.104*pulse(u,.006,.178,.304,.56);
    rig.head.rotation.z-=.058*pulse(u,.095,.227,.275,.423);
  }
}

// Curl towards the palm while at rest, then unfurl in the greeting.
export function openPalm(mesh) {
  const {position}=mesh.geometry.attributes;
  const posed=position.clone(),v=new T.Vector3();
  for(let k=0;k<position.count;k++) {
    const x=position.getX(k),y=position.getY(k),z=position.getZ(k);
    const thumb=ramp(z,.018,.042)*(1-ramp(-y,.052,.068));
    const f=T.MathUtils.clamp(Math.round(1-z/.013),0,3);
    mesh.userData.hinges(v.set(x,y,z),f,.21*(1-thumb),.255*(1-thumb));
    posed.setXYZ(k,v.x-thumb*.009,v.y-thumb*.008,v.z-thumb*.014);
  }
  const pose=staggerFingers(mesh,posed,.102,.313,.697,.927);
  return (frame,grip)=>{
    const u=frame.emote;
    pose(u,.54+.46*grip,T.MathUtils.clamp(.09-.055*sin(PI*u*8.8-.45)*(1-.4*ramp(u,.43,.7)),0,1));
  };
}
