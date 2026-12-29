// Solenne reception. Both the guest and the page live in the actor's
// coordinate system, so looking around the model never moves the request.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';
import {pointAt} from './campus-palms.js';
import {cutGarments} from './campus-walkwear.js';
import {groundedSteps} from './visitor-stride.js';
const {sin,cos,PI,hypot,atan2}=Math;
const {smoothstep:ease}=T.MathUtils;
const hold=(u,a,b,c,d)=>ease(u,a,b)-ease(u,c,d);
const paper=1.023;

function inscription(parent,name,w,h,x,y,z,page){
  const c=document.createElement('canvas');
  c.width=768;c.height=Math.round(c.width*h/w);
  const g=c.getContext('2d');
  g.fillStyle=page?'#fff3d9':'#203039';
  g.fillRect(0,0,c.width,c.height);
  g.textAlign='center';
  g.fillStyle=page?'#283c40':'#f5cf78';
  g.font='italic 102px Georgia';
  g.fillText('Solenne',384,119);
  if(page) {
    g.font='bold 30px Georgia';
    g.fillText('DINING ROOM   /   TERRACE',384,174);
    g.font='33px Georgia';
    for(let i=0;i<6;i++){
      const v=254+i*75;
      g.fillStyle=i===2?'#8a371c':'#283c40';
      g.fillText(['17.45','18.00','18.30','19.00','19.15','19.45'][i],182,v);
      g.fillText('Table 0'+[5,4,2,3,6,1][i],380,v);
      g.fillText([4,2,2,3,2,4][i]+' seats',598,v);
      g.fillRect(81,v+19,608,2);
    }
  }
  g.strokeStyle='#c59652';g.lineWidth=6;g.strokeRect(13,13,c.width-26,c.height-26);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:page?.82:.48}));
  mesh.name=name;
  mesh.position.set(x,y,z);
  if(page)mesh.rotation.set(-PI/2,0,PI);
  parent.add(mesh);
}

function desk(actor) {
  const stand=new T.Group();
  stand.name='Solenne reservations';
  actor.obj.add(stand);
  const k=makeKit(stand),ink=0x1f3139,oak=0x825032;
  const brass=new T.MeshStandardMaterial({color:0xe9b35c,metalness:.44,roughness:.33});
  k.box(0,.481,.478,.871,.962,.351,ink);
  for(let i=-12;i<=12;i++)k.cyl(i*.034,.496,.655,.013,.013,.816,0x365058,12);
  for(const y of [.059,.913])k.box(0,y,.478,.914,.042,.395,brass);
  k.box(0,.968,.478,.98,.065,.424,oak);
  k.box(0,.999,.478,.966,.008,.408,ink);
  inscription(stand,'Host plaque',.377,.089,0,.592,.67,false);
  k.box(-.129,1.008,.479,.324,.01,.34,0x69271e);
  k.box(-.129,1.0175,.479,.31,.009,.328,0xe5cda6);
  inscription(stand,'Dining register',.31,.328,-.129,paper,.479,true);
  k.cyl(.276,1.013,.54,.064,.067,.02,ink,28);
  k.cyl(.276,1.029,.54,.057,.06,.012,brass,32);
  k.ball(.276,1.038,.54,.056,.041,.056,brass,20);
  k.cyl(.276,1.081,.54,.006,.006,.017,ink);
  k.cyl(.276,1.094,.54,.013,.013,.009,brass,20);
  k.flush();
}

export function reception(mesh,actor){
  desk(actor);
  actor.obj.parent.userData.upgradeAction='Check the booking and show the way';
  const dress=cutGarments(mesh,actor);
  let touch=0,hips=0,rest=1;
  const pad=pointAt(mesh,actor,()=>touch,paper,()=>rest);
  mesh.spec.studioStep=(m,c,w,lateral,bank,twist,study,breath)=>
    groundedSteps(m,0,0,hips,bank,0,.7*touch,breath,1,1,7,3,false);
  const target=new T.Vector3(),eye=new T.Vector3(),v=new T.Vector3();
  const focus={ray:new T.Vector3(),studyArt:1,printedPoint:()=>target};
  return (time,pose,face)=>{
    const t=time-actor.phase,u=t%11.32;
    const greet=hold(u,.23,.68,1.45,1.86),listen=hold(u,1.34,1.92,2.27,2.91);
    const nod=hold(u,2.05,2.39,2.42,2.79)+.86*hold(u,5.76,6.03,6.13,6.51);
    const consult=hold(u,2.52,3.38,4.77,5.71);
    const read=hold(u,2.16,3.11,4.61,5.52);
    touch=hold(u,3.12,3.66,4.63,5.16);
    rest=1-hold(u,2.23,2.69,5.39,6.09);
    const scan=ease(u,3.6,4.49);
    const turn=hold(u,6.45,7.45,8.1,9.22), glance=hold(u,6.32,7.08,7.88,8.77);
    const invite=hold(u,6.42,7.61,8.91,10.38),open=hold(u,6.73,7.71,8.82,10.01);
    const reply=hold(u,5.19,5.55,6.16,6.52)+hold(u,7.76,8.26,8.9,9.42);
    const voice=.68*greet+.57*reply;
    hips=-2.51*consult+1.96*invite+.49*sin(1.41*t);
    pose.sway=0;
    pose.bend=.03+.173*consult+.04*nod+.028*listen+.009*cos(t*1.45);
    pose.right=[-.213+(.023+.072*scan)*consult,1.135+.009*sin(1.9*t)-.057*touch-.061*rest,.316+.104*consult];
    pose.grip={right:{axis:[1,-.063,-.276]}};
    pose.pole={right:[-.36,-1,-.41]};
    // The palm must clear the edge before it sweeps up over the bell.
    const aside=hold(u,5.98,7.21,9.18,10.78);
    const sweep=hold(u,6.74,7.78,8.73,9.95);
    pose.left={free:true,lift:-.079+.98*sweep+.035*cos(t),spread:.23+.72*aside-.19*open+.01*sin(t),
      bend:.32+.71*sweep-.071*open+.035*sin(1.4*t),drift:.056+.91*aside-.06*open,
      roll:.14-1.43*open,wave:.064*open,open:.06+.55*open};
    dress(0,0);pad();
    const shoulder=-.131*consult+.18*turn+.018*sin(1.21*t);
    eye.set(hips*.01,mesh.head*.01-.12*pose.bend,.07+.53*pose.bend);
    target.set(-.056+.042*sin(1.75*t)+2.25*glance,1.58-.17*glance,1.51+.13*glance);
    // Interpolate the viewing directions rather than the distant targets.
    const a=target.sub(eye),b=v.set(-.212+.137*scan,paper,.476).sub(eye);
    const d=1/((1-read)/a.length()+read/b.length());
    a.normalize().lerp(b.normalize(),read).setLength(d);
    const yaw=atan2(a.x,a.z),pitch=atan2(-a.y,hypot(a.x,a.z));
    target.add(eye);
    Object.assign(focus,{grin:.193+.489*greet+.201*listen+.29*reply+.17*invite-.117*read,
      focus:.11*read+.074*listen,accent:.14*voice+.152*listen-.079*read});
    face(time,{voice,listen,nod,emphasis:greet+.68*reply},null,0,focus);
    return {shoulder,bank:-.014*hips,liveEyes:true,localTurn:.79*yaw-shoulder+.087+.029*sin(.79*time),
      localNod:.84*pitch-.86*pose.bend+.126*nod,tilt:.022*sin(t)-.072*listen+.039*reply};
  };
}
