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

const {sin,cos} = Math;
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

export function respond(pose,cue,time,{side,table}) {
  const {chin,emphasis,nod,echo,listen}=cue;
  pose.look=null;
  // Sink slightly into the seat while considering an answer, then lean
  // toward the other person. The chest anticipates the speaking hand.
  const beat=dt=>conversation({side,table},time+dt);
  const pace=sin((1.29+.137*table)*time+side);
  pose.sway=.006*pace-side*(.014*listen+.011*emphasis-.013*echo);
  pose.bend=.048+.035*(1+pace)+.072*beat(.14).emphasis+.076*listen+
    .016*nod+.028*chin+.045*echo;
  const offer=.40*emphasis+.20*(beat(-.21).emphasis+beat(-.105).emphasis+beat(.105).emphasis);
  pose[side<0?'right':'left']={free:true,beat:offer};
  pose[side<0?'left':'right']={free:true,beat:echo*(.69+.057*table)};
}

// The free campus hand has a rolling forearm and a flexing wrist. Solve
// its two segment angles in metres from the posed shoulder to a fixed
// support on the table. Each hand can lift while the other bears weight.
export function seatedSupport(mesh,rig,place) {
  const {man,staff}=mesh;
  const upper=man?.30:.28, lower=.264;
  const center=offset/sin(angle);
  const neck=neckSupport(rig);
  const pouch=mesh.groups.find(g=>g.name==='Harvest pouch');
  let hip;
  const hands=mesh.groups.filter(g=>g.wrist).map(g=>{
    const side=g.side, outer=side===place.side;
    const key=side>0?'left':'right';
    const aim=new T.Vector3(), pole=new T.Vector3(), elbow=new T.Vector3();
    const origin=new T.Vector3(), wrist=new T.Vector3();
    // Leave room for the watch on the arm nearest the table rim.
    const heightAtRest=(man?.768:.764)+(outer&&side>0?.005:0);
    const relaxed=mesh.V.slice(g.fingers,g.thumb);
    // Uncurl from each knuckle as the pads approach the table. Keep the
    // finger lengths fixed by turning the phalanges, then relax on lift.
    function release(weight){
      const size=man?1.1:1, knuckle=g.wrist[1]-6.2*size;
      for(let j=0;j<relaxed.length;j+=3){
        const x=side*(relaxed[j]-g.wrist[0]),y=relaxed[j+1]-knuckle;
        const z=relaxed[j+2]-g.wrist[2];
        const a=weight*(.12-.033*z/size)*ease(-y/(4.2*size));
        mesh.V[g.fingers+j]=g.wrist[0]+side*(x*cos(a)-y*sin(a));
        mesh.V[g.fingers+j+1]=knuckle+x*sin(a)+y*cos(a);
      }
    }
    let weight;
    function solve(pose,shoulder,bank,time) {
      // Same breath, clavicle yaw and waist pitch as the source skinning
      // rig. Coordinates include the 27 cm shift into the chair.
      const f=sin(.79*time), breath=sin(1.39*time+.64);
      const yaw=shoulder-.029*f-(staff?.087:.016);
      const x=side*(man?.20:.1731), height=man?.503:.443;
      const dx=x*cos(yaw)-.0168*sin(yaw), dz=-.0168*cos(yaw)-x*sin(yaw);
      const b=pose.bend, pitch=.86*b;
      origin.set(dx+pose.sway+.0063*(.94*f+.18*sin(2*time)),
        .61+height*cos(pitch)-dz*sin(pitch)-.097*b+.0027*breath-.57*bank*dx,
        dz*cos(pitch)+height*sin(pitch)-.075*b+.0018*breath);
      const arm=pose[key], beat=arm.beat;
      weight=1-ease(beat/.52);
      release(weight);
      // Set the heel of the palm just inside the rim. The positive-X
      // side needs additional clearance from the cup handle.
      const x0=side>0?.168:.149;
      const z0=(outer?.354:.316)-.002*place.table-(man?.008:0);
      wrist.set(side*(x0+.049*beat),heightAtRest+(outer?.137:.115)*beat,z0-.042*beat);
      aim.subVectors(wrist,origin);
      const d=aim.length();
      aim.divideScalar(d);
      const along=(d*d+upper*upper-lower*lower)/(2*d);
      pole.set(side*(.28+.17*beat),-1,-.38);
      pole.addScaledVector(aim,-pole.dot(aim)).normalize();
      elbow.copy(origin).addScaledVector(aim,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
      const lift=Math.atan2(elbow.z-origin.z,origin.y-elbow.y);
      const drift=Math.asin(side*(wrist.x-elbow.x)/lower);
      const forearm=Math.atan2(wrist.z-elbow.z,elbow.y-wrist.y);
      arm.lift=lift;
      arm.spread=Math.asin(side*(elbow.x-origin.x)/upper);
      arm.drift=drift;
      arm.bend=forearm-lift;
      arm.roll=side*((outer?1.17:1.08)-(outer?1.95:1.44)*beat);
      arm.wave=(man?-.27:-.22)-.05*beat-drift;
      arm.open=.96-.14*beat;
    }
    function settle(){
      if(!weight) return;
      const {positions:p,normals:n}=rig;
      // Find the lowest point on the actual hand, including curved
      // fingers. Rotate through the wrist until its edge touches the
      // tabletop, then ease out of support on lift. Never flatten digits.
      let turn=Infinity;
      for(let i=g.from;i<g.to;i+=3) {
        const dy=p[i+1]-wrist.y, dz=p[i+2]-wrist.z;
        if(dz<.046 || Math.hypot(p[i],p[i+2]-center)>.332) continue;
        const r=Math.hypot(dy,dz);
        if(r>heightAtRest-.737) turn=Math.min(turn,Math.atan2(dy,dz)+Math.asin((heightAtRest-.737)/r));
      }
      const rotation=Math.min(.36,turn)*weight;
      for(let i=g.from;i<g.to;i+=3) {
        const a=rotation*ease((g.wrist[1]-mesh.V[i+1])/4);
        const c=cos(a),s=sin(a);
        const y=p[i+1]-wrist.y, z=p[i+2]-wrist.z;
        p[i+1]=wrist.y+c*y-s*z;
        p[i+2]=wrist.z+s*y+c*z;
        const ny=n[i+1],nz=n[i+2];
        n[i+1]=c*ny-s*nz;
        n[i+2]=s*ny+c*nz;
      }
    }
    return {solve,settle};
  });
  return {
    solve(pose,shoulder,bank,time){
      hip=pose.sway;
      for(const hand of hands) hand.solve(pose,shoulder,bank,time);
    },
    settle(){
      seatLegs(rig,place.side);
      neck();
      // A standing guest’s pouch would cut through the raised thigh.
      // Turn it around the belt to hang at the outside hip instead.
      if(pouch) {
        const {positions:p,normals:n}=rig;
        for(let i=pouch.from;i<pouch.to;i+=3) {
          const out=ease((1.045-mesh.V[i+1]*.01)/.079);
          p[i]=hip+.129+.037*out+.01*mesh.V[i+2];
          p[i+2]=-.145-.01*mesh.V[i];
          n[i]=mesh.N[i+2];
          n[i+1]=mesh.N[i+1];
          n[i+2]=-mesh.N[i];
        }
      }
      for(const hand of hands) hand.settle();
    }
  };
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
function seatLegs({positions:p,groups},side) {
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

// The campus head slides forward when nodding. Bring the open top of
// the nape inside the moving skull and preserve the collar attachment.
// Use actual temple points so turns and side glances cannot expose a cut
// edge at the hairline. Rebuild the local normals on that four-ring loft.
function neckSupport({positions:p,normals:n,groups,indices}) {
  const neck=groups.find(g=>g.name==='Neck');
  const face=groups.find(g=>g.name==='Portrait');
  const stride=g=>indices[g.start+2]-indices[g.start];
  const width=stride(neck), w=stride(face);
  const top=neck.to-3*width;
  const temple=face.from+3*(Math.round(w*.36)*w+w/4);
  const a=new T.Vector3(), b=new T.Vector3(), center=new T.Vector3(), shift=new T.Vector3();
  return ()=>{
    center.set(0,0,0);
    for(let i=top;i<neck.to;i+=3) center.add(a.fromArray(p,i));
    center.divideScalar(width);
    shift.lerpVectors(a.fromArray(p,temple),b.fromArray(p,temple+3*w/2),.5).sub(center);
    for(let i=top-3*width;i<neck.to;i+=3) {
      const t=i>=top?1:.27;
      p[i]+=t*(shift.x-.30*(p[i]-center.x));
      p[i+1]+=t*shift.y;
      p[i+2]+=t*(shift.z-.30*(p[i+2]-center.z));
    }
    for(let i=top-3*width;i<neck.to;i+=3) {
      const prev=(i-neck.from)%(3*width)===0?i+3*(width-1):i-3;
      const next=(i+3-neck.from)%(3*width)===0?i-3*(width-1):i+3;
      a.fromArray(p,next).sub(b.fromArray(p,prev));
      b.fromArray(p,i>=top?i:i+3*width).sub(center.fromArray(p,i-3*width));
      a.cross(b).normalize().toArray(n,i);
    }
  };
}
