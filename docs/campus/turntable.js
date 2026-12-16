import {refineAssembly} from './atlas-parts.js';
import {lightAssembly} from './atlas-relief.js';
import {buildMachine} from './machines.js';
import {paintContext,paintedTexture} from './surface-texture.js';
import {reflections,finishMachine,contactShadow} from './machine-studio.js?v=relief1';

const TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));

function texture(T,w,h,draw){
  const sheet=document.createElement('canvas');
  sheet.width=w;sheet.height=h;
  draw(paintContext(sheet));
  const map=paintedTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// A turned brass and enamel mount. The engraved divisions are painted once, not
// rendered as hundreds of little meshes when the student turns the machine.
function plinth(T,root,center,y,r){
  const base=new T.Group();
  base.position.set(center.x,y,center.z);
  const deck=texture(T,1024,1024,c=>{
    c.translate(512,512);
    const surface=c.createRadialGradient(-102,-165,5,0,0,519);
    surface.addColorStop(0,'#eee2c7');surface.addColorStop(.76,'#d3bd95');surface.addColorStop(1,'#b4976c');
    c.fillStyle=surface;c.fillRect(-512,-512,1024,1024);
    for(const radius of [443,448,494,501]){
      c.strokeStyle=radius<480?'#88592fa6':'#684322';c.lineWidth=2;
      c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke();
    }
    for(let j=0;j<120;j++){
      const major=j%10===0;
      c.fillStyle=major?'#694522':'#754923';
      c.fillRect(major?-2:-1,455,major?4:2,major?29:j%5===0?22:13);
      if(major){
        c.save();c.translate(0,435);c.rotate(Math.PI/4);
        c.fillRect(-4,-4,8,8);c.restore();
      }
      c.rotate(TAU/120);
    }
    c.drawImage(contactShadow(T,root,center,y,r),-512,-512,1024,1024);
  });
  deck.anisotropy=4;
  const shade=texture(T,128,128,c=>{
    const fade=c.createRadialGradient(64,64,0,64,64,64);
    for(const [t,col] of [[0,'#37200ea6'],[.61,'#492c148f'],[.78,'#42250950'],[1,'#42140700']])
      fade.addColorStop(t,col);
    c.fillStyle=fade;c.fillRect(0,0,128,128);
  });
  const add=(geometry,material,h,horizontal=false)=>{
    const m=new T.Mesh(geometry,material);
    if(horizontal)m.rotation.x=-Math.PI/2;
    m.position.y=h*r;
    base.add(m);
    return m;
  };
  const brass=new T.MeshStandardMaterial({color:0xe2ad60,metalness:.88,roughness:.25});
  const enamel=new T.MeshStandardMaterial({color:0x16493f,metalness:.22,roughness:.32});
  const band=(material,profile)=>add(new T.LatheGeometry(
    profile.map(([x,h])=>new T.Vector2(x*r,h*r)),96),material,0);
  band(enamel,[[.957,-.082],[.98,-.079],[.988,-.071],[.988,-.013]]);
  band(brass,[[.984,-.069],[.996,-.067],[1,-.064],[1,-.059],[.996,-.056],[.984,-.055]]);
  band(brass,[[.984,-.02],[.995,-.019],[1,-.013],[1,-.006],[.996,-.001],[.991,0]]);
  add(new T.CircleGeometry(.991*r,96),new T.MeshStandardMaterial({map:deck,roughness:.74}),0,true).receiveShadow=true;
  function contact(w,h,strength){
    const m=add(new T.PlaneGeometry(w*r,w*r),new T.MeshBasicMaterial({
      map:shade,opacity:strength,transparent:true,depthWrite:false,toneMapped:false
    }),h,true);
    m.renderOrder=-1;
  }
  contact(2.52,-.086,.61);
  contact(2.19,-.083,.91);
  return base;
}

function studio(T,scene,center,span){
  scene.environment=reflections(T);
  const ambient=new T.HemisphereLight(0xf0f7ff,0xa9764b,.35);
  const key=new T.DirectionalLight(0xffeedc,2.26);
  key.position.copy(center).addScaledVector(new T.Vector3(-1.54,2.9,1.91),span);
  key.target.position.copy(center);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,
    near:span,far:6*span});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.00024;
  key.shadow.normalBias=span*.002;
  key.shadow.radius=2;
  const fill=new T.DirectionalLight(0xe1efff,.46);
  fill.position.set(3,1,2);
  const rim=new T.DirectionalLight(0xffe8c2,1.48);
  rim.position.set(1,3,-3);
  scene.add(ambient,key,key.target,fill,rim);
}

// Keep the numbered buttons in the DOM so all three inspection points are
// also usable by keyboard and screen reader. The fine leaders end exactly
// at the projected attachment, even when adjacent buttons need separating.
function annotations(host,parts,select){
  const layer=document.createElement('div');
  layer.className='machine-pins';
  layer.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;isolation:isolate';
  const svg=(name,parent,attributes)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
    parent.append(node);
    return node;
  };
  const leaders=svg('svg',layer,{width:'100%',height:'100%','aria-hidden':'true'});
  leaders.style.cssText='position:absolute;inset:0;pointer-events:none';
  host.append(layer);
  const marks=[];
  parts.forEach((part,i)=>{
    const p=part?.position;
    if(!Array.isArray(p)||p.length<3||!p.slice(0,3).every(Number.isFinite))return;
    const group=svg('g',leaders,{'stroke-linecap':'round'});
    const under=svg('line',group,{stroke:'#fffbec','stroke-width':3});
    const line=svg('line',group,{stroke:'#18473f','stroke-width':1.45});
    const dot=svg('circle',group,{r:3.7,fill:'#1e5649',stroke:'#fff9e8','stroke-width':1.85});
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',`Part ${i+1}, ${part.name}`);
    button.title=part.name;
    button.style.cssText='position:absolute;top:0;left:0;padding:0;margin:0;width:44px;height:44px;min-width:0;min-height:0;display:grid;place-items:center;border-radius:50%;box-shadow:none;background:transparent;border:0;cursor:pointer;pointer-events:auto;touch-action:manipulation';
    const badge=document.createElement('span');
    badge.textContent=i+1;
    badge.style.cssText='display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font:700 14px/1 system-ui,sans-serif;letter-spacing:0;border:2px solid #fff7df;color:#fff9e8;box-shadow:0 2px 6px #3c250a4a;pointer-events:none';
    button.append(badge);layer.append(button);
    button.addEventListener('click',e=>{e.stopPropagation();select(i)});
    button.addEventListener('pointerenter',()=>{badge.style.transform='scale(1.12)'});
    button.addEventListener('pointerleave',()=>{badge.style.transform=''});
    marks.push({i,button,badge,group,under,line,dot,x:0,y:0,px:0,py:0});
  });
  function highlight(index){
    for(const {i,button,badge,line,dot} of marks){
      const active=index===i;
      const ink=active?'#a54820':'#163f37';
      button.setAttribute('aria-pressed',String(active));
      button.style.zIndex=active?'2':'1';
      badge.style.background=ink;
      badge.style.boxShadow=active?'0 0 0 3px #e7ad54,0 3px 8px #3e260956':'0 2px 6px #3c250a4a';
      line.setAttribute('stroke',ink);
      dot.setAttribute('fill',ink);
      dot.setAttribute('r',active?5.2:3.7);
    }
  }
  highlight(0);
  function project(points,camera,w,h){
    const pad=Math.min(25,w/4,h/4),offset=clamp(Math.min(w,h)*.123,33,70);
    for(const m of marks){
      const p=points[m.i].project(camera);
      m.px=(p.x+1)*w*.5;m.py=(1-p.y)*h*.5;
      const dx=m.px-w*.5+(m.i%2?9:-9),dy=m.py-h*.5+(m.i===0?-8:8);
      const d=Math.hypot(dx,dy)||1;
      m.x=clamp(m.px+offset*dx/d,pad,w-pad);
      m.y=clamp(m.py+offset*dy/d,pad,h-pad);
      if(Math.hypot(m.x-m.px,m.y-m.py)<28){
        // Run the leader along the edge instead of covering the part.
        if(m.y===pad||m.y===h-pad)m.x=clamp(m.px+Math.sign(dx||1)*offset,pad,w-pad);
        else m.y=clamp(m.py+Math.sign(dy||1)*offset,pad,h-pad);
      }
    }
    // A side-on view can project two different fittings onto one pixel.
    for(let pass=0;pass<6;pass++){
      let overlap=false;
      for(let a=0;a<marks.length;a++)for(let b=0;b<a;b++){
        const u=marks[a],v=marks[b],dx=u.x-v.x,dy=u.y-v.y;
        const d=Math.hypot(dx,dy);
        if(d>=46)continue;
        overlap=true;
        let vx=d>.01?dx/d:0,vy=d>.01?dy/d:1;
        if(Math.abs(dy)<4&&(u.x===pad||u.x===w-pad)) {vx=0;vy=1}
        const s=(46-d)*.52;
        u.x=clamp(u.x+vx*s,pad,w-pad);v.x=clamp(v.x-vx*s,pad,w-pad);
        u.y=clamp(u.y+vy*s,pad,h-pad);v.y=clamp(v.y-vy*s,pad,h-pad);
      }
      if(!overlap)break;
    }
    // If zoom pushes multiple pins into a corner, some movement in
    // the separation loop may be lost to clamping. Find a free edge slot.
    for(let i=0;i<marks.length;i++){
      const m=marks[i];
      const free=(x,y)=>{
        for(let j=0;j<i;j++)if(Math.hypot(x-marks[j].x,y-marks[j].y)<43)return false;
        return true;
      };
      if(!free(m.x,m.y)){
        let best=Infinity,bx=m.x,by=m.y;
        for(const r of [45,67,90])for(let j=0;j<12;j++){
          const x=clamp(m.x+Math.cos(j*TAU/12)*r,pad,w-pad);
          const y=clamp(m.y+Math.sin(j*TAU/12)*r,pad,h-pad);
          const d=Math.hypot(x-m.x,y-m.y);
          if(d<best&&free(x,y)){best=d;bx=x;by=y}
        }
        m.x=bx;m.y=by;
      }
      const {x,y,px,py,button,dot,under,line}=m;
      if(x===m.lastX&&y===m.lastY&&px===m.lastPX&&py===m.lastPY)continue;
      m.lastX=x;m.lastY=y;m.lastPX=px;m.lastPY=py;
      button.style.transform=`translate(${x-22}px,${y-22}px)`;
      dot.setAttribute('cx',px);dot.setAttribute('cy',py);
      for(const l of [under,line]){
        l.setAttribute('x1',px);l.setAttribute('y1',py);
        l.setAttribute('x2',x);l.setAttribute('y2',y);
      }
    }
  }
  return {marks,project,highlight,hide:value=>{layer.hidden=value},dispose:()=>layer.remove()};
}

export function turntable({canvas,room,index,station=room.tour.stations[index],reduced=false,inPlace=false,onPin,onStatus}){
  const T=window.THREE;
  const parts=station.parts??[];
  const host=canvas.parentElement;
  const originalStyle=canvas.style.cssText;
  const originalTabIndex=canvas.getAttribute('tabindex');
  const originalLabel=canvas.getAttribute('aria-label');
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(31,1,.01,150);
  const model=station.build?station.build():buildMachine(room,index);
  const {root,partRoot=root}=model;
  const releaseParts=refineAssembly(T,model,station);
  const release=finishMachine(T,root,!!station.build);
  scene.add(root);
  // Fit the moving arm, raised press, etc. as well as the parked model.
  // The envelope is local to this station, independent of the building's
  // tour coordinates. Sweeping once also keeps the camera still during play.
  const bounds=new T.Box3(),fitting=[],moving=new Set();
  const box=new T.Box3(),sweeps=new Map();
  for(const phase of [.24,.55,.79,0]){
    model.update(phase,phase*8);
    root.updateMatrixWorld(true);
    root.traverseVisible(o=>{
      if(!o.geometry)return;
      if(o.isMesh){
        o.castShadow=!o.material.transparent;
        o.receiveShadow=true;
      }
      const geometry=o.isInstancedMesh?o:o.geometry;
      if(!geometry.boundingBox||o.isInstancedMesh||o.geometry.attributes.position?.version)
        geometry.computeBoundingBox();
      if(geometry.boundingBox.isEmpty())return;
      box.copy(geometry.boundingBox).applyMatrix4(o.matrixWorld);
      if(!sweeps.has(o))sweeps.set(o,box.clone());
      else{
        if(!sweeps.get(o).equals(box)||o.geometry.attributes.position.version)moving.add(o);
        sweeps.get(o).union(box);
      }
    });
  }
  for(const b of sweeps.values()){
    bounds.union(b);
    for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])
      for(const z of [b.min.z,b.max.z])fitting.push(new T.Vector3(x,y,z));
  }
  sweeps.clear();
  if(bounds.isEmpty())bounds.setFromObject(root);
  const size=bounds.getSize(new T.Vector3());
  const center=bounds.getCenter(new T.Vector3());
  const radius=Math.max(Math.hypot(size.x,size.z)*.542,size.y*.246,.025);
  const seat=bounds.min.y-radius*.0025;
  const span=Math.max(size.y,radius*1.4);
  const base=plinth(T,root,center,seat,radius);
  scene.add(base);
  studio(T,scene,center,span);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  const releaseLight=lightAssembly(T,root,bounds,moving,renderer.capabilities.isWebGL2);
  renderer.localClippingEnabled=true;
  renderer.shadowMap.enabled=true;
  // Orbit and pin navigation move only the camera, never the light.
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.975;
  Object.assign(canvas.style,{position:'absolute',inset:'0',display:'block',width:'100%',height:'100%',
    touchAction:'none',cursor:'grab',
    background:inPlace?'transparent':'radial-gradient(ellipse 77% 72% at 47% 39%, #fffdf4 3%, #f8edd5 64%, #e8d6b8 100%)'});
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',`${station.title} in 3D. Use arrow keys to rotate, plus and minus to zoom, and Home to reset.`);

  const pins=annotations(host,parts,onPin??focus);
  pins.hide(true);
  const points=parts.map(()=>new T.Vector3());
  const pivot=center.clone();
  const target=pivot.clone();
  const rest={yaw:.326,pitch:model.pitch??.248,zoom:1};
  const view={...rest},goal={...rest};
  const look=pivot.clone();
  for(const point of fitting)point.sub(pivot);
  for(let i=0;i<32;i++){
    const a=i*TAU/32;
    fitting.push(new T.Vector3(center.x+radius*Math.sin(a),seat-radius*.084,center.z+radius*Math.cos(a)).sub(pivot));
  }
  for(const {i} of pins.marks){
    const pin=new T.Vector3().fromArray(parts[i].position);
    fitting.push(partRoot.localToWorld(pin).sub(pivot));
  }
  const eye=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
  const offset=new T.Vector3(),framed=new T.Vector3();
  let width=0,height=0,distance=0,prevYaw,prevPitch,resizePending=false;
  function fit(yaw,pitch){
    eye.setFromSphericalCoords(1,Math.PI/2-pitch,yaw);
    right.crossVectors(camera.up,eye).normalize();
    up.crossVectors(eye,right);
    // Each corner gives a minimum viewing distance to keep that corner
    // inside each frustum plane. Centre between the extreme values on
    // each axis, accounting for the plinth being nearer than the top.
    const slope=Math.tan(camera.fov*Math.PI/360);
    const vertical=slope*clamp(1-74/height,.74,.846);
    const horizontal=slope*camera.aspect*clamp(1-64/width,.76,.88);
    let left=-Infinity,r=-Infinity,top=-Infinity,bottom=-Infinity;
    for(const p of fitting){
      const z=p.dot(eye),x=p.dot(right)/horizontal,y=p.dot(up)/vertical;
      left=Math.max(left,z-x);r=Math.max(r,z+x);
      top=Math.max(top,z+y);bottom=Math.max(bottom,z-y);
    }
    distance=Math.max((left+r)*.5,(top+bottom)*.5);
    offset.copy(right).multiplyScalar((r-left)*horizontal*.5)
      .addScaledVector(up,(top-bottom)*vertical*.5);
    prevPitch=pitch;prevYaw=yaw;
  }
  function aim(){
    const {yaw,pitch,zoom}=view;
    if(!distance||yaw!==prevYaw||pitch!==prevPitch)fit(yaw,pitch);
    framed.copy(look).add(offset);
    camera.position.copy(framed).addScaledVector(eye,distance);
    camera.near=Math.max(.001,distance-span*2.25);
    camera.far=distance+span*3;
    camera.zoom=zoom;
    camera.lookAt(framed);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  let phase=0,time=0,playing=false,last=0,frame=0,dirty=true,disposed=false,unavailable=false,ready=false;
  const duration=Math.max(6,(station.demoSteps?.length||3)*2.65);
  function request(){
    if(!disposed&&!unavailable&&!frame&&width&&height)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(disposed||unavailable||!width||!height)return;
    try{
      render(now);
    }catch(error){
      console.error(error);
      suspend('The model could not be drawn. The parts and notes are still available.');
    }
  }
  function render(now){
    const dt=last?clamp((now-last)/1000,0,.08):0;
    last=now;
    if(playing&&dt){
      time+=dt;phase=(phase+dt/duration)%1;
      dirty=true;
    }
    if(dirty){
      model.update(phase,time);
      root.updateMatrixWorld(true);
      renderer.shadowMap.needsUpdate=true;
      dirty=false;
    }
    const step=reduced?1:1-Math.exp(-13*(dt||1/60));
    let moving=false;
    for(const key in goal){
      if(Math.abs(view[key]-goal[key])<.0005)view[key]=goal[key];
      else{view[key]+=(goal[key]-view[key])*step;moving=true}
    }
    if(look.distanceToSquared(target)<span*span*1e-7)look.copy(target);
    else{look.lerp(target,step);moving=true}
    aim();
    for(const {i} of pins.marks){
      partRoot.localToWorld(points[i].fromArray(parts[i].position));
    }
    pins.project(points,camera,width,height);
    if(resizePending){
      resizePending=false;
      const scale=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2100000/(width*height)));
      renderer.setDrawingBufferSize(width,height,scale);
    }
    renderer.render(scene,camera);
    if(!ready&&!renderer.getContext().isContextLost()){
      ready=true;
      pins.hide(false);
      onStatus?.();
    }
    if(playing||moving)request();
    else last=0;
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(w===width&&h===height)return;
    width=w;height=h;distance=0;
    if(!w||!h)return;
    camera.aspect=w/h;
    resizePending=true;
    request();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function focus(i){
    if(disposed)return;
    pins.highlight(i);
    target.copy(pivot);
    if(pins.marks.some(m=>m.i===i)){
      const point=partRoot.localToWorld(new T.Vector3().fromArray(parts[i].position));
      target.lerp(point,.11);
      goal.zoom=1.065;
    }else goal.zoom=1;
    request();
  }
  function home(){
    if(disposed)return;
    target.copy(pivot);
    Object.assign(goal,rest);
    goal.yaw+=TAU*Math.round((view.yaw-goal.yaw)/TAU);
    request();
  }
  function play(value){
    if(disposed)return;
    if(Number.isFinite(value)){
      phase=clamp(value,0,1);
      time=phase*duration;
      dirty=true;
    }else playing=value===true;
    last=0;
    request();
  }

  const touches=new Map(),events=new AbortController();
  function listen(type,handler){
    canvas.addEventListener(type,handler,{signal:events.signal,passive:false});
  }
  function suspend(message){
    unavailable=true;ready=false;last=0;
    cancelAnimationFrame(frame);frame=0;
    touches.clear();canvas.style.cursor='grab';
    pins.hide(true);
    onStatus?.(message);
  }
  // A suspended mobile tab can lose GPU resources even with a paused model.
  // Wait for Three to restore its context, then draw a fresh frame at the
  // same playhead and camera position before showing interactive pins.
  listen('webglcontextlost',event=>{
    event.preventDefault();
    suspend('3D view interrupted. Waiting for graphics to recover…');
    // Retire this context's GPU handles before Three binds fresh ones.
    // The resource objects and CPU data stay on the scene for the redraw.
    releaseLight(); // The relief volume is a shader uniform, outside the mesh maps.
    const stale=new Set([scene.environment]);
    scene.traverse(o=>{
      if(o.geometry)stale.add(o.geometry);
      if(o.isInstancedMesh)stale.add(o);
      if(o.shadow)stale.add(o.shadow);
      const materials=Array.isArray(o.material)?o.material:[o.material];
      for(const m of materials)if(m){
        stale.add(m);
        for(const v of Object.values(m))if(v?.isTexture)stale.add(v);
      }
    });
    for(const item of stale)item.dispose();
  });
  listen('webglcontextrestored',()=>{
    unavailable=false;dirty=true;resizePending=true;
    request();
  });
  function orbit(dx,dy){
    goal.yaw-=dx;
    goal.pitch=clamp(goal.pitch+dy,.035,1.42);
    request();
  }
  function zoom(factor){
    goal.zoom=clamp(goal.zoom*factor,.68,3.45);
    request();
  }
  listen('focus',()=>{
    if(canvas.matches(':focus-visible'))canvas.style.outline='3px solid #ad652c';
    canvas.style.outlineOffset='-4px';
  });
  listen('blur',()=>{canvas.style.outline=''});
  listen('pointerdown',e=>{
    if(unavailable||e.button!==0||!width||!height)return;
    e.preventDefault();
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor='grabbing';
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  });
  listen('pointermove',e=>{
    const finger=touches.get(e.pointerId);
    if(!finger||!width||!height)return;
    const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
    if(touches.size===1){
      const sensitivity=4.4/Math.min(width,height);
      orbit(dx*sensitivity,dy*sensitivity*.7);
      view.yaw=goal.yaw;view.pitch=goal.pitch;
    }else if(touches.size===2){
      const other=[...touches.values()].find(v=>v!==finger);
      const d=Math.hypot(finger.x-other.x,finger.y-other.y);
      if(d>5)zoom(Math.hypot(e.clientX-other.x,e.clientY-other.y)/d);
      view.zoom=goal.zoom;
    }
    finger.x=e.clientX;finger.y=e.clientY;
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(type,e=>{
    touches.delete(e.pointerId);
    if(!touches.size)canvas.style.cursor='grab';
  });
  listen('wheel',e=>{
    e.preventDefault();
    const unit=e.deltaMode===1?16:e.deltaMode===2?height:1;
    zoom(Math.exp(clamp(-e.deltaY*unit*.00155,-.44,.44)));
  });
  listen('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    switch(e.key){
      case 'ArrowRight':orbit(.18,0);break;
      case 'ArrowLeft':orbit(-.18,0);break;
      case 'ArrowUp':orbit(0,.14);break;
      case 'ArrowDown':orbit(0,-.14);break;
      case '+':case '=':zoom(1.18);break;
      case '-':zoom(1/1.18);break;
      case '0':case 'Home':home();break;
      default:return;
    }
    e.preventDefault();e.stopPropagation();
  });

  function dispose(){
    if(disposed)return;
    disposed=true;
    cancelAnimationFrame(frame);observer.disconnect();events.abort();
    for(const id of touches.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    pins.dispose();
    releaseLight();release();releaseParts();model.dispose();
    const resources=new Set([scene.environment]);
    base.traverse(o=>{
      if(!o.isMesh)return;
      resources.add(o.geometry);resources.add(o.material);
      if(o.material.map)resources.add(o.material.map);
    });
    for(const item of resources)item.dispose();
    scene.traverse(o=>o.shadow?.dispose());
    // Painted labels use flipY. WebGL2 requires both flags cleared when
    // the next renderer initializes its 3D textures on a reused canvas.
    const gl=renderer.getContext();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    renderer.dispose();
    // Next/previous mount a fresh canvas. Retire the old GL context
    // once its canvas has actually left the document, allowing reuse.
    queueMicrotask(()=>{if(!canvas.isConnected&&!gl.isContextLost())renderer.forceContextLoss()});
    canvas.style.cssText=originalStyle;
    for(const [name,value] of [['tabindex',originalTabIndex],['aria-label',originalLabel]]){
      if(value===null)canvas.removeAttribute(name);
      else canvas.setAttribute(name,value);
    }
  }
  return {focus,dispose,play,home};
}
