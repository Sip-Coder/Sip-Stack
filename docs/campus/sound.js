// The valley has its own audio clock. A slow graphics frame should never
// stretch a piano phrase or cut a birdsong short.
export function soundscape(k) {
  const Audio=window.AudioContext || window.webkitAudioContext;
  let ctx, timer, update;
  function pause(){
    clearInterval(timer);
    if(ctx && ctx.state!=='closed')ctx.suspend().catch(()=>{});
  }
  function stop(){
    clearInterval(timer);
    if(ctx)ctx.close().catch(()=>{});
    ctx=update=null;
  }
  function sync(){
    if(!ctx)return;
    if(document.hidden)return pause();
    const current=ctx;
    current.resume().then(()=>{
      if(ctx!==current || document.hidden)return;
      clearInterval(timer);
      update(); timer=setInterval(update,140);
    }).catch(()=>{ if(ctx===current)stop() });
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',sync);
  return {
    enabled:()=>!!ctx,
    toggle(){
      if(ctx)stop();
      else if(Audio){
        try {
          ctx=new Audio();
          update=build(ctx,k);
          sync();
        }catch {stop()}
      }
      return !!ctx;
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
function build(c,k) {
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
  const hall=gain(1,out), score=gain(.7,hall);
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

  // One noise recording synthesized in memory. The separated offsets and
  // moving filter bands keep the breeze, whitewater and shallows distinct.
  const noise=c.createBuffer(1,Math.round(c.sampleRate*4.73),c.sampleRate);
  const white=noise.getChannelData(0);
  for(let i=0;i<white.length;i++)white[i]=2*random()-1;
  function stream(freq,q,offset){
    const src=c.createBufferSource(), f=filter('bandpass',freq,q);
    const place=pan(0,out), level=gain(0,place);
    src.buffer=noise;src.loop=true;src.connect(f);f.connect(level);src.start(0,offset);
    return (vol,lr,hz)=>{
      const t=c.currentTime;
      level.gain.setTargetAtTime(vol,t,.46);
      place.pan.setTargetAtTime(lr,t,.27);
      f.frequency.setTargetAtTime(hz,t,.57);
    };
  }
  const river=stream(970,.71,0), foam=stream(3100,.96,1.8);
  const falls=stream(285,.72,2.9), leaves=stream(500,1.21,.75);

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
  function key(note,at,amp){
    const f=hz(note), place=pan((note-62)/70,score);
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
    const place=pan(side,hall);
    for(const [ratio,strength,decay] of [[1,1,3.9],[2.006,.41,2],[2.76,.16,1.16],[4.08,.09,.58]]){
      partial(place,hz(note)*ratio,at,level*strength,.008,decay);
    }
  }
  function call(at,lr,level){
    const place=pan(lr,hall), f=1650+random()*870;
    const n=random()>.43?3:2;
    for(let i=0;i<n;i++){
      const t=at+i*.218, span=.131+random()*.052;
      const o=partial(place,f,t,level*(1-i*.13),span*.48,span*.8);
      o.frequency.setValueAtTime(f*(.78+random()*.14),t);
      o.frequency.exponentialRampToValueAtTime(f*(1.27+random()*.2),t+span*.43);
      o.frequency.exponentialRampToValueAtTime(f*(.78+random()*.21),t+span);
    }
  }

  let nextBar=.25, bird=1.7, lastStop=0, tower=17, served=!!k.state.quest?.served;
  let car, greenhouse=false, canopy=0;
  return ()=>{
    const now=c.currentTime, {x,y,z}=k.camera.position;
    const {film,filmProgress,quest}=k.state;
    const right=k.camera.matrixWorld.elements;
    const side=(u,v)=>.76*((u-x)*right[0]+(v-z)*right[2])/hypot(u-x,v-z,4);
    const near=(d,r)=>1/(1+(d/r)**2);
    const bank=near(hypot(Math.max(0,Math.abs(x)-8),y+1),11);
    const cascade=near(hypot(x,z+77,y-4),24);
    const glass=near(hypot(x-34,z),12);
    const gust=.68+.18*sin(.67*now)+.1*sin(1.74*now)+.04*sin(3.06*now);
    river(.062*bank,side(0,z),730+gust*390);
    foam(.029*bank+.06*cascade,side(0,z-13),2470+620*gust);
    falls(.34*cascade,side(0,-77),289+86*gust);
    leaves((.032+.04*gust)*(1-.72*glass),.34*sin(now*.33),450+200*gust);
    const progress=Math.max(0,Math.min(1,filmProgress??.5));
    const lift=film?sin(Math.PI*progress):0;
    // Begin the flight on the current harmony without interrupting a ringing
    // chord. At the end, resolve to a quiet open fifth under the final view.
    if(film && !wasFilm){
      const sounding=chords[bar?(bar-1)%8:0];
      strings(sounding[1],now+.04,.013,.19);
      coda=false;
    }
    wasFilm=!!film;
    if(film && progress>.91 && !coda){
      coda=true;
      const at=Math.max(now+.1,nextBar-.45);
      key(50,at,.043);key(57,at+.36,.033);key(74,at+1.01,.029);
      strings(62,at,.012,.18);
      nextBar=at+3.6;bar=0;
    }
    score.gain.setTargetAtTime(film ? .91+.56*lift : .71,now,.8);
    if(now+.31>=nextBar && !(film && coda)){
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
      const u=car.position.x;
      const stop=u< -63?-1:u> -21?1:0;
      if(stop && !lastStop && now>1){
        const level=.058*near(hypot(x-u,z+28,y-12),18);
        chime(now+.05,81,level,side(u,-28));
        chime(now+.34,81,level*.62,side(u,-28));
      }
      lastStop=stop;
    }
    if(now>tower){
      chime(now+.04,50,.051*near(hypot(x-41,z+42),36),side(41,-42));
      tower+=79;
    }
    if(!served && quest?.served){
      [62,69,78,85].forEach((n,j)=>key(n,now+.12+j*.21,.041));
    }
    served=!!quest?.served;
  };
}
