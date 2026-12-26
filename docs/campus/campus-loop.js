// The diagram and the train use the same clockwise sequence. Boarding
// leaves the pedestrian save in place until the rider steps off.
export function campusLoop(k,pins,arrive,pause,drawer){
  const $=id=>document.getElementById(id);
  const panel=$('line'),map=$('line-map'),ride=$('ride'),line=k.trolley;
  const player=()=>k.state.room?.outside||k.state.player;
  const stops=line.stations.map(s=>pins.find(pin=>pin.name===s.name));
  let from,to,total,next;
  const distance=({start})=>Math.hypot(start.x-player().x,start.z-player().z);
  const angle=360/stops.length;
  // Put the northern edge of the line across the top of the diagram.
  const north=stops.findIndex(s=>s.name==='Compass Court');
  const buttons=stops.map((stop,i)=>{
    const a=(i-north)*angle,r=a*Math.PI/180;
    const button=document.createElement('button');
    button.style.left=(50+36*Math.sin(r))+'%';
    button.style.top=(50-36*Math.cos(r))+'%';
    button.textContent=stop.name;
    button.onclick=()=>board(stop);
    map.append(button);
    const arrow=document.createElementNS('http://www.w3.org/2000/svg','path');
    arrow.setAttribute('transform','rotate('+(a+angle/2)+' 150 150)');
    arrow.setAttribute('d','M145 36 156 42 145 48 148 42Z');
    $('line-arrows').append(arrow);
    return button;
  });
  function open(station){
    pause();drawer.close();
    from=stops.find(s=>s.name===station)||stops.reduce((best,s)=>distance(s)<distance(best)?s:best);
    $('boarding').textContent=from.name;
    const direct=k.state.reduced;
    $('full-lap').hidden=direct;
    $('ride-info').textContent=direct?'Pick a stop to arrive immediately. Reduced motion skips the ride.':
      'Pick a stop or ride through the tunnels and across both river bridges.';
    buttons.forEach((button,i)=>{
      const here=stops[i]===from;
      button.classList.toggle('current',here);
      button.setAttribute('aria-label',direct?'Go to '+stops[i].name:here?'Ride a loop from '+from.name:'Ride to '+stops[i].name);
    });
    panel.showModal();
  };
  $('close-line').onclick=()=>panel.close();
  panel.oncancel=()=>panel.close();
  $('full-lap').onclick=()=>board(from);
  function board(stop){
    panel.close();
    if(k.state.reduced)return arrive(stop);
    line.ride(from.name,stop.name);
    to=stop;
    total=line.remaining();
    $('ride-heading').textContent=to===from?'Campus Loop · Full circuit':'Campus Loop · To '+to.name;
    next=null;
    ride.hidden=false;
    document.body.classList.add('riding');
    $('skip-ride').focus({preventScroll:true});
    frame(0);
  }
  function end(completed){
    if(!to)return;
    const stop=to;to=null;
    line.cancel();
    ride.hidden=true;
    document.body.classList.remove('riding');
    if(completed)arrive(stop);
    else $('trolley').focus({preventScroll:true});
  }
  $('exit-ride').onclick=()=>end(false);
  $('skip-ride').onclick=()=>end(true);
  function frame(dt){
    if(line.updateRide(dt)){end(true);return}
    const station=line.nextStop();
    if(station!==next){
      next=station;
      $('next-stop').textContent='Next stop · '+next;
    }
    $('ride-distance').value=1-line.remaining()/total;
  }
  return {open,riding:()=>!!to,frame,cancel:()=>end(false)};
}
