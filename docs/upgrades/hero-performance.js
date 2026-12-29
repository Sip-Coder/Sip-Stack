import * as T from 'three';
import {buildExplorerHands} from '../characters/human-hands.js';
import {handProfiles} from '../characters/roma-hand-data.js';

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
  rig.watchFocus?.(pulse(u,.162,.318,.65,.785));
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
    place(arm,reach,-.625,-.67,.562,-.47*lift,0,.092*lift);
    place(fore,pulse(u,.06,.32,.67,.935),-1.725,-1.13*turn,0,-1.30*lift);
    place(wrist,turn,.18,-.115,.10);
    place(rig.head,focus,.364,.268,-.035,.18*lift,.32*lift);
    rig.settleCollar(rig.head.rotation.x+.18*lift);
    frame.faceCue.gazeX=.14*focus+.35*(1-focus)*wave;
    frame.faceCue.gazeY=-.94*pulse(u,0,.24,.63,.82);
    frame.faceCue.smile*=1-.57*focus;
  } else if(rig.name==='roma') {
    // Spread the fingers and show the palm. Let the wrist lead on the
    // outward beat, then follow the decelerating elbow on the return.
    const greet=pulse(u,.112,.33,.655,.943);
    const beat=(u-.305)*PI*8.8;
    place(arm,reach,-1.018,.393,.807+.067*cos(beat-.56)*greet,-1.18*wave,0,.28*wave);
    place(fore,greet,-1.927+.094*sin(beat),-.49,0,-.83*wave);
    place(wrist,greet,-.072,-.094,.219+.22*cos(beat),0,0,wave*(.19+.27*sin(27*u)));
    place(rig.head,focus,.005,.093,-.112,0,.32*wave,-.07*wave);
    frame.faceCue.gazeY=-.104*wave;
    frame.faceCue.gazeX*=1-.81*focus;
    frame.faceCue.smile=Math.max(frame.faceCue.smile,.94*pulse(u,.186,.38,.694,.96));
  } else {
    // Hummin acknowledges the visitor before his service bow. Settle
    // the right palm on the front bib as the old display turns to hearts.
    const bow=sin(PI*T.MathUtils.clamp((u-.18)/.76,0,1))**2;
    const greet=pulse(u,.012,.21,.314,.587);
    const beat=sin((u-.23)*PI*9);
    place(arm,greet,-1.09,.318,.808+.112*beat,0,0,.092*greet);
    place(fore,greet,-1.776,-1.316,.03);
    place(wrist,greet,.318,-.568,.193+.172*beat);
    const courtesy=pulse(u,.225,.432,.715,.938);
    place(rig.upperArmR,courtesy,.015,1.054,-.887,0,0,-.085*bow-.092*courtesy);
    place(rig.forearmR,courtesy,-1.629,.121,0,-.58*bow);
    place(rig.handR,courtesy,-.46,.428,.018);
    rig.head.rotation.y+=.104*greet;
  }
}

// Re-sample Roma's measured finger sections with a spread web. The source
// grip has touching fingertips and can't open without stretching the skin.
// Keep the nail beds, palm sections, skin colour and measured digit lengths.
function waveSkin() {
  const digits=handProfiles.L.digits.map((rows,digit)=>{
    const center=new T.Vector3().fromArray(rows[0]);
    let last=center.clone();
    return rows.map((row,i)=>{
      const next=new T.Vector3().fromArray(row);
      const length=next.distanceTo(last);
      last=next;
      const direction=digit===0 ? new T.Vector3(-.55,-.64,.76-i*.036) :
        new T.Vector3(-.04-.038*i,-1,.14*(2.5-digit));
      center.addScaledVector(direction.normalize(),length);
      return [...center.toArray(),row[3],row[4]];
    });
  });
  const donor={name:'romaWave',handL:new T.Group(),handR:new T.Group()};
  buildExplorerHands(donor,0xffffff,{...handProfiles,L:{...handProfiles.L,digits}});
  return donor.handL.children[0].geometry;
}

// Curl towards the palm while at rest, then unfurl in the greeting.
export function openPalm(mesh) {
  const g=waveSkin();
  mesh.geometry=g;
  mesh.userData.highGeometry=g;
  mesh.userData.mobileGeometry=g;
  const {position,normal}=g.attributes;
  const posed=position.clone();
  for(let k=0;k<position.count;k++) {
    const x=position.getX(k),y=position.getY(k),z=position.getZ(k);
    const thumb=ramp(z,.018,.042)*(1-ramp(-y,.052,.068));
    const dx=x+.007,dy=y+.052-.009*ramp(-z,.002,.021);
    const flex=-.57*ramp(-dy,-.004,.047)*(1-thumb);
    posed.setXYZ(k,x+dx*(cos(flex)-1)-dy*sin(flex)-thumb*.009,
      y+dx*sin(flex)+dy*(cos(flex)-1)-thumb*.008,z-thumb*.014);
  }
  g.setAttribute('position',posed);
  g.deleteAttribute('normal');
  g.computeVertexNormals();
  g.morphAttributes.normal=[g.attributes.normal];
  g.morphAttributes.position=[posed];
  g.setAttribute('normal',normal);
  g.setAttribute('position',position);
  mesh.updateMorphTargets();
  return frame=>{
    const u=frame.emote;
    mesh.morphTargetInfluences[0]=u<0?1:1-pulse(u,.11,.32,.679,.91)*(.91+.064*sin(PI*u*8.8));
  };
}
