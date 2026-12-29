import {seat,offset,angle,cup} from './campus-conversation.js';
import {handling} from './campus-contact.js';
import {makeKit} from '../campus/kit.js';

const brass = 0xd5a05c, wood = 0x754936, slate = 0x405e60, porcelain = 0xffefd2;

// Recover the small contact surfaces missing from isolated performances.
// They belong only to the second actor. Keep the backdrop and the sides of
// each station open for inspection from behind or below the hands.
export function workstation(actor,job,spec,id) {
  const noop = () => {};
  if (id===90) return handling(actor,job,id);
  if (job==='stir' && id!==2) return noop;
  if (!spec.seated && !['pour','stir','sort','chef'].includes(job)) return noop;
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
  if (spec.seated) {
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
    bench(.9295,.422,.805,.353);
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
  } else if (job==='chef') {
    pedestal(1.027,.523,.221);
    cyl(0,1.044,.523,.159,.112,.034,porcelain,32);
    disc(1.062,.523,.15,.003,brass);
    disc(1.065,.523,.147,.004,porcelain);
    for (let i=-2;i<=2;i++) {
      ball(.039*i,1.076,.515,.021,.012,.036, i%2 ? 0xd78932 : 0x64814b,12);
    }
  } else {
    bench(.928,.433,.653,.362);
  }
  const update = handling(actor,job,id,kit);
  flush();
  return update ?? noop;
}
