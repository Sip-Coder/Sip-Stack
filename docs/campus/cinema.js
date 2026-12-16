import {mobileGraphics} from './surface-texture.js';

// Each take has its own physical dolly and target. Cuts between takes leave
// the walker and the investigation untouched. Distances are world metres.
export const shots=[
  ['Compass Court','Sip Academy', [-19,47,57],[-29,35,47], [0,7,-8],[0,8,-9], 52],
  ['The welcome road','Arrival',[-12.2,3.38,55.6],[-11.86,2.61,49.2],[-12.4,3.45,43],[-12.65,3.08,40],61],
  ['A bend in the river','Waterways',[-8.1,.32,29.1],[-6.5,-.14,30],[-4,-.8,24],[-2,-.75,24],45],
  ['Headwaters','Source guild',[2.4,4,-39],[-1.5,4,-52],[1,8,-79],[2,9.5,-80],40],
  ['The dairy meadow','Source guild',[-65.62,7.77,-42.34],[-65.28,7.34,-44.1],[-60.15,5.2,-47.04],[-60.1,5.1,-47.1],49],
  ['Headwaters crossing','Campus trolley',[-6,8.5,-20],[4,8.5,-22],[-8,6.2,-35],[8,6.2,-35],53],
  ['At the sorting table','Juice Academy',[-37.95,5.79,-37.7],[-36.3,5.51,-38.03],[-37.9,5.1,-40.5],[-37.96,5.15,-40.5],56],
  ['Copper & oak','Cask guild',[-25,7.5,15],[-29,6.15,11],[-35,7.5,-2],[-35,7.4,-1],61],
  ['Punching down the cap','Wine Academy',[-38.45,3.9,7.9],[-37.7,3.57,8.4],[-37.96,2.46,10.4],[-37.92,2.48,10.4],54],
  ['Inside the barrel vault','Wine Academy',[-32.5,1.91,15.36],[-33.57,1.64,15.84],[-33.74,1.02,18],[-33.72,.91,18],56],
  ['The globe library','University court',[-3,16,-25],[3,17,-23],[23,13,-46],[28,13,-44],54],
  ['The first flush','Tea Academy',[37.36,3.85,-23.7],[39.12,3.54,-23.76],[38.24,2.94,-26],[38.3,2.88,-26],56],
  ['The iron gallery','Steep guild',[47.5,6.14,-8.4],[45,5.78,-6.52],[33,1.8,7],[36,1.9,7],66],
  ['Under glass','Steep guild',[34,2.8,13.3],[34,3.25,7],[33.5,3.7,-5],[33.7,4.5,-12],69],
  ['Garden laboratory','Energy guild',[54,6.7,12],[59,5.7,10],[60,6,-4],[63,5.5,-4],58],
  ['Citrus and ginger','Health Academy',[53.68,1.89,12.6],[55.01,1.69,12.68],[54.29,1.17,10],[54.31,1.16,10],55],
  ['The hibiscus kettle','Regional Academy',[55.8,1.9,33.6],[57.1,1.55,34.3],[56.5,1.15,36],[56.5,1.18,36],58],
  ['Wine service','Culture guild',[22.17,1.62,31.03],[21.92,1.56,31.91],[20.1,1.35,31.56],[20.11,1.31,31.55],54],
  ['At the restaurant','Culture guild',[10.5,15.5,18],[20,12.6,18],[28,7,36],[31,6,36],56],
  ['Across the current','Flower bridge',[-4.5,4.35,6.7],[1,2.8,6.1],[-.75,1.95,16],[.4,2.04,16],61],
  ['The valley at dusk','Sip Academy',[-24,27,42],[-33,48,57],[0,8,-7.25],[0,8,-7.25],50],
];
export function createFilm(k,{walk,lighting,prepare}){
  const {camera,state}=k, $=id=>document.getElementById(id);
  const {sin,PI,cos}=Math;
  const duration=6, total=shots.length*duration;
  let playhead=0,previous=-1,playing=false,stamp=0;
  const seek=$('seek');
  function toggle(play){
    playing=play;stamp=0;
    $('pause').setAttribute('aria-label',play?'Pause film':'Play film');
  }
  function setTime(t){
    playhead=Math.max(0,Math.min(total,t));
    state.filmProgress=playhead/total;
    seek.value=playhead;
    if(playhead===total)toggle(false);
  }
  function move(dir){
    setTime((Math.min(shots.length-1,Math.floor(playhead/duration))+dir)*duration);
    stamp=0;
  }
  function open(){
    state.film=true;previous=-1;
    setTime(0);toggle(!state.reduced);
    document.body.classList.add('watching');
    $('options').setAttribute('aria-label','Film sound settings');
    $('film').hidden=false;
    $('pause').focus();
  }
  function close(){
    if(previous===5)k.trolley.film(null);
    state.film=false;state.filmProgress=0;toggle(false);
    document.body.classList.remove('watching');
    $('options').setAttribute('aria-label','Walk controls and settings');
    $('film').hidden=true;walk();
  }
  function frame(now){
    // Hold the shot while the listener adjusts the live mix. Preserve the
    // previous play/pause state and discard time spent in the dialog.
    if($('settings').open){stamp=0;return}
    if(playing&&stamp)setTime(playhead+Math.min(.5,(now-stamp)*.001));
    stamp=now;
    const i=Math.min(Math.floor(playhead/duration),shots.length-1), u=playhead/duration-i;
    const [title,subtitle,from,to,at,end,lens]=shots[i];
    const evening=!!state.dusk||i===0||i>=shots.length-3;
    if(previous!==i||k.twilight!==evening){
      if(previous===5&&i!==5)k.trolley.film(null);
      previous=i;prepare(from[0],from[2]);
      $('shot').textContent=title;
      $('chapter').textContent=String(i+1).padStart(2,'0')+'  /  '+shots.length+'     ·     '+subtitle;
      lighting(evening);
    }
    const f=state.reduced?.5:u-.43*sin(2*PI*u)/(2*PI);
    const mix=(a,b)=>a.map((v,j)=>v+f*(b[j]-v));
    let eye=mix(from,to),focus=mix(at,end);
    if(i===2){
      const a=-k.time*.163+4.27;
      const x=-2.4+2.98*cos(a-.055),z=25.15+2.59*sin(a-.055);
      // Look back along the birds' lanes. A sideways view can put the
      // two necks on top of each other. Clear the west landing on the turn.
      const ahead=a-.48+.26*f, bankZ=z-4.15*cos(ahead);
      const west=-5.05-.82*Math.max(0,27.2-bankZ);
      eye=[Math.max(west,x+4.15*sin(ahead)),.08+.42*f,bankZ];
      focus=[x,-.76,z];
    }
    if(i===5)({eye,focus}=k.trolley.film(f));
    camera.position.set(...eye);camera.lookAt(...focus);
    camera.fov=lens+Math.max(0,1.2-camera.aspect)*23;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    // On a phone a short dip to black can occupy an entire displayed frame.
    if(!mobileGraphics)$('fade').style.opacity=state.reduced||!playing?0:Math.max(0,1-19*Math.min(u,1-u));
  }
  function key(key){
    if(key==='escape'||key==='f')close();
    if(key==='arrowright')move(1);
    if(key==='arrowleft')move(-1);
    if(key===' ')$('pause').click();
  }
  document.addEventListener('visibilitychange',()=>{stamp=0});
  $('rewind').onclick=()=>move(-1);
  $('forward').onclick=()=>move(1);
  $('pause').onclick=()=>{if(playhead>=total)setTime(0);toggle(!playing)};
  $('end-film').onclick=close;
  seek.max=total;seek.oninput=()=>{setTime(+seek.value);stamp=0};
  return {open,close,frame,key,get playing(){return playing}};
}
