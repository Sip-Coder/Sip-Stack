import {seat,offset,angle,cup} from './campus-conversation.js';
import {handling} from './campus-contact.js';
import {makeKit} from '../campus/kit.js';

const brass = 0xd5a05c, wood = 0x754936, slate = 0x405e60, porcelain = 0xffefd2;

// Recover the small contact surfaces missing from isolated performances.
// They belong only to the second actor. Keep the backdrop and the sides of
// each station open for inspection from behind or below the hands.
export function workstation(actor,job,spec,id) {
  const noop = () => {};
  const trolley = id===75 || id===77 || id===82;
  const checkout = id===70 || id===72, delivery = id===80 || id===81;
  const stocker = id===74 || id===76;
  if ([71,73,78,90].includes(id)) return handling(actor,job,id);
  if (!stocker && !trolley && !checkout && !delivery && !spec.seated && !['pour','stir','sort','cellar','chef','carrier'].includes(job)) return noop;
  const kit = makeKit(actor.obj);
  const {box,ball,cyl,rod,flush} = kit;
  const disc = (y,z,r,h,color) => cyl(0,y,z,r,r,h,color,28);
  function pedestal(y,z,r) {
    disc(.013,z,spec.seated?.109:.82*r,.026,slate);
    disc(.034,z,spec.seated?.049:.24*r,.018,brass);
    disc(y*.5,z,.024,y-.039,slate);
    disc(y-.042,z,.057,.018,brass);
    disc(y-.02,z,r,.032,wood);
    disc(y-.006,z,r+.002,.009,brass);
    disc(y-.002,z,r-.006,.004,slate);
  }
  function bench(y,z,w,d) {
    for (const s of [-1,1]) {
      const x = s*(w*.5-.033);
      for (const q of [-1,1]) rod([x,0,z+.41*q*d],[x,y-.022,z+.33*q*d],.016,slate);
      box(x,.174,z,.019,.026,.79*d,slate);
    }
    box(0,y-.022,z,w,.043,d,wood);
    box(0,y-.012,z,w+.001,.006,d+.001,brass);
    box(0,y-.002,z,w-.022,.005,d-.022,slate);
  }
  if (trolley) {
    // Isolated shop workers lose the cart and pallet jack from the shared
    // scene. Restore the crossbar at the authored grip height and depth.
    const jack = id===82, y=jack ? 1.05 : 1.032, z=jack ? .48 : .433;
    rod([-.225,y,z],[.225,y,z],.021,slate,16);
    for (const s of [-1,1]) {
      for (const x of [.1,.202]) cyl(s*x,y,z,.022,.022,.009,brass,16,0,0,Math.PI/2);
      const x=jack ? .089 : .201;
      rod([s*x,y,z],[s*x,.143,.59],.017,brass);
      box(s*.185,.135,.743,.085,.058,.486,slate);
      for (const p of [.57,.913]) {
        cyl(s*.185,.058,p,.058,.058,.049,wood,16,0,0,Math.PI/2);
        cyl(s*.185,.058,p,.026,.026,.057,brass,16,0,0,Math.PI/2);
      }
    }
    box(0,.143,.58,.476,.041,.088,slate);
    if (!jack) {
      box(0,.163,.747,.496,.026,.465,slate);
      box(0,.305,.747,.404,.258,.378,0xc69561);
      box(0,.306,.747,.043,.263,.381,brass);
      box(.101,.33,.937,.142,.078,.002,porcelain);
      for (let i=0;i<10;i++) box(.051+.011*i,.33,.94,i%2 ? .003 : .007,.044,.003,slate);
    }
  } else if (checkout || delivery) {
    const y=checkout ? .931 : .986;
    bench(y,.516,.778,.387);
    if (checkout) {
      box(-.112,y+.005,.585,.248,.009,.126,0x182424);
      box(-.112,y+.011,.585,.004,.002,.118,0xec5651);
    } else {
      box(-.092,y+.008,.495,.328,.016,.231,wood);
      box(-.092,y+.018,.495,.311,.003,.215,porcelain);
      for (let j=0;j<7;j++) {
        box(-.105,y+.02,.428+.021*j,.214,.001,.003,slate);
        box(.023,y+.02,.428+.021*j,.012,.001,.012,brass);
      }
    }
  } else if (spec.seated) {
    bench(.442,0,.464,.356);
    for (const x of [-.19,.19]) rod([x,.407,-.149],[x,.904,-.217],.016,wood);
    box(0,.847,-.212,.414,.119,.023,wood,0,-.16);
    box(0,.888,-.212,.422,.008,.028,brass,0,-.16);
    // The seated transform lowers shoulders and hands together by 27 cm.
    // Share one table at the intersection of the two sight lines.
    const seatSide=seat(id)?.side || -1;
    if (seatSide<0) pedestal(.737,offset/Math.sin(angle),.334);
    const z=cup;
    disc(.745,z,.069,.011,porcelain);
    cyl(0,.788,z,.041,.03,.08,porcelain,28);
    disc(.829,z,.038,.003,0x6f3423);
    rod([.033,.758,z],[.064,.777,z],.005,porcelain);
    rod([.064,.777,z],[.064,.812,z],.005,porcelain);
    rod([.064,.812,z],[.035,.815,z],.005,porcelain);
  } else if (job==='pour') {
    pedestal(.896,.42,.176);
  } else if (id===2) {
    // Four shod legs carry the worktop. Seat the copper pot exactly on
    // the cast iron ring, leaving the space under the bench open.
    const z=.58, iron=0x293835;
    for(const side of [-1,1]) {
      const x=side*.266;
      for(const edge of [-1,1]) {
        const d=z+edge*.194;
        box(x,.39,d,.047,.736,.047,wood);
        box(x,.017,d,.052,.034,.052,iron);
        box(x,.044,d,.049,.009,.049,brass);
        box(x,.654,d+edge*.024,.059,.112,.005,iron);
        cyl(x,.626,d+edge*.028,.006,.006,.006,brass,10,Math.PI/2);
        cyl(x,.68,d+edge*.028,.006,.006,.006,brass,10,Math.PI/2);
      }
      box(x,.183,z,.041,.054,.381,wood);
      box(x,.707,z,.041,.079,.39,wood);
      box(0,.707,z+side*.194,.52,.079,.041,wood);
    }
    box(0,.183,z,.542,.049,.038,wood);
    box(0,.756,z,.65,.039,.494,wood);
    box(0,.768,z,.652,.006,.496,brass);
    box(0,.781,z,.651,.02,.495,slate);
    box(0,.81,z,.491,.039,.457,iron);
    disc(.833,z,.19,.011,slate);
    disc(.84,z,.174,.004,iron);
    cyl(0,.81,z-.236,.021,.021,.018,brass,24,Math.PI/2);
    cyl(0,.81,z-.249,.016,.016,.012,iron,24,Math.PI/2);
    box(0,.816,z-.255,.003,.013,.002,porcelain);
  } else if (job==='stir') {
    const deep = spec.reach===.76, r=deep ? .282 : .223;
    const z=spec.reach ?? .58, rim=(spec.bowlBase ?? .87)+.132;
    pedestal(rim-.28,z,r*.94);
    cyl(0,rim-.14,z,r,r*.74,.278,wood,32);
    disc(rim-.234,z,r*.8,.026,slate);
    disc(rim-.036,z,r*.98,.023,slate);
    disc(rim,z,r+.002,.012,brass);
    disc(rim+.007,z,r-.016,.004,deep ? 0x672536 : 0xa76331);
  } else if (job==='chef') {
    pedestal(1.027,.523,.221);
    cyl(0,1.044,.523,.159,.112,.034,porcelain,32);
    disc(1.062,.523,.15,.003,brass);
    disc(1.065,.523,.147,.004,porcelain);
    for (let i=-2;i<=2;i++) {
      ball(.039*i,1.076,.515,.021,.012,.036, i%2 ? 0xd78932 : 0x64814b,12);
    }
  } else if (job==='cellar') {
    bench(.919,.457,.587,.326);
  } else if (job==='carrier' || stocker) {
    bench(.86,.471,stocker ? .391 : .612,.364);
  } else {
    bench(.928,.433,.653,.362);
  }
  const update = handling(actor,job,id,kit);
  flush();
  return update ?? noop;
}
