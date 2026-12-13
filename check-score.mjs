// Validate the actual instrument banks and the whole waltz offline on the Web Audio clock.
import {OfflineAudioContext} from 'node-web-audio-api';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const rate=24000,ctx=new OfflineAudioContext(2,138*rate,rate);
const src=fs.readFileSync('docs/isg/score.js','utf8')
 .replace('return select','return {select,preload,banks}')
 .replace('t>now+.36','t>now+138');
const ISGMusic=Function('fetch','setInterval',src+';return ISGMusic')(async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('docs/isg/'+path,'utf8'))}),()=>0);
const out=ctx.createGain();out.gain.value=.62;out.connect(ctx.destination);
const score=ISGMusic.museumScore(ctx,out);
const names=ISGMusic.suites.tour[1].split(' ');
await Promise.all(names.map(k=>score.preload(k)));
for(const id of names){assert(score.banks.has(id),id);console.log('Decoded',id,score.banks.get(id).length)}
const p=ISGMusic.arrange('tour');assert.equal(p.length,138);
score.select('tour');
const audio=await ctx.startRendering();
for(let c=0;c<2;c++){
 const samples=audio.getChannelData(c);
 let peak=0,rms=[];
 for(let s=0;s<46;s++){
  let sum=0;
  for(let i=s*3*rate;i<(s+1)*3*rate;i++){
   const v=samples[i];peak=Math.max(peak,Math.abs(v));sum+=v*v
  }
  rms.push(Math.sqrt(sum/(3*rate)))
 }
 console.log('Mix',c,peak,Math.min(...rms),Math.max(...rms),p.events.length);
 assert(peak<1&&Math.min(...rms)>.0001)
}
console.log('Offline waltz validated');
