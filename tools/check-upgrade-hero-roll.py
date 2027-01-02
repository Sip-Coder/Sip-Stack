"""Sample the controller at its native clock including entry and recovery."""
import os,sys,math
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(reduced_motion="reduce")
 p.goto(sys.argv[1].rstrip('/')+"/people/");p.wait_for_selector("article")
 samples=p.evaluate("""async()=>{
 const T=await import('three'),{loadAvatar}=await import('../characters/avatar-builder.js'),{createActor}=await import('../characters/rig.js'),{createController,FIXED_DT:dt}=await import('../characters/motion.js'),{setModelDetail}=await import('../characters/model-tier.js'),{heroStudy}=await import('../upgrades/hero.js')
 let out={}
 for(let name of ['sippy','roma']){
  const rig=createActor(name,name==='roma'?1.68:1.78)
  const build=await loadAvatar(name,'high')
  rig.studio=true
  const pose=build(rig);setModelDetail(rig.root,'high')
  const ctrl=createController(rig);await rig.loadSecondary()
  const enhance=heroStudy(rig)
  let input={x:0,z:0,emote:false,run:false,roll:false,jump:false}
  const {rollPhase}=await import('../upgrades/hero-roll.js')
  let last=-1
  for(let k=0;k<=1000;k++){
    const phase=rollPhase(k/1000,name==='roma')
    if(!(phase>last && phase>=0 && phase<=1))throw Error('roll reversed or exceeded range')
    last=phase
  }
  ctrl.reset(0,0)
  const rows=[]
  for(let i=0;i<48;i++){
    input.roll=i===5
    let f=ctrl.step(dt,input)
    enhance(f,i*dt)
    pose(f);ctrl.finishPose();rig.root.updateMatrixWorld(true)
    rows.push([rig.hips,rig.head,rig.footL,rig.handR].map(n=>n.getWorldPosition(new T.Vector3()).toArray()))
  }
  out[name]=rows
 }
 return out}""")
 b.close()

for name,rows in samples.items():
    limits = [450,450,460,560] if name=='sippy' else [350,350,320,700]
    assert len(rows)==48
    for joint,points,limit in zip(('hips','head','footL','handR'),zip(*rows),limits):
        peak=max(math.sqrt(sum((x-2*y+z)**2 for x,y,z in zip(a,b,c)))*3600
                 for a,b,c in zip(points,points[1:],points[2:]))
        print(name,joint,round(peak/.3048,1),'ft/s²')
        assert 0<peak<limit,(name,joint,peak)
