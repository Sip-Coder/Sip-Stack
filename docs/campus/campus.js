import {marketFeature,marketTrip} from './terrace-market.js';
import {terraceGuide} from './terrace-guide.js';
import {storeWalk} from './shop-walk.js';
import './fullscreen.js';
import {mobileGraphics} from './surface-texture.js';
import {equipmentAtlas} from './equipment.js?v=shoptour1';
import {academyWalks} from './walks.js?v=shoptour1';
import {shopFeature,shelfTrip} from './shop-tour.js';
import {lines,stageFor,lotNumber,branch} from './production.js';
import {transfers} from './transfers.js';
import {routes,workshops,buildWorkshops,aimForBench} from './workshops.js?v=craft1';
import {gateTour} from './gate-tour.js';
import {welcome} from './welcome.js?v=compact1';
import {compassCourt,lamplight} from './court.js';
import {court,radius,riverside,navigation, ground, spots, spawn, lookup, clamp} from './world.js';
import {makeKit} from './kit.js';
import {bubbleTrail,arrivalBubble} from './trail.js?v=quiet1';
import {guildDrawer} from './academy-map.js?v=grade1';
import {campusLoop} from './campus-loop.js?v=quiet1';
import {exploration} from './explore.js?v=harvest1';
import {landmarks} from './landmarks.js?v=shop1';
import {encounters} from './encounters.js';
import {boarding} from './boarding.js';
import {gardens} from './gardens.js?v=surface1';
import {planting} from './planting.js?v=solenne1';
import {valley} from './valley.js?v=surface1';
import {sunLink} from './sun-link.js';
import {halls,readingRoom} from './halls.js?v=surface1';
import {quay} from './quay.js?v=compact1';
import {glass,interior} from './glass.js?v=harvest1';
import {students} from './students.js?v=staging1';
import {createStory} from './story.js?v=cheflens1';
import {exhibits} from './exhibits.js?v=craft1';
import {workshopMetal} from './workshop-metal.js';

import {riverSteps,landings} from './river-steps.js';
import {riverVisitors} from './river-visitors.js?v=compact1';
import {riverFish} from './river-fish.js';
import {swimming,bankStart} from './swimming.js';
import {wildlife} from './wildlife.js?v=river1';
import {pasture} from './pasture.js?v=field1';
import {market} from './market.js';
import {createFilm} from './cinema.js?v=viewer1';
import {soundscape,openCampusAudio} from './sound.js?v=crossfade1';

const $=id=>document.getElementById(id), view=$('view');
const key='sip-equip.uni.v1', T=window.THREE;
const arrival=()=>({...spawn,yaw:innerWidth/innerHeight<.7?-.078:spawn.yaw});
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const fresh=()=>({quality:'auto',player:arrival()});
// Remember the chosen motion level independently of temporary Quiet mode.
function motionLevel(){
  state.reduced=state.quiet||(state.motionChoice==='system'?motionQuery.matches:state.motionChoice);
  $('motion').checked=state.reduced;
  $('motion').disabled=state.quiet;
}
let state,storage=true,running=false;
function savedWalk(){
  let raw;
  try{raw=localStorage.getItem(key)}catch{storage=false;return null}
  if(!raw)return null;
  let data;
  try{data=JSON.parse(raw)}catch{return null}
  const p=data?.player;
  if(!p||![p.x,p.z,p.yaw,p.pitch].every(Number.isFinite))return null;
  const q=data.quest,s=data.study;
  if(q!=null&&(typeof q!=='object'||Array.isArray(q)||(q.academy!=null&&!Array.isArray(q.academy))))return null;
  if(s!=null&&(!Array.isArray(s.complete)||!s.seen||Array.isArray(s.seen)||typeof s.seen!=='object'||
    !Object.values(s.seen).every(Array.isArray)||(s.current&&!Array.isArray(routes[s.current]))))return null;
  // A stale preference or inspection list needn't invalidate the whole walk.
  if(s?.guided!=null&&(typeof s.guided!=='object'||Array.isArray(s.guided)))delete s.guided;
  if(s?.paused&&!Array.isArray(routes[s.paused]))delete s.paused;
  if(!data.terraceBasket||typeof data.terraceBasket!=='object'||Array.isArray(data.terraceBasket)||
    !Object.values(data.terraceBasket).every(n=>Number.isSafeInteger(n)&&n>0))delete data.terraceBasket;
  if(!Array.isArray(data.inspected))delete data.inspected;
  if(!Array.isArray(data.shelves))delete data.shelves;
  return data;
}
let noticeTimer;
function note(text){clearTimeout(noticeTimer);$('notice').textContent=text;noticeTimer=setTimeout(()=>$('notice').textContent='',3400)}
function save(){
  if(!running)return;
  try{
    const {film,filmProgress,...progress}=state;
    localStorage.setItem(key,JSON.stringify(progress));
  }catch{
    if(storage)note('Saving unavailable. Progress lasts until you leave.');
    storage=false;
  }
}
function district(p){
  if(p.x<0&&p.z>40)return 'Sip Academy  ·  Welcome road';
  if(p.x< -24&&p.z>24&&p.z<38)return 'West quay  ·  Merchant row';
  if(p.x>49&&p.z>22)return 'Culture  ·  Soda garden';
  if(radius(p.x,p.z)<court.island)return 'Compass Court  ·  University square';
  if(radius(p.x,p.z)<court.basin)return 'Compass Court  ·  Canal steps';
  if(Math.abs(p.x)<10)return 'Pedestrian crossing';
  if(p.x< -55&&p.z< -38)return 'Source  ·  Dairy pasture';
  if(p.x< -55&&p.z> -25&&p.z< -6)return 'Cask  ·  Hop yard';
  if(p.z<-35&&p.x<0)return 'Source  ·  Orchard heights';
  if(p.z<-23&&p.x>0)return p.x<38?'Globe library':'University court';
  if(p.x>18&&p.x<49&&Math.abs(p.z)<16)return 'Steep  ·  Conservatory';
  if(p.x>48)return 'Energy  ·  Garden laboratory';
  if(p.x>0&&p.z>16)return 'Culture  ·  Riverfront';
  if(p.x<-17&&p.z<17)return 'Cask  ·  Vineyard hill';
  return 'Sip Academy  ·  Riverside';
}
function init(audioContext){
  const renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.055,560);
  scene.background=new T.Color(0xffe5c3);scene.fog=new T.FogExp2(0xffe6c7,.0068);
  const sun=new T.DirectionalLight(0xffe1ad,2.25);
  sun.position.set(-68,85,35);sun.castShadow=true;
  const shadow=sun.shadow;shadow.mapSize.setScalar(2048);
  Object.assign(shadow.camera,{left:-56,right:56,bottom:-56,top:56,near:.5,far:232});
  shadow.normalBias=.039;shadow.bias=-.00018;shadow.radius=2;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const bounce=new T.HemisphereLight(0xe0eeff,0xffd1a9,1.68);
  scene.add(sun,sun.target,bounce);
  const toggleTools=$('tools-toggle');
  const toolsOpen=()=>toggleTools.getAttribute('aria-expanded')==='true';
  const showTools=open=>toggleTools.setAttribute('aria-expanded',String(open));
  toggleTools.onclick=()=>showTools(!toolsOpen());
  $('tool-list').addEventListener('click',()=>showTools(false));
  function dismissTools(event){
    if(toolsOpen()&&!event.target.closest('#tools-toggle,#tool-list'))showTools(false);
  }
  document.addEventListener('pointerdown',dismissTools);
  document.addEventListener('focusin',dismissTools);
  const nav=navigation(), k=makeKit(scene,camera,state,nav), p=state.player;
  const explore=exploration(k,nav,{
    pause,save,district,redraw:()=>{dirty=true},
    board(station){if(!overhead)toggleVista();loop.open(station)},
    changed(){
      if(!explore.inside)loadInterior();
      stableY=p.y;step=0;watching=null;dirty=true;
      go(null);position(1);save();
    }
  });
  const resume=()=>{dirty=true;view.focus();refresh()};
  let caseDestination=null;
  const story=createStory({
    walk(id){
      if(overhead)toggleVista();
      if(id==='accessories'){
        go(null);
        enterShop(null);
        Object.assign(p,{x:16.5,z:11.5,y:0,yaw:Math.PI,pitch:-.21});
        save();refresh();
        return;
      }
      go(id);
      if(inRange(destination)){
        watching=destination;reached();story.chef.collect();
      }else{
        caseDestination=destination;
        setAuto(true);
      }
    },
    state,save,close:resume,course:id=>training.detail(id),
    go:id=>{if(overhead)toggleVista();go(id)},
    visitCourt:()=>travelTo(courtLanding)
  });
  let observe=null;
  const equip=equipmentAtlas({state,save,pause,resume,advance:()=>training.advance(),walk:(id,stop)=>training.visit(id,stop)});
  const storeTour=storeWalk(p,state,explore,()=>{save();resume()});
  let shopTrip=null;
  const marketDoor=()=>explore.doors().find(d=>d.market);
  function enterShop(key,arrive){
    const market=marketFeature(key);
    const outlet=market?'culture':'shop';
    if(explore.inside===outlet&&!arrive)return;
    if(explore.inside)explore.leave(true);
    explore.visit(market?marketDoor():explore.doors().find(d=>d.enter==='shop'));
    if(!arrive)return;
    land();
    shopTrip=market?marketTrip(p,market,arrive):shelfTrip(p,shopFeature(key),arrive);
    if(state.reduced)finishShopping();
    else refresh();
  }
  function finishShopping(){
    const trip=shopTrip;
    shopTrip=null;
    trip.finish();
    refresh();
  }
  function openRestaurant(){
    if(explore.inside)explore.leave(true);
    explore.visit(explore.doors().find(d=>d.enter==='culture'&&!d.market));
    $('terrace-plan').click();
  }
  const training=academyWalks({state,save,pause,resume,equip,enterShop,openRestaurant,travel:(id,openOnArrival)=>{
    go(id||story.target()||'stall');setAuto(true);
    if(openOnArrival){
      observe=destination;
      if(!auto&&observe?.workshop&&inRange(observe)){
        watching=observe;
        faceBench(watching);
        interact();
      }
    }
  }});
  story.target();
  let route=[],destination=null,auto=false,overhead=false,moved=false;
  let drag=null,pinch=null,stick=null,dx=0,dy=0,step=0,active=null,extra=false;
  let scale=1,minScale=1,maxScale=1,clock=0,dirty=true,paused=false,stableY=0;
  const keys=new Set();
  let width=0,height=0,density=0,resizeTimer=0;
  let frames=0,bench=0,fast=0,slow=0;
  function resetTiming(){bench=frames=fast=slow=0}
  function projection(){
    camera.aspect=innerWidth/innerHeight;
    if(!state.film)camera.fov=60+clamp((1.2-camera.aspect)*22,0,17);
    camera.updateProjectionMatrix();
    dirty=true;
  }
  function sizeBudget(reset=false){
    clearTimeout(resizeTimer);resizeTimer=0;
    width=Math.max(1,innerWidth);height=Math.max(1,innerHeight);density=devicePixelRatio;
    const light=state.quality==='light',high=state.quality==='high';
    const cap=high?5_900_000:light?1_450_000:2_580_000;
    maxScale=Math.min(high?3:light?1.5:2,density,Math.sqrt(cap/(width*height)));
    minScale=Math.min(maxScale,mobileGraphics?1.5:1,Math.sqrt(1_450_000/(width*height)));
    scale=reset||state.quality!=='auto'?maxScale:clamp(scale,minScale,maxScale);
    resetTiming();dirty=true;
  }
  function viewportChanged(){
    clearTimeout(resizeTimer);resizeTimer=0;
    if(!innerWidth||!innerHeight)return;
    // Follow the displayed aspect immediately. Keep the last buffer while
    // the phone's address bar moves and retain the learned Adaptive scale.
    const same=innerWidth===width&&innerHeight===height&&devicePixelRatio===density;
    if(same&&camera.aspect===innerWidth/innerHeight)return;
    projection();
    if(same)return;
    if((width>height)!==(innerWidth>innerHeight))sizeBudget();
    else resizeTimer=setTimeout(sizeBudget,150);
  }
  function adapt(now,stopped){
    if(stopped||resizeTimer||state.quality!=='auto'){resetTiming();return}
    if(!bench){bench=now;return}
    if(++frames<12)return;
    const elapsed=now-bench;
    bench=now;frames=0;
    // A single expensive asset upload or scene cut shouldn't resize the view.
    slow=elapsed>620?slow+1:0;
    fast=elapsed<295?fast+1:0;
    if(slow>=2&&scale>minScale){
      scale=Math.max(minScale,scale*.82);slow=0;
    }else if(fast>=6&&scale<maxScale){
      scale=Math.min(maxScale,scale*1.1);fast=0;
    }
  }
  function quality(){
    const light=state.quality==='light',high=state.quality==='high';
    sizeBudget(true);
    renderer.shadowMap.enabled=!light;
    const res=Math.min(renderer.capabilities.maxTextureSize,mobileGraphics?(high?2048:1024):(high?4096:2048));
    if(shadow.mapSize.x!==res||(light&&shadow.map)){
      shadow.mapSize.setScalar(res);shadow.map?.dispose();shadow.map=null;
    }
    lighting(state.dusk);
  }
  function lighting(dusk){
    k.twilight=!!dusk;
    sun.color.set(dusk?0x99bdff:0xffe1ad);
    sun.intensity=dusk?.63:state.quality==='light'?2.12:2.3;
    bounce.color.set(dusk?0x91b6ed:0xe4eeff);
    bounce.groundColor.set(dusk?0x987fa1:0xffcb9e);
    bounce.intensity=dusk?.48:1.59;
    scene.fog.color.set(dusk?0x153264:0xffe4bc);
    scene.fog.density=dusk?.0069:.0063;
    dirty=true;
  }
  quality();projection();
  window.addEventListener('resize',viewportChanged);
  k.workers=[];
  const lamps=lamplight(k);
  const instruments=workshopMetal(k);
  valley(k);halls(k);quay(k);glass(k);exhibits(k,instruments);
  pasture(k);market(k);wildlife(k);
  const tutorial=gateTour(state,pause,resume);
  const isReading=()=>$('gate-tour').open||$('equipment').open||$('walks').open||story.isOpen()||$('discovery').open||$('shop-guide').open||$('terrace-guide').open;
  const music=$('music'), track=$('track');
  const sliders=[[$('music-volume'),'musicVolume'],[$('ambient-volume'),'ambientVolume']];
  const tracks=Array.from(track.options,option=>option.dataset.track);
  // Keep the album bookmark independent of quest progress. A muted walk
  // never consumes a song, and frequent short visits still hear the album.
  const bookmark='sip-equip.uni.album.v1';
  let first=0;
  try{first=Number(localStorage.getItem(bookmark))}catch{}
  function selectTrack(index,playing=false){
    track.selectedIndex=index;
    $('track-number').textContent=(index+1)+' / '+tracks.length;
    try{localStorage.setItem(bookmark,(index+Number(playing))%tracks.length)}catch{}
  }
  track.selectedIndex=Number.isInteger(first)&&first>=0&&first<tracks.length?first:0;
  const audio=soundscape(k,{
    album:{tracks,current:()=>track.selectedIndex,select:selectTrack},isReading,
    fallback(){
      state.music='piano';musicOptions();
      const message='Songs of the Valley is unavailable. Playing piano and strings.';
      if($('settings').open)$('music-note').textContent=message;
      else note(message);
    }
  });
  function musicOptions(){
    $('master-sound').checked=audio.enabled();
    $('sound').setAttribute('aria-pressed',String(audio.enabled()));
    music.value=state.music;
    music.disabled=state.quiet;
    $('album').hidden=state.quiet||state.music!=='highland';
    $('track-number').textContent=(track.selectedIndex+1)+' / '+tracks.length;
    for(const [input,field] of sliders){
      input.value=state[field];
      showLevel(input);
    }
    $('music-volume').disabled=state.quiet||state.music==='ambience';
    $('music-note').textContent=!audio.enabled()?(state.sound?'Sound unavailable. Try turning it on again.':'Campus sound is off.'):
      state.quiet?'Quiet mode pauses music and bells. Adjust birds and leaves with Ambience.':
      state.music==='ambience'?'Only campus sounds are on.':'Ambience includes nature sounds, bells and arrival cues.';
  }
  music.onchange=()=>{state.music=music.value;musicOptions();audio.refresh();save()};
  track.onchange=()=>{selectTrack(track.selectedIndex);audio.refresh()};
  $('next-track').onclick=()=>{selectTrack((track.selectedIndex+1)%tracks.length);audio.refresh()};
  function showLevel(input){
    const level=input.value+'%';
    input.nextElementSibling.textContent=level;
    input.setAttribute('aria-valuetext',level);
  }
  for(const [input,field] of sliders){
    input.oninput=()=>{
      state[field]=input.valueAsNumber;
      showLevel(input);
      audio.refresh();
    };
    input.onchange=save;
  }
  function setSound(enabled){
    state.sound=enabled;
    if(audio.enabled()!==enabled)audio.toggle();
    musicOptions();
    save();
  }
  $('master-sound').onchange=e=>setSound(e.target.checked);
  $('sound').onclick=()=>{
    setSound(!audio.enabled());
    if(!state.film)view.focus();
  };
  compassCourt(k);welcome(k);
  buildWorkshops(k,instruments);
  // Pair nearby operators with their benches once. Keep the crew positions
  // local to this scene so a new walk starts with a fresh cast.
  const operators=new Map();
  for(const worker of k.workers){
    let nearestBench,range=2.1;
    for(const bench of workshops){
      const distance=Math.hypot(bench.x-worker.x,bench.z-worker.z);
      if(distance<range){nearestBench=bench;range=distance}
    }
    if(nearestBench)operators.set(nearestBench,worker);
  }
  const shoulder=new T.Vector3();
  riverSteps(k);riverFish(k);riverVisitors(k);
  const swim=swimming(k,nav,()=>{
    stableY=p.y;step=0;refresh();save();
  });
  const garden=gardens(k);planting(k,garden);
  students(k);landmarks(k);aimForBench(k);transfers(k,lines);encounters(k);k.flush();lamps.finish();
  let reading=false;
  function loadInterior(x=p.x,z=p.z){
    if(!reading&&Math.hypot(x-23,z+46)<25){
      reading=true;readingRoom(k);k.flush();lamps.register();renderer.shadowMap.needsUpdate=true;
    }
    if(extra || Math.hypot(x-34,z)>29)return;
    extra=true;interior(k);k.flush();lamps.register();renderer.shadowMap.needsUpdate=true;
  }
  explore.restore();swim.restore();
  // A resumed indoor walk can see the adjoining conservatory and library
  // before the player has approached either building on foot.
  if(explore.inside)loadInterior(state.room.outside.x,state.room.outside.z);
  if(!explore.inside&&!swim.active){
    if(!nav.valid(p.x,p.z))Object.assign(p,arrival());
    p.y=nav.height(p.x,p.z);
    loadInterior();
  }
  stableY=p.y;
  const drawRoute=bubbleTrail(k);
  const celebrate=arrivalBubble($('arrival'),state,audio);
  function plan(){
    route=destination?nav.route(p,destination):[];
    drawRoute(route);
  }
  const marketStop={...lookup['trade-retail'],market:true,name:'Terrace Market',role:'Market vendor',
    x:marketDoor().x,z:marketDoor().z,view:{x:26,z:32}};
  let watching=null,lookHold=0;
  function reached(){
    const name=destination.name;
    go(null);
    if(!state.quiet){
      note('Arrived at '+name);
      celebrate();
    }
  }
  function go(id){
    caseDestination=null;
    if(id&&swim.active){swim.toBank();stableY=p.y;step=0;save()}
    if(id&&explore.inside){explore.leave(true);stableY=p.y;dirty=true}
    observe=null;
    if(id)watching=null;
    // Retain one saved retail stage per lot, but route to the right storefront.
    destination=id==='trade-retail'&&marketFeature(state.study?.current)?marketStop:lookup[id]||null;
    auto=false;
    plan();refresh();view.focus();
  }
  function setAuto(on,keepLesson=false){
    if(!on&&!keepLesson)observe=null;
    if(on){if(overhead)toggleVista();plan()}
    auto=on&&route.length>0;
    lookHold=0;
    refresh();
    view.focus();
  }
  function inRange(s){
    return Math.abs(ground(s.x,s.z)-p.y)<2.07 && Math.hypot(s.x-p.x,s.z-p.z)<(s.id==='stall'||s.id==='welcome'?5:3.48);
  }
  function nearest(){
    if(explore.inside||swim.active)return null;
    if(watching&&inRange(watching))return watching;
    if(training.target()==='trade-retail'&&marketFeature(state.study?.current)&&inRange(marketStop))return marketStop;
    let best=null, dist=100;
    for(const s of spots){
      if(!inRange(s))continue;
      const d=Math.hypot(s.x-p.x,s.z-p.z);
      if(d<dist){best=s;dist=d}
    }
    return best;
  }
  function canInspect(sight,near=active){
    return sight&&(!near||sight.enter&&!watching&&!near.workshop||
      sight.patio&&!watching&&!destination&&story.target()!=='service');
  }
  function refresh(){
    // Passing another station on a guided walk should not advertise a different lesson.
    active=overhead||auto?null:nearest();
    tutorial.invite(active?.id==='welcome'&&!destination&&!explore.inside&&!state.film);
    const chefTarget=story.chef.target();
    const chefButton=$('chef-cases');
    const glassSearch=atAccessories();
    const collecting=glassSearch||chefTarget&&active?.id===chefTarget;
    chefButton.hidden=overhead||auto||swim.active||(!!explore.inside&&!(explore.inside==='shop'&&chefTarget))||(!chefTarget&&active?.id!=='stall');
    chefButton.textContent=collecting?(chefTarget==='stall'?'Name the cocktail':'Check clue'):chefTarget?'Resume mystery':'Chef’s mysteries';
    const target=training.target()||story.target();
    const inside=!overhead&&explore.inside;
    const sight=overhead||swim.active||auto?null:explore.nearby();
    const focus=canInspect(sight);
    const entrance=approaches.find(({start})=>Math.hypot(p.x-start.x,p.z-start.z)<3);
    $('place').textContent=overhead?'Academy Map':active?.id==='welcome'?'Sip Academy':!state.quest.accepted&&active?.id==='stall'&&!destination?'The Cloudy Current':
      active?active.name+(active.guild?' Academy':''):destination?.name||entrance?.name||lookup[target]?.name||'Campus walk';
    if(focus&&sight.patio)$('place').textContent=sight.name;
    $('district').textContent=overhead?'Five guilds  ·  15 academies':district(p);
    if(!overhead&&!inside&&!active&&!destination){
      if(sight&&!sight.station)$('place').textContent=sight.name;
      else if(!entrance&&p.x< -55)$('place').textContent=district(p).split('·').pop().trim();
    }
    if(inside){
      $('district').textContent=state.room.name+'  ·  '+(p.y>2.25?'Upper floor':p.y< -2.25?'Basement':'Ground floor');
      $('place').textContent=explore.level();
    }
    $('outdoors').hidden=!inside;
    $('terrace-plan').hidden=inside!=='culture'||!!shopTrip;
    $('shop-plan').hidden=inside!=='shop';
    $('shop-tour').hidden=inside!=='shop'||!!shopTrip;
    travel.hidden=!overhead;
    $('guilds').hidden=!overhead;
    const stop=overhead||swim.active?null:explore.station();
    $('trolley').hidden=!overhead&&!stop;
    $('trolley').title=stop?'Board at '+stop.station:'Campus Loop';
    jumpButton.hidden=overhead||swim.active;
    pad.setAttribute('aria-label',overhead?(panning?'Pan Academy Map':'Orbit Academy Map'):swim.active?'Drag thumbstick to swim':'Drag thumbstick to walk');
    if(overhead||inside)encyclopedia.hidden=true;
    if(!overhead)drawer.close();
    $('goal').textContent=overhead?(panning?'Drag to pan':'Drag to rotate'):inside?
      (sight?.name||(Math.abs(p.y)<.2?'Left stairs down · Right stairs up':p.y< -4?'Green doors to the trolley · Stairs to the hall':'Take the stairs back to the hall')):destination?
       destination.name+' · '+Math.ceil(Math.hypot(p.x-destination.x,p.z-destination.z))+' m':training.objective()||story.objective();
    if(active?.id==='trade-retail'&&!active.market&&(!state.study?.current||marketFeature(state.study.current))&&!destination){
      $('goal').textContent='Explore seven aisles and the cooler wall';
    }
    if(inside==='culture'){
      $('district').textContent='Sunset Terrace  ·  '+(p.y<-2.25?'Cellar':p.y>2.25?'Fine dining':p.x>10?'Market':p.z<-8?'Operations':'Restaurant');
      $('goal').textContent=sight?.name||(target==='check'?'Finish the field check':p.y===0&&p.x<10&&p.z>4?'Fine dining upstairs · Right stairs':'Open the guide to visit a station');
    }
    if(inside==='shop'){
      $('district').textContent='Merchant row  ·  Retail';
      $('goal').textContent=explore.shop.hint(sight);
    }
    if(!overhead&&destination?.workshop&&auto){
      const id=state.study?.current,stage=stageFor(id,destination.id);
      if(stage){
        const received=stage.from.every(previous=>state.study.seen[id]?.includes(previous));
        $('district').textContent=(received?'Lot '+lotNumber(id):'Preview')+'  ·  '+lookup[id].name+' Academy';
        $('place').textContent=destination.name;
        const material=received?branch(stage.id)||stage.input:'View this station';
        $('goal').textContent=material+'  ·  '+Math.ceil(Math.hypot(p.x-destination.x,p.z-destination.z))+' m';
      }
    }
    const resumeOrder=(inside==='shop'||inside==='culture'&&marketFeature(state.study?.current))&&!shopTrip&&(target==='trade-sommelier'||target==='trade-retail');
    const command=resumeOrder?(target==='trade-sommelier'?'Visit restaurant':'Resume shop visit'):
      destination?'Clear walking directions':target==='check'?'Finish field check':'Show walking directions';
    $('directions').title=command;$('directions').setAttribute('aria-label',command);
    $('directions').hidden=inside?!resumeOrder&&!(inside==='culture'&&target==='check'):overhead||!destination&&(!target||active?.id===target);
    $('directions').setAttribute('aria-pressed',String(!!destination));
    $('course').hidden=!destination||overhead;
    $('interact').disabled=!overhead&&!active&&!sight;
    $('interact').querySelector('span').textContent=overhead?(swim.active?'Return to swim':'Return to walk'):focus?sight.action||'Study '+sight.name:!active?'Interact':active.guild?'Inspect '+active.name:training.label(active)||
      ({plaza:'Choose a guild',stall:'Talk to chef',bridge:'Talk to student',cellar:'Study the crest',library:'Read the plan',service:'Make a spritz',lab:'Read labels',aroma:'Compare aromas',leak:'Inspect pipe',citrus:'Pick citrus'})[active.id];
    $('follow').textContent=auto?'Pause walk':'Follow path';
    if(shopTrip){
      $('place').textContent=shopTrip.feature.product;
      $('goal').textContent=shopTrip.feature.label;
      $('interact').disabled=false;
      $('interact').querySelector('span').textContent=shopTrip.feature.discoverName?'Skip to stall':'Skip to shelf';
      jumpButton.hidden=true;
    }
    if(swim.active&&!overhead){
      $('hint').hidden=true;
      const info=swim.hud();
      $('district').textContent=info.district;
      $('place').textContent=info.place;
      $('goal').textContent=info.goal;
      $('directions').hidden=true;
      $('interact').disabled=info.disabled;
      $('interact').querySelector('span').textContent=info.action;
    }
  }
  // Navigation, routes and saves always use the ground below the player.
  // Integrate the airborne feet in world space so stairs can meet a jump
  // on the way up and descending slopes can extend the flight.
  const jumpButton=$('jump');
  let jumps=0,feet=0,up=0;
  function setJumps(count){
    jumps=count;
    jumpButton.dataset.jumps=String(count);
    jumpButton.setAttribute('aria-disabled',String(count===2));
    jumpButton.setAttribute('aria-label',count===1?'Double jump':'Jump');
  }
  function land(){
    if(!jumps)return;
    stableY=p.y;
    setJumps(0);
    if(swim.active)swim.splash();
  }
  function jump(){
    if(!running||overhead||shopTrip||state.film||modal()||jumps===2)return;
    if(swim.active){if(!jumps)interact();return}
    if(!jumps){feet=p.y;up=0}
    // A quick second tap still supplies a full boost. A late one first
    // arrests the fall. Reduced motion shortens the arc at the same tempo.
    up=Math.hypot(Math.max(0,up),6.4*(state.reduced?.5:1));
    setJumps(jumps+1);
    $('hint').hidden=true;
    view.focus({preventScroll:true});
  }
  function flight(dt){
    if(!jumps||dt<=0)return;
    const gravity=state.reduced?9:18;
    feet+=dt*(up-.5*gravity*dt);
    up-=gravity*dt;
    if(!explore.inside){
      const ceiling=k.trolley.ceiling(p.x,p.z)-1.86;
      if(feet>ceiling){feet=ceiling;up=Math.min(0,up)}
    }
    if(feet<=p.y)land();
  }
  // Listen to the second thumb even while the stick captures the first.
  // Reserve click activation for keyboards and assistive technology.
  jumpButton.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();
    jump();
  };
  jumpButton.onclick=e=>{if(e.detail===0&&!e.pointerType)jump()};
  function resetInput(){
    land();
    keys.clear();dx=dy=0;stick=drag=pinch=null;
    $('stick').firstElementChild.style.transform='';
  }
  function pause(){shopTrip=null;resetInput();setAuto(false,true);save()}
  function atAccessories(){
    return explore.inside==='shop'&&p.x>12&&p.z>9&&story.chef.target()==='accessories';
  }
  function inspect(sight){
    if(!sight.glassware||!atAccessories())return explore.visit(sight);
    pause();
    story.chef.collect(sight.name);
  }
  function interact(selected){
    if(shopTrip)return finishShopping();
    if(overhead)return toggleVista();
    if(swim.active){swim.assist();refresh();view.focus();return}
    const chosen=selected?.id?selected:nearest();
    const sight=explore.nearby();
    if(!selected?.id&&canInspect(sight,chosen))return inspect(sight);
    if(!chosen)return;
    if(destination===chosen)reached();
    pause();
    if(chosen.id==='trade-retail'&&!chosen.market&&(!state.study?.current||marketFeature(state.study.current)))return enterShop();
    active=chosen;
    if(active.workshop)faceBench(active);
    if(training.label(active))training.interact(active);
    else {
      if(!active.guild)training.clear();
      story.interact(active.id);
    }
  }
  const initialOrbit=camera.aspect>=1.2?-.24:-.42;
  let orbit=initialOrbit,pitch=.66,centreX=0,centreZ=court.z,panning=false;
  // Frame the western bend and both river crossings on wide displays.
  const initialZoom=camera.aspect>=1.2?clamp(28+140/camera.aspect,107,145):110;
  let zoom=initialZoom;
  const panButton=$('map-pan');
  function panMode(on){
    panning=on;
    panButton.setAttribute('aria-pressed',String(on));
    if(overhead){
      $('goal').textContent=on?'Drag to pan':'Drag to rotate';
      pad.setAttribute('aria-label',on?'Pan Academy Map':'Orbit Academy Map');
    }
  }
  // Translate in the horizontal camera frame. Foreshortening makes a
  // vertical drag cover more ground at low viewing angles.
  function panMap(right,forward){
    const c=Math.cos(orbit),s=Math.sin(orbit);
    centreX=clamp(centreX+c*right-s*forward,-76,76);
    centreZ=clamp(centreZ-s*right-c*forward,-68,61);
  }
  panButton.onclick=()=>panMode(!panning);
  $('map-home').onclick=()=>{
    centreX=0;centreZ=court.z;orbit=initialOrbit;pitch=.66;
    mapZoom(initialZoom);panMode(false);
  };
  const zoomIn=$('zoom-in'),zoomOut=$('zoom-out');
  function mapZoom(distance){
    if(zoom>=initialZoom&&distance<initialZoom)panMode(true);
    zoom=clamp(distance,32,164);
    zoomIn.disabled=zoom===32;
    zoomOut.disabled=zoom===164;
  }
  zoomIn.onclick=()=>mapZoom(zoom/1.2);
  zoomOut.onclick=()=>mapZoom(zoom*1.2);
  function toggleVista(){
    pause();overhead=!overhead;
    $('vista').setAttribute('aria-pressed',String(overhead));
    $('pins').hidden=!overhead;dirty=true;
    refresh();view.focus();
  }
  function journal(){pause();story.journal()}
  function settings(){
    if(!state.film)pause();
    $('guide').textContent=state.film?'Film sound':'Campus settings';
    $('resume').textContent=state.film?'Back to film':state.swimming?'Resume swim':'Resume walk';
    $('settings').querySelector('.exit').setAttribute('aria-label',$('resume').textContent);
    $('saved').textContent=storage?'Progress saves automatically in this browser.':'Local storage is unavailable in this browser.';
    $('quiet-setting').hidden=!!state.film;
    $('quiet').checked=state.quiet;
    $('dusk').checked=!!state.dusk;
    $('motion').checked=state.reduced;$('quality').value=state.quality;
    musicOptions();
    $('reset').textContent='Reset progress';$('settings').showModal();
  }
  $('settings').onclose=()=>{if(state.film)$('options').focus();else view.focus()};
  $('quality').onchange=e=>{state.quality=e.target.value;quality();save()};
  $('dusk').onchange=e=>{state.dusk=e.target.checked;lighting(state.dusk);save()};
  function updateMotion(){
    motionLevel();drawRoute(route);dirty=true;save();
  }
  $('motion').onchange=e=>{state.motionChoice=e.target.checked;updateMotion()};
  motionQuery.addEventListener('change',updateMotion);
  $('quiet').onchange=e=>{
    state.quiet=e.target.checked;
    document.body.classList.toggle('quiet',state.quiet);
    updateMotion();musicOptions();audio.refresh();
  };
  $('rescue').onclick=()=>{
    swim.clear();explore.leave(true);watching=null;Object.assign(p,riverside);p.y=stableY=nav.height(p.x,p.z);
    overhead=false;$('pins').hidden=true;$('vista').setAttribute('aria-pressed','false');
    go(null);save();note('Back at the riverside stall. Your journal is safe.');
  };
  $('reset').onclick=e=>{
    if(e.target.textContent!=='Confirm reset'){e.target.textContent='Confirm reset';return}
    const {quality:level,reduced,motionChoice,quiet,dusk,music,musicVolume,ambientVolume,sound}=state;
    swim.clear();explore.leave(true);training.resetReplay();
    Object.keys(state).forEach(prop=>delete state[prop]);
    watching=null;Object.assign(p,arrival(),{y:nav.height(spawn.x,spawn.z)});
    Object.assign(state,{player:p,quality:level,reduced,motionChoice,quiet,dusk,music,musicVolume,ambientVolume,sound});stableY=p.y;
    story.target();
    overhead=false;$('pins').hidden=true;$('vista').setAttribute('aria-pressed','false');go(null);
    $('settings').close();save();note('New walk from the university gate.');
  };
  terraceGuide({explore,p,state,pause,resume,travelTo,
    settle(){stableY=p.y;land();step=0;position(1);refresh();dirty=true}
  });
  $('shop-tour').onclick=()=>{
    if(!explore.shop||shopTrip||storeTour.active)return;
    pause();
    showTools(false);
    storeTour.start();
  };
  $('shop-plan').onclick=()=>{
    if(explore.shop){pause();explore.shop.open(resume,save)}
  };
  $('options').onclick=settings;$('journal').onclick=journal;$('vista').onclick=toggleVista;
  $('academies').onclick=()=>{
    if(overhead)toggleVista();
    training.open();
  };
  $('directions').onclick=()=>{
    if(!overhead&&explore.inside)return training.target()==='check'?training.finish():training.resumeOrder();
    const id=destination?null:training.target()||story.target();
    if(id==='check')return training.finish();
    go(id);
    if(destination?.workshop&&training.guided())observe=destination;
  };
  const follow=$('follow');
  // A deliberate pause keeps the guided lesson queued. Steering cancels it.
  follow.onclick=()=>setAuto(!auto,true);
  // A quick swipe can suppress the next compatibility click on the route controls.
  for(const button of [$('directions'),follow,$('cancel'),$('interact')]){
    button.addEventListener('touchend',event=>{
      if(!event.cancelable)return;
      event.preventDefault();
      const touch=event.changedTouches[0];
      if(button.contains(document.elementFromPoint(touch.clientX,touch.clientY)))button.click();
    },{passive:false});
  }
  $('cancel').onclick=()=>go(null);
  $('chef-cases').onclick=()=>{
    pause();
    if(active?.id===story.chef.target()||atAccessories())story.chef.collect();
    else if(story.chef.target())story.chef.resume();
    else story.chef.board();
  };
  $('interact').onclick=()=>interact();
  const film=createFilm(k,{
    walk(){lighting(state.dusk);projection();view.focus();refresh()},
    lighting,prepare:loadInterior
  });
  $('cinema').onclick=()=>{
    if(overhead)toggleVista();
    pause();film.open();
  };
  const modal=()=>isReading()||$('settings').open||$('line').open;
  window.addEventListener('keydown',e=>{
    if(!running||modal()||e.altKey||e.ctrlKey||e.metaKey)return;
    const a=e.key.toLowerCase();
    if(loop.riding()){
      if(a==='escape')loop.cancel();
      return;
    }
    if(a==='tab')return;
    if(overhead&&(a==='p'||a==='0')){
      if(!e.repeat)(a==='p'?panButton:$('map-home')).click();
      return;
    }
    if(overhead&&['+','=','-'].includes(a)){
      e.preventDefault();
      (a==='-'?zoomOut:zoomIn).click();
      return;
    }
    if(storeTour.active)return storeTour.key(e);
    if(shopTrip){
      if(a==='escape'||a==='e'||a==='enter'&&e.target===view){
        e.preventDefault();
        if(!e.repeat)finishShopping();
        return;
      }
      if(/^[wasd]$|^arrow/.test(a))pause();
    }
    if(a==='escape'&&toolsOpen()){showTools(false);toggleTools.focus();return}
    if(a==='escape'&&drawer.close()){view.focus();return}
    if(state.film){
      if(a==='h'&&!e.repeat){settings();return}
      // Let Space activate the focused control and arrows adjust the scrubber.
      if(a===' '&&e.target.closest('button')||e.target===$('seek')&&a.startsWith('arrow'))return;
      if(a.startsWith('arrow')||a===' ')e.preventDefault();
      if(!e.repeat)film.key(a);
      return;
    }
    if(a===' '&&!overhead&&(e.target===view||e.target===document.body||e.target===jumpButton||e.target===encyclopedia)){
      e.preventDefault();
      if(!e.repeat)jump();
      return;
    }
    if(!e.repeat){
      if(a==='f')$('cinema').click();
      if(a==='e'&&!auto)interact();
      if(a==='j')journal();
      if(a==='g')$('academies').click();
      if(a==='i'){if(overhead)toggleVista();equip()}
      if(a==='v')toggleVista();
      if(a==='h')settings();
      if(a==='escape'){if(overhead)toggleVista();else if(explore.inside){pause();explore.leave()}else if(destination)go(null);else settings()}
    }
    if(/^[wasd]$|^arrow|^shift/.test(a)){
      keys.add(a);
      if(auto&&/^[wasd]$/.test(a))setAuto(false);
      e.preventDefault();
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>{resetInput();resetTiming();save()});
  document.addEventListener('visibilitychange',()=>{resetInput();resetTiming();save()});
  window.addEventListener('pagehide',save);
  function look(a,b){
    if(overhead){orbit+=a;pitch=clamp(pitch+b,.18,1.43)}
    else{
      if(swim.active&&(a||b))swim.freeLook();
      p.yaw+=a;p.pitch=clamp(p.pitch+b,-1.25,1.18);
    }
  }
  // Let a look drag start on the sun without following its link.
  const encyclopedia=$('encyclopedia');
  const trackSun=sunLink(k,renderer,encyclopedia);
  let sunPan=false;
  encyclopedia.onclick=e=>{
    if(encyclopedia.hidden||e.detail&&sunPan){e.preventDefault();return}
    save();
  };
  view.onpointerdown=encyclopedia.onpointerdown=e=>{
    if(e.currentTarget===encyclopedia)sunPan=!!drag;
    if(overhead&&drag&&!pinch&&e.pointerType==='touch'&&drag.touch){
      e.currentTarget.setPointerCapture(e.pointerId);
      pinch={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0,touch:true};
      return;
    }
    if(drag)return;
    if(shopTrip)pause();
    drawer.close();
    view.focus();e.currentTarget.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0,touch:e.pointerType==='touch'};
  };
  view.onpointermove=encyclopedia.onpointermove=e=>{
    if(!drag&&e.pointerType==='mouse'&&e.currentTarget===view){
      if(overhead||modal()||state.film){view.style.cursor='';return}
      tapRay.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);
      const sight=explore.pick(tapRay.ray,swim.active?22:36);
      view.style.cursor=(swim.active?sight?.aquatic:sight)?'pointer':'';
    }
    if(pinch){
      const finger=e.pointerId===drag.id?drag:e.pointerId===pinch.id?pinch:null;
      if(!finger)return;
      const gap=()=>Math.max(12,Math.hypot(drag.x-pinch.x,drag.y-pinch.y));
      const before=gap();
      finger.x=e.clientX;finger.y=e.clientY;
      mapZoom(zoom*before/gap());
      return;
    }
    if(!drag||drag.id!==e.pointerId)return;
    const distance=Math.hypot(drag.x-e.clientX,drag.y-e.clientY);
    if(e.currentTarget===encyclopedia&&!sunPan){
      if(distance<=6)return;
      sunPan=true;
    }
    drag.travel+=distance;
    if(auto&&distance)lookHold=1.2;
    // A first-person swipe turns toward the finger. Mouse and map drags pull the scene.
    const direction=e.pointerType==='touch'&&!overhead?1:-1;
    const rate=direction*2.2/Math.max(430,Math.min(innerWidth,innerHeight));
    if(overhead&&(panning!==e.shiftKey)){
      const scale=2*zoom*Math.tan(camera.fov*Math.PI/360)/innerHeight;
      panMap((drag.x-e.clientX)*scale,(e.clientY-drag.y)*scale/Math.max(.35,Math.sin(pitch)));
    }else look((e.clientX-drag.x)*rate,(drag.y-e.clientY)*rate);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  function faceBench(s){
    const d=Math.hypot(s.x-p.x,s.z-p.z);
    p.yaw=Math.atan2(s.x-p.x,p.z-s.z);
    p.pitch=Math.atan2(ground(s.x,s.z)-p.y-.51,d);
  }
  // A tap on a nearby machine works even where two approach zones overlap.
  // Keep the gold action and E as alternatives to precise pointing.
  const tapRay=new T.Raycaster(),tapBox=new T.Box3(),hit=new T.Vector3();
  // The touch compatibility click otherwise lands on the newly opened
  // dialog, sometimes right on its Close button. Canvas taps use pointerup.
  view.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  view.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id||drag.travel>6||overhead||modal()||state.film||e.button!==0)return;
    const b=view.getBoundingClientRect();
    tapRay.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
    if(swim.active){
      const creature=explore.pick(tapRay.ray,22);
      if(creature?.aquatic)explore.visit(creature);
      return;
    }
    let closest=null,distance=Infinity;
    if(!explore.inside)for(const s of spots){
      if(!inRange(s))continue;
      const y=ground(s.x,s.z);
      const w=s.workshop?1.12:s.guild?.83:.48,d=s.workshop?.74:.48;
      tapBox.min.set(s.x-w,y+.25,s.z-d);
      tapBox.max.set(s.x+w,y+2.15,s.z+d);
      if(!tapRay.ray.intersectBox(tapBox,hit))continue;
      const gap=hit.distanceTo(camera.position);
      if(gap<distance){distance=gap;closest=s}
    }
    // Plant cuttings share the aroma and citrus benches. Tapping a specimen
    // studies it, while E and the gold action still serve the recipe.
    const shared=closest?.id==='aroma'||closest?.id==='citrus';
    const sight=explore.pick(tapRay.ray,Math.min(distance+(shared?2:0),36));
    if(sight&&(!shared||sight.plant)){
      const host=lookup[sight.spot];
      if(sight.market&&training.target()==='trade-retail'&&marketFeature(state.study?.current)&&inRange(marketStop))return interact(marketStop);
      if(sight.patio&&story.target()!=='service')return explore.visit(sight);
      if(host&&inRange(host))return interact(host);
      return inspect(sight);
    }
    if(closest){
      if(destination===closest)reached();else go(null);
      watching=closest;faceBench(closest);interact(closest);
    }
  };
  view.onlostpointercapture=encyclopedia.onlostpointercapture=e=>{
    // Either finger can continue orbiting after a pinch.
    if(pinch?.id===e.pointerId)pinch=null;
    else if(drag?.id===e.pointerId){drag=pinch;pinch=null;save()}
  };
  view.onwheel=e=>{
    if(!overhead||loop.riding()||modal())return;
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    mapZoom(zoom+pixels*.05);
  };
  const pad=$('stick');
  function joy(e){
    if(e.pointerId!==stick)return;
    const b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2;
    const d=Math.max(32,Math.hypot(x,y));
    dx=x/d;dy=-y/d;
    pad.firstElementChild.style.transform='translate('+dx*28+'px,'+(-dy*28)+'px)';
  }
  pad.onpointerdown=e=>{if(shopTrip)pause();if(auto)setAuto(false);stick=e.pointerId;pad.setPointerCapture(stick);joy(e)};
  pad.onpointermove=joy;
  pad.onlostpointercapture=()=>{dx=dy=0;stick=null;pad.firstElementChild.style.transform='';save()};
  const held=a=>Number(keys.has(a));
  const walkSpeed=3.45,guideSpeed=walkSpeed*2;
  function walk(dt){
    if(storeTour.active)return storeTour.step(dt);
    if(shopTrip){
      if(state.reduced||shopTrip.step(dt))finishShopping();
      return;
    }
    if(!auto)return move(dt);
    // Every guided leg shares the same pace. Carry unused time across a
    // waypoint so corners and short stretches do not slow the runner.
    while(auto&&route.length&&dt>0){
      const {x,z}=route[0];
      const slice=Math.min(dt,Math.hypot(x-p.x,z-p.z)/guideSpeed);
      move(slice);
      dt-=slice;
    }
  }
  function move(dt){
    const a=held('d')-held('a')+dx,b=held('w')-held('s')+dy;
    const pan=held('arrowright')-held('arrowleft'),tilt=held('arrowup')-held('arrowdown');
    if(overhead&&held('shift'))panMap(pan*dt*zoom*.55,tilt*dt*zoom*.55);
    else look(pan*dt*1.7,tilt*dt*1.35);
    if(overhead){
      if(panning)panMap(dx*dt*zoom*.55,dy*dt*zoom*.55);
      orbit+=(panning?a-dx:a)*dt;
      const change=panning?b-dy:b;
      if(change)mapZoom(zoom-change*dt*35);
      return;
    }
    if(swim.active){
      swim.move(a,b,dt);flight(dt);
      return;
    }
    let vx=0,vz=0;
    if(auto&&route.length){
      const dest=route[0],x=dest.x-p.x,z=dest.z-p.z,dist=Math.hypot(x,z);
      const speed=Math.min(dt*guideSpeed,dist);
      vx=x/(dist||1)*speed;vz=z/(dist||1)*speed;
      // Movement follows the waypoints independently of the camera. Leave
      // time to look around after releasing an arrow, then ease back toward
      // the path. Use real time for looking, even at double running speed.
      if(pan||tilt||drag?.travel>6)lookHold=1.2;
      if(lookHold>0)lookHold=Math.max(0,lookHold-dt);
      else{
        const aim=route[Math.min(3,route.length-1)];
        const turn=Math.atan2(aim.x-p.x,p.z-aim.z)-p.yaw;
        const angle=Math.atan2(Math.sin(turn),Math.cos(turn));
        p.yaw+=clamp(angle*Math.min(1,dt*12),-dt*3.2,dt*3.2);
        p.pitch+=clamp((-.06-p.pitch)*Math.min(1,dt*10),-dt*2,dt*2);
      }
      if(dist<=speed+.001){route.shift();drawRoute(route)}
    }else if(a||b){
      const d=Math.max(1,Math.hypot(a,b)),v=dt*(held('shift')?6.5:walkSpeed)/d;
      vx=v*(a*Math.cos(p.yaw)+b*Math.sin(p.yaw));vz=v*(a*Math.sin(p.yaw)-b*Math.cos(p.yaw));
    }
    if(!(a||b||auto)){flight(dt);return}
    watching=null;moved=true;$('hint').hidden=true;
    const surface=explore.nav;
    const count=Math.max(1,Math.ceil(Math.hypot(vx,vz)/.12));
    for(let i=0;i<count;i++){
      const x=p.x+vx/count,z=p.z+vz/count;
      if(surface.valid(x,z,p.y)){p.x=x;p.z=z}
      else if(!auto&&!explore.inside&&dt>0&&swim.enter(x,z,vx/dt,vz/dt,jumps?feet-p.y:0)){
        go(null);
        flight(dt*(count-i)/count);
        return;
      }
      else if(surface.valid(x,p.z,p.y))p.x=x;
      else if(surface.valid(p.x,z,p.y))p.z=z;
      p.y=surface.height(p.x,p.z,p.y);
      flight(dt/count);
    }
    step+=Math.hypot(vx,vz)*2.65;
    if(auto&&!route.length){
      const collecting=caseDestination===destination;
      const open=observe===destination;
      setAuto(false);
      // Route to an open patch of pavement, then face the person speaking.
      const speaker={bridge:'Water student',stall:'Stall chef'}[destination.id];
      const focus=speaker?scene.getObjectByName(speaker).position:destination;
      p.yaw=Math.atan2(focus.x-p.x,p.z-focus.z);
      p.pitch=destination.id==='bridge'?-.24:destination.id==='leak'?-.43:destination.id==='cellar'?.12:destination.id==='stall'?-.05:-.34;
      if(training.label(destination)&&!destination.workshop)p.pitch=-.19;
      if(destination.workshop)faceBench(destination);
      watching=inRange(destination)?destination:null;
      reached();
      if(collecting&&watching?.id===story.chef.target())story.chef.collect();
      else if(open&&watching?.workshop)interact();
    }else if(!auto&&destination&&nearest()===destination)reached();
    if(!explore.inside)loadInterior();
  }
  // Pins float over roofs and props. Land on the walkable approach facing each landmark.
  const travel=$('travel');
  const courtLanding={name:lookup.plaza.name,start:{x:0,z:court.z+2.5,yaw:0,pitch:-.17}};
  function arrive(pin){
    if(overhead)travelTo(pin);
  }
  function travelTo({name,start,academy}){
    if(start===spawn)start=arrival();
    const {x,z}=start;
    loadInterior(x,z);
    if(!nav.valid(x,z))return note('The approach to '+name+' is blocked.');
    swim.clear();explore.leave(true);Object.assign(p,start);
    p.y=stableY=nav.height(x,z);
    if(academy)faceBench(academy);
    watching=null;moved=false;step=0;
    go(null);
    if(overhead)toggleVista();
    else save();
    if(!state.quiet){
      note('Arrived at '+name);
      celebrate();
    }
  }
  const startLabel='Starting point';
  const pins=[
    [startLabel,[spawn.x,3.4,spawn.z],spawn],
    ['Source',[-34,12,-54],{x:-28.8,z:-43.8,yaw:-.45,pitch:.24}],
    ['Cask',[-33,15,-6],{x:-30.5,z:7.3,yaw:-.48,pitch:.25}],
    ['Steep',[34,11,-5],{x:34,z:13.3,yaw:-.025,pitch:.105}],
    ['Energy',[62,11,-7],{x:57,z:6.2,yaw:.20,pitch:.18}],
    ['Culture',[30,10,33],{x:29,z:19.5,yaw:3.09,pitch:.17}],
    ['Library',[23,20,-45],{x:23,z:-33.2,yaw:0,pitch:.36}],
    [courtLanding.name,[0,3,court.z],courtLanding.start],
    ['Stall',[-18,5,29],{x:-12.6,z:30.8,yaw:-1.1,pitch:-.05}],
    ['Bridge',[0,3,14],{x:-.15,z:16.4,yaw:.55,pitch:-.14}]
  ].map(([name,anchor,start])=>{
    const btn=document.createElement('button');
    const pin={name,start,btn,point:new T.Vector3(...anchor),edge:name===courtLanding.name?64:name===startLabel?54:37};
    if(start===spawn)btn.className='map-start';
    btn.textContent=name;
    $('pins').append(btn);
    travel.add(new Option(name,name));
    return pin;
  });
  const places=new Map();
  function destinations(label,items){
    const group=document.createElement('optgroup');
    group.label=label;
    for(const {name,start} of items){
      if(places.has(name))continue;
      places.set(name,{name,start});
      group.append(new Option(name,name));
    }
    travel.append(group);
  }
  destinations('Fields and gardens',[
    {name:'Vineyard',start:{x:-57,z:6,yaw:-2.9,pitch:-.16}},
    {name:'Hop yard',start:{x:-57,z:-13,yaw:-1.57,pitch:.04}},
    {name:'Dairy pasture',start:{x:-56,z:-43.2,yaw:-1.57,pitch:-.08}},
    {name:'Botanical garden',start:{x:33,z:-7,yaw:-1.57,pitch:-.29}}
  ]);
  destinations('River stairs',landings.map(s=>({name:s.name,start:bankStart(s)})));
  destinations('Building entrances',explore.doors().map(({name,x,z,outside})=>({
    name,start:{...outside,yaw:Math.atan2(x-outside.x,outside.z-z),pitch:.08}
  })));
  const approaches=[...pins.filter(pin=>pin.start!==spawn),...places.values()];
  boarding(k,pins);k.flush();
  const drawer=guildDrawer(pins,arrive,state);
  const loop=campusLoop(k,pins,arrive,pause,drawer);
  $('trolley').onclick=()=>{
    const stop=!overhead&&explore.station();
    if(stop)explore.visit(stop);
    else if(overhead)loop.open();
  };
  travel.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  travel.onfocus=()=>drawer.close();
  travel.onchange=()=>{
    const pin=pins.find(pin=>pin.name===travel.value)||places.get(travel.value);
    travel.value='';
    if(pin)arrive(pin);
  };
  // Reserve space for the wide centre label first, keeping the original tab order.
  const pinOrder=[...pins].sort((a,b)=>b.edge-a.edge);
  const projected=new T.Vector3();
  function showPins(){
    const shown=[];
    const controls=$('map-zoom').getBoundingClientRect();
    const hud=$('location').getBoundingClientRect(),sheet=$('guild-drawer');
    for(const {btn,point,edge,start} of pinOrder){
      const v=projected.copy(point).project(camera);
      let x=innerWidth*(v.x+1)*.5,y=innerHeight*(1-v.y)*.5;
      // The gate is in the foreground on opening the map. Keep its label
      // just above the controls on short screens and in portrait mode.
      if(start===spawn&&zoom>=100&&centreX===0&&centreZ===court.z){
        if(x>=0&&x<=innerWidth)x=clamp(x,edge+2,innerWidth-edge-2);
        y=Math.min(y,innerHeight*.79);
        if(hud.width&&x>hud.left-edge&&x<hud.right+edge)y=Math.min(y,hud.top-20);
      }
      const inHud=hud.width&&x>hud.left-edge&&x<hud.right+edge&&y>hud.top-14;
      btn.hidden=x-edge<controls.right+6&&x+edge>controls.left-6&&y>controls.top-14&&y<controls.bottom+42||
        v.z>=1||x<edge||x>innerWidth-edge||y<100||y>innerHeight*.79||inHud||
        !sheet.hidden&&x>sheet.offsetLeft-edge&&x<sheet.offsetLeft+sheet.offsetWidth+edge&&y>sheet.offsetTop-12||
        shown.some(([a,b,w])=>Math.abs(x-a)<edge+w&&Math.abs(y-b)<45);
      if(!btn.hidden){shown.push([x,y,edge]);btn.style.left=x+'px';btn.style.top=y+'px'}
    }
  }
  function position(dt){
    if(overhead){
      const d=zoom*Math.cos(pitch);
      camera.position.set(centreX+d*Math.sin(orbit),Math.max(11,zoom*Math.sin(pitch)),centreZ+d*Math.cos(orbit));
      camera.lookAt(centreX,5.6,centreZ);
    }else{
      stableY+=(p.y-stableY)*Math.min(1,dt*11);
      const eyeBase=jumps?(explore.inside?Math.min(feet,p.y+1.2):feet):stableY+(state.reduced?0:.018*Math.sin(step));
      camera.position.set(p.x,swim.active?swim.eye(feet):eyeBase+1.72,p.z);
      camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');
    }
    // Reframe a live bench while the observation notes are open.
    if(training.live()){
      const b=$('walks').getBoundingClientRect();
      const side=innerWidth>760||innerWidth>innerHeight;
      camera.zoom=1;
      let shift=0;
      if(active?.workshop){
        // Keep the product and the operator inside the unobscured viewport.
        // A raised eye gives a view into open tanks without stepping backwards
        // through a second bench. The player's saved eye and yaw stay fixed.
        const x=active.x,z=active.z,y=ground(x,z);
        const width=side?b.left:innerWidth;
        camera.position.y+=.37;
        camera.lookAt(x,y+1.10,z);
        const distance=Math.hypot(x-p.x,z-p.z,y+1.10-camera.position.y);
        const span=2*Math.tan(camera.fov*Math.PI/360)*distance;
        // Project the operator onto the plane of the display. Reserve room
        // for their shoulders without cutting the other end off the table.
        let left=-1.55,right=1.55;
        const actor=operators.get(active);
        if(actor){
          camera.updateMatrixWorld();
          shoulder.set(actor.x,ground(actor.x,actor.z)+1.52,actor.z).applyMatrix4(camera.matrixWorldInverse);
          if(shoulder.z<-.4){
            const scale=distance/-shoulder.z;
            left=clamp((shoulder.x-.43)*scale,-2.85,left);
            right=clamp((shoulder.x+.43)*scale,right,2.85);
          }
        }
        const available=Math.min(width/Math.max(3.65,right-left),(side?innerHeight:b.top)/2.95);
        camera.zoom=clamp(span*available/innerHeight,.34,1);
        const pixels=innerHeight*camera.zoom/span;
        shift=Math.min(0,left*pixels+width/2)+Math.max(0,right*pixels-width/2);
        shift=clamp(shift,-width*.17,width*.17);
      }
      camera.setViewOffset(innerWidth,innerHeight,(side?(innerWidth-b.left)*.5:0)+shift,
        side?0:(innerHeight-b.top)*.5,innerWidth,innerHeight);
    }else if(storeTour.active){
      storeTour.frame(camera);
    }else if($('discovery').open){
      explore.frame(dt);
    }else if(camera.view?.enabled){camera.zoom=1;camera.clearViewOffset()}
    camera.updateMatrixWorld();
    if(overhead)showPins();
  }
  function drawWorld(t,dt){
    // Changing either canvas dimension clears WebGL, even for an identical
    // value. Apply one pending change only in a frame that will draw over it.
    if(view.width!==Math.floor(width*scale)||view.height!==Math.floor(height*scale)){
      renderer.setDrawingBufferSize(width,height,scale);
    }
    const home=!overhead&&!state.film&&explore.home;
    swim.draw(overhead||state.film||loop.riding()||modal()?0:dt);
    trackSun(!overhead&&!home&&!state.film&&!loop.riding()&&!modal());
    if(home){
      explore.windows?.draw(k,renderer,t,dt);
      home.frame(t,dt);
      renderer.render(home.scene,camera);
    }else{
      k.frame(t,dt);
      if(loop.riding())k.trolley.render(renderer);
      else {renderer.render(scene,camera);}
    }
  }
  let last=0,updated=0,lastSave=0;
  function render(now){
    requestAnimationFrame(render);
    if(document.hidden){last=0;resetTiming();return}
    const stopped=modal(),live=training.live()||explore.animating;
    if($('equipment').open){last=now;resetTiming();return}
    if(paused&&stopped&&!dirty&&!live&&!explore.looking){last=now;return}
    paused=stopped;
    const delta=last?Math.min(.5,(now-last)/1000):0;last=now;
    const dt=Math.min(.12,delta);
    // The river camera tracks wildlife on the world clock. Hold the entire
    // shot on Pause, including the subject, its reflections and the camera.
    const still=state.reduced||state.film&&!film.playing;
    if((!stopped||live)&&!still)clock+=delta;
    if(!stopped){
      if(!state.film&&!loop.riding()){
        if(storeTour.active)walk(delta);
        else if(auto)for(let t=delta;auto&&t>0;t-=.08)walk(Math.min(.08,t));
        else walk(dt);
      }
      if(!state.film&&!loop.riding()&&now-updated>220){
        if(moved&&destination&&!auto){plan();moved=false}
        refresh();updated=now;
      }
      if(now-lastSave>1600){save();lastSave=now}
    }
    k.time=clock;
    if(loop.riding())loop.frame(dt);
    if(state.film)film.frame(now);else if(!loop.riding())position(dt);
    const mapView=overhead&&!loop.riding();
    const x=mapView?0:camera.position.x,z=mapView?0:camera.position.z;
    if(Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>24||dirty){
      sun.target.position.set(x,0,z);sun.target.updateMatrixWorld();
      sun.position.set(x-68,k.twilight?34:85,z+35);renderer.shadowMap.needsUpdate=true;
    }
    adapt(now,stopped);
    drawWorld(clock,still?0:dt);dirty=false;
  }
  refresh();position(1);k.time=0;
  sun.target.position.set(p.x,0,p.z);sun.target.updateMatrixWorld();
  sun.position.set(p.x-68,k.twilight?34:85,p.z+35);
  drawWorld(0,0);
  dirty=false;
  if(audioContext)audio.start(audioContext);
  musicOptions();
  requestAnimationFrame(render);
}

// Wait for a choice before creating the world or attaching autosave listeners.
// A cancelled restart and a failed first render must leave the old walk intact.
function entrance(){
  const start=$('start'),resume=$('resume-walk'),confirm=$('new-walk');
  const saved=savedWalk();
  const sound=saved?.sound!==false;
  const quiet=$('entry-quiet');
  quiet.checked=saved?.quiet===true;
  start.disabled=false;
  resume.disabled=!saved;
  $('entry').classList.toggle('returning',!!saved);
  $('entry-note').textContent=saved?.swimming?'Saved swim · Campus river':saved?'Saved walk · '+(saved.room?.name||district(saved.player).split('·').pop().trim()):
    storage?'Your walk saves automatically in this browser.':'Saving is unavailable in this browser.';

  function launch(continuing){
    if(start.disabled)return;
    start.disabled=resume.disabled=quiet.disabled=true;
    // Unlock Web Audio during the tap, before yielding for the loading paint.
    const audioContext=sound?openCampusAudio():null;
    $('entry-note').hidden=true;
    $('loading').hidden=false;
    // Let the loading message paint before the first WebGL frame.
    requestAnimationFrame(()=>setTimeout(()=>{
      state=continuing?saved:fresh();
      if(!continuing&&saved){
        for(const pref of ['quality','reduced','motionChoice','dusk','music','musicVolume','ambientVolume'])if(pref in saved)state[pref]=saved[pref];
      }
      if(!['highland','piano','ambience'].includes(state.music))state.music='highland';
      state.musicVolume=Number.isFinite(state.musicVolume)?clamp(state.musicVolume,0,100):65;
      state.ambientVolume=Number.isFinite(state.ambientVolume)?clamp(state.ambientVolume,0,100):60;
      state.sound=sound;
      // Older saves stored the effective checkbox only. Retain a positive
      // preference and let the system guide other returning players.
      if(typeof state.motionChoice!=='boolean'&&state.motionChoice!=='system'){
        state.motionChoice=state.reduced===true?true:'system';
      }
      state.quiet=quiet.checked;
      document.body.classList.toggle('quiet',state.quiet);
      motionLevel();
      try{
        init(audioContext);
        running=true;
        $('loading').hidden=true;
        $('entry').remove();
        document.body.classList.remove('at-gate');
        view.focus();
        if(continuing)note(state.swimming?'Swim resumed':'Walk resumed · '+(state.room?.name||district(state.player)));
        save();
      }catch(error){
        audioContext?.close().catch(()=>{});
        $('loading').textContent='Could not open the campus. Check that WebGL is enabled and reload to try again.';
        console.error(error);
      }
    },0));
  }
  start.onclick=()=>saved?confirm.showModal():launch(false);
  $('start-over').onclick=()=>launch(false);
  resume.onclick=()=>launch(true);
}
entrance();
