import {pourService} from './campus-pour.js';
import {grading} from './campus-grading.js';
// Hand targets and moved props use the same actor-local frame, in metres.
// Recompute each phase from the studio clock so seeking and pausing are safe.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';

const {sin,cos,PI} = Math;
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

function packingSlip(actor) {
  const prop=actor.obj.children.find(n=>n.isGroup);
  const {box,flush}=makeKit(prop);
  // Brass clip and a carbon copy on the reverse of the receiving board.
  box(0,0,.008,.212,.248,.003,paper);
  box(0,.116,.011,.11,.024,.005,slate);
  box(0,.079,.011,.143,.01,.002,wood);
  for (let i=0;i<6;i++) {
    box(-.019,.045-.026*i,.011,.125,.004,.002,slate);
    box(.066,.045-.026*i,.011,.017,.011,.002,brass);
  }
  flush();
  return (pose,time)=>{
    const t=time/4.86%1;
    const show=ease(t,.09,.39)-ease(t,.64,.96);
    const angle=.21+.76*show, x=.103*sin(2*PI*t);
    const y=1.078+.169*show,z=.354-.069*show;
    prop.position.set(x,y,z);
    prop.rotation.x=angle;
    pose.right=[x-.129,y,z];
    pose.left=[x+.129,y,z];
    pose.grip.left=pose.grip.right={axis:[0,cos(angle),sin(angle)]};
    pose.look=[x,1.63-.375*show,.73];
    pose.sway=.3*x;
  };
}

export function handling(actor,job,id,kit) {
  if (id===90) return packingSlip(actor);
  if (job==='pour') return pourService(actor,id,kit);
  if (job==='sort') return grading(actor,id,kit);
  if (job==='chef') return plating(actor);
}
