// Offset the inspection camera only. The walker's saved heading and the
// starting frame of the next specimen never inherit a look around this one.
export function fieldView(dialog,camera){
  const arrows={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
  const held=new Set(),back=dialog.querySelector('button[autofocus]');
  let yaw=0,pitch=0,drag=null,changed=false;
  function release(){
    held.clear();drag=null;
  }
  function reset(){
    release();yaw=pitch=0;changed=true;
  }
  function turn(x,y){
    const zoom=Math.max(1,camera.zoom);
    yaw+=x/zoom;
    pitch+=y/zoom;
    changed=true;
  }
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    if(e.key==='Enter'){
      // Keep keyboard activation of the photo, source and store details.
      if(e.target!==back&&e.target.closest('button,summary,a,input,select'))return;
      e.preventDefault();
      if(!e.repeat)back.click();
    }else if(e.key in arrows){
      e.preventDefault();
      if(e.repeat)return;
      held.add(e.key);
      const [x,y]=arrows[e.key];
      turn(x*.054,y*.048);
    }else if(e.key==='Home'){
      e.preventDefault();reset();
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.key));
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  dialog.addEventListener('focusout',release);
  dialog.addEventListener('close',release);

  // A modal's backdrop sends its pointer events to the dialog. Leave the
  // entire paper area available for scrolling, links and photo enlargement.
  dialog.addEventListener('pointerdown',e=>{
    if(e.target!==dialog||drag||e.button!==0)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)return;
    e.preventDefault();
    back.focus({preventScroll:true});
    dialog.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  // Some touch browsers apply the document's pan behaviour to ::backdrop.
  dialog.addEventListener('touchmove',e=>{
    if(drag&&e.cancelable)e.preventDefault();
  },{passive:false});
  dialog.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const rate=(e.pointerType==='touch'?1:-1)*2.2/Math.max(430,Math.min(innerWidth,innerHeight));
    turn((e.clientX-drag.x)*rate,(drag.y-e.clientY)*rate);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  dialog.addEventListener('lostpointercapture',()=>{drag=null});
  return {
    reset,
    get moving(){return held.size>0||changed},
    frame(dt){
      for(const key of held){
        const [x,y]=arrows[key];
        turn(x*dt*1.7,y*dt*1.35);
      }
      changed=false;
      if(!yaw&&!pitch)return;
      const base=camera.rotation.x;
      pitch=Math.min(1.54-base,Math.max(-1.54-base,pitch));
      camera.rotation.set(base+pitch,camera.rotation.y-yaw,0,'YXZ');
    }
  };
}
