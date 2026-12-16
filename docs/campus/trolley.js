// Clockwise from the western abutment. All dimensions, including the
// station chainages, are in metres. Positive turns bend to the right.
const {PI,cos,sin}=Math;
const railY=12.5;
function alignment(){
  const spans=[],stations=[];
  let x=-63,z=-28,yaw=0,length=0;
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
  const bend=()=>span(15*PI/2,1/15);
  const stop=name=>stations.push({name,x,z,yaw,at:length});
  span(28);stop('Source');
  span(21);span(7);stop('Compass Court');
  span(30);stop('Library');
  span(39);bend();
  span(6);stop('Energy');
  span(13);bend();
  span(15);stop('Steep');
  span(19);stop('Culture');
  span(21);stop('Bridge');
  span(24);stop('Stall');
  span(5);
  // Two tangent arcs weave between the cellar and the market. The
  // displacement is 19 m west by 7 m north. Both ends remain straight.
  const r=(19*19+7*7)/(4*7),sweep=2*Math.atan2(7,19);
  span(r*sweep,1/r);span(r*sweep,-1/r);
  span(5);stop('Cask');
  span(17);bend();span(12);bend();
  function at(distance){
    const d=(distance%length+length)%length;
    const s=spans.find(span=>d<span.to)||spans[0];
    return s.point(d-s.from);
  }
  return {spans,stations,length,at};
}

// Local x runs along the line and z points across the track.
function world(p,x,z){
  return [p.x+cos(p.yaw)*x-sin(p.yaw)*z,p.z+sin(p.yaw)*x+cos(p.yaw)*z];
}
function viaduct(k,line,gauge,glow){
  const {box,cyl,ball,rod,block,THREE:T}=k;
  const iron=0x29403e,bronze=0xae6c30,timber=0x865036,cream=0xffdf9b;
  const brass=0xf8b630,stone=0xc8b295;
  const signalLight=new T.MeshBasicMaterial({color:0xffe7a7});
  function along(p,x,y,z,w,h,d,color){
    const [u,v]=world(p,x,z);
    box(u,y,v,w,h,d,color,-p.yaw);
  }
  // Split bends into short chords with overlapping joints. Sleepers
  // follow the local tangent, and both rails continue around the seam.
  for(const span of line.spans){
    const d=span.to-span.from;
    const count=Math.ceil(d/(span.curvature?.86:6));
    for(let i=0;i<count;i++){
      const p=span.point(d*(i+.5)/count),w=d/count;
      along(p,0,12.18,0,w+.1,.12,3.16,0x675e4f);
      if(span.from>=49){
        along(p,0,12.004,0,w+.11,.235,3.12,iron);
        for(const side of [-1,1]){
          along(p,0,11.92,1.535*side,w+.11,.222,.1,bronze);
          along(p,0,12.092,1.535*side,w+.11,.075,.119,cream);
        }
      }
      for(const side of [-1,1]){
        const rail=w*(1-side*gauge*span.curvature)+.018;
        along(p,0,railY-.0625,side*gauge,rail,.125,.12,iron);
        along(p,0,railY-.014,side*gauge,rail,.028,.149,0xbcb4a1);
      }
    }
    const sleepers=Math.round(d/.58);
    for(let j=0;j<sleepers;j++)along(span.point((j+.5)*d/sleepers),0,12.307,0,.206,.135,2.28,timber);
  }
  // Slim, braced iron piers. Span both river crossings without piers in
  // the water. Stations and shops retain clear pedestrian approaches.
  function pier(d){
    const p=line.at(d),{x,z}=p;
    const floor=k.ground(x,z),top=11.84;
    block(x,z,.86,.86);
    box(x,floor,z,.86,1.37,.86,stone,-p.yaw);
    box(x,floor+.69,z,.94,.15,.94,cream,-p.yaw);
    cyl(x,(floor+top)/2,z,.235,.317,top-floor,iron,8);
    for(const y of [floor+.82,top-.25])cyl(x,y,z,.36,.36,.14,brass,10);
    along(p,0,top-.057,0,.53,.235,3.25,iron);
    for(const sign of [-1,1]){
      for(const [dx,dz] of [[0,1.49],[2.68,0]]){
        const [u,v]=world(p,dx*sign,dz*sign);
        rod([x,top-1.93,z],[u,top-.03,v],.115,iron,6);
      }
    }
  }
  const [,,library,energy,steep,culture,bridge,stall,cask]=line.stations;
  for(const d of [
    library.at-10, library.at+5,library.at+19,library.at+36,
    energy.at-21,energy.at-5,energy.at+10,energy.at+22,
    steep.at+7,culture.at+1,bridge.at-5,bridge.at+18,
    stall.at+2,cask.at-7,cask.at+5,cask.at+14,
    cask.at+23,cask.at+33,cask.at+42,cask.at+54,cask.at+66
  ])pier(d);
  // A pair of shallow lattice spans between the banks.
  for(const [start,end] of [[49,library.at-10],[bridge.at-5,bridge.at+18]]){
    const p=line.at(start),w=end-start,n=10;
    for(const side of [-1,1]){
      const z=side*1.38;
      along(p,w/2,10.895,z,w,.14,.18,iron);
      for(let i=0;i<n;i++){
        const [u,v]=world(p,i*w/n,z),[a,b]=world(p,(i+1)*w/n,z);
        rod([u,i%2?10.9:11.92,v],[a,i%2?11.92:10.9,b],.076,iron,5);
      }
    }
  }
  // One atlas for all nine station names, on the fascia of each shelter.
  const sheet=document.createElement('canvas');
  sheet.width=512;sheet.height=1024;
  const ctx=sheet.getContext('2d'),pos=[],uv=[],indices=[];
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 59px Georgia, serif';
  line.stations.forEach((p,i)=>{
    const plank=(x,y,z,w,h,d,c)=>along(p,x,y,z,w,h,d,c);
    plank(0,12.58,2.52,9.1,.51,2.30,iron);
    plank(0,12.874,2.52,9.15,.121,2.34,cream);
    plank(0,12.944,1.55,9.1,.027,.18,brass);
    plank(0,13.32,3.59,8.88,.79,.09,timber);
    plank(0,13.75,3.59,8.96,.1,.13,brass);
    for(const sign of [-1,1]){
      // Cantilever the platform from the railway deck, including on the
      // two river spans where a support below would stand in the current.
      plank(sign*3.72,12.19,2.51,.24,.28,2.3,iron);
      const [u,v]=world(p,sign*3.72,1.49),[w,t]=world(p,sign*3.72,3.47);
      rod([u,11.91,v],[w,12.26,t],.102,bronze,6);
      plank(sign*3.72,14.39,3.49,.15,3.04,.15,iron);
      plank(sign*3.72,15.82,2.61,.1,.11,2.13,iron);
      plank(sign*3.72,15.115,3.49,.235,.15,.235,brass);
      const [a,b]=world(p,sign*3.72,1.76);
      ball(a,15.59,b,.14,.187,.14,signalLight,8);
      glow(a,15.55,b,1.34,.46);
    }
    plank(0,15.96,2.61,8.06,.19,2.28,iron);
    plank(0,16.079,2.61,8.12,.085,2.33,brass);
    for(let r=-4;r<=4;r++)plank(.865*r,16.139,2.61,.774,.061,2.12,0x31615b);
    plank(0,16.188,2.61,8.175,.1,.15,brass);
    plank(0,15.31,3.42,5.28,1.075,.134,brass);
    ctx.fillStyle='#133732';ctx.fillRect(0,112*i,512,112);
    ctx.fillStyle='#fff2bf';ctx.fillText(p.name,256,112*i+56,485);
    for(const face of [-1,1]){
      const j=pos.length/3;
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const [x,z]=world(p,face*(u-.5)*5.12,3.42+face*.077);
        pos.push(x,15.31+(.5-v)*.96,z);uv.push(u,1-(i*112+v*108+2)/1024);
      }
      indices.push(j,j+1,j+2,j,j+2,j+3);
    }
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
  const signs=new T.Mesh(geometry,new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  signs.name='Academy line station signs';
  k.scene.add(signs);
}

export function trolleyLine(k,car,axles,gauge,radius,glow){
  const line=alignment(),{stations,at,length}=line;
  viaduct(k,line,gauge,glow);
  const wrap=d=>(d+length)%length;
  let index=0,distance=stations[0].at,hold=1.25,target=null;
  let elapsed=0,done=false,roll=0,speed=0;
  const next=()=>stations[(index+1)%stations.length];
  function pose(){
    // The axles follow the two rails independently. The long body follows
    // the chord between them rather than cutting across a rounded corner.
    const rear=at(distance-2.5),front=at(distance+2.5);
    const yaw=Math.atan2(front.z-rear.z,front.x-rear.x);
    car.position.set((front.x+rear.x)/2,railY,(front.z+rear.z)/2);
    car.rotation.y=-yaw;
    axles[0].rotation.set(0,yaw-rear.yaw,-roll/radius,'YXZ');
    axles[1].rotation.set(0,yaw-front.yaw,-roll/radius,'YXZ');
    car.userData.station=hold>0?stations[index].name:null;
  }
  // Use elapsed time along each leg, with constant acceleration away
  // from the platform and symmetric braking over the last few metres.
  function advance(dt){
    if(dt<=0||done)return;
    if(hold>0){
      hold=Math.max(0,hold-dt);
      return;
    }
    const start=stations[index].at,stop=next();
    // Finishing a cancelled trip at its current speed avoids a rewind.
    if(!elapsed)speed=target?9.8:6.45;
    const run=wrap(stop.at-start);
    const ramp=Math.min(1.85,run/speed),duration=run/speed+ramp;
    elapsed=Math.min(elapsed+dt,duration);
    const left=duration-elapsed;
    const offset=elapsed<ramp?speed*elapsed*elapsed/(2*ramp):
      left<ramp?run-speed*left*left/(2*ramp):speed*(elapsed-.5*ramp);
    const position=wrap(start+offset);
    roll+=wrap(position-distance);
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
    index=from;target=to;
    distance=stations[index].at;
    done=false;elapsed=0;hold=.45;
    pose();
    return true;
  }
  // Ease the camera in towards the train around the hillside villa.
  function cameraSide(width){
    const villa=Math.abs(distance-(length-13));
    const t=Math.min(1,Math.max(0,(Math.min(villa,length-villa)-8)/18));
    return width*(.5-.5*cos(PI*t));
  }
  function updateRide(dt){
    if(!target)return false;
    if(k.state.reduced){
      index=stations.indexOf(target);distance=target.at;
      elapsed=0;hold=1.85;done=true;pose();
      return true;
    }
    advance(dt);
    // Follow the line itself to keep the sight line inside the rail
    // corridor, rather than swinging a long camera boom into the hills.
    const rear=at(distance-10.9),focus=at(distance+2.25);
    const [x,z]=world(rear,0,-cameraSide(6.4));
    k.camera.position.set(x,railY+7.8,z);
    k.camera.lookAt(focus.x,railY+2.1,focus.z);
    k.camera.updateMatrixWorld();
    return done;
  }
  pose();
  k.tick((t,dt)=>{if(!target&&!k.state.reduced)advance(dt)});
  return {
    stations,ride,updateRide,cameraSide,
    cancel(){target=null;done=false},
    nextStop:()=>next().name,
    remaining:()=>target&&!done?(wrap(target.at-distance)||length):0
  };
}
