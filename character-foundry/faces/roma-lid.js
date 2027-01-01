// Disposable Roma only. Coordinates follow the upper contour and lash
// centreline in characters/roma-face.js buildEye. The rig's aperture,
// iris, gaze and face shell stay authored. Never install on a live actor.
(root)=>{
  const pose=root.userData.animate;
  const groups=[-1,1].map(s=>{
    const eye=root.getObjectByName('eye '+s);
    const lash=root.getObjectByName('closed eyelid '+s);
    const mesh=lash.children.find(n=>n.isMesh);
    const p=mesh.geometry.attributes.position;
    if(Math.abs(eye.position.x-s*.0274)>1e-5 || !p.count)
      throw Error('Review Roma socket geometry');
    return {eye,lash,p,base:p.clone()};
  });
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  root.userData.animate=(time,dt)=>{
    pose(time,dt);
    for(const {eye,lash,p,base} of groups){
      const h=eye.scale.y;
      // Restore the baked strand exactly outside the closing interval.
      eye.visible=true;
      if(h>=.32){
        p.copyArray(base.array);
        p.needsUpdate=true;
        continue;
      }
      const contact=ease((.14-h)/.09);
      eye.position.z=-.0085*ease((.155-h)/.105);
      // Sink the white later in the stroke so a thin opening survives
      // until the margins meet. Blend the crescent into the upper seam.
      eye.visible=h>.075;
      lash.position.z=0;
      lash.position.y=eye.position.y;
      for(let i=0;i<p.count;i++){
        const u=Math.max(-1,Math.min(1,base.getX(i)/.0198));
        const old=.0046*(1-u*u)+.00078*u-.0013;
        const top=.0016*u+Math.sqrt(1-u*u)*(.0128-.0018*u);
        const arc=.0027*(1-u*u)+.0006*u-.0022;
        const y=h*top+contact*arc+(base.getY(i)-old)*ease((.32-h)/.19);
        p.setY(i,y);
        p.setZ(i,base.getZ(i)+.001+(1-contact)*.004*(1-u*u));
      }
      p.needsUpdate=true;
    }
  };
  return root;
}
