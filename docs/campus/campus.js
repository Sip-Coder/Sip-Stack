import {equipmentAtlas} from './equipment.js';
import {academyWalks} from './walks.js';
import {lines,stageFor,lotNumber,branch} from './production.js';
import {transfers} from './transfers.js';
import {routes,workshops,buildWorkshops,aimForBench} from './workshops.js';
import {welcome} from './welcome.js';
import {compassCourt,lamplight} from './court.js';
import {court,radius,riverside,navigation, ground, spots, spawn, lookup, clamp} from './world.js';
import {makeKit} from './kit.js';
import {gardens} from './gardens.js';
import {planting} from './planting.js';
import {valley} from './valley.js';
import {halls,readingRoom} from './halls.js';
import {quay} from './quay.js';
import {glass,interior} from './glass.js';
import {students} from './students.js';
import {createStory} from './story.js';
import {exhibits} from './exhibits.js';

import {wildlife} from './wildlife.js';
import {pasture} from './pasture.js';
import {market} from './market.js';
import {createFilm} from './cinema.js';
import {soundscape} from './sound.js';

const $=id=>document.getElementById(id), view=$('view');
const key='sip-equip.uni.v1', T=window.THREE;
const arrival=()=>({...spawn,yaw:innerWidth/innerHeight<.7?-.078:spawn.yaw});
const fresh=()=>({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,quality:'auto',player:arrival()});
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
  if(q&&(typeof q!=='object'||Array.isArray(q)||(q.academy&&!Array.isArray(q.academy))))return null;
  if(s&&(!Array.isArray(s.complete)||!s.seen||typeof s.seen!=='object'||
    !Object.values(s.seen).every(Array.isArray)||(s.current&&!Array.isArray(routes[s.current]))))return null;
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
  if(p.x<0&&p.z>40)return 'Sip Studies  ·  Welcome road';
  if(p.x< -24&&p.z>24&&p.z<38)return 'West quay  ·  Merchant row';
  if(p.x>49&&p.z>22)return 'Culture  ·  Soda garden';
  if(radius(p.x,p.z)<court.island)return 'Compass Court  ·  University square';
  if(radius(p.x,p.z)<court.basin)return 'Compass Court  ·  Canal steps';
  if(Math.abs(p.x)<10)return 'Pedestrian crossing';
  if(p.z<-35&&p.x<0)return 'Source  ·  Orchard heights';
  if(p.z<-23&&p.x>0)return p.x<38?'Globe library':'University court';
  if(p.x>18&&p.x<49&&Math.abs(p.z)<16)return 'Steep  ·  Conservatory';
  if(p.x>48)return 'Energy  ·  Garden laboratory';
  if(p.x>0&&p.z>16)return 'Culture  ·  Riverfront';
  if(p.x<-17&&p.z<17)return 'Cask  ·  Vineyard hill';
  return 'Sip Studies  ·  Riverside';
}
function init(){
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
  const nav=navigation(), k=makeKit(scene,camera,state,nav), p=state.player;
  const resume=()=>{dirty=true;view.focus();refresh()};
  const story=createStory({state,save,go,close:resume,course:id=>training.detail(id)});
  let observe=null;
  const equip=equipmentAtlas({state,save,pause,resume,advance:()=>training.advance(),walk:(id,stop)=>training.visit(id,stop)});
  const training=academyWalks({state,save,pause,resume,equip,travel:(id,openOnArrival)=>{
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
  let drag=null,stick=null,dx=0,dy=0,step=0,active=null,extra=false;
  let scale=1,minScale=1,maxScale=1,clock=0,dirty=true,paused=false,stableY=0;
  const keys=new Set();
  let frames=0,bench=0,fast=0;
  function quality(){
    const light=state.quality==='light',high=state.quality==='high';
    const pixels=innerWidth*innerHeight;
    const cap=high?5_900_000:light?610_000:2_580_000;
    maxScale=Math.min(high?3:light?.86:2,devicePixelRatio,Math.sqrt(cap/pixels));
    minScale=Math.min(maxScale,innerWidth<800?1.25:1,Math.sqrt(1_450_000/pixels));
    scale=maxScale;
    bench=frames=fast=0;
    renderer.shadowMap.enabled=!light;
    const res=Math.min(renderer.capabilities.maxTextureSize,high?4096:2048);
    if(shadow.mapSize.x!==res){
      shadow.mapSize.setScalar(res);shadow.map?.dispose();shadow.map=null;
    }
    lighting(state.dusk);
    resize();
  }
  function resize(){
    camera.aspect=innerWidth/innerHeight;
    camera.fov=60+clamp((1.2-camera.aspect)*22,0,17);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false);
    renderer.shadowMap.needsUpdate=true;dirty=true;
  }
  function lighting(dusk){
    k.twilight=!!dusk;
    sun.color.set(dusk?0x99bdff:0xffe1ad);
    sun.intensity=dusk?.63:state.quality==='light'?1.8:2.3;
    bounce.color.set(dusk?0x91b6ed:0xe4eeff);
    bounce.groundColor.set(dusk?0x987fa1:0xffcb9e);
    bounce.intensity=dusk?.48:1.59;
    scene.fog.color.set(dusk?0x153264:0xffe4bc);
    scene.fog.density=dusk?.0069:.0063;
    dirty=true;
  }
  quality();
  window.addEventListener('resize',quality);
  k.workers=[];
  const lamps=lamplight(k);
  valley(k);halls(k);quay(k);glass(k);exhibits(k);
  pasture(k);market(k);wildlife(k);
  const audio=soundscape(k);
  $('sound').onclick=()=>{
    $('sound').setAttribute('aria-pressed',String(audio.toggle()));
    if(!state.film)view.focus();
  };
  compassCourt(k);welcome(k);
  buildWorkshops(k);
  const garden=gardens(k);planting(k,garden);
  students(k);aimForBench(k);transfers(k,lines);k.flush();lamps.finish();
  let reading=false;
  function loadInterior(x=p.x,z=p.z){
    if(!reading&&Math.hypot(x-23,z+46)<25){
      reading=true;readingRoom(k);k.flush();lamps.register();renderer.shadowMap.needsUpdate=true;
    }
    if(extra || Math.hypot(x-34,z)>29)return;
    extra=true;interior(k);k.flush();lamps.register();renderer.shadowMap.needsUpdate=true;
  }
  if(!nav.valid(p.x,p.z)) Object.assign(p,arrival());
  p.y=stableY=nav.height(p.x,p.z);
  loadInterior();
  const marks=new T.InstancedMesh(new T.RingGeometry(.082,.155,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffd563,side:T.DoubleSide}),300);
  marks.count=0;marks.frustumCulled=false;scene.add(marks);
  function drawRoute(){
    marks.count=Math.min(route.length,300);
    for(let i=0;i<marks.count;i++){
      const {x,y,z}=route[i];
      marks.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y+.105,z));
    }
    marks.instanceMatrix.needsUpdate=true;
  }
  function plan(){
    route=destination?nav.route(p,destination):[];
    drawRoute();
  }
  let watching=null;
  function go(id){
    observe=null;
    if(id)watching=null;
    destination=lookup[id]||null;auto=false;
    plan();refresh();view.focus();
  }
  function setAuto(on){
    if(!on)observe=null;
    if(on){if(overhead)toggleVista();plan()}
    auto=on&&route.length>0;
    $('follow').textContent=auto?'Pause walk':'Follow path';
    view.focus();
  }
  function inRange(s){
    return Math.abs(ground(s.x,s.z)-p.y)<2.07 && Math.hypot(s.x-p.x,s.z-p.z)<(s.id==='stall'||s.id==='welcome'?5:3.48);
  }
  function nearest(){
    if(watching&&inRange(watching))return watching;
    let best=null, dist=100;
    for(const s of spots){
      if(!inRange(s))continue;
      const d=Math.hypot(s.x-p.x,s.z-p.z);
      if(d<dist){best=s;dist=d}
    }
    return best;
  }
  function refresh(){
    const near=nearest();
    active=overhead?null:near;
    const target=training.target()||story.target();
    $('place').textContent=overhead?'The valley':active?.id==='welcome'?'Welcome to Uni':!state.quest.accepted&&active?.id==='stall'&&!destination?'The Cloudy Current':
      active?active.name+(active.guild?' Academy':''):destination?.name||lookup[target]?.name||'Campus walk';
    $('district').textContent=overhead?'Sip Equip  ·  Five guilds':district(p);
    $('goal').textContent=overhead?'Drag to orbit · Select a landmark for directions':destination?
       destination.name+' · '+Math.ceil(Math.hypot(p.x-destination.x,p.z-destination.z))+' m':training.objective()||story.objective();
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
    const command=!destination&&target==='check'?'Finish field check':'Show walking directions';
    $('directions').title=command;$('directions').setAttribute('aria-label',command);
    $('directions').hidden=overhead||!(destination||target);
    $('directions').setAttribute('aria-pressed',String(!!destination));
    $('course').hidden=!destination||overhead;
    $('interact').disabled=!overhead&&!active;
    $('interact').querySelector('span').textContent=overhead?'Return to walk':!active?'Interact':active.guild?'Inspect '+active.name:training.label(active)||
      ({plaza:'Choose a guild',stall:'Talk to chef',bridge:'Talk to student',cellar:'Study the crest',library:'Read the plan',service:'Make a spritz',lab:'Read labels',aroma:'Compare aromas',leak:'Inspect pipe',citrus:'Pick citrus'})[active.id];
    $('follow').textContent=auto?'Pause walk':'Follow path';
  }
  function resetInput(){
    keys.clear();dx=dy=0;stick=drag=null;
    $('stick').firstElementChild.style.transform='';
  }
  function pause(){resetInput();setAuto(false);save()}
  function interact(){
    if(overhead)return toggleVista();
    active=nearest();
    if(!active)return;
    if(destination===active)go(null);
    pause();
    if(active.workshop)faceBench(active);
    if(training.label(active))training.interact(active);
    else {
      if(!active.guild)training.clear();
      story.interact(active.id);
    }
  }
  let orbit=-.42, pitch=.64, zoom=camera.aspect<.8?107:72;
  function toggleVista(){
    pause();overhead=!overhead;
    $('vista').setAttribute('aria-pressed',String(overhead));
    $('pins').hidden=!overhead;dirty=true;
    refresh();view.focus();
  }
  function journal(){pause();story.journal()}
  function settings(){
    pause();
    $('saved').textContent=storage?'Progress saves automatically in this browser.':'Local storage is unavailable in this browser.';
    $('dusk').checked=!!state.dusk;
    $('motion').checked=state.reduced;$('quality').value=state.quality;
    $('reset').textContent='Reset progress';$('settings').showModal();
  }
  $('settings').onclose=()=>view.focus();
  $('quality').onchange=e=>{state.quality=e.target.value;quality();save()};
  $('dusk').onchange=e=>{state.dusk=e.target.checked;lighting(state.dusk);save()};
  $('motion').onchange=e=>{state.reduced=e.target.checked;save()};
  $('rescue').onclick=()=>{
    watching=null;Object.assign(p,riverside);p.y=stableY=nav.height(p.x,p.z);
    overhead=false;$('pins').hidden=true;$('vista').setAttribute('aria-pressed','false');
    go(null);save();note('Back at the riverside stall. Your journal is safe.');
  };
  $('reset').onclick=e=>{
    if(e.target.textContent!=='Confirm reset'){e.target.textContent='Confirm reset';return}
    const {quality:level,reduced,dusk}=state;
    Object.keys(state).forEach(prop=>delete state[prop]);
    watching=null;Object.assign(p,arrival(),{y:nav.height(spawn.x,spawn.z)});
    Object.assign(state,{player:p,quality:level,reduced,dusk});stableY=p.y;
    story.target();
    overhead=false;$('pins').hidden=true;$('vista').setAttribute('aria-pressed','false');go(null);
    $('settings').close();save();note('New walk from the university gate.');
  };
  $('options').onclick=settings;$('journal').onclick=journal;$('vista').onclick=toggleVista;
  $('academies').onclick=()=>{
    if(overhead)toggleVista();
    training.open();
  };
  $('directions').onclick=()=>{
    const id=destination?null:training.target()||story.target();
    if(id==='check')training.finish();else go(id);
  };
  const follow=$('follow');
  // A deliberate pause keeps the guided lesson queued. Steering cancels it.
  follow.onclick=()=>{
    const resumeAt=observe;
    setAuto(!auto);
    observe=resumeAt;
  };
  // A browser can suppress the click immediately after a thumbstick drag.
  // Handle an actual tap release once, leaving keyboard and mouse intact.
  follow.addEventListener('touchend',event=>{
    if(!event.cancelable)return;
    event.preventDefault();
    const touch=event.changedTouches[0];
    if(document.elementFromPoint(touch.clientX,touch.clientY)===follow)follow.click();
  },{passive:false});
  $('cancel').onclick=()=>go(null);
  $('interact').onclick=interact;
  const film=createFilm(k,{
    walk(){lighting(state.dusk);resize();view.focus();refresh()},
    lighting,prepare:loadInterior
  });
  $('cinema').onclick=()=>{
    if(overhead)toggleVista();
    pause();film.open();
  };
  const modal=()=>$('equipment').open||$('walks').open||story.isOpen()||$('settings').open;
  window.addEventListener('keydown',e=>{
    if(!running||modal()||e.altKey||e.ctrlKey||e.metaKey)return;
    const a=e.key.toLowerCase();
    if(a==='tab')return;
    if(state.film){
      if(e.target!==$('seek')||a==='escape'||a==='f'){
        film.key(a);
        if(a.startsWith('arrow')||a===' ')e.preventDefault();
      }
      return;
    }
    if(!e.repeat){
      if(a==='f')$('cinema').click();
      if(a==='e')interact();
      if(a==='j')journal();
      if(a==='g')$('academies').click();
      if(a==='i'){if(overhead)toggleVista();equip()}
      if(a==='v')toggleVista();
      if(a==='h')settings();
      if(a==='escape'){if(overhead)toggleVista();else if(destination)go(null);else settings()}
    }
    if(/^[wasd]$|^arrow|^shift/.test(a)){
      keys.add(a);if(auto)setAuto(false);e.preventDefault();
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>{resetInput();save()});
  document.addEventListener('visibilitychange',()=>{resetInput();save()});
  window.addEventListener('pagehide',save);
  function look(a,b){
    if(overhead){orbit+=a;pitch=clamp(pitch+b,.18,1.43)}
    else {p.yaw+=a;p.pitch=clamp(p.pitch+b,-1.25,1.18)}
  }
  view.onpointerdown=e=>{
    if(drag)return;
    if(auto)setAuto(false);
    view.focus();view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0};
  };
  view.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    drag.travel+=Math.hypot(drag.x-e.clientX,drag.y-e.clientY);
    const rate=2.2/Math.max(430,Math.min(innerWidth,innerHeight));
    look((drag.x-e.clientX)*rate,(e.clientY-drag.y)*rate);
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
  view.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id||drag.travel>6||overhead||modal()||state.film||e.button!==0)return;
    const b=view.getBoundingClientRect();
    tapRay.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
    let closest=null,distance=Infinity;
    for(const s of workshops){
      if(!inRange(s))continue;
      const y=ground(s.x,s.z);
      tapBox.min.set(s.x-1.12,y+.25,s.z-.74);
      tapBox.max.set(s.x+1.12,y+2.15,s.z+.74);
      if(!tapRay.ray.intersectBox(tapBox,hit))continue;
      const d=hit.distanceTo(camera.position);
      if(d<distance){distance=d;closest=s}
    }
    if(closest){
      go(null);watching=closest;faceBench(closest);interact();
    }
  };
  view.onlostpointercapture=()=>{drag=null;save()};
  view.onwheel=e=>{if(overhead)zoom=clamp(zoom+e.deltaY*.05,55,164)};
  const pad=$('stick');
  function joy(e){
    if(e.pointerId!==stick)return;
    const b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2;
    const d=Math.max(32,Math.hypot(x,y));
    dx=x/d;dy=-y/d;
    pad.firstElementChild.style.transform='translate('+dx*28+'px,'+(-dy*28)+'px)';
  }
  pad.onpointerdown=e=>{if(auto)setAuto(false);stick=e.pointerId;pad.setPointerCapture(stick);joy(e)};
  pad.onpointermove=joy;
  pad.onlostpointercapture=()=>{dx=dy=0;stick=null;pad.firstElementChild.style.transform='';save()};
  const held=a=>Number(keys.has(a));
  function walk(dt){
    const a=held('d')-held('a')+dx,b=held('w')-held('s')+dy;
    look((held('arrowright')-held('arrowleft'))*dt*1.7,(held('arrowup')-held('arrowdown'))*dt*1.35);
    if(overhead){
      orbit+=a*dt;zoom=clamp(zoom-b*dt*35,55,164);
      return;
    }
    let vx=0,vz=0;
    if(auto&&route.length){
      const dest=route[0],x=dest.x-p.x,z=dest.z-p.z,dist=Math.hypot(x,z);
      const speed=Math.min(dt*3.45,dist);
      vx=x/(dist||1)*speed;vz=z/(dist||1)*speed;
      const aim=route[Math.min(3,route.length-1)];
      const turn=Math.atan2(aim.x-p.x,p.z-aim.z)-p.yaw;
      p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6);
      p.pitch+=(-.06-p.pitch)*Math.min(1,dt*5);
      if(dist<=speed+.001){route.shift();drawRoute()}
    }else if(a||b){
      const d=Math.max(1,Math.hypot(a,b)),v=dt*(held('shift')?6.5:3.45)/d;
      vx=v*(a*Math.cos(p.yaw)+b*Math.sin(p.yaw));vz=v*(a*Math.sin(p.yaw)-b*Math.cos(p.yaw));
    }
    if(!(a||b||auto))return;
    watching=null;moved=true;$('hint').hidden=true;
    const count=Math.max(1,Math.ceil(Math.hypot(vx,vz)/.12));
    for(let i=0;i<count;i++){
      const x=p.x+vx/count,z=p.z+vz/count;
      if(nav.valid(x,z,p.y)){p.x=x;p.z=z}
      else if(nav.valid(x,p.z,p.y))p.x=x;
      else if(nav.valid(p.x,z,p.y))p.z=z;
      p.y=nav.height(p.x,p.z,p.y);
    }
    step+=Math.hypot(vx,vz)*2.65;
    if(auto&&!route.length){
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
      note(destination.name);go(null);
      if(open&&watching?.workshop)interact();
    }else if(!auto&&destination&&nearest()===destination)go(null);
    loadInterior();
  }
  const pins=[
    ['water','Source',-34,12,-54],['cellar','Cask',-33,15,-6],
    ['leak','Steep',34,11,-5],['lab','Energy',62,11,-7],
    ['service','Culture',30,10,33],['library','Library',23,20,-45],
    ['plaza','Compass Court',0,3,court.z],['stall','Stall',-18,5,29],['bridge','Bridge',0,3,14]
  ].map(([id,name,x,y,z])=>{
    const btn=document.createElement('button');
    btn.textContent=name;
    btn.onclick=()=>{toggleVista();go(id)};
    $('pins').append(btn);
    return {btn,point:new T.Vector3(x,y,z)};
  });
  const projected=new T.Vector3();
  function showPins(){
    const shown=[];
    for(const {btn,point} of pins){
      const v=projected.copy(point).project(camera),x=innerWidth*(v.x+1)*.5,y=innerHeight*(1-v.y)*.5;
      btn.hidden=v.z>=1||x<32||x>innerWidth-32||y<100||y>innerHeight*.79||shown.some(([a,b])=>Math.abs(x-a)<72&&Math.abs(y-b)<37);
      if(!btn.hidden){shown.push([x,y]);btn.style.left=x+'px';btn.style.top=y+'px'}
    }
  }
  function position(dt){
    if(overhead){
      const d=zoom*Math.cos(pitch);
      camera.position.set(d*Math.sin(orbit),zoom*Math.sin(pitch),d*Math.cos(orbit)+court.z);
      camera.lookAt(0,5.6,court.z);
    }else{
      stableY+=(p.y-stableY)*Math.min(1,dt*11);
      camera.position.set(p.x,stableY+1.72+(state.reduced?0:.018*Math.sin(step)),p.z);
      camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');
    }
    // Reframe a live bench while the observation notes are open.
    if(training.live()){
      const b=$('walks').getBoundingClientRect();
      const side=innerWidth>760||innerWidth>innerHeight;
      camera.zoom=1;
      if(active?.workshop){
        // Keep the product and the operator inside the unobscured viewport.
        // A raised eye gives a view into open tanks without stepping backwards
        // through a second bench. The player's saved eye and yaw stay fixed.
        const x=active.x,z=active.z,y=ground(x,z);
        const available=Math.min((side?b.left:innerWidth)/3.65,(side?innerHeight:b.top)/2.95);
        camera.position.y+=.37;
        camera.lookAt(x,y+1.10,z);
        const distance=Math.hypot(x-p.x,z-p.z,y+1.10-camera.position.y);
        const span=2*Math.tan(camera.fov*Math.PI/360)*distance;
        camera.zoom=clamp(span*available/innerHeight,.39,1);
      }
      camera.setViewOffset(innerWidth,innerHeight,side?(innerWidth-b.left)*.5:0,
        side?0:(innerHeight-b.top)*.5,innerWidth,innerHeight);
    }else if(camera.view?.enabled){camera.zoom=1;camera.clearViewOffset()}
    camera.updateMatrixWorld();
    if(overhead)showPins();
  }
  let last=0,updated=0,lastSave=0;
  function render(now){
    requestAnimationFrame(render);
    if(document.hidden){last=0;return}
    const stopped=modal();
    if($('equipment').open){last=now;return}
    if(paused&&stopped&&!dirty&&!training.live()){last=now;return}
    paused=stopped;
    const delta=last?Math.min(.5,(now-last)/1000):0;last=now;
    const dt=Math.min(.12,delta);
    if((!stopped||training.live())&&!state.reduced)clock+=delta;
    if(!stopped){
      if(!state.film){
        if(auto)for(let t=delta;t>0;t-=.08)walk(Math.min(.08,t));
        else walk(dt);
      }
      if(!state.film&&now-updated>220){
        if(moved&&destination&&!auto){plan();moved=false}
        refresh();updated=now;
      }
      if(now-lastSave>1600){save();lastSave=now}
    }
    k.time=clock;
    if(state.film)film.frame(now);else position(dt);
    k.frame(clock,state.reduced?0:dt);
    const x=overhead?0:camera.position.x,z=overhead?0:camera.position.z;
    if(Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>24||dirty){
      sun.target.position.set(x,0,z);sun.target.updateMatrixWorld();
      sun.position.set(x-68,k.twilight?34:85,z+35);renderer.shadowMap.needsUpdate=true;
    }
    renderer.render(scene,camera);dirty=false;
    if(++frames===12){
      if(state.quality==='auto'&&bench){
        const elapsed=now-bench;
        fast=elapsed<295?fast+1:0;
        if(elapsed>620&&scale>minScale){
          scale=Math.max(minScale,scale*.82);resize();
        }else if(fast>=6&&scale<maxScale){
          scale=Math.min(maxScale,scale*1.1);fast=0;resize();
        }
      }
      bench=now;frames=0;
    }
  }
  refresh();position(1);k.time=0;k.frame(0,0);
  sun.target.position.set(p.x,0,p.z);sun.target.updateMatrixWorld();
  sun.position.set(p.x-68,k.twilight?34:85,p.z+35);
  renderer.render(scene,camera);
  dirty=false;
  requestAnimationFrame(render);
}

// Wait for a choice before creating the world or attaching autosave listeners.
// A cancelled restart and a failed first render must leave the old walk intact.
function entrance(){
  const start=$('start'),resume=$('resume-walk'),confirm=$('new-walk');
  const saved=savedWalk();
  start.disabled=false;
  resume.disabled=!saved;
  $('entry').classList.toggle('returning',!!saved);
  $('entry-note').textContent=saved?'Saved walk · '+district(saved.player).split('·').pop().trim():
    storage?'Your walk saves automatically in this browser.':'Saving is unavailable in this browser.';

  function launch(continuing){
    if(start.disabled)return;
    start.disabled=resume.disabled=true;
    $('entry-note').hidden=true;
    $('loading').hidden=false;
    // Let the loading message paint before the first WebGL frame.
    requestAnimationFrame(()=>setTimeout(()=>{
      state=continuing?saved:fresh();
      if(!continuing&&saved){
        for(const pref of ['quality','reduced','dusk'])if(pref in saved)state[pref]=saved[pref];
      }
      try{
        init();
        running=true;
        $('loading').hidden=true;
        $('entry').remove();
        document.body.classList.remove('at-gate');
        view.focus();
        if(continuing)note('Walk resumed · '+district(state.player));
        save();
      }catch(error){
        $('loading').textContent='Could not open the campus. Check that WebGL is enabled and reload to try again.';
        console.error(error);
      }
    },0));
  }
  start.onclick=()=>saved?confirm.showModal():launch(false);
  confirm.onclose=()=>{if(confirm.returnValue==='restart')launch(false)};
  resume.onclick=()=>launch(true);
}
entrance();
