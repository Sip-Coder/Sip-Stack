// Pauses have individual timing but share the same cues in the head, eyes
// and expression. Time is sampled absolutely so a paused frame is repeatable.
import * as T from 'three';

const {sin,cos,atan2,hypot}=Math;
const {smoothstep:ease,lerp,clamp}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));

// Both campus editions use a 3×3 reverse face on the folded paper.
// Locate a printed line in its actual grip, in the cm frame of the rig.
function leaflet(m,actor) {
  const start=m.groups.find(g=>g.name==='Folded guide').vert+9;
  const edge=new T.Vector3(), top=new T.Vector3();
  const row=(V,i,u,out)=>out.fromArray(V,i).lerp(edge.fromArray(V,i+6),u);
  const elbow=107.3+(m.man?6:0);
  const target=new T.Vector3();
  let u,v;
  function printedPoint(){
    const V=actor.rig.positions;
    return row(V,3*start,u,target).lerp(row(V,3*start+18,u,top),v);
  }
  return {printedPoint,aim(px,py,carry,out){
    u=px;v=py;
    // The neck settles near the middle. Only the pupils track each word.
    row(m.V,3*start,.32,out).lerp(row(m.V,3*start+18,.32,top),v);
    const y=out.y-elbow,z=out.z-1.3;
    out.y=elbow+cos(carry)*y+sin(carry)*z;
    out.z=1.3+cos(carry)*z-sin(carry)*y;
  }};
}

// Where to compare the passage with the surroundings, in yaw and pitch.
// On the river and pond walks the gaze continues along the water.
const landmarks={
  4:[.39,.036], 7:[-.31,-.032], 9:[.48,-.077], 10:[-.57,.14],
  16:[.37,-.229], 18:[-.49,.207], 22:[-.455,-.061]
};

export function campusAttention(id,spec) {
  const {reader}=spec;
  const quiet=((id*17)%23)/22, pace=((id*11)%31)/30, offset=.025*(pace-.5);
  const side=id%4<2?1:-1;
  const study=u=>hold(u,.009,.19+offset,.322+offset,.493)+hold(u,.558,.728+offset,.815+offset,.996);
  const turn=u=>hold(u,.025,.34+offset,.64+offset,.988);
  const ray=new T.Vector3(), page=new T.Vector3();
  const xAxis=new T.Vector3(1,0,0),yAxis=new T.Vector3(0,1,0),zAxis=new T.Vector3(0,0,1);
  let sheet;
  return ({mesh,time,t,walk,phase,progress:u,shoulder,bank,actor})=>{
    const {man,staff}=mesh;
    const pause=actor.body.userData.studioTiming.pause;
    // The eyes lead a turn. Shoulders counter-rotate in the walking
    // cycle, and the neck stabilises the gaze during the weight transfer.
    const check=reader?hold(u,.319+offset,.493,.558,.722+offset):turn(u);
    const studyArt=reader?study(u):check;
    const prior=u-.069/pause;
    const lead=(reader?studyArt-study(prior):check-turn(prior))*(1-ease(u,.925,1));
    const compare=reader?check:hold(u,.284,.51,.582,.81);
    const f=sin(.79*time),g=sin(1.39*time+.64);
    const body=shoulder-.029*(1-walk)*f+walk*.091*cos(phase-.54)
      -(1-walk)*(staff?.087:man?.016:-.026);
    const tilt=.025*sin(1.01*t)+side*(.035+.059*quiet)*compare;
    const flow=id===10||id===18 ? .23*ease(u,.412,.61) : 0;
    const yaw=.102*sin(1.03*t)-.88*body+
      (reader ? (landmarks[id][0]+flow)*check : side*((.381+.237*quiet)*check-.117*compare));
    const pitch=.032+.037*sin(1.54*t)-.051*walk+
      (reader ? landmarks[id][1]*check : .146*compare-(.126+.112*pace)*check);
    const carry=reader?-.095+.35*hold(u,0,.167,.828,1)-.109*compare
      +.016*sin(2.13*t)+.027*walk*cos(phase-.91):0;
    const h=3+(reader?5.7*studyArt:0);
    ray.set(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch));
    let distance=275;
    if(reader) {
      sheet??=leaflet(mesh,actor);
      // Two separate passages. Move left to right from the reader's
      // viewpoint. The lower lines stop short of the holding thumb.
      const second=u>.54, line=clamp((u-(second?.703:.153)-offset)/(second?.136:.188),0,1);
      const scan=(ease(line,.081,.164)+ease(line,.399,.483)+ease(line,.74,.828))/3;
      const v=.838-.044*(second?5+id%2:id%3);
      sheet.aim(.48-.318*scan,v,carry,page);
      page.y-=mesh.head-h;
      page.z+=.57;
      distance=1/lerp(1/distance,1/page.length(),studyArt);
      ray.lerp(page.normalize(),studyArt).normalize();
    }
    ray.multiplyScalar(distance).applyAxisAngle(zAxis,-tilt);
    const heading=atan2(ray.x,ray.z);
    const pitchDown=atan2(-ray.y,hypot(ray.x,ray.z))+Math.asin(h/distance);
    const nod=reader?0:hold(u,.462,.599,.66,.846);
    const localTurn=heading-.139*Math.tanh(2.3*heading)
      -(reader?.104:.247*side)*lead+.052*walk*cos(phase-.54);
    const localNod=clamp(pitchDown-(reader?.105:.164)*Math.tanh(2.46*pitchDown)+(.027+.061*quiet)*nod
      -(reader?.387:-.092)*lead,-.38,.884);
    ray.applyAxisAngle(yAxis,-localTurn).applyAxisAngle(xAxis,-localNod);
    ray.y-=h;
    ray.z-=7.27;
    // Recognition follows the glance. Concentration draws the brow down
    // and the cheeks relax before another look at the page.
    const reaction=hold(u,.312+offset,.524,.671+offset,.92);
    const brow=hold(u,.171,.32+offset,.381,.57);
    const grin=.154+.072*sin(1.23*t)+(.27+.45*quiet)*reaction
      -(reader?.175*studyArt:.088*check);
    const accent=.071*sin(1.17*t)+(.141+.123*pace)*brow+.072*compare
      -(reader?.051*studyArt:.03*reaction);
    const focus=.083+(reader?.125:.028)*studyArt+.058*reaction;
    const breath=hold(u,.23,.395,.463,.66)*(.019+.066*quiet);
    const purse=reader?.031*studyArt:.02*brow;
    return {studyArt,localTurn,localNod,tilt:tilt-(man?-.044:staff?.019-.35*bank:.062),
      carry:reader?carry-(man?.11:.105)*g-.048*f:0,
      attention:{grin,accent,focus,breath,purse,ray:ray.multiplyScalar(.01),studyArt,printedPoint:sheet?.printedPoint}};
  };
}
