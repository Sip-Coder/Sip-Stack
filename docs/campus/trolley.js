import {makeKit} from './kit.js';
import {tunnels} from './underground.js';
import {tramBridges} from './tram-bridges.js';

// Distances on the plan run clockwise from the north-west tangent.
// Only the two river crossings reach daylight. The longer underground
// approaches give the car room to rise and level out before each arch.
const {PI,cos,sin,hypot,abs}=Math;
const platformY=-6.5,railY=4.8,bank=11.5;

export function alignment(){
  const spans=[],stations=[],crossings=[];
  let x=-98,z=-35,yaw=0,length=0;
  function span(run,curvature=0){
    const x0=x,z0=z,a=yaw;
    const point=s=>{
      const angle=a+s*curvature;
      return {
        x:x0+(curvature?(sin(angle)-sin(a))/curvature:s*cos(a)),
        z:z0+(curvature?(cos(a)-cos(angle))/curvature:s*sin(a)),
        yaw:angle
      };
    };
    spans.push({from:length,to:length+run,point,curvature});
    ({x,z,yaw}=point(run));
    length+=run;
  }
  const bend=()=>span(18*PI/2,1/18);
  const stop=name=>stations.push({name,x,y:platformY,z,yaw,at:length});
  function river(){
    const mid=length+61;
    crossings.push({z,railY,from:mid-bank,to:mid+bank,mid});
    span(61-bank);span(2*bank);span(61-bank);
  }
  span(11);stop('Source');
  span(26);stop('Compass Court');
  river();stop('Library');
  span(37);bend();
  span(11);stop('Energy');
  span(11);bend();
  span(11);stop('Steep');
  span(26);stop('Culture');
  river();stop('Bridge');
  span(26);stop('Stall');
  span(11);bend();
  span(11);stop('Cask');
  span(11);bend();

  // Integrate two parabolic vertical easements and their common slope.
  // Nine metres of level track on either side keep the stations horizontal.
  const extent=52,start=bank+1.5,run=extent-start,ease=11;
  const slope=(railY-platformY)/(run-ease);
  function at(distance){
    const d=(distance%length+length)%length;
    const span=spans.find(s=>d<s.to)||spans[0];
    const p=span.point(d-span.from);
    p.y=platformY;p.pitch=0;
    for(const {mid} of crossings){
      const u=d-mid,s=extent-abs(u);
      if(s<=0)continue;
      if(s>=run){p.y=railY;break}
      p.y=s<ease ? platformY+slope*s*s/(2*ease) :
        s>run-ease ? railY-slope*(run-s)**2/(2*ease) :
        platformY+slope*(s-ease/2);
      p.pitch=-Math.sign(u)*Math.atan(slope*Math.min(1,s/ease,(run-s)/ease));
    }
    return p;
  }
  return {spans,stations,crossings,length,at};
}

// Convert between horizontal chainage, true wheel travel and the service
// clock. The driver coasts more slowly over each river panorama.
function measures({length,at,crossings}){
  const n=Math.ceil(length*4), step=length/n;
  const arc=new Float64Array(n+1),clock=new Float64Array(n+1);
  let prev=at(0);
  for(let i=1;i<=n;i++){
    const d=i*step,p=at(d),ds=hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z);
    const coast=Math.min(1,Math.min(...crossings.map(c=>abs(d-c.mid)))/22);
    arc[i]=arc[i-1]+ds;
    clock[i]=clock[i-1]+ds*(1+.45*(1+cos(PI*coast)));
    prev=p;
  }
  function scale(table){
    const total=table[n];
    function read(d){
      if(d>=length)return total;
      const f=d/step,i=Math.floor(f);
      return table[i]+(f-i)*(table[i+1]-table[i]);
    }
    function locate(v){
      const s=(v+total)%total;
      let a=0,b=n;
      while(b-a>1){
        const mid=(a+b)>>1;
        if(table[mid]<=s)a=mid;else b=mid;
      }
      return step*(a+(s-table[a])/(table[b]-table[a]));
    }
    const between=(from,to)=>(read(to)-read(from)+total)%total;
    return {read,locate,between,total};
  }
  return {arc:scale(arc),clock:scale(clock)};
}

// The same rail profile runs over both bridges and through every vault.
function track(k,line,gauge,crossing){
  for(const span of line.spans){
    const bridge=line.crossings.find(c=>abs(span.from-c.from)<.00001);
    if(bridge!==crossing)continue;
    const d=span.to-span.from,count=Math.ceil(d/.64);
    for(let j=0;j<count;j++){
      const a=span.from+d*j/count,b=span.from+d*(j+1)/count;
      const p=line.at(a),q=line.at(b),m=line.at((a+b)/2);
      const w=hypot(q.x-p.x,q.y-p.y,q.z-p.z);
      function section(z,h,width,height,depth,color){
        k.box(m.x-sin(m.yaw)*z,m.y+h,m.z+cos(m.yaw)*z,width,height,depth,color,-m.yaw,0,m.pitch);
      }
      section(0,-.32,w+.084,.12,3.16,0x604f43);
      section(0,-.193,.207,.135,2.33,0x92613f);
      for(const side of [-1,1]){
        const rail=w*(1-side*gauge*span.curvature)+.021;
        section(side*gauge,-.075,rail,.099,.119,0x334247);
        section(side*gauge,-.012,rail,.027,.151,0xd5c8a4);
      }
    }
  }
}

// Reuse the same bridge geometry from the bank and the driver's cab.
// A short blind recess on the walking map hides the downward approach.
function buildBridge(k,line,gauge,c){
  const T=k.THREE,group=new T.Group();
  group.name='Campus Loop · river bridge';
  k.scene.add(group);
  const surface=makeKit(group,k.camera,k.state,{discover:k.discover});
  const {caps,ceiling}=tramBridges(surface,[c]);
  const backing=makeKit(caps,k.camera,k.state,{});
  for(const side of [-1,1]){
    const x=side*12.69;
    backing.box(x,railY-.32,c.z,2.38,.12,3.16,0x604f43);
    for(let j=-1;j<=1;j++)backing.box(x+j*.635,railY-.193,c.z,.207,.135,2.33,0x92613f);
    for(const sign of [-1,1])backing.box(x,railY-.062,c.z+sign*gauge,2.38,.125,.151,0x877b64);
  }
  backing.flush();
  track(surface,line,gauge,c);
  surface.flush();
  k.tick(surface.frame);
  return {group,caps,ceiling};
}

// Only the visible part of the carriage passes out of a portal. Clip the
// tail behind the masonry when viewed from above or from a towpath.
function clipCar(car){
  car.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader='varying float bankX;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n bankX=(modelMatrix*vec4(transformed,1.)).x;');
      shader.fragmentShader='varying float bankX;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n if(abs(bankX)>13.78)discard;');
    };
  });
}

// A low driver's console and the two corner posts stay attached to the
// carriage as the rider looks across a bridge or towards the platform.
function cab(T){
  const group=new T.Group();
  const paint=0x134140,gold=0xe8a74b,edge=0xffda84,oak=0x8f4321;
  const parts=[],matrix=new T.Object3D();
  function bar(x,y,z,w,h,d,color,angle=0){
    matrix.position.set(x,y,z);matrix.scale.set(w,h,d);
    matrix.rotation.z=angle;matrix.updateMatrix();
    parts.push([matrix.matrix.clone(),new T.Color(color)]);
  }
  bar(.916,-.758,0,.367,.628,2.55,paint);
  bar(.927,-.465,0,.348,.063,2.53,oak);
  bar(1.071,-.426,0,.045,.026,2.53,gold);
  bar(.755,-.443,0,.037,.017,2.54,edge);
  bar(.996,.93,0,.126,.53,2.53,paint);
  bar(.957,.659,0,.079,.021,2.53,gold);
  for(const s of [-1,1]){
    bar(.965,.05,1.02*s,.139,1.29,.096,paint);
    bar(.915,.05,.966*s,.05,1.29,.024,gold);
    bar(.882,.05,1.028*s,.025,1.29,.025,edge);
    bar(.025,-.875,1.095*s,2,.86,.146,paint);
    bar(.025,-.537,1.014*s,2,.081,.018,oak);
    bar(.025,-.438,1.077*s,2,.024,.122,gold);
    bar(.025,.85,1.095*s,2,.75,.128,paint);
    bar(.025,.464,1.084*s,2,.021,.116,gold);
    bar(.943,.027,.965*s,.079,.089,.046,oak);
  }
  bar(.985,-.402,-.393,.045,.092,.151,gold);
  bar(.953,-.426,.57,.091,.019,.212,gold);
  for(const s of [-1,1])bar(.943,-.405,.57+s*.066,.065,.022,.035,paint);
  const partsMesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),parts.length);
  parts.forEach(([m,c],i)=>{partsMesh.setMatrixAt(i,m);partsMesh.setColorAt(i,c)});
  group.add(partsMesh);
  const dial=document.createElement('canvas');dial.width=dial.height=256;
  const ctx=dial.getContext('2d');
  ctx.translate(128,128);
  for(const [r,c] of [[128,'#231e19'],[123,'#dfa448'],[114,'#553217'],[109,'#f9dfb0']]){
    ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.fillStyle=c;ctx.fill();
  }
  ctx.fillStyle='#363327';ctx.textAlign='center';ctx.font='bold 21px Georgia';
  for(let i=0;i<=20;i++){
    const a=PI*(.75+1.5*i/20);
    ctx.save();ctx.rotate(a);ctx.fillRect(i%5?91:80,-2,i%5?11:22,4);ctx.restore();
    if(!(i%5))ctx.fillText(2*i,61*cos(a),6+61*sin(a));
  }
  ctx.fillText('km/h',0,77);
  const map=new T.CanvasTexture(dial);map.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.CircleGeometry(.103,32),new T.MeshBasicMaterial({map}));
  face.position.set(.958,-.314,-.393);face.rotation.y=-PI/2;
  const needle=new T.Mesh(new T.BoxGeometry(.077,.006,.005).translate(.029,0,.004),
    new T.MeshBasicMaterial({color:0xab2d1e}));
  face.add(needle);group.add(face);
  return {group,needle};
}

function railway(k,line,gauge){
  const T=k.THREE,scene=new T.Scene();
  const kit=makeKit(scene,k.camera,k.state,{});
  const light=new T.DirectionalLight(0xffeacb,.85);
  light.position.set(-6,9,5);
  const ambient=new T.HemisphereLight(0xffebcb,0xcdb493,.91);
  scene.add(light,ambient);
  scene.fog=new T.Fog(0x132425,10,38);
  track(kit,line,gauge);
  tunnels(kit,line);
  kit.flush();
  const driver=cab(T);
  scene.add(driver.group);
  // Fade the sky in through the distant aperture before emerging. No
  // surface render is needed while the car is deep below the campus.
  const veils=line.crossings.map(({z,from})=>{
    const veil=new T.Mesh(new T.PlaneGeometry(6.57,5.8),
      new T.MeshBasicMaterial({color:scene.fog.color,transparent:true,depthWrite:false,side:T.DoubleSide}));
    const p=line.at(from);
    veil.position.set(p.x,railY+2.46,z);veil.rotation.y=PI/2;
    scene.add(veil);
    return veil;
  });
  // The far cut of the descending tunnel must be dark, not an accidental
  // second window onto the sky behind the valley's terrain.
  const end=new T.Mesh(veils[0].geometry,
    new T.MeshBasicMaterial({color:scene.fog.color,side:T.DoubleSide}));
  end.rotation.y=PI/2;
  scene.add(end);
  return {kit,driver,veils,end,light,ambient};
}

export function trolleyLine(k,car,axles,gauge,radius){
  const line=alignment(),{stations,at,length}=line;
  const bridges=line.crossings.map(c=>buildBridge(k,line,gauge,c));
  const {arc,clock}=measures(line);
  const {camera}=k;
  // The first view from the gate shows the tram crossing the southern bridge.
  // Start in the constant-speed portion of the Culture → Bridge leg.
  const cruise=6.45,brakingTime=1.85;
  let distance=line.crossings[1].mid-(k.state.reduced?0:9.5);
  let index=stations.findIndex(s=>s.at>distance)-1;
  const next=()=>stations[(index+1)%stations.length];
  let elapsed=clock.between(stations[index].at,distance)/cruise+brakingTime*.5;
  let done=false,speed=cruise,velocity=0,hold=0,target=null;
  let tunnel=null,filming=false,daylight=false,nearBank=0;
  clipCar(car);

  function pose(d=distance){
    const meters=arc.read(d);
    const rear=at(arc.locate(meters-2.5)),front=at(arc.locate(meters+2.5));
    const dx=front.x-rear.x,dz=front.z-rear.z;
    const yaw=Math.atan2(dz,dx),pitch=Math.atan2(front.y-rear.y,hypot(dx,dz));
    car.position.set((front.x+rear.x)/2,(front.y+rear.y)/2,(front.z+rear.z)/2);
    car.rotation.set(0,-yaw,pitch,'YXZ');
    axles[0].rotation.set(0,yaw-rear.yaw,-meters/radius,'YXZ');
    axles[1].rotation.set(0,yaw-front.yaw,-meters/radius,'YXZ');
    car.visible=!target&&abs(car.position.x)<18.3;
    car.userData.station=!filming&&hold>0?stations[index].name:null;
  }
  function advance(dt){
    if(dt<=0||done)return;
    if(hold>0){
      hold=Math.max(0,hold-dt);
      return;
    }
    const start=stations[index].at,stop=next();
    // Latch the speed until the next station, even when a rider cancels.
    if(!elapsed)speed=target?9.8:cruise;
    const run=clock.between(start,stop.at);
    const ramp=Math.min(brakingTime,run/speed),duration=run/speed+ramp;
    elapsed=Math.min(elapsed+dt,duration);
    const left=duration-elapsed;
    const offset=elapsed<ramp?speed*elapsed*elapsed/(2*ramp):
      left<ramp?run-speed*left*left/(2*ramp):speed*(elapsed-.5*ramp);
    const position=left?clock.locate(clock.read(start)+offset):stop.at;
    velocity=left?arc.between(distance,position)/dt:0;
    distance=position;
    if(!left){
      index=(index+1)%stations.length;
      elapsed=0;
      done=stop===target;
      hold=target&&!done?.78:1.85;
    }
    pose();
  }
  function ride(fromName,toName){
    const from=stations.findIndex(s=>s.name===fromName),to=stations.find(s=>s.name===toName);
    if(from<0||!to)return false;
    tunnel??=railway(k,line,gauge);
    index=from;target=to;
    distance=stations[index].at;
    done=false;velocity=0;elapsed=0;hold=.45;
    pose();
    return true;
  }
  function cancel(){
    if(!target)return;
    target=null;done=false;
    for(const {group,caps} of bridges){
      caps.visible=true;
      if(group.parent!==k.scene)k.scene.add(group);
    }
    pose();
  }
  const ease=t=>.5+.5*cos(PI*Math.min(1,abs(t)));
  function updateRide(dt){
    if(!target)return false;
    if(k.state.reduced){
      index=stations.indexOf(target);distance=target.at;
      elapsed=0;hold=1.85;done=true;pose();
      return true;
    }
    advance(dt);
    const {driver,veils,end,kit,light,ambient}=tunnel;
    const head=distance+1.15,eye=at(head),aim=at(head+2.2);
    const platform=ease(Math.min(...stations.map(s=>abs(s.at-distance)))/9);
    const portrait=Math.min(1,Math.max(0,(camera.aspect-.47)/.68));
    let turn=platform*(.052+.128*portrait),sky=0;
    daylight=false;
    line.crossings.forEach((c,i)=>{
      const approach=c.from-head;
      veils[i].visible=approach>13.5;
      veils[i].material.opacity=1-ease((approach-13.5)/17);
      // The other crossing stays in the campus scene, behind any buildings
      // on the far bank. Only the span ahead of the driver enters this pass.
      const open=approach<=31&&head<c.to+.35;
      const {group,caps}=bridges[i],parent=open?kit.scene:k.scene;
      if(group.parent!==parent)parent.add(group);
      caps.visible=!open;
      if(open){
        daylight=true;
        nearBank=Math.max(0,approach);
        const cut=at(Math.max(c.to+.25,head+40));
        end.position.set(cut.x,cut.y+2.46,cut.z);
        // North looks towards the waterfall. South looks back to the court.
        turn+=(i?1.42:-1.39)*ease((head-c.mid)/15);
        sky=ease((head-c.mid)/26);
      }
    });
    end.visible=daylight;
    camera.position.set(eye.x,eye.y+2.35,eye.z);
    camera.rotation.set(aim.pitch-.048+.123*platform,-aim.yaw-turn-PI/2,0,'YXZ');
    camera.updateMatrixWorld();
    driver.group.position.copy(camera.position);
    driver.group.rotation.set(0,-eye.yaw,eye.pitch,'YXZ');
    driver.needle.rotation.z=-PI*(.75+1.5*Math.min(1,velocity*.09));
    light.intensity=.85+sky*(k.twilight?-.44:1.14);
    ambient.intensity=.91+sky*(k.twilight?-.4:.69);
    kit.scene.fog.far=38+sky*20;
    kit.time=k.time;
    kit.frame(k.time,dt);
    return done;
  }
  function render(renderer){
    if(!target)return;
    const scene=tunnel.kit.scene;
    if(!daylight){
      scene.background=scene.fog.color;
      renderer.render(scene,camera);
      return;
    }
    // Draw the actual daylight valley beyond the portal. Clip away the
    // ground above the approach, then lay the cab and rail scene over it.
    const {near,far}=camera,clear=renderer.autoClear;
    scene.background=null;
    try{
      camera.near=Math.max(near,nearBank*.98);
      camera.updateProjectionMatrix();
      renderer.render(k.scene,camera);
      renderer.autoClear=false;
      renderer.clearDepth();
      camera.near=near;camera.far=Math.max(46,nearBank+32);
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    }finally{
      renderer.autoClear=clear;
      camera.near=near;camera.far=far;camera.updateProjectionMatrix();
    }
  }
  // Animate the film carriage in place. Leaving the shot restores the
  // service exactly where it was, including a partially completed dwell.
  function film(f){
    if(f==null){filming=false;pose();return}
    filming=true;
    const north=line.crossings[0];
    pose(north.mid-9.5+19*f);
    return {eye:[-6+10*f,8.5+sin(f*PI)*.8,north.z+15-2*f],
      focus:[car.position.x*.82,railY+1.4,north.z]};
  }
  pose();
  k.tick((t,dt)=>{if(!target&&!filming&&!k.state.reduced)advance(dt)});
  return {
    stations,ride,updateRide,cancel,render,film,
    ceiling:(x,z)=>Math.min(...bridges.map(b=>b.ceiling(x,z))),
    nextStop:()=>next().name,
    remaining:()=>target&&!done?(arc.between(distance,target.at)||arc.total):0
  };
}
