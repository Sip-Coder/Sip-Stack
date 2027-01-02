import * as T from 'three';
import {distalBend} from './hand-proportions.js';
import {drift,lifeGain} from './hero-life.js';

const {smoothstep:ramp}=T.MathUtils;
const {sin,cos}=Math;

// Fingers hang in a cascade when a hand is at rest. Give the ring and
// little fingers more flexion. The caller retains the scanned intervals.
export function restDirection(axis,digit,i) {
  const u=(digit-1)/3;
  const angle=.13+.18*u+(.27+.1*u)*ramp(i,3,5)+.16*ramp(i,5,7);
  axis.set(sin(angle),-cos(angle),0);
}

// Flex from the tip back to the palm in wrist space. The joint axes are
// in the original pose, so rotations nearer the palm carry the entire tip.
// The base blends back into the fixed hand over the knuckle.
function bend(v,pivot,angle) {
  const x=v.x-pivot.x,y=v.y-pivot.y;
  v.x=pivot.x+x*cos(angle)-y*sin(angle);
  v.y=pivot.y+x*sin(angle)+y*cos(angle);
}

// Each bind section supplies its own longitudinal axis. The wrist's
// palmar normal fixes the bend plane even when the segment points across
// the hand. Rotate distal-first so proximal motion carries the whole chain.
export function hingeField(hand,side) {
  const normal=new T.Vector3(side==='R'?1:-1,0,0);
  const paths=hand.digits.slice(1).map(rows=>rows.map(r=>new T.Vector3().fromArray(r).multiplyScalar(.0001)));
  const joints=paths.map(path=>[0,4,6].map(i=>{
    const tangent=path[i+1].clone().sub(path[Math.max(0,i-1)]).normalize();
    const axis=tangent.clone().cross(normal).normalize();
    return {pivot:path[i],axis,tangent};
  }));
  const q=new T.Vector3();
  return (v,f,mcp,pip,dip=pip*distalBend[f])=>{
    const path=joints[f];
    for(let i=2;i>=0;i--){
      const {pivot,axis,tangent}=path[i];
      const weight=ramp(q.subVectors(v,pivot).dot(tangent),i?-.004:-.007,i?.005:.009);
      if(weight)v.copy(q.applyAxisAngle(axis,weight*(i===0?mcp:i===1?pip:dip))).add(pivot);
    }
  };
}

function flex(mesh,hand) {
  const g=mesh.geometry,p=g.attributes.position;
  const paths=hand.digits.map(rows=>rows.map(r=>new T.Vector3().fromArray(r).multiplyScalar(.0001)));
  const v=new T.Vector3();
  const indexZ=paths[1].at(-1).z,spacing=indexZ-paths[2].at(-1).z;
  const posed=new T.BufferGeometry().setIndex(g.index);
  g.morphAttributes.position=[];
  g.morphAttributes.normal=[];
  // Separate the index/middle pair from the trailing pair, and oppose
  // the thumb independently. A second pose corrects the arc between
  // endpoints. No CPU vertex uploads are needed while playing.
  for(const group of [0,1,2])for(const a of group===2?[1]:[.5,1]) {
    const q=p.clone();
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i);
      const {y,z}=v;
      const thumb=ramp(z,.013,.025)*ramp(v.x,.009,.024)*(1-ramp(-y,.059,.068));
      if(group===2) {
        const w=a*thumb*ramp(-y,.02,.047);
        bend(v,paths[0][2],.19*w);
        v.z-=.0034*w;
      } else {
        const u=T.MathUtils.clamp(1+(indexZ-z)/spacing,1,4);
        const digit=Math.round(u);
        const w=a*(1-thumb)*(group===0?1-ramp(u,2,3):ramp(u,2,3));
        const pip=[.38,.26,.25,.31][digit-1];
        mesh.userData.hinges(v,digit-1,[.31,.21,.19,.255][digit-1]*w,pip*w);
      }
      q.setXYZ(i,v.x,v.y,v.z);
    }
    posed.setAttribute('position',q);
    posed.computeVertexNormals();
    g.morphAttributes.position.push(q);
    g.morphAttributes.normal.push(posed.attributes.normal);
    posed.deleteAttribute('normal');
  }
  g.computeBoundingSphere();
  mesh.updateMorphTargets();
}

// Quadratic interpolation through the relaxed, half and full flex poses.
function setCurl(weights,i,u) {
  weights[i]=4*u*(1-u);
  weights[i+1]=u*(2*u-1);
}

export function restingHand(mesh,hand,roma) {
  flex(mesh,hand);
  const weights=mesh.morphTargetInfluences;
  // The roll takes the controller from zero to travel speed in one
  // tick. Ease the grip into that load over the same fixed steps.
  let pace;
  return (frame,t)=>{
    pace=t===0 || pace===undefined ? frame.speed : T.MathUtils.lerp(pace,frame.speed,.23);
    const run=ramp(pace,1.36,3.55), stride=ramp(pace,.06,1.3);
    const u=frame.emote, gain=lifeGain();
    const time=t+(roma?1.3:0);
    function curl(delay) {
      const reach=ramp(u,.036+delay,.32+delay)*(1-ramp(u,.61+delay,.92+delay));
      const sway=.09*sin(frame.phase-.8-delay*8);
      const idle=.085*drift(time*1.66-delay*5,roma?2:4);
      return .28+.39*run+.08*stride+gain*((1-stride)*idle+stride*sway+(roma?-.18:.21)*reach);
    }
    setCurl(weights,0,curl(0));
    setCurl(weights,2,curl(.056)+.045);
    weights[4]=curl(.083)*.87;
    // The opposite wrist trails by half a stride. Its watch and wave
    // gestures take control as their own envelopes rise.
    return .25+.4*run+.1*stride+gain*((1-stride)*.12*drift(time*1.48,roma?8:6)
      -.14*stride*sin(frame.phase-.53));
  };
}
