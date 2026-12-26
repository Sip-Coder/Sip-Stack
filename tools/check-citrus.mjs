#!/usr/bin/env node
// Check the actual rind vertices, including the longer tips of the lemons.
// Run with node tools/check-citrus.mjs from the repository root.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {bowlFruit} from '../docs/campus/chef-stall.js';
import {orchard} from '../docs/campus/orchard.js';
import {market} from '../docs/campus/market.js';

const T=globalThis.THREE=createRequire(import.meta.url)('../docs/isg/three.min.js');
const fruit=[];
const k={
  THREE:T,ground:()=>0,block(){},box(){},cyl(){},rod(){},ball(){},
  mesh(g,material,x,y,z,yaw,tilt=0,roll=0,r=1){
    if(!['orange','half','lime','limeHalf','lemon','lemonHalf'].includes(g.name))return;
    const center=new T.Vector3(x,y,z);
    const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ'));
    const points=Array.from({length:g.attributes.position.count},(_,i)=>
      new T.Vector3().fromBufferAttribute(g.attributes.position,i).applyQuaternion(q).multiplyScalar(r).add(center));
    for(const other of fruit){
      if(center.distanceTo(other.center)>.4)continue;
      // A plane between the two projected intervals separates the entire pair.
      const axis=center.clone().sub(other.center).normalize();
      const lo=Math.min(...points.map(v=>v.dot(axis)));
      const hi=Math.max(...other.points.map(v=>v.dot(axis)));
      assert(lo>=hi,`Check ${g.name} at ${center.toArray()} against ${other.center.toArray()}`);
    }
    fruit.push({center,points});
  }
};
const crop=orchard(k);
for(const [kind,x,y,z,r,tilt,yaw] of bowlFruit){
  k.mesh(...crop.model(kind),x/1000,y/1000,z/1000,yaw,tilt,0,r/1000);
}
assert.equal(fruit.length,bowlFruit.length);
// The three inner slopes of the bowl, from the foot to the lip.
for(const {points} of fruit)for(const p of points){
  const r=Math.hypot(p.x,p.z);
  assert(p.y>=Math.max(.038+r*.021/.18,.059+(r-.18)*.061/.07,.12+(r-.25)*.075/.028),
    'A fruit intersects the bowl');
}
fruit.length=0;
market(k);
assert(fruit.length>0);
for(const sign of [-1,1]){
  crop.basket('orange',sign,1.25,0,.207,sign*.54);
  crop.basket('lime',sign,1.25,1,.207,sign*.54);
}
console.log('Citrus clearance passed for the chef’s bowl, riverside market and terrace baskets.');
