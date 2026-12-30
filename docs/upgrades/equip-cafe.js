import * as T from 'three';
import {equipModel} from '../people/equip-live.js';
import {dispose} from '../people/models.js';
import {upgradeStaff} from './equip-motion.js';
import {fitStaff} from './equip-proportions.js';
import {tailorStaff} from './equip-tailoring.js';
import {cafeTable} from './equip-props.js';

// The two coffee-room recordings share an 11.8 second timeline. The guests
// alternate from opposite seats even when the other thumbnail is selected.
export async function seatGuests(first,row,signal) {
  const a=row.image.endsWith('shots-34.webp');
  // Both are uncoated visitors. Only the clip, role and service area are
  // needed to build the partner. Keep the selected guest's notes separate.
  const other={
    image:'portraits/shots-'+(a ? 35 : 34)+'.webp',
    role:row.role,
    location:'Coffee',
    name:a ? 'Conversation guest B' : 'Conversation guest A',
    look:a ? 'Cream linen shirt, dark beard and watch.' : 'Rust scarf, muted green pullover and rolled hems.'
  };
  const second=await equipModel(other,signal);
  try {
    signal.throwIfAborted();
    fitStaff(second,other);
    upgradeStaff(second,other);
    tailorStaff(second,other);
    const side=a ? -1 : 1;
    const pair=new T.Group();
    pair.add(first,second);
    for (const [person,s,entry] of [[first,side,row],[second,-side,other]]) {
      person.position.x=.61*s;
      person.rotation.y=-s*1.09;
      person.userData.staffImage=entry.image;
    }
    cafeTable(pair);
    const {action,duration}=first.userData;
    const left=new T.Vector3(), right=new T.Vector3();
    const cupA=new T.Vector3(), cupB=new T.Vector3();
    Object.assign(pair.userData,{
      action,duration,duetSide:side,
      upgradeAction:'Talk and listen across the café table',
      animate(t) {
        first.userData.animate(t);
        second.userData.animate(t);
        first.userData.eyeLine(left);
        second.userData.eyeLine(right);
        first.userData.attend(t,right,pair.localToWorld(cupA.set(.19*side,.873,.464)));
        second.userData.attend(t,left,pair.localToWorld(cupB.set(-.19*side,.873,.464)));
      }
    });
    pair.userData.animate(0);
    pair.updateMatrixWorld(true);
    return pair;
  } catch (error) {
    dispose(second);
    throw error;
  }
}

// Each skin has its own finish masks, but the study controls adjust both.
export async function guestFinishes(pair,signal,create) {
  const surfaces=[];
  try {
    for (const guest of pair.children) {
      const image=guest.userData.staffImage;
      if (image) surfaces.push(await create(guest,{image},signal));
    }
  } catch (error) {
    for (const s of surfaces) s.dispose();
    throw error;
  }
  return {
    apply(options) {for (const s of surfaces) s.apply(options);},
    restore() {for (const s of surfaces) s.restore();},
    dispose() {for (const s of surfaces) s.dispose();}
  };
}
