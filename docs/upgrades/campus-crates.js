// A short loaded approach, stop, inspection and return. The stand stays
// in the room while the actor moves, including in the reverse two steps.
import * as T from 'three';
import {groundedSteps,travel} from './visitor-stride.js';
import {heldDigits} from './campus-hands.js';
import {cutGarments} from './campus-walkwear.js';
import {goods,loadCase} from './campus-goods.js';

const {sin,cos,PI,hypot,atan2}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);

// A little force in the palm when the case clears the platform. The
// handle occupies the Z-axis through the hand centre in bind cm.
function grip(mesh) {
  const points=[],pads=[], {V}=mesh;
  for(const g of mesh.groups)if(g.center) {
    const [x,y]=g.center;
    // The thumb shifts a little higher up its handle during inspection.
    for(let j=0;j<144;j++) {
      const k=g.from+3*(437+4*144+j)+2;
      pads.push([k,V[k],ease(Math.floor(j/9),2,13),g.side]);
    }
    for(let i=g.from;i<g.to;i+=3) {
      const a=V[i]-x,b=V[i+1]-y,r=hypot(a,b);
      if(r>3.13||r===0)continue;
      points.push({i,x,y,c:a/r,s:b/r,r,side:g.side,w:1-ease(r,1.84,3.13)});
    }
  }
  return (load,shift)=>{
    for(const [i,z,rise,side] of pads)V[i]=z+.184*rise*(1-load)*(1+.19*side);
    for(const {i,x,y,c,s,r,side,w} of points){
      const radius=Math.max(1.507,r-w*(.115+.042*load+.034*side*shift));
      V[i]=x+c*radius;V[i+1]=y+s*radius;
    }
  };
}

export function delivery(actor,id,task=goods[id]) {
  const {period,lead,distance,height,width,marks,rake}=task;
  const tool=actor.tool;
  const examine=task.present ? null : loadCase(actor,id);
  const pick=new T.Vector3(), look=new T.Vector3(), p=new T.Vector3(), eye=new T.Vector3();
  const attention={ray:new T.Vector3(),printedPoint:()=>look,studyArt:1};
  let u,c,walk,z,bend,shift,load,drop,fit,pressure,sideStep;
  actor.obj.parent.userData.upgradeAction=task.action;
  function move(pose,t) {
    u=((t+task.offset)%period)/period;
    const forward=ease(u,.067,.284), back=ease(u,.715,.966);
    c=forward-back;
    // The same parabolic displacement as the world-space foot plants.
    z=.141-distance*(1-2*travel(c,1));
    walk=sin(PI*c);
    shift=lead*sin(2*PI*c);
    sideStep=4.68*shift+.44*sin(1.19*t);
    const settle=hold(u,.292,.389,.603,.704);
    const reach=hold(u,.264,.362,.632,.708);
    load=1-hold(u,.369,.413,.576,.619);
    const brace=hold(u,.306,.373,.397,.441)+hold(u,.549,.607,.629,.69);
    // Steady the sealed churns with almost no roll. Dante and Tomas
    // draw the wooden box inward and turn the near corner to the bench.
    const steady=task.steady ?? (id===42?.28:1);
    const turn=id===36?.083:id===46?-.044:.019*lead;
    const weight=shift*.042+.007*sin(1.33*t+id)+.005*lead*settle;
    drop=.67+.25*walk+2.87*settle+1.62*brace;
    pose.sway=.007*shift;
    bend=pose.bend=.044+.137*reach+.037*brace+.012*sin(1.01*t);
    pose.grip={};pose.pole={};
    const carry=1-settle;
    const base=height+.107;
    const rise=task.lift+.004*sin(1.34*t)+.008*shift*shift;
    tool.position.set(weight*carry,base+rise*carry,.425-task.pull*(1-reach));
    tool.rotation.set(.009*steady*carry*cos(t),carry*(.047*shift+turn),
      steady*carry*(.018*shift+.007*sin(t*1.34)));
    tool.updateMatrix();
    const axis=p.set(0,cos(rake),sin(rake)).transformDirection(tool.matrix).toArray();
    for(const side of [-1,1]){
      const key=side>0?'left':'right';
      pose[key]=p.set(side*width,0,0).applyMatrix4(tool.matrix).toArray();
      pose.grip[key]={axis,tangent:task.present?.317:0};
      pose.pole[key]=[side*(.465+.044*settle+(task.present?.154:0)),-1,-.456];
    }
    examine?.(u);
  }
  function animate(mesh,pose,time,face) {
    if(!fit) {
      fit=cutGarments(mesh,actor);
      heldDigits(mesh,actor);
      pressure=grip(mesh);
      const post=actor.afterPose;
      actor.afterPose=()=>{
        actor.obj.position.z=z;
        post();
      };
      mesh.spec.studioStep=(m,_,w,lateral,bank,twist,study,lean)=>
        groundedSteps(m,c,walk,sideStep,bank,twist,0,lean,1,200*distance,7.04,3.64,false,drop,-lead);
    }
    fit(walk,2*PI*c);
    pressure(load,shift);
    const view=task.present ? hold(u,.177,.318,.504,.657) : hold(u,.225,.335,.637,.738);
    const across=ease(u,task.track,task.track+(id===66?.091:.065));
    const reply=task.present ? hold(u,.576,.615,.695,.772) : id===42 ? hold(u,.755,.797,.826,.865)+.79*hold(u,.882,.908,.938,.966)
      : hold(u,.745,.796,.879,.931);
    const nod=task.present ? hold(u,.584,.617,.629,.677) : id===66 ? hold(u,.549,.572,.585,.625)
      : id===46 ? hold(u,.407,.462,.551,.615) : hold(u,.487,.51,.518,.547);
    const shoulder=.056*shift+lead*(.093*across-.044)*view+.024*sin(time*.91);
    const bank=-.038*shift+.012*sin(time*1.3);
    // Three closed churns are checked separately. The shipping clerk
    // follows the bottle seal, then waits on the stationary scan light.
    const [a,b,last]=marks;
    pick.fromArray(a);
    if(id===66){
      p.fromArray(b);
      p.y+=height+.107-tool.position.y;
      p.z+=.566-z-tool.position.z;
      pick.applyMatrix4(tool.matrix).lerp(p.add(tool.position),across);
    } else {
      pick.lerp(p.fromArray(b),across);
      if(last)pick.lerp(p.fromArray(last),ease(u,.506,.573));
      pick.applyMatrix4(tool.matrix);
    }
    eye.set(.038*shift,mesh.head*.01-.097*bend-drop*.01,.08+.51*bend);
    const [x,y]=task.away;
    look.set(x+.092*sin(.94*time),y+.041*cos(1.56*time),1.67-z);
    look.sub(eye);pick.sub(eye);
    const depth=1/((1-view)/look.length()+view/pick.length());
    look.normalize().lerp(pick.normalize(),view).setLength(depth);
    const yaw=.83*atan2(look.x,look.z);
    const pitch=.83*atan2(-look.y,hypot(look.x,look.z));
    look.add(eye);
    const effort=load+.3*walk;
    Object.assign(attention,{grin:.147+(task.present?.448:.264)*reply-.073*effort,focus:.094+.116*view,
      accent:.038+.064*reply-.086*view,purse:.057*effort,breath:.074*effort});
    face(time,{voice:reply*task.voice,listen:0,emphasis:.34*reply,nod},null,0,attention);
    return {shoulder,bank,liveEyes:true,localTurn:yaw-shoulder+.029*sin(.79*time)+.087,
      localNod:pitch-.86*bend+.032*nod,tilt:(id===46?-.093:.029*lead)*view+.012*sin(1.49*time)};
  }
  return {move,animate,get walk(){return walk;},get cycle(){return c;}};
}
