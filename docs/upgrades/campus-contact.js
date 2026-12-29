// Hand targets and moved props use the same actor-local frame, in metres.
// Recompute each phase from the studio clock so seeking and pausing are safe.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';

const {sin,cos,PI} = Math;
const vertical = [0,1,0];
const brass = 0xd5a05c, wood = 0x754936, slate = 0x405e60, paper = 0xffefd2;
function ease(t,a,b) {
  const p = Math.min(1,Math.max(0,(t-a)/(b-a)));
  return p*p*(3-2*p);
}
function mobile(actor,name,build) {
  const item = new T.Group();
  item.name = name;
  actor.obj.add(item);
  const kit = makeKit(item);
  build(kit);
  kit.flush();
  return item;
}

// A prop stays on the receiving surface while the hand withdraws. Alternate
// endpoints each trip so no fruit, bottle or garnish has to blink or reset.
function transfer(time,seconds) {
  const u = time/seconds % 2;
  const t = u%1;
  const hold = ease(t,.035,.14)-ease(t,.84,.955);
  const up = ease(t,.15,.36)-ease(t,.64,.83);
  const move = ease(t,.265,.72);
  return {hold,up,place:u<1 ? move : 1-move};
}

function sorting(actor,id,kit) {
  const grapes = id===34 || id===35, tea = id===53;
  const colors = grapes ? [0x79495c,0x593555,0x974b60] :
    tea ? [0x6c8748,0x446b46,0xa3b95d] :
    id===51 || id===52 ? [0x92382a,0xb54737,0x879851] : [0xd48743,0x998747,0x993c28];
  // A central collection lane and a separate inspection well on each side.
  for (const s of [-1,1]) {
    kit.box(.14*s,.938,.433,.008,.02,.293,wood);
    kit.box(.29*s,.938,.433,.011,.02,.31,brass);
    kit.box(0,.938,.433+.153*s,.58,.02,.011,brass);
  }
  for (let j=0;j<9;j++) {
    const r=.021+.003*cos(j);
    kit.ball((j-4)*.058,.928+r,.538+.007*sin(j),r,r,r,colors[j%3],12);
  }
  const picked = [-1,1].map(s=> mobile(actor,'Selection',({ball,rod})=>{
    if (grapes) {
      for(let j=0;j<7;j++){
        const a=j*2*PI/7;
        ball(.021*cos(a),.01*sin(3*a),.021*sin(a),.016,.018,.016,colors[j%3],10);
      }
      ball(0,-.02,0,.017,.016,.017,colors[1],10);
    } else if (tea) {
      for(let j=-1;j<=1;j++) ball(.015*j,-.003,.009*j,.011,.033,.023,colors[j+1],12);
    } else {
      ball(0,0,0,.036,.036,.036,colors[s+1],18);
    }
    rod([0,.022,0],[.004,.05,0],.003,wood);
    ball(.013,.042,.002,.017,.004,.008,0x69874c,10);
  }));
  const period=2.37+.14*(id%4);
  return (pose,time)=>{
    let attention = 0, focus = 0;
    pose.grip={};
    for(const [i,key] of ['right','left'].entries()){
      const s=i ? 1 : -1;
      const {hold,up,place}=transfer(time+.19*id+i*period/2,period);
      const x=s*(.066+.148*place), y=.964+(.178+.023*(id%3))*up, z=.406-.032*place;
      picked[i].position.set(x,y,z);
      picked[i].rotation.y=s*.93*up;
      pose[key]=[x+.032*s*(1-hold),y+.118*(1-hold),z-.082*(1-hold)];
      pose.grip[key]={axis:vertical,close:hold};
      attention+=up;
      focus+=up*x;
    }
    pose.look=[focus,1.04+.13*attention,.49];
    pose.bend=.277-.11*attention;
    pose.sway=.027*sin(PI*(time+.19*id)/period);
  };
}

function cellar(actor,id) {
  const bottles=[-1,1].map(s=>mobile(actor,'Cellar sample',({cyl,box})=>{
    const glass=s<0 ? 0x30503b : 0x673a24;
    cyl(0,-.025,0,.035,.036,.112,glass,24);
    cyl(0,.047,0,.014,.035,.032,glass,24);
    cyl(0,.075,0,.014,.014,.026,glass,20);
    cyl(0,.096,0,.015,.015,.024,s<0?brass:0x993745,20);
    cyl(0,-.026,0,.036,.037,.061,paper,24);
    box(0,-.018,.037,.027,.008,.002,glass);
    box(0,-.033,.037,.022,.003,.002,brass);
  }));
  const period=3.3+.16*(id%4);
  return (pose,time)=>{
    pose.grip={};
    const t=(time+.14*id)/period;
    let lean=0;
    for(const [i,key] of ['right','left'].entries()){
      const s=i ? 1 : -1, p=(t+.5*i)%1;
      const hold=ease(p,.025,.15)-ease(p,.72,.92);
      const lift=ease(p,.16,.354)-ease(p,.538,.714);
      const turn=ease(p,.31,.47)-ease(p,.47,.65);
      const x=s*(.149-.06*lift),y=1+.286*lift,z=.422-.083*lift+.042*turn;
      bottles[i].position.set(x,y,z);
      bottles[i].rotation.y=s*1.45*turn;
      pose[key]=[x+.044*s*(1-hold),y+.107*(1-hold),z-.126*(1-hold)];
      pose.grip[key]={axis:vertical,close:hold};
      lean+=s*lift;
    }
    pose.bend=.209-.157*Math.abs(lean);
    pose.sway=.035*lean;
    pose.look=[.117*lean,1.19+.13*Math.abs(lean),.486];
  };
}

// The isolated actor walks in place. Compress the approach into four steps,
// then settle the load onto a fixed receiving bench before letting go.
function carrier(actor,id) {
  return (pose,time)=>{
    const t=time/(6.25+.25*(id%4))%1;
    const hold=ease(t,.02,.11)-ease(t,.886,.98);
    const lift=ease(t,.124,.282)-ease(t,.73,.88);
    const close=ease(t,.205,.352)-ease(t,.65,.785);
    const cycle=2*ease(t,.25,.755), phase=cycle*2*PI;
    const moving=ease(t,.255,.345)-ease(t,.658,.748);
    actor.walk=.83*moving;
    actor.cycle=cycle;
    const width=(pose.left[0]-pose.right[0])*.5;
    const x=.014*moving*sin(phase-.55);
    const y=.968+(actor.spec.man ? .194 : .153)*lift-.012*moving*cos(2*phase-1.28);
    const z=.462-.137*close;
    actor.tool.position.set(x,y,z);
    for(const [i,key] of ['right','left'].entries()){
      const s=i ? 1 : -1;
      pose[key]=[x+s*(width+.061*(1-hold)),y+.041*(1-hold),z-.086*(1-hold)];
    }
    pose.look=[.11*sin(phase),1.09+.46*close, .75+.48*close];
    pose.bend=.249-.192*lift;
    pose.sway=.012*sin(phase-.41)*moving;
  };
}

// The live shop hides its hero bottle when the full store's carton takes
// over. Keep it on a single continuous trajectory in the isolated studio.
function stocker(actor,id,kit) {
  const item=actor.obj.children.find(n=>n.geometry?.type==='LatheGeometry' && n!==actor.hat);
  const {box,cyl}=kit;
  for(const side of [-1,1]) {
    const x=-.315+.144*side;
    box(x,.551,.519,.02,1.103,.024,slate);
    box(x,.551,.429,.018,1.103,.018,slate);
  }
  box(-.315,1.101,.476,.337,.038,.148,wood);
  box(-.315,1.107,.552,.335,.008,.005,brass);
  for (const x of [-.396,-.248]){
    box(x,1.094,.554,.062,.022,.004,paper);
    box(x,1.095,.557,.031,.005,.002,slate);
  }
  cyl(-.396,1.206,.479,.041,.041,.172,0x415448,20);
  cyl(-.396,1.314,.479,.015,.041,.044,0x415448,20);
  cyl(-.396,1.356,.479,.015,.015,.052,brass,20);
  cyl(-.396,1.195,.479,.042,.042,.082,paper,20);
  return (pose,time)=>{
    const {place,up,hold}=transfer(time,id===74 ? 3.48 : 3.21);
    actor.obj.rotation.y=-PI/2;
    item.visible=true;
    const x=-.036-.209*place,y=.972+.259*place+.196*up,z=.395-.104*up+.071*place;
    item.position.set(x,y,z);
    item.rotation.y=1.05*up;
    pose.right=[x-.009*(1-hold),y+.04*(1-hold),z-.159*(1-hold)];
    pose.left=[.175-.141*up-.176*place*up,1.077+(y-1.214)*up,.352-.051*up];
    pose.look=[x,y,.53];
    pose.bend=.243-.161*place-.056*up;
    pose.sway=-.058*place;
  };
}

function plating(actor) {
  const tongs=actor.obj.children.find(n=>n.geometry?.type==='LatheGeometry' && n!==actor.hat);
  const tine=mobile(actor,'Tweezers',({rod})=>{
    rod([0,-.031,0],[0,-.115,0],.0023,0xbfcbd4,10);
  });
  const garnish=mobile(actor,'Garnish',({ball})=>{
    ball(0,0,0,.018,.013,.023,0xb73529,16);
    ball(.01,.008,0,.012,.006,.009,0x588346,10);
  });
  return (pose,time)=>{
    const {place,up,hold}=transfer(time,3.44);
    const x=-.114+.159*place,y=1.08+.142*up,z=.472+.089*place-.06*up;
    garnish.position.set(x,y,z);
    pose.right=[x-.045*(1-hold),y+.129+.094*(1-hold),z-.056*(1-hold)];
    tongs.position.fromArray(pose.right);
    tongs.position.x-=.009;
    tine.position.copy(tongs.position);
    tine.rotation.z=.158+.146*(1-hold);
    pose.left=[.175+.031*up,1.107+.033*up,.447-.036*up];
    pose.look=[x,y,.58];
    pose.sway=x*.29;
    pose.bend=.284-.099*up;
  };
}

// Cash-and-carry customers shift their attention between the object and
// the cashier. Existing handhelds already share the original grip pivot.
function shopping(actor,id) {
  const prop=actor.obj.children.find(n=>id===78 ? n.geometry?.type==='LatheGeometry' : n.isGroup);
  const {box,cyl,flush}=makeKit(prop);
  if(id===71) {
    for (const s of [-1,1]) {
      cyl(0,-.307,.061*s,.045,.045,.184,s<0 ? 0x426349 : 0x8a4e2b,18);
      cyl(0,-.198,.061*s,.016,.045,.034,slate,18);
      cyl(0,-.162,.061*s,.016,.016,.039,brass,18);
      cyl(0,-.293,.061*s,.046,.046,.054,paper,18);
    }
  } else if (id===90) {
    // Brass clip and a carbon copy on the reverse of the receiving board.
    box(0,0,.008,.212,.248,.003,paper);
    box(0,.116,.011,.11,.024,.005,slate);
    box(0,.079,.011,.143,.01,.002,wood);
    for (let i=0;i<6;i++) {
      box(-.019,.045-.026*i,.011,.125,.004,.002,slate);
      box(.066,.045-.026*i,.011,.017,.011,.002,brass);
    }
  } else if (id===78) {
    for (const s of [-1,1]) {
      box(0,.006,.042*s,.029,.008,.002,wood);
      box(0,-.014,.042*s,.033,.003,.002,slate);
      box(0,-.025,.042*s,.025,.003,.002,slate);
    }
  }
  flush();
  return (pose,time)=>{
    const t=time/(id===71 ? 6.15 : 4.86)%1;
    const show=ease(t,.09,.39)-ease(t,.64,.96);
    if (id===71) {
      const pace=ease(t,.05,.155)-ease(t,.556,.69);
      const phase=4*PI*ease(t,.05,.69);
      const lift=ease(t,.638,.786)-ease(t,.832,.994);
      actor.walk=.83*pace;
      actor.cycle=phase/(2*PI);
      pose.left=[.391+.03*lift,.904+.143*lift+.01*pace*cos(2*phase),.106+.199*lift+.047*pace*cos(phase)];
      prop.position.fromArray(pose.left);
      prop.rotation.x=.092*pace*cos(phase-.69);
      pose.grip.left={axis:[0,-sin(prop.rotation.x),cos(prop.rotation.x)]};
      pose.look=[.274*lift,1.52-.31*lift,.65];
      pose.right=[-.269,.966+.051*lift,.179-.097*pace*cos(phase)];
      pose.sway=-.041+.007*sin(phase);
      pose.bend=.052+.041*lift;
    } else if (id===90) {
      const angle=.21+.76*show, x=.103*sin(2*PI*t);
      const y=1.078+.169*show,z=.354-.069*show;
      prop.position.set(x,y,z);
      prop.rotation.x=angle;
      pose.right=[x-.129,y,z];
      pose.left=[x+.129,y,z];
      pose.grip.left=pose.grip.right={axis:[0,cos(angle),sin(angle)]};
      pose.look=[x,1.63-.375*show,.73];
      pose.sway=.3*x;
    } else if (id===73) {
      pose.right=[-.144-.112*show,1.257-.15*show,.286+.173*show];
      prop.position.fromArray(pose.right);
      prop.rotation.x=.2+.83*show;
      pose.grip.right={axis:[0,cos(prop.rotation.x),sin(prop.rotation.x)]};
      pose.look=[-.238,1.268+.26*show,.565];
      pose.left=[.203-.252*(1-show),.972+.25*(1-show),.246];
    } else {
      pose.right=[-.105+.043*show,1.114+.194*show,.349];
      prop.position.fromArray(pose.right);
      prop.rotation.y=.88*sin(2*PI*t);
      pose.left=[.143-.144*show,1.015+.16*show,.324];
      pose.look=pose.right;
    }
  };
}

function serve(actor) {
  const glass=mobile(actor,'Tasting glass',({cyl,rod})=>{
    const disc=(y,r,h,c)=>cyl(0,y,0,r,r,h,c,28);
    disc(-.098,.047,.006,paper);
    disc(-.059,.0045,.077,paper);
    cyl(0,0,0,.048,.015,.052,0x864050,28);
    disc(.026,.048,.005,0x672536);
    const rim=t=>[.042*cos(t),.056,.042*sin(t)];
    for (const s of [-1,1]) rod([s*.047,.025,0],[s*.042,.056,0],.0018,paper);
    for (let i=0;i<24;i++) rod(rim(i*PI/12),rim((i+1)*PI/12),.0016,paper);
  });
  return (pose,time)=>{
    const wave=sin(time*1.14);
    const raise=ease(wave,-.79,.54);
    // Finish centering the glass before the first drop leaves the neck.
    const x=.113*(1-raise),y=.997+.069*raise;
    glass.position.set(x,y,.42);
    pose.left=[x,y,.42];
    pose.grip.left={axis:vertical,close:1};
    actor.stream.scale.y=(actor.tool.position.y-y-.026)/.215;
    pose.look=[x,y+.04,.46];
  };
}

export function handling(actor,job,id,kit) {
  if ([71,73,78,90].includes(id)) return shopping(actor,id);
  if (job==='pour') return serve(actor);
  if (job==='sort') return sorting(actor,id,kit);
  if (job==='cellar') return cellar(actor,id);
  if (job==='carrier') return carrier(actor,id);
  if (job==='chef') return plating(actor);
  if (id===74 || id===76) return stocker(actor,id,kit);
}
