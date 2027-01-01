// Reuse the rehearsal's held pose and camera basis. Crop optically before
// rasterization, never upscale a screenshot to decide lid or lip contact.
({root,camera,renderer,scene,center,up,normal,span,take,pair})=>{
  const images={}, windows=[];
  const render=(tick,key)=>{
    root.userData.animate(tick/take.fps,0);
    root.updateMatrixWorld(true);
    renderer.render(scene,camera);
    images[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  const aim=(width,height,px,offset,angle)=>{
    const target=center.clone().addScaledVector(up,offset*span);
    const dir=normal.clone().applyAxisAngle(up,angle*Math.PI/180);
    renderer.setSize(px,Math.round(px*height/width));
    camera.left=-width*span/2;
    camera.right=-camera.left;
    camera.top=height*span/2;
    camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    camera.position.copy(target).addScaledVector(dir,1.2);
    camera.lookAt(target);
  };
  aim(2.4,.9,768,.35,0);
  let first=null;
  take.frames.forEach((frame,i)=>{
    const blinking=Math.max(frame.eyeBlinkLeft,frame.eyeBlinkRight)>.001;
    if(blinking && first===null)first=i;
    if(!blinking && first!==null){
      windows.push([first-3,i+2]);
      first=null;
    }
  });
  if(windows.length!==2)throw Error('Expected two blinks');
  for(const [start,end] of windows){
    for(let i=start;i<=end;i++)render(i,'eyes_'+i);
    const mid=Math.floor((start+end)/2);
    render(mid,'repeat');
    if(images.repeat!==images['eyes_'+mid])throw Error('Non-repeatable eyelids');
    delete images.repeat;
  }
  if(pair){
    aim(2.4,.9,768,.35,45);
    for(const i of [58,64,66,70,71,72,76])render(i,'angle_'+i);
    return {images,windows};
  }
  const cues={rest:0,welcome:123,concern:234,surprise:340,settle:420};
  for(const angle of [0,55,90]){
    aim(3.6,2.8,720,-.18,angle);
    for(const [label,tick] of Object.entries(cues))render(tick,'jaw_'+angle+'_'+label);
  }
  return {images,windows,cues};
}
