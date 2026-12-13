const fs=require('fs'),assert=require('node:assert/strict');
const {OfflineAudioContext}=require('node-web-audio-api');
const ids=[40,41,42,44,56,57,58,45,46,43,48,47,49,6,3,50,10,"diana",22,0,54,25,17,16,2,55,52,53,24,11,51,14,5,12,15,8,18,13,4,20,23,21,9,1,19,7];
const source=fs.readFileSync('docs/isg/score.js','utf8');
let when=0,timer=null;
const mod=new Function('fetch','setInterval','clearInterval','setTimeout',source.replace('return select','return {select,preload,banks}').replaceAll('audio.currentTime','testClock()')+';return ISGMusic');
global.testClock=()=>when;
const score=mod(async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('docs/isg/'+url))}),cb=>{timer=cb;return 1},()=>timer=null,()=>0);
(async()=>{
 const sr=24000,a=new OfflineAudioContext(2,sr*141,sr),out=a.createGain();out.gain.value=.62;out.connect(a.destination);
 const player=score.museumScore(a,out);
 const all=[...new Set(Object.values(score.suites).flatMap(s=>s[1].split(' ')))];
 for(const voice of all)await player.preload(voice);
 assert.equal(player.banks.size,9);assert.equal([...player.banks.values()].flat().length,41);
 assert.equal(new Set(ids.map(i=>score.suites[i][0])).size,46);
 let notes=0;
 for(const id of ids){
  const {events,length}=score.arrange(id);
  assert.ok(length>22);assert.ok(events.every(e=>e.offset>=0&&e.offset<length&&e.midi>=36&&e.midi<=84&&e.hold>0));notes+=events.length;
  player.select(id);for(let j=0;j<30;j++){when+=.1;timer()}
 }
 player.select(null);assert.equal(timer,null);
 const buf=await a.startRendering(),l=buf.getChannelData(0),r=buf.getChannelData(1);
 const peak=Math.max(...Array.from({length:141},(_,i)=>Math.max(...l.slice(i*sr,i*sr+sr).map(Math.abs),...r.slice(i*sr,i*sr+sr).map(Math.abs))));
 const rms=(start,len)=>Math.sqrt(l.slice(Math.floor(start*sr),Math.floor((start+len)*sr)).reduce((s,x)=>s+x*x,0)/(sr*len));
 const levels=ids.map((id,j)=>[id,+rms(j*3,3).toFixed(4)]);
 console.log('Peak',peak,'notes',notes,'tail',rms(140.2,.5),'levels',JSON.stringify(levels));
 assert.ok(peak<.95&&peak>.02&&levels.every(([id,rms])=>rms>.002&&rms<.22)&&rms(140.2,.5)<.0002);
 let arr=[];for(let id of [40,41,10,'diana',17,4,21,9,1,7]){
  const i=ids.indexOf(id)*sr*3;
  for(let j=i;j<i+sr*3;j++)arr.push(Math.round((l[j]+r[j])*32000))
 }
 fs.writeFileSync('/tmp/mix.raw',Buffer.from(Int16Array.from(arr).buffer));
})().catch(e=>{console.error(e);process.exit(1)})