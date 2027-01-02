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
 boundary=p.evaluate("""async()=>{
 const T=await import('three'),{revision}=await import('../upgrades/revision.js')
 const actor=key=>revision(cast.find(r=>r.image.endsWith('/'+key+'.webp')),new AbortController().signal)
 // selectAction steps tick zero. Measure the two intervals bracketing
 // the trigger on the actual studio track, after posing and floor solve.
 const out={}
 for(const id of ['sippy','roma']){
   const h=await actor('cast-'+id)
   const joints=['upperArmL','upperArmR','forearmL','forearmR'].map(n=>h.getObjectByName(n))
   for(const [mode,tick] of [['Roll',5],['Sequence',506]]){
     h.userData.selectAction(mode)
     const q=[tick-1,1,1].map(n=>{
       h.userData.animate(0,n/60+1e-9)
       h.updateMatrixWorld(true)
       return joints.map(j=>j.getWorldQuaternion(new T.Quaternion()))
     })
     out[id+mode]=q.slice(1).map((row,i)=>
       row.map((r,j)=>r.angleTo(q[i][j])*180/Math.PI))
   }
 }
 return out}""")
 for mode,(entry,following) in boundary.items():
    print(mode,'world degrees (upper L/R, forearm L/R)',
          [round(x,2) for x in entry],[round(x,2) for x in following])
    assert max(entry)<3 and max(following)<7,(mode,entry,following)
 b.close()

for name,rows in samples.items():
    limits = [450,450,460,560] if name=='sippy' else [350,350,320,700]
    assert len(rows)==48
    for joint,points,limit in zip(('hips','head','footL','handR'),zip(*rows),limits):
        peak=max(math.sqrt(sum((x-2*y+z)**2 for x,y,z in zip(a,b,c)))*3600
                 for a,b,c in zip(points,points[1:],points[2:]))
        print(name,joint,round(peak/.3048,1),'ft/s²')
        assert 0<peak<limit,(name,joint,peak)
