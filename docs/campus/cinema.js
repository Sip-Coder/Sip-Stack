// Each take has its own physical dolly and target. Cuts between takes leave
// the walker and the investigation untouched. Distances are world metres.
export const shots=[
  ['Compass Court','Sip Equip University', [-19,47,57],[-29,35,47], [0,7,-8],[0,8,-9], 52],
  ['The welcome road','Arrival',[-12.2,3.38,55.6],[-11.86,2.61,49.2],[-12.4,3.45,43],[-12.65,3.08,40],61],
  ['A bend in the river','Waterways',[-8.1,.32,29.1],[-6.5,-.14,30],[-4,-.8,24],[-2,-.75,24],45],
  ['Headwaters','Source guild',[2.4,4,-32],[-1.5,4,-45],[1,8,-79],[2,9.5,-80],40],
  ['The dairy meadow','Source guild',[-55.8,6.2,-42.1],[-56.5,6.42,-45],[-60.8,5,-46.2],[-61,5,-47],43],
  ['The academy line','Campus trolley',[-35,19,-7],[-43,16,-6],[-41,11,-28],[-44,12,-28],53],
  ['At the sorting table','Juice Academy',[-38.6,5.79,-37.98],[-37.1,5.51,-38.32],[-37.52,5.1,-40.5],[-37.43,5.15,-40.5],56],
  ['Copper & oak','Cask guild',[-25,7.5,15],[-29,6.15,11],[-35,7.5,-2],[-35,7.4,-1],61],
  ['The crush pad','Wine Academy',[-38.45,3.9,7.9],[-37.7,3.57,8.4],[-37.96,2.46,10.4],[-37.92,2.48,10.4],54],
  ['Inside the barrel vault','Wine Academy',[-32.5,1.91,15.36],[-33.57,1.64,15.84],[-33.74,1.02,18],[-33.72,.91,18],56],
  ['The globe library','University court',[-3,10,-25],[3,11,-23],[23,13,-46],[28,13,-44],54],
  ['The first flush','Tea Academy',[37.36,3.85,-23.7],[39.12,3.54,-23.76],[38.24,2.94,-26],[38.3,2.88,-26],56],
  ['The iron gallery','Steep guild',[47.5,6.14,-8.4],[45,5.78,-6.52],[33,1.8,7],[36,1.9,7],66],
  ['Under glass','Steep guild',[34,1.8,13.3],[34,1.67,7],[33.5,3.2,-5],[33.7,3.8,-12],69],
  ['Garden laboratory','Energy guild',[54,5.8,11],[59,4.5,9],[60,4,-4],[63,3.5,-4],58],
  ['Citrus and ginger','Health Academy',[53.68,1.89,12.1],[55.01,1.69,12.24],[54.29,1.17,10],[54.31,1.16,10],55],
  ['The hibiscus kettle','Regional Academy',[55.8,1.9,33.6],[57.1,1.55,34.3],[56.5,1.15,36],[56.5,1.18,36],58],
  ['From the kitchen','Culture guild',[33.3,1.75,22.5],[34.8,1.75,22.8],[34.4,1.2,25],[34.4,1.23,25],54],
  ['At the restaurant','Culture guild',[8,10,18],[20,8,18],[28,7,36],[31,6,36],56],
  ['Across the current','Flower bridge',[5,3.3,29],[-1,2.8,25],[-9,4,9],[-9,3.1,11],56],
  ['The valley at dusk','Sip Studies',[-24,27,42],[-33,48,57],[0,8,-7.25],[0,8,-7.25],50],
];
export function createFilm(k,{walk,lighting,prepare}){
  const {camera,state}=k, $=id=>document.getElementById(id);
  const {sin,PI,cos}=Math;
  const duration=6, total=shots.length*duration;
  let playhead=0,previous=-1,playing=false,stamp=0;
  const seek=$('seek');
  function toggle(play){
    playing=play;stamp=0;
    $('pause').textContent=play?'Ⅱ':'▶';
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
      const x=-3.3+3.4*cos(a-.055),z=25.8+2.85*sin(a-.055);
      eye=[x+4.7*sin(a-.82+.48*f),-.21+.42*f,z+4.7*cos(a-.82+.48*f)];
      eye[0]=Math.max(-8,Math.min(6,eye[0]));
      eye[2]=Math.max(19.2,Math.min(31.3,eye[2]));
      focus=[x,-.76,z];
    }
    if(i===5){
      const tram=k.scene.getObjectByName('Hillside trolley');
      if(tram){
        const {x,y,z}=tram.position,a=-tram.rotation.y;
        const side=-k.trolley.cameraSide(7.5-1.5*f),back=7+3*f;
        eye=[x-back*cos(a)-side*sin(a),y+10,z-back*sin(a)+side*cos(a)];
        focus=[x,y+1.6,z];
      }
    }
    camera.position.set(...eye);camera.lookAt(...focus);
    camera.fov=lens+Math.max(0,1.2-camera.aspect)*23;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    $('fade').style.opacity=state.reduced||!playing?0:Math.max(0,1-19*Math.min(u,1-u));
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
  return {open,close,frame,key};
}
