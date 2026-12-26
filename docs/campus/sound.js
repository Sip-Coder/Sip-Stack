// Open a silent clock inside the actual tap. WebGL initialization runs in a
// later task, after some mobile browsers have released the user gesture.
export function openCampusAudio(){
  const Audio=window.AudioContext || window.webkitAudioContext;
  if(!Audio)return null;
  let context;
  try {
    context=new Audio();
    context.resume().catch(()=>{});
    return context;
  }catch{
    context?.close().catch(()=>{});
    return null;
  }
}

// The valley has its own audio clock. A slow graphics frame should never
// stretch a piano phrase or cut a birdsong short.
export function soundscape(k,options) {
  let ctx, timer, mixer, request;
  function pause(){
    clearInterval(timer);
    if(ctx && ctx.state!=='closed')ctx.suspend().catch(()=>{});
  }
  function stop(){
    clearInterval(timer);
    request?.abort();
    if(ctx){
      ctx.onstatechange=null;
      ctx.close().catch(()=>{});
    }
    ctx=mixer=request=null;
  }
  function onState(){
    clearInterval(timer);
    if(ctx?.state==='running' && !document.hidden){
      mixer.update();
      timer=setInterval(mixer.update,140);
    }
  }
  function sync(){
    if(!ctx)return;
    if(document.hidden)return pause();
    if(ctx.state==='running')onState();
    else ctx.resume().catch(()=>{});
  }
  function start(context){
    if(!context)return false;
    try {
      ctx=context;
      request=new AbortController();
      mixer=build(ctx,k,options,request.signal);
      ctx.onstatechange=onState;
      sync();
    }catch {stop()}
    return !!ctx;
  }
  // An interrupted mobile session may need another real gesture to resume.
  function retry(){
    if(ctx && ctx.state!=='running' && !document.hidden)sync();
  }
  document.addEventListener('pointerup',retry,true);
  document.addEventListener('keydown',retry,true);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',sync);
  return {
    start,
    enabled:()=>!!ctx,
    refresh(){if(ctx?.state==='running' && !document.hidden)mixer.update()},
    pop(){
      if(ctx?.state==='running' && !document.hidden)mixer.pop();
    },
    toggle(){
      if(!ctx)return start(openCampusAudio());
      stop();
      return false;
    }
  };
}

// D major in compound time. The bass descends from the top of the valley
// while the upper voice first climbs, then returns to the tonic.
const chords=[
  [50,57,66,69,76], [49,57,64,69,73], [47,54,62,69,78], [45,54,62,66,74],
  [43,50,59,66,69], [40,52,59,67,74], [45,52,62,64,71], [45,52,61,64,69]
];
const turn=[[2,3,4],[4,3],[3,2,1],[2],[1,2,3],[3,4],[4,2],[3,2]];
const hz=note=>440*2**((note-69)/12);
const {sin,hypot,random}=Math;
// Decode only the next song. The recordings have quiet tails, so overlap
// the music itself and schedule both fades on the same Web Audio clock.
function albumPlayer(c,k,album,destination,fallback,signal){
  const songs=album.tracks;
  const preload=30, crossfade=8, skipFade=.85;
  const requested=()=>!k.state.quiet && k.state.music==='highland'?album.current():-1;
  let selected=-1,current,next,loading,decoding,exhausted=false;

  function announce(index){
    selected=index;
    album.select(index,true);
  }
  // Pin the instantaneous level before replacing a ramp. A new choice
  // can arrive halfway through the previous crossfade.
  function hold(track){
    const {gain}=track, value=gain.value, now=c.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(value,now);
    return value;
  }
  function release(track){
    if(!track)return;
    track.source.onended=null;
    hold(track);
    track.gain.linearRampToValueAtTime(0,c.currentTime+.08);
    track.source.stop(c.currentTime+.08);
  }
  function stop(){
    loading?.controller.abort();
    if(current && album.current()===selected){
      // Quiet mode keeps the chosen song. Never consume a prefetched one.
      const heard=current.index===selected || next?.index===selected;
      album.select((selected+Number(heard&&!k.state.quiet))%songs.length);
    }
    release(current);release(next);
    current=next=loading=null;
    selected=-1;exhausted=false;
  }
  signal.addEventListener('abort',stop,{once:true});

  function play(index,buffer,automatic){
    const now=c.currentTime;
    const remaining=current?Math.max(0,current.end-now):0;
    // Keep a middle section at full level even for very short clips.
    const overlap=current?Math.min(automatic?crossfade:skipFade,remaining,
      current.source.buffer.duration/3,buffer.duration/3):0;
    const start=automatic?now+remaining-overlap:now;
    const source=c.createBufferSource(),level=c.createGain(),gain=level.gain;
    source.buffer=buffer;
    source.connect(level);level.connect(destination);
    const song={index,source,gain,start,end:start+buffer.duration,mid:start+overlap/2};
    gain.value=0; // Also stay silent if a pending start is cancelled.
    gain.setValueAtTime(0,start);
    if(current && overlap>0){
      const from=automatic?1:hold(current);
      current.gain.setValueAtTime(from,start);
      // Paired sine/cosine gains keep the combined power steady. Short
      // ramps can be interrupted even on browsers without cancelAndHold.
      for(let i=1;i<=24;i++){
        const time=start+overlap*i/24,angle=i*Math.PI/48;
        current.gain.linearRampToValueAtTime(from*Math.cos(angle),time);
        gain.linearRampToValueAtTime(sin(angle),time);
      }
      if(!automatic)current.source.stop(start+overlap);
      next=song;
    }else{
      gain.linearRampToValueAtTime(1,start+.04);
      current=song;
    }
    source.onended=()=>{
      if(current!==song)return;
      current=next;next=null;
      if(!current && !loading && !exhausted && requested()===selected)
        prepare((index+1)%songs.length,true,index);
      update();
    };
    source.start(start);
    if(!automatic || current===song)announce(index);
  }

  async function prepare(first,automatic,previous=current?.index){
    const controller=new AbortController();
    const job=loading={first,automatic,controller};
    const active=()=>loading===job && !controller.signal.aborted;
    for(let n=0;n<songs.length && active();n++){
      const index=(first+n)%songs.length;
      if(index===previous)continue;
      let buffer;
      try{
        const deadline=AbortSignal.any && AbortSignal.timeout?
          AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]):controller.signal;
        const response=await fetch(songs[index],{signal:deadline});
        if(!response.ok)continue;
        const bytes=await response.arrayBuffer();
        // A skip can cancel the fetch but not an in-flight decode.
        if(decoding)await decoding.catch(()=>{});
        if(!active())return;
        decoding=c.decodeAudioData(bytes);
        try{buffer=await decoding}finally{decoding=null}
      }catch{continue}
      if(!active())return;
      loading=null;
      play(index,buffer,job.automatic);
      return;
    }
    if(active()){
      loading=null;
      exhausted=true; // Let the last working song finish before piano.
    }
  }

  function choose(index){
    selected=index;exhausted=false;
    // Next can reuse either a pending download or an already decoded song.
    if(loading?.first===index){loading.automatic=false;return}
    loading?.controller.abort();loading=null;
    if(next){
      // A song already fading in should continue from its current beat.
      if(next.index===index && c.currentTime>=next.start)return announce(index);
      // Keep the louder source alive while the new choice loads. Reset
      // any early stop scheduled by a previous press of Next.
      if(c.currentTime>=next.mid)[current,next]=[next,current];
      const ready=next.index===index?next.source.buffer:null;
      release(next);next=null;
      current.source.stop(current.end);
      hold(current);
      current.gain.linearRampToValueAtTime(1,c.currentTime+.08);
      if(ready)return play(index,ready,false);
    }
    if(current?.index===index)announce(index);
    else prepare(index,false);
  }
  function update(){
    const index=requested();
    if(index!==selected){
      if(index<0)stop();
      else choose(index);
    }
    if(index<0)return false;
    if(exhausted){
      if(!current)fallback();
    }else if(!loading){
      // Only advance the displayed title and bookmark once the incoming
      // song takes the lead. A manual selection is shown immediately.
      if(next && c.currentTime<next.mid)return true;
      const leading=next||current;
      if(leading && leading.index!==selected)announce(leading.index);
      if(current && !next && current.end-c.currentTime<=preload)
        prepare((current.index+1)%songs.length,true);
    }
    return !!current;
  }
  return update;
}

function build(c,k,{album,isReading,fallback},signal) {
  function gain(value,dest){
    const g=c.createGain();g.gain.value=value;g.connect(dest);return g;
  }
  function pan(value,dest){
    const p=c.createStereoPanner();p.pan.value=value;p.connect(dest);return p;
  }
  function filter(type,freq,q){
    const f=c.createBiquadFilter();
    f.type=type;f.frequency.value=freq;f.Q.value=q;return f;
  }
  const out=gain(0,c.destination);
  out.gain.setTargetAtTime(1.56,c.currentTime,.25);
  const hall=gain(1,out), score=gain(0,hall), reel=gain(0,out);
  // Events share the ambience fader. The additional gate silences even
  // scheduled notes when the listener switches to quiet mode mid-chord.
  const ambient=gain(0,hall), cues=gain(0,ambient);
  const cuesEnabled=()=>!k.state.quiet && k.state.ambientVolume>0;
  // The recorded mix already has its own space. Keep it out of the valley
  // reverb and share the scene's suspend, resume and master mute controls.
  const playAlbum=albumPlayer(c,k,album,reel,fallback,signal);
  let piano=false;
  // Short stereo early reflections and a diffuse tail, shared by all notes.
  const reverb=c.createConvolver();
  const ir=c.createBuffer(2,Math.floor(c.sampleRate*1.68),c.sampleRate);
  for(let side=0;side<2;side++) {
    const a=ir.getChannelData(side);
    for(let i=0;i<a.length;i++){
      const sec=i/c.sampleRate;
      if(sec>.026)a[i]=(random()*2-1)*(1-sec/1.68)**3;
    }
  }
  reverb.buffer=ir;
  const warmth=filter('lowpass',3800,.62);
  hall.connect(reverb);reverb.connect(warmth);warmth.connect(gain(.29,out));

  // A short rustle with a silent tail. No continuous noise sources.
  const leaves=c.createBuffer(1,Math.round(c.sampleRate*.84),c.sampleRate);
  const samples=leaves.getChannelData(0);
  for(let i=0;i<samples.length;i++){
    const t=i/samples.length;
    samples[i]=(2*random()-1)*sin(Math.PI*t)**2*(.6+.4*sin(23*t));
  }
  function rustle(at){
    const src=c.createBufferSource(), tone=filter('bandpass',1450,.93);
    src.buffer=leaves;
    src.playbackRate.value=.83+random()*.36;
    src.connect(tone);
    tone.connect(gain(.022,pan(random()*1.4-.7,ambient)));
    src.start(at);
  }

  const wave=harmonics=>c.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics));
  const felt=wave([0,1,.38,.15,.066,.025,.032,.013]);
  const bow=wave([0,1,.45,.28,.14,.15,.07,.05,.025,.018,.024]);
  function partial(dest,f,at,level,attack,decay,timbre){
    const osc=c.createOscillator(), amp=gain(0,dest);
    if(timbre)osc.setPeriodicWave(timbre);
    osc.frequency.value=f;
    amp.gain.setValueAtTime(0,at);
    amp.gain.linearRampToValueAtTime(level,at+attack);
    amp.gain.exponentialRampToValueAtTime(.00001,at+attack+decay);
    osc.connect(amp);osc.start(at);osc.stop(at+attack+decay+.02);
    return osc;
  }
  function key(note,at,amp,dest=score){
    const f=hz(note), place=pan((note-62)/70,dest);
    const duration=4.4-(note-48)*.064;
    // Coupled strings settle at very slightly different rates. The hammer
    // partials die sooner than the round, sustained fundamental.
    partial(place,f,at,amp,.011,duration,felt);
    partial(place,f*1.0022,at+.003,amp*.38,.018,duration*1.15);
    partial(place,f*3.009,at,amp*.19,.006,.43,felt);
  }
  function strings(note,at,amp,side){
    for(const sign of [-1,1]){
      const place=pan(side+sign*.19,score);
      const osc=partial(place,hz(note),at,amp,1.8,3.96,bow);
      const curve=Float32Array.from({length:120},(_,i)=>sign*4+2.8*sin(i*1.53+side)+1.7*sin(.35*i));
      osc.detune.setValueCurveAtTime(curve,at,5.76);
    }
  }
  let bar=0, wasFilm=false, coda=false;
  function phrase(at,film,lift,solved){
    const i=bar%8, chord=chords[i], pulse=.525;
    const weight=.037*(.88+.18*random());
    key(chord[0],at,weight);
    if(film || bar%3!==1)key(chord[1],at+.52,weight*.71);
    const notes=bar%16<8 || film ? turn[i] : turn[i].slice(0,2).reverse();
    notes.forEach((degree,j)=>{
      if(j===2 && !(film || solved || bar%16<8))return;
      const beat=[1.53,3.04,4.52][j];
      key(chord[degree],at+beat*pulse+random()*.035,weight*(1.09-j*.16));
    });
    // Answer the treble figure with a second, lower voice as the camera rises.
    if(film && lift>.55){
      key(chord[2],at+2.01*pulse,.019*lift);
      key(chord[1],at+4.05*pulse,.023*lift);
    }
    if(film || bar%4<2)strings(chord[2]-12,at,.008+.006*lift,-.34);
    if(film && lift>.31){
      strings(chord[3],at+.07,.009*lift,.32);
      key(chord[3]+12,at+5*pulse,weight*.47*lift);
    }
    bar++;
  }
  function chime(at,note,level,side){
    if(!cuesEnabled())return;
    const place=pan(side,cues);
    for(const [ratio,strength,decay] of [[1,1,3.9],[2.006,.41,2],[2.76,.16,1.16],[4.08,.09,.58]]){
      partial(place,hz(note)*ratio,at,level*strength,.008,decay);
    }
  }
  function call(at,lr,level){
    const place=pan(lr,ambient), f=1650+random()*870;
    const n=random()>.43?3:2;
    for(let i=0;i<n;i++){
      const t=at+i*.218, span=.131+random()*.052;
      const o=partial(place,f,t,level*(1-i*.13),span*.48,span*.8);
      o.frequency.setValueAtTime(f*(.78+random()*.14),t);
      o.frequency.exponentialRampToValueAtTime(f*(1.27+random()*.2),t+span*.43);
      o.frequency.exponentialRampToValueAtTime(f*(.78+random()*.21),t+span);
    }
  }

  // A bubble contracts as it bursts, lifting its pitch. A smaller droplet
  // answers a moment later, leaving a quiet D–A glint in the shared hall.
  let nextPop=0;
  function pop(){
    const at=c.currentTime+.008;
    if(at<nextPop || !cuesEnabled())return;
    nextPop=at+.12;
    const body=partial(cues,294,at,.145,.005,.156,felt);
    body.frequency.setValueAtTime(294,at);
    body.frequency.exponentialRampToValueAtTime(875,at+.023);
    body.frequency.exponentialRampToValueAtTime(1175,at+.046);
    const bead=partial(pan(.14,cues),587,at+.043,.061,.004,.112);
    bead.frequency.setValueAtTime(587,at+.043);
    bead.frequency.exponentialRampToValueAtTime(1760,at+.062);
    partial(pan(-.14,cues),hz(86),at+.067,.024,.009,.47);
    partial(cues,hz(93),at+.087,.012,.012,.35);
  }

  let nextBar=.25, bird=1.7, breeze=8, lastStop=null, tower=17, served=!!k.state.quest?.served;
  let car, greenhouse=false, canopy=0;
  function update(){
    const now=c.currentTime, {x,y,z}=k.camera.position;
    const {film,filmProgress,quest,quiet}=k.state;
    const right=k.camera.matrixWorld.elements;
    const side=(u,v)=>.76*((u-x)*right[0]+(v-z)*right[2])/hypot(u-x,v-z,4);
    const near=(d,r)=>1/(1+(d/r)**2);
    const attention=isReading() ? .48 : 1;
    const field=k.state.ambientVolume/100*attention*(quiet ? .35 : 1);
    ambient.gain.setTargetAtTime(field,now,.036);
    cues.gain.setTargetAtTime(cuesEnabled()?1:0,now,.024);
    const glass=near(hypot(x-34,z),12);
    if(now>=breeze){
      if(glass<.48 && k.state.ambientVolume>0)rustle(now+.04);
      breeze=now+13+random()*17;
    }
    const progress=Math.max(0,Math.min(1,filmProgress??.5));
    const lift=film?sin(Math.PI*progress):0;
    const highland=!quiet && k.state.music==='highland',ready=playAlbum();
    // Let the piano continue until the replacement track has decoded.
    if(!highland || ready)piano=!quiet && k.state.music==='piano';
    const volume=k.state.musicVolume/100*attention;
    reel.gain.setTargetAtTime(highland && ready ? .31*volume : 0,now,quiet ? .036 : .18);
    score.gain.setTargetAtTime(piano ? volume/.65*(film ? .91+.56*lift : .71) : 0,now,quiet ? .036 : .18);
    // Begin the flight on the current harmony without interrupting a ringing
    // chord. At the end, resolve to a quiet open fifth under the final view.
    if(film && piano && !wasFilm){
      const sounding=chords[bar?(bar-1)%8:0];
      strings(sounding[1],now+.04,.013,.19);
      coda=false;
    }
    wasFilm=!!film && piano;
    // Seeking back out of the closing shot must restart the score.
    if(coda && (!wasFilm || progress<=.91)){
      coda=false;
      nextBar=Math.min(nextBar,now+.25);
    }
    if(wasFilm && progress>.91 && !coda){
      coda=true;
      const at=Math.max(now+.1,nextBar-.45);
      key(50,at,.043);key(57,at+.36,.033);key(74,at+1.01,.029);
      strings(62,at,.012,.18);
      nextBar=at+3.6;bar=0;
    }
    if(piano && now+.31>=nextBar && !(film && coda)){
      const at=Math.max(now+.035,nextBar);
      phrase(at,film,lift,quest?.served);
      nextBar=at+3.15;
    }
    if(now>=bird){
      call(now+.045,random()*1.5-.75,(.008+random()*.008)*(1-.52*glass));
      bird=now+6+random()*11;
    }
    // A quiet glassy chord on entering the conservatory. Leave the
    // threshold before it can sound again, even if the player pauses there.
    const inside=x>19&&x<49&&Math.abs(z)<16&&y<10;
    if(inside && !greenhouse && now>canopy){
      chime(now+.04,86,.009,-.22);
      chime(now+.37,81,.007,.32);
      canopy=now+24;
    }
    greenhouse=inside;
    car??=k.scene.getObjectByName('Hillside trolley');
    if(car){
      const stop=car.userData.station;
      if(stop && stop!==lastStop && now>1){
        const p=car.position;
        const level=.058*near(hypot(x-p.x,y-p.y,z-p.z),18);
        chime(now+.05,81,level,side(p.x,p.z));
        chime(now+.34,81,level*.62,side(p.x,p.z));
      }
      lastStop=stop;
    }
    if(now>tower){
      chime(now+.04,50,.051*near(hypot(x-41,z+42),36),side(41,-42));
      tower+=79;
    }
    if(!served && quest?.served && cuesEnabled()){
      [62,69,78,85].forEach((n,j)=>key(n,now+.12+j*.21,.029,cues));
    }
    served=!!quest?.served;
  }
  return {update,pop};
}
