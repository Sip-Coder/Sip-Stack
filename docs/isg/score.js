'use strict';
const ISGMusic=(()=>{
// Each location has an opening phrase, tempo, scale, accompaniment and instrumentation.
// Digits are scale degrees, dots are rests and dashes extend a note by one pulse.
const suites={
 tour:['Light over Fenway Court','flute violin harp cello'],
 40:['On Evans Way','harp flute cello',86,62,'major','5-29--.. 36-5-2--','16425141'],
 41:['New Light','piano harp pizz',98,60,'major','1.358--- 7.52-3..','15264151'],
 42:['Paper Birds','pizz piano clarinet',112,62,'major','35.86. 53.2-1','14625151'],
 43:['Window Seat','clarinet piano cello',70,60,'major','3--5-6-5 42--3-..','14625151'],
 44:['Up the Stair','harp pizz flute',95,62,'dorian','123-5- 67-8--','14625151'],
 45:['Sketchbook','piano pizz harp',108,60,'major','5.3.23.1 2--46-5.','12514651'],
 46:['Café Waltz','clarinet pizz piano',105,65,'major','3-5.67 8--6-4','14625151'],
 47:['Between Glass','bell piano harp',75,62,'major','8---59-- 6---2-..','16251451'],
 48:['Rain on Copper','flute harp pizz',86,62,'major','5--2-36. 83-5----','16142551'],
 49:['The Doorway','violin lute cello',72,62,'dorian','1--23- 5--6-4','14162551'],
  6:['East Arcade','oboe harp cello',76,62,'minor','3-2-1- 65-4--','16142551'],
  3:['Nasturtiums','harp flute cello',84,62,'major','8526--.35- 9-65--2---','14261541'],
 50:['Marble Leaves','flute lute violin',80,62,'dorian','8-75-- 6-42--','14162551'],
 51:['A Shadow on the Walk','cello harp flute',68,50,'dorian','5-81-- 4--65-','14516151'],
 52:['Arc of Sun','violin harp pizz',90,62,'major','356-58 9---7-','15614251'],
 24:['Street Light','clarinet lute cello',82,60,'major','8--5-3 42-4--','14162551'],
 53:['Afterglow','harp cello clarinet',78,62,'minor','1.58-6.. 5--3-1--','16145251'],
 11:['The Threshold','cello lute flute',84,50,'dorian','1--3-5-8 7-5--2..','15416251'],
 10:['Watercolour','piano clarinet cello',71,62,'major','3--5-9-8 6-3--2..','16251451'],
 diana:['The Leap','harp violin flute',107,62,'dorian','1358.7 65-4--','14615251'],
 22:['In Miniature','lute harp flute',94,60,'major','13-52. 4-35--','14615251'],
  0:['Blue Silk','clarinet piano pizz',78,65,'major','5---3-65 4-2--4..','14261551'],
 54:['Fenway Studies','piano harp clarinet',87,62,'major','1.5-9.85 6--3-.2-','16142551'],
 25:['Yellow Pastel','flute piano pizz',96,65,'major','8-5-35 6--42.','14615251'],
 17:['The Dancer','guitar guitar pizz',90,64,'spanish','123432.1.021 4-65.45.321.','14124121'],
 16:['Votive Light','organ guitar cello',64,62,'minor','5--4-3-- 4-3-2---','14516151'],
  2:['Painted Scroll','flute zither harp',72,62,'open','5-3-2--1 6---5-..','16151561'],
 55:['Stepping Stones','bell harp clarinet',82,62,'major','5.2-96--.. 8-3--56-..','16152451'],
 14:['Procession','cello lute violin',81,50,'minor','15-3-- 46-5--','14162551'],
  5:['Gold Ground','flute lute organ',72,62,'dorian','123-45-- 432--1..','14172551'],
 12:['In Balance','violin lute cello',79,65,'major','3-23-5-- 4-26-4--','14261551'],
 15:['In a Locket','oboe piano pizz',86,62,'major','5-35-8 7-52--','15614251'],
  8:['The Little Salon','clave flute pizz',110,65,'major','85.35- 42.64-','14261551'],
 18:['Woven Threads','oboe lute cello',80,62,'dorian','51-3-25- 46--5-4-','14162551'],
 13:['Ink and Vine','zither flute harp',81,62,'open','8-65-3.. 5-23-1--','15161551'],
  4:['A Lesson in Counterpoint','clave cello flute',84,62,'major','576-423- 2-1---..','15142651'],
 20:['Turning Light','lute pizz violin',86,62,'minor','5--138 6--3-1','16145251'],
 23:['Venetian Air','violin clave cello',96,62,'major','83-5-6 75-2--','15642551'],
 21:['Across the Lagoon','oboe violin cello',91,62,'minor','3-5-7- 8-7-6-','14165251'],
  9:['Along the Loggia','flute lute cello',83,62,'dorian','1-35-4 3210--','15146251'],
  1:['Pale Glass','organ flute cello',56,62,'dorian','1---5--- 4--32---','14171551'],
 19:['Screen and Shadow','zither harp flute',71,62,'open','3-1-5-.. 65-3-2--','16151561'],
  7:['Pointed Arches','organ cello violin',64,62,'dorian','1---5-4- 3-2-1---','16141551'],
 56:['Higher Windows','piano harp violin',92,60,'major','153-8- 92-5--','15614251'],
 57:['Ink on Silk','zither flute cello',74,62,'open','1--3-5-8 65-2--1.','16151561'],
 58:['Chamber Circle','violin piano cello',94,62,'minor','5-13-58- 6-35-1--','16251451']
};
const scales={major:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],minor:[0,2,3,5,7,8,10],spanish:[0,1,4,5,7,8,10],open:[0,2,4,7,7,9,12]};
// Write a sixteen-bar miniature around the opening couplet. Answers transpose the
// theme into the harmony of each bar, then thin the texture for a final cadence.
// Light over Fenway Court. A continuous 69-bar chamber waltz in D minor.
// The three-beat measures last two seconds, carrying the melody over the room changes.
// Eight phrases and a five-bar coda fill the 138-second walk from Evans Way.
function promenade(){
 const events=[],scale=[0,2,3,5,7,8,11];
 const pitch=d=>62+scale[(d-1)%7]+12*Math.floor((d-1)/7);
 // Chord symbols here name bass, lower voices and upper chord tone, in MIDI.
 const chords={d:[50,57,62,65],g:[43,58,62,67],A:[45,57,61,64],B:[46,58,62,65],
  F:[41,57,60,65],C:[48,55,60,64],e:[40,55,58,64],a:[45,57,60,64]};
 const phrases=[
  ['dBFgdeAd','flute',  '3--2-1 5---6- 5-3-1- 4-321- 3--5-3 2-4-32 2---7- 1---..'],
  ['dBgCdgeA','violin', '1-3-5- 6--5-3 4-6-8- 9--8-5 8-5-3- 4---31 2-4-6- 5---..'],
  ['FBgCdBAA','flute',  '5-3-5- 6--8-6 4-1-4- 2---4- 3-2-1- 6-5-3- 2--5-7 8-7---'],
  ['dageBgAd','violin', '8---5- 3-2-5- 4---1- 2-4-2- 3---6- 4-3-1- 2--1-7 1---..'],
  ['gBFCgBeA','harp',   '4-6-8- 6-3-1- 3-5-8- 9-4-2- 4--6-4 3-1-3- 2--4-6 5---..'],
  ['dCgAdgeA','violin', '5-8-5- 9---42 6-4-1- 2--5-7 8---5- 6-8-6- 4-2-4- 5-7---'],
  ['dBFgdeAd','flute',  '8-5-3- 6---8- 5--3-1 4-321- 3--5-8 9-6-42 2---7- 8---..'],
  ['dBgCdgeA','violin', '8--5-3 6--5-3 4-6-8- 9--8-5 8-5-3- 4---31 2-4-6- 5---..'],
  ['BgAAd','flute',     '3--2-1 4---31 2--5-2 7----- 8----.']
 ];
 let bar=0;
 function note(voice,midi,when,duration,level,pan){
  events.push({voice,midi,offset:bar*2+when/3,hold:duration/3,level,pan})
 }
 for(const [p,[harmony,solo,melody]] of phrases.entries()){
  const lines=melody.split(' ');
  for(let j=0;j<harmony.length;j++,bar++){
   const [bass,low,mid,high]=chords[harmony[j]],line=lines[j];
   const rise=Math.sin(Math.PI*(j+.4)/harmony.length);
   const intensity=[.76,.82,.9,.77,.73,.97,.95,.79,.69][p]*(.87+.14*rise);
   const end=bar===68;
   note('cello',bass,0,end?4.2:3.65,.407*intensity,.025);
   if(!end&&j%2)note('cello',bass+7,4,1.79,.245*intensity,.025);
   if(solo!=='harp'){
    const arpeggio=end?[low,mid,high]:j%2?[mid,high,low,mid]:[low,mid,high,mid];
    arpeggio.forEach((v,i)=>note('harp',v,end?.152*i:[.04,1.08,2.12,4.06][i],end?3.9:1.8,(.32-i*.03)*intensity,.24))
   }
   if(p>=2&&p<8&&(j%2===0||p===4)){
    const echo=solo==='violin'?'flute':'violin';
    note(echo,echo==='flute'?high+12:mid,1.98,3.68,.232*intensity,echo==='flute'?-.19:.18)
   }
   for(let i=0;i<line.length;i++){
    if(!/[1-9]/.test(line[i]))continue;
    let beats=1;while(line[i+beats]==='-')beats++;
    let midi=pitch(+line[i]);
    if(line[i]==='7'&&j===6&&p!==6)midi-=12;
    if(solo==='harp')midi+=12;
    note(solo,midi,i,beats*.94,(i===0?.81:.696)*intensity,solo==='violin'?.16:-.15)
   }
  }
 }
 return {title:suites.tour[0],events:events.sort((a,b)=>a.offset-b.offset),length:bar*2}
}
function arrange(id){
 if(id==='tour')return promenade();
 const [title,parts,bpm,root,mode,phrase,chords]=suites[id];
 const [lead,middle,bass]=parts.split(' '),degree=scales[mode];
 const bars=phrase.split(' '),meter=bars[0].length,pulse=30/bpm,events=[];
 const note=n=>root+degree[((n-1)%7+7)%7]+12*Math.floor((n-1)/7);
 function add(at,voice,midi,beats,dynamic,pan){
  events.push({offset:at*pulse,voice,midi,hold:beats*pulse,level:dynamic,pan})
 }
 const bassNote=n=>{let v=note(n);while(v>52)v-=12;return v};
 const inside=n=>{let v=note(n);while(v>66)v-=12;while(v<51)v+=12;return v};
 function move(midi,voice){
  const low={flute:59,oboe:60,violin:55,cello:39,pizz:38,clarinet:51,harp:45}[voice]||42;
  while(midi<low)midi+=12;
  while(midi>({cello:66,pizz:66,organ:77}[voice]||80))midi-=12;
  return midi
 }
 for(let bar=0;bar<16;bar++){
  const base=bar*meter,odd=bar%2,phraseBar=bar%8;
  const chord=+chords[phraseBar],shift=chord-(+chords[odd]);
  const line=bar===15?'1'+'-'.repeat(meter-3)+'..':bars[odd];
  const arc=[.84,.79,.88,.76,.9,.82,.77,.66][phraseBar];
  const solo=bar>7&&bar<12&&mode!=='spanish'?middle:lead;
  for(let i=0;i<meter;i++){
   if(!/[0-9]/.test(line[i]))continue;
   let len=1;
   while(line[i+len]==='-')len++;
   let d=+line[i]+(bar===15?0:shift);
   while(d>9)d-=7;
   while(d<0)d+=7;
   if(bar===7&&i>=meter*.5||bar===12&&i>=meter-2)continue;
   const turn=(bar===5||bar===13)&&len>=2&&i===0;
   if(turn)add(base+i,solo,move(note(d+1),solo),.32,.39,-.14);
   add(base+i+(turn?.32:0),solo,move(note(d),solo),Math.max(.5,len-(turn?.32:0)),arc*(i===0?1:i%2?.806:.926),-.14)
  }
  const slow=id===7||id===1||id===16;
  let low=move(bassNote(chord),bass);
  if(mode==='spanish'){
   // Twelve-pulse accents behind the guitar.
   for(const i of [2,5,7,9,11])add(base+i,bass,i===5||i===11?low:low+7,.65,i===5?.32:.2,.02);
   for(const i of [0,5,9])for(let j=0;j<3;j++)add(base+i+.039*j,middle,inside(chord+2*j),1.82,.24-j*.034,.23)
  }else{
   add(base,bass,low,Math.min(meter-.2,slow?6:meter*.52),.39,.04);
   if(bar!==15&&!slow)add(base+meter/2,bass,move(bassNote(chord+4),bass),meter*.36,.24,.04);
   const accompaniment=solo===middle?lead:middle;
   const pluck=['harp','pizz','piano','clave','guitar','lute','zither','bell'].includes(accompaniment);
   if(pluck){
    const steps=bar%4===1?[4,2,0]:[0,4,2];
    for(let j=0;j<(bar===15?1:3);j++){
     const off=meter===6?[0,2,4][j]:[0,3,5][j];
     add(base+off+.09,accompaniment,move(inside(chord+steps[j]),accompaniment),1.72,[.36,.31,.268][j],.27)
    }
   }else{
    const d=chord+(bar%3===0?4:2);
    add(base+(bar===15?0:1.06),accompaniment,move(inside(d),accompaniment),meter*.6,.292,.26)
   }
  }
 }
 return {title,events:events.sort((x,y)=>x.offset-y.offset),length:pulse*meter*16}
}
// Acoustic samples from VSCO 2 CE (CC0), loaded locally only after the listener
// opts in. Plucked-string and bell colours use short, shaped harmonic spectra.
function museumScore(audio,output){
 const banks=new Map(),loading=new Set(),waves=new Map();
 const harmonics={bell:[1,.19,.03,.26,.008,.025,.075],lute:[1,.62,.43,.2,.09,.057,.041,.032,.006],
  clave:[.85,.58,.5,.31,.16,.28,.072,.08,.094,.07,.02,.047],guitar:[1,.72,.26,.12,.035,.06,.012,.016,.03],
  zither:[1,.6,.62,.24,.1,.16,.22,.033,.074],soft:[1,.19,.055,.027]};
 const strengths={pizz:.93,oboe:.67,violin:.74,organ:.74,cello:.81,harp:1.28,piano:1.16,clarinet:.83,flute:.79};
 let live=null,timer=0;
 const room=audio.createConvolver(),wet=audio.createGain();
 const impulse=audio.createBuffer(2,Math.ceil(audio.sampleRate*1.52),audio.sampleRate);
 for(let c=0;c<2;c++){
  const channel=impulse.getChannelData(c);
  for(let i=Math.round(audio.sampleRate*.023);i<channel.length;i++)channel[i]=(Math.random()*2-1)*Math.pow(1-i/channel.length,3.21)
 }
 room.buffer=impulse;room.connect(wet);wet.gain.value=.246;wet.connect(output);
 async function preload(voice){
  if(harmonics[voice]||banks.has(voice)||loading.has(voice))return;
  loading.add(voice);
  try{
   const response=await fetch('score/'+voice+'.json');
   if(!response.ok)throw Error('sample file');
   const data=await response.json();
   const sounds=await Promise.all(data.map(async ([pitch,bits])=>{
    const packed=Uint8Array.from(atob(bits),x=>x.charCodeAt(0));
    return {pitch,buffer:await audio.decodeAudioData(packed.buffer)}
   }));
   banks.set(voice,sounds)
  }catch{ /* Sustain the arrangement with the built-in voices if offline. */ }
  finally{loading.delete(voice)}
 }
 function play(bus,e,t){
  const {voice,midi,level,hold,pan}=e;
  const samples=banks.get(voice),amp=audio.createGain();
  let node,attack,release,volume,end;
  const percussive=!!harmonics[voice]||['piano','pizz','harp'].includes(voice);
  if(samples){
   const best=samples.reduce((x,y)=>Math.abs(x.pitch-midi)<Math.abs(y.pitch-midi)?x:y);
   node=audio.createBufferSource();node.buffer=best.buffer;
   const speed=Math.pow(2,(midi-best.pitch)/12);
   node.playbackRate.value=speed;
   // The mono encodings include a short encoder lead-in.
   attack=percussive?.007:Math.min(.115,hold*.22);
   release=percussive?.53:.179;
   volume=level*strengths[voice]*.763;
   end=t+Math.min(best.buffer.duration/speed-.01,hold+release)
  }else{
   const tone=harmonics[voice]?voice:percussive?'guitar':'soft';
   if(!waves.has(tone)){
    const terms=new Float32Array([0,...harmonics[tone]]);
    waves.set(tone,audio.createPeriodicWave(new Float32Array(terms.length),terms))
   }
   node=audio.createOscillator();node.setPeriodicWave(waves.get(tone));
   node.frequency.value=440*Math.pow(2,(midi-69)/12);
   attack=percussive?.009:.075;release=voice==='bell'?1.12:percussive?.33:.17;
   volume=level*(percussive?.167:.089);end=t+hold+release
  }
  const fade=amp.gain;
  fade.setValueAtTime(0,t);fade.linearRampToValueAtTime(volume,t+attack);
  if(percussive)fade.linearRampToValueAtTime(volume*.177,t+Math.min(hold*.93,(end-t)*.69));
  else fade.setValueAtTime(volume*.91,Math.max(t+attack,end-release));
  fade.linearRampToValueAtTime(0,end);
  node.connect(amp);amp.connect(bus[pan<0?'left':pan>.1?'right':'center']);
  node.onended=()=>{node.disconnect();amp.disconnect()};
  node.start(t);node.stop(end+.012)
 }
 // Schedule on the audio clock, independently of the WebGL frame rate.
 function schedule(){
  const now=audio.currentTime;
  if(!live||live.ended)return;
  if(live.start+live.length<now&&live.id==='tour')return;
  if(live.start+live.length<now)live.start=now+.035,live.cursor=0;
  while(true){
   const event=live.events[live.cursor],t=live.start+event.offset;
   if(t>now+.36)break;
   if(t>=now-.044)play(live,event,Math.max(now+.004,t));
   if(++live.cursor===live.events.length){
    if(live.id==='tour'){live.ended=true;break}
    live.cursor=0;live.start+=live.length
   }
  }
 }
 function select(id,offset=0){
  if((live?.id??null)===id)return;
  const t=audio.currentTime;
  if(live){
   const old=live;
   old.exit.gain.setValueAtTime(1,t);
   old.exit.gain.linearRampToValueAtTime(0,t+(id==null?.06:.754));
   setTimeout(()=>{old.center.disconnect();old.exit.disconnect()},1200);
   clearInterval(timer);live=null
  }
  if(id==null)return;
  for(const voice of suites[id][1].split(' '))preload(voice);
  const center=audio.createGain(),exit=audio.createGain();
  center.connect(exit);exit.connect(output);exit.connect(room);
  center.gain.setValueAtTime(0,t);center.gain.linearRampToValueAtTime(.78,t+.193);
  function channel(pan){
   if(!audio.createStereoPanner)return center;
   const p=audio.createStereoPanner();p.pan.value=pan;p.connect(center);return p
  }
  live={...arrange(id),id,exit,center,left:channel(-.159),right:channel(.235),cursor:0,start:t+.052};
  // Rejoin the same bar on resume or unmute. Normal scene changes never reseek.
  if(id==='tour'&&offset>0){
   const at=offset%live.length;
   live.start-=at;
   live.cursor=live.events.findIndex(e=>e.offset>=at-.02);
   if(live.cursor<0)live.ended=true
  }
  schedule();timer=setInterval(schedule,78)
 }
 return select
}
return {suites,arrange,museumScore};
})();
