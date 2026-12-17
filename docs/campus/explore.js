import {fieldView} from './field-view.js';
import {compareLabels} from './shop-labels.js';
import {bottleShop} from './bottle-shop.js';
import {roomReading} from './machine-reading.js';
import {plantPhoto} from './plant-photos.js';
import {herbarium} from './botany.js';
import {cellarGate} from './boarding.js';
import {makeKit} from './kit.js';
import {buildInterior} from './interiors.js?v=river1';

// Rooms have independent coordinates. Their stairs supply a continuous floor
// and their furniture blocks only the storey on which it stands.
function roomSurface(){
  const walls=[],floors=[],storeyHeight=4.5;
  function block(x,z,w,d,low=-Infinity,high=Infinity){
    walls.push({x,z,w:w/2+.28,d:d/2+.28,low,high});
  }
  function height(x,z,prev){
    for(const floor of floors){
      const y=floor(x,z,prev);
      if(y!=null)return y;
    }
    return NaN;
  }
  function valid(x,z,prev){
    const y=height(x,z,prev);
    return Number.isFinite(y)&&Math.abs(y)<=storeyHeight&&(prev==null||Math.abs(y-prev)<=.53)&&
      !walls.some(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.d&&y+.23<b.high&&y+1.6>b.low);
  }
  return {block,floor:fn=>floors.push(fn),height,valid,storeyHeight};
}

// Only the visited house occupies GPU memory. Its kit owns its geometries,
// materials and painted textures. None are shared with the outdoor scene.
function release(scene){
  const resources=new Set();
  scene.traverse(obj=>{
    if(!obj.isMesh)return;
    if(obj.isInstancedMesh)resources.add(obj);
    resources.add(obj.geometry);
    for(const m of [obj.material].flat()){
      resources.add(m);
      if(m.map)resources.add(m.map);
    }
  });
  for(const res of resources)res.dispose();
  scene.clear();
}

export function exploration(k,nav,{pause,changed,save,board,district,redraw}){
  const {THREE:T,camera,state}=k, p=state.player;
  const $=id=>document.getElementById(id);
  const dialog=$('discovery'), outdoors=[], bounds=new T.Box3(),point=new T.Vector3();
  k.discover=entry=>outdoors.push(entry);
  let room=null,specimen=null;
  const look=fieldView(dialog,camera);
  const labels=$('shop-labels');
  labels.ontoggle=()=>{
    if(!dialog.open||labels.hidden)return;
    if(labels.open)labels.scrollIntoView({block:'start'});
    else dialog.scrollTop=0;
    redraw();
  };
  const all=()=>room?.items||outdoors;
  const level=()=>room?.level(p.x,p.y,p.z);
  const doors=()=>outdoors.filter(e=>e.enter&&!e.facade);
  function enter(door,saved){
    const scene=new T.Scene(), surface=roomSurface(), items=[];
    const home=makeKit(scene,camera,state,surface);
    home.discover=entry=>items.push(entry);
    const shop=door.enter==='shop';
    const light=new T.DirectionalLight(shop?0xfffaf0:0xffedcd,shop?1.32:1.65);
    light.position.set(-6,9,5);
    scene.add(light,shop?new T.HemisphereLight(0xf5f9ff,0xe5ded1,2.08):new T.HemisphereLight(0xfff3dc,0xeac5a8,1.9));
    scene.background=new T.Color(0x30291e);
    const layout=shop?bottleShop(home):buildInterior(home,door.enter);
    if(!shop)cellarGate(home,door.enter);
    home.flush();
    room={...layout,items,scene,kit:home,nav:surface,door};
    state.room={id:door.enter,outside:door.outside,name:door.name};
    if(!saved||!Number.isFinite(p.y)||!surface.valid(p.x,p.z,p.y))Object.assign(p,door.market?layout.marketSpawn:door.upper?layout.upperSpawn:layout.spawn);
    p.y=surface.height(p.x,p.z,p.y);
    if(!saved)changed();
  }
  function restore(){
    const remembered=state.room;
    if(!remembered)return;
    const choices=doors().filter(e=>e.enter===remembered.id);
    const door=choices.find(e=>e.outside.x===remembered.outside?.x&&e.outside.z===remembered.outside?.z)||choices[0];
    if(door)enter(door,true);
    else{delete state.room;Object.assign(p,{x:0,z:-4.75,yaw:0,pitch:0})}
  }
  function leave(silent=false,exit=room?.door){
    if(!room)return;
    const {scene}=room;
    room.windows?.dispose();
    room.dispose?.();
    release(scene);
    room=null;
    delete state.room;
    Object.assign(p,exit.outside);
    p.y=nav.height(p.x,p.z);
    if(!silent)changed();
  }
  // A double-sided fixture carries two unrelated lessons. Only the shelf
  // facing the current aisle is within reach, even at a rack's corner.
  function facing(s){
    if(room?.guide&&s.front)return (p.z-s.z)*s.front> -s.d/2;
    if(!s.shelf)return true;
    const {cold,yaw}=s.shelf;
    const front=cold?p.z-s.z:(p.x-s.x)*Math.sin(yaw);
    return front>0&&front<4.4;
  }
  // A probe uses the actual depth along the ray. Small plants and tools
  // take precedence over the surrounding bed, shelf or building envelope.
  function pick(ray,max=36){
    let result=null,best=max,river=null,animal=null,bestAim=Infinity;
    for(const s of all()){
      if(s.hidden||!facing(s))continue;
      bounds.min.set(s.x-s.w/2,s.y-s.h/2,s.z-s.d/2);
      bounds.max.set(s.x+s.w/2,s.y+s.h/2,s.z+s.d/2);
      if(!ray.intersectBox(bounds,point))continue;
      const distance=point.distanceTo(ray.origin);
      if(distance>max||(room?.guide||room?.door.enter==='culture')&&distance>5||room&&Math.abs(s.y-p.y-1.6)>3.5)continue;
      if(s.aquatic){
        // A wing's generous touch bounds can cover a fish below it.
        // Prefer the animal nearest the pointer within overlapping boxes.
        point.set(s.x,s.y,s.z);
        const aim=ray.distanceToPoint(point)/Math.max(.3,Math.min(s.w,s.h,s.d))+.035*distance;
        if(aim<bestAim){bestAim=aim;animal=s}
        continue;
      }
      // Adjacent herbs share some leaves. A hit near the centre of a
      // plant should beat a grazing hit on its neighbour's bounding box.
      const offset=s.plant?ray.distanceToPoint(point.set(s.x,s.y,s.z)):0;
      const cost=distance+(s.facade?.48:0)+Math.min(.65,.035*(s.w+s.d+s.h))+Math.min(1.4,offset*2.5);
      // A broad water sample sits above the fish. Only pick that patch
      // when there is no animal or other exhibit under the pointer.
      if(s.name==='River bend'){river=s;continue}
      if(cost<best){result=s;best=cost}
    }
    if(animal&&(!result||state.swimming||best>ray.origin.distanceTo(point.set(animal.x,animal.y,animal.z))-1))return animal;
    return result||river;
  }
  const gaze=new T.Ray();
  function nearby(){
    const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
    // At a staffed fixture the person, surface and paperwork overlap.
    // Prefer what a tap at the centre of the view would actually reach.
    if(room?.guide||room?.door.enter==='culture'){
      const c=Math.cos(p.pitch);
      gaze.origin.set(p.x,p.y+1.72,p.z);
      gaze.direction.set(fx*c,Math.sin(p.pitch),fz*c);
      const aimed=pick(gaze,3.15);
      if(aimed)return aimed;
    }
    let best=Infinity,target=null;
    for(const s of all()){
      if(s.facade||s.person||s.hidden||s.aquatic||!facing(s))continue;
      let dx=s.x-p.x,dz=s.z-p.z;
      const dy=s.y-p.y-1.6;
      // A wall of identical doors is easiest to aim at by looking
      // straight through a pane. Project the heading onto the door line.
      if(s.door){
        if(fz<-.12 && dz/fz<4.4 && Math.abs(dx-fx*dz/fz)<=s.w/2+1e-6)return s;
        continue;
      }
      if(s.shelf){
        // Use the nearest point on a long shelf, not its distant midpoint.
        dx-=Math.max(-s.w*.47,Math.min(s.w*.47,dx));
        dz-=Math.max(-s.d*.47,Math.min(s.d*.47,dz));
      }
      const reach=s.upper?4:3;
      if(Math.abs(dx)>s.w/2+reach||Math.abs(dz)>s.d/2+reach||Math.abs(dy)>s.h/2+2)continue;
      const d=Math.hypot(dx,dz);
      const dot=(dx*fx+dz*fz)/(d||1);
      if(dot<.52||d>Math.min(5,2.7+Math.max(s.w,s.d)/2))continue;
      // At a counter prefer the nearest point in the direction of
      // view over an off-axis staff member at the edge of the screen.
      const aim=room?.guide?10:4;
      const score=d+Math.abs(dy-.5-d*Math.tan(p.pitch))*.45+(1-dot)*aim-(s.enter||s.exit?1.45:0);
      if(score<best){target=s;best=score}
    }
    return target;
  }
  function station(){
    return all().find(s=>s.station&&Math.abs(p.y+1.5-s.y)<1.6&&Math.hypot(p.x-s.x,p.z-s.z)<(room?15:4.25));
  }
  function visit(s){
    pause();
    if(s.exit){
      if(room.door.enter==='culture'){
        return leave(false,doors().find(d=>d.enter==='culture'&&d.market===!!s.market));
      }
      // The two physical lab doors lead to different levels outside.
      // The general return control still retraces the original entrance.
      if(!!s.upper===!!room.door.upper)return leave();
      return leave(false,doors().find(d=>d.enter===room.door.enter&&!!d.upper===!!s.upper));
    }
    if(s.enter)return enter(s);
    if(s.station)return board(s.station);
    s.onVisit?.();
    show(s);
    save();
  }
  function show(s){
    specimen=s;look.reset();
    dialog.querySelector('button[autofocus]').textContent=state.swimming?'Back to swim':'Back to walk';
    $('specimen-name').textContent=s.name;
    const exercise=$('shop-activity');
    exercise.replaceChildren();
    exercise.hidden=!s.activity;
    s.activity?.(exercise,redraw,save);
    const result=$('shop-result');
    result.hidden=!s.shelf;
    if(s.shelf)result.textContent=room.guide.feedback(s.shelf,s.door);
    compareLabels(labels,s.shelf,s.door);
    $('specimen-kind').textContent=s.kind||level()||district(p);
    $('specimen-detail').textContent=s.detail;
    const link=$('specimen-reference'),ref=roomReading[s.model];
    link.hidden=!ref;
    if(ref){
      link.href=ref.url;
      link.textContent=ref.label+' ↗';
    }
    $('specimen-photo').innerHTML=plantPhoto(s.photo||(s.plant?s.name:''));
    $('species').hidden=!s.plant;
    if(s.plant){
      const found=new Set(Array.isArray(state.flora)?state.flora:[]);
      const known=found.has(s.kind);
      found.add(s.kind);state.flora=Array.from(found);
      const total=herbarium.size;
      $('species').textContent=(known?'In your herbarium':'Added to herbarium')+' · '+found.size+' / '+total+' species';
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  // Keep the selected specimen in the clear part of the frame, without
  // turning the walker or saving a different heading on the next visit.
  function frame(dt=0){
    const b=dialog.getBoundingClientRect(),side=innerWidth>=760||innerWidth>innerHeight;
    const s=specimen;
    if(s&&!s.facade&&Math.hypot(s.x-p.x,s.z-p.z)>.2){
      point.set(s.focusX??s.x,s.focusY??s.y,s.z);
      if(s.viewFrom){
        camera.position.fromArray(s.viewFrom);
      }else if(s.door){
        // Keep the selected number and bottom shelf in view even when
        // standing against the glass. The saved walk stays in place.
        camera.position.set(s.x,1.48,s.z+2.1);
      }else if(s.shelf)point.z=Math.max(s.z-2,Math.min(s.z+2,p.z));
      camera.lookAt(point);
      const distance=camera.position.distanceTo(point);
      const span=2*Math.tan(camera.fov*Math.PI/360)*distance;
      const fit=Math.min((side?b.left:innerWidth)/(s.focusWidth??Math.max(s.w,s.d)),
        (side?innerHeight:b.top)/(s.focusHeight??s.h));
      // Keep the category header in frame on narrow displays. Preserve a
      // close view of the labels when the player approaches the shelf.
      const scale=span*fit/innerHeight;
      if(s.viewFrom)camera.zoom=scale;
      else if(s.reserve||s.door)camera.zoom=Math.min(1,Math.max(.39,scale*.78));
      else if(s.shelf)camera.zoom=Math.min(1,Math.max(.75,scale*.98));
      else camera.zoom=Math.min(s.aquatic?3:1,Math.max(.54,scale*.82));
    }
    look.frame(dt);
    camera.setViewOffset(innerWidth,innerHeight,side?(innerWidth-b.left)*.5:0,
      side?0:(innerHeight-b.top)*.5,innerWidth,innerHeight);
  }
  dialog.onclose=()=>{
    // A queued close event may arrive after another study has opened.
    if(dialog.open)return;
    specimen=null;
    $('shop-activity').replaceChildren();
    $('view').focus({preventScroll:true});
  };
  $('outdoors').onclick=()=>{pause();leave()};
  return {all,doors,station,restore,leave,visit,level,nearby,pick,frame,
    get looking(){return dialog.open&&look.moving},
    get animating(){return dialog.open&&!!specimen?.onVisit&&!state.reduced},
    get nav(){return room?.nav||nav},
    get inside(){return room?.door.enter||null},
    get home(){return room?.kit},
    get shop(){return room?.guide},
    get windows(){return room?.windows}
  };
}
