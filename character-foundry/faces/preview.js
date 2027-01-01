// Disposable rigs on a local gallery page. Reuse each actor's own geometry,
// materials, and expression functions. No production controller is replaced.
async (index, clip) => {
  const T = await import('three');
  const unit = value => Math.min(1,Math.max(0,value));
  const controls = time => {
    const f=clip.frames[Math.round(time*clip.fps)];
    if (!f) throw Error('Outside rehearsal');
    const pair=key=>(f[key+'Left']+f[key+'Right'])/2;
    return {blink:Math.max(f.eyeBlinkLeft,f.eyeBlinkRight), smile:pair('mouthSmile'),
      effort:pair('cheekSquint'), drop:f.jawOpen, round:f.mouthFunnel,
      sad:pair('mouthFrown'), raise:f.browInnerUp, brow:pair('browDown'),
      side:f.mouthSmileLeft-f.mouthSmileRight};
  };
  if(index<2) {
    const [{loadAvatar},{createActor},{createController,FIXED_DT},{heroStudy},{setModelDetail}]=
      await Promise.all([import('../characters/avatar-builder.js'),import('../characters/rig.js'),
        import('../characters/motion.js'),import('../upgrades/hero.js'),import('../characters/model-tier.js')]);
    const name=clip.subject.toLowerCase();
    const rig=createActor(name,index===0?1.78:1.68);
    rig.studio=true;
    const pose=(await loadAvatar(name,'high'))(rig);
    setModelDetail(rig.root,'high');
    const controller=createController(rig);
    await rig.loadSecondary();
    const refine=heroStudy(rig);
    const input={x:0,z:0,run:false,jump:false,roll:false,emote:false};
    let frame;
    for(let i=0;i<12;i++){
      frame=controller.step(FIXED_DT,input);
      refine(frame,i*FIXED_DT);
      pose(frame);
      controller.finishPose();
    }
    const root=new T.Group();
    root.add(rig.root);
    // The avatar normally receives fresh controller transforms every tick.
    // Restore them so additive idle offsets cannot accumulate on scrubbing.
    const rest=[];
    root.traverse(n=>rest.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]));

    root.userData.animate=time=>{
      const c=controls(time);
      // The Hero mouth rigs combine lip shape and drop. Do not add
      // another mandible rotation on top of those authored shapes.
      const faceCue={studioBlink:c.blink,wink:0,smile:unit(.09+1.18*c.smile),
        focus:unit(2.3*c.sad+1.2*c.brow),surprise:unit(1.02*c.drop+.38*c.round),
        browLift:unit(c.raise*1.44),squint:c.effort*.36,asymmetry:c.side,
        gazeX:.06*c.side,gazeY:.08*c.raise};
      for(const [n,p,q,s] of rest) {
        n.position.copy(p);
        n.quaternion.copy(q);
        n.scale.copy(s);
      }
      pose({...frame,faceCue});
    };
    return root;
  }
  globalThis.THREE ??= T;
  const [{people},{identity},{makeKit},{expression}]=await Promise.all([
    import('../campus/students.js?v=staging1'),import('../campus/identity.js'),
    import('../campus/kit.js'),import('../upgrades/campus-expression.js')]);
  const id=Number(cast[index].image.match(/uni-(\d+)/)[1]);
  const member=(await (await fetch('./campus-data/roster.json')).json())[id];
  const spec={...member.spec,identity:identity(member.identity)};
  const camera=new T.PerspectiveCamera(45,1,.01,25);
  camera.position.set(0,1.62,2.5);
  const kit=makeKit(new T.Scene(),camera,{quality:'high',reduced:false,player:{x:0,z:-24}},
    {block(){},discover(){}});
  kit.tick=()=>{};
  let face,actor,c=controls(0);
  spec.studioPose=mesh=>{
    if(!actor?.body)return;
    face??=expression(mesh,actor,id);
    // With voice off, the native rig accepts a mouth aperture in cm
    // through the breath input. Hold the work action at one clock value.
    face(.2,{voice:0,listen:0,emphasis:0,glance:0},null,0,{
      closeEyes:c.blink,grin:.07+c.smile*1.4-1.26*c.sad,focus:c.brow*.67+c.effort*.22,
      accent:c.raise*.62-.56*c.brow,breath:.026+1.87*c.drop,purse:.24*c.round});
  };
  const animate=people(kit,()=>0,(_,castMember)=>{
    actor=castMember(member.key,0,0,0,spec);
    return actor;
  },{});
  const root=new T.Group();
  root.add(actor.obj);
  root.userData.animate=time=>{
    c=controls(time);
    actor.obj.position.set(0,0,0);
    actor.obj.rotation.y=0;
    animate(.2);
    actor.afterPose?.();
  };
  root.userData.animate(0);
  return root;
}
