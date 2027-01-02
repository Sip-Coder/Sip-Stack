"""Check the upgraded hero gestures and plantar contacts at the controller's fixed step."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda message: print(message.text, flush=True) if message.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    for i in range(3):
        page.evaluate("""async i=>{
          const T=await import('three')
          const {loadAvatar}=await import('../characters/avatar-builder.js')
          const {createActor}=await import('../characters/rig.js')
          const {createController,FIXED_DT:dt}=await import('../characters/motion.js')
          const {setModelDetail}=await import('../characters/model-tier.js')
          const {heroStudy}=await import('../upgrades/hero.js')
          const {fitHumminAnatomy}=await import('../upgrades/hero-anatomy.js')
          const name=cast[i].name.toLowerCase()
          const rig=createActor(name,[1.78,1.68,1.85][i])
          const build=await loadAvatar(name,'high')
          rig.studio=true
          const pose=build(rig)
          setModelDetail(rig.root,'high')
          if(name==='hummin') fitHumminAnatomy(rig)
          const ctrl=createController(rig)
          await rig.loadSecondary()
          const enhance=heroStudy(rig)
          const p=new T.Vector3(),q=new T.Quaternion()
          const local=n=>rig.root.worldToLocal(n.getWorldPosition(new T.Vector3()))
          const log=(...a)=>console.log(JSON.stringify([name,...a]))
          const input={x:0,z:0,emote:false,run:false,roll:false,jump:false}
          function step(f,m){
           input.z=+(m==='Run'||m==='Walk')
           input.run=m==='Run'
           input.emote=m==='Emote'&&f===5
           input.roll=m==='Roll'&&f===5
           input.jump=m==='Jump'&&f===5
           const frame=ctrl.step(dt,input)
           enhance(frame,f*dt)
           pose(frame)
           ctrl.finishPose()
           rig.root.updateWorldMatrix(true,true)
           return frame
          }
          const check=(ok,label)=>{if(!ok) throw Error(name+' '+label)}

          const world=n=>n.getWorldPosition(new T.Vector3())
          const mount=rig.root.getObjectByName('humminHandMountR')
          if(name==='hummin')check(mount && rig.humminWristR,'missing right wrist or hand mount')
          for(const mode of ['Emote','Walk','Run']){
           ctrl.reset(0,0)
           const planted=[]
           let drift=0,lift=0,ground=0,stepDelta=0,prev=null,samples=0,dot=1,clearance=1,bow=0
           for(let f=0;f<152;f++){
            const frame=step(f,mode)
            const u=frame.emote
            for(const side of ['L','R']) {
              const arm=rig['upperArm'+side],fore=rig['forearm'+side],wrist=rig['humminWrist'+side]||rig['hand'+side]
              drift=Math.max(drift,Math.abs(local(arm).distanceTo(local(fore))-fore.position.length()),Math.abs(local(fore).distanceTo(local(wrist))-wrist.position.length()))
            }
            if(name==='hummin'){
              const pin=world(rig.humminWristR)
              check(pin.distanceTo(world(rig.handR))<1e-7,mode+' detached hand at '+f)
              check(pin.distanceTo(world(mount))<1e-7,mode+' detached hand mount at '+f)
            }
            if(f>8)for(const c of ctrl.contacts){
              if(c.planted) {
                ground=Math.max(ground,Math.abs(c.support.y))
                if(f>35) planted.push(c.upperAxis.angleTo(c.lowerAxis.clone().applyQuaternion(c.shin.quaternion))*180/Math.PI)
              }
              else lift=Math.max(lift,c.sole.y)
            }
            const hand=rig.handL
            const rot=hand.getWorldQuaternion(new T.Quaternion())
            if(prev) stepDelta=Math.max(stepDelta,rot.angleTo(prev))
            prev=rot
            if(mode==='Emote'&&u>(i===2?.21:.355)&&u<(i===2?.314:.627)){
              ++samples
              if(i===0){
                const face=rig.garments.surfaces.watch[0].parent.children[1]
                const gaze=rig.head.localToWorld(new T.Vector3(0,.062,.057)).sub(world(face)).normalize()
                dot=Math.min(dot,p.set(0,0,1).applyQuaternion(face.getWorldQuaternion(q)).dot(gaze))
              }else{
                dot=Math.min(dot,(i===1?p.set(-1,0,0):p.set(0,0,1)).applyQuaternion(rot).z)
                clearance=Math.min(clearance,local(hand).y-local(rig.upperArmL).y)
              }
            }
            if(i===2&&u>.48&&u<.68)bow=rig.chest.worldToLocal(world(rig.handR)).z
           }
           check(drift<1e-6,mode+' altered limb lengths')
           check(ground<.002,mode+' support detached from floor')
           check(stepDelta<(mode==='Emote'?.2:.29),mode+' wrist snap')
           if(mode==='Emote') {
             check(samples>8 && dot>.83,'dial or palm pointed away')
             if(i!==0) check(clearance>.018,'hand below shoulder')
             if(i===2) check(bow>.145 && bow<.174,'hand missed bib')
           } else check(lift>.08,mode+' missing foot lift')
           planted.sort((a,b)=>a-b)
           const knee=planted[Math.floor(planted.length/2)]
           const crouch=mode==='Walk'?28:39
           if(mode!=='Emote') check(planted[0]>6&&knee<crouch,mode+' knee lock or sustained crouch')
           log(mode,{knee,drift,lift,ground,stepDelta,samples,dot,clearance,bow})
          }
        }""", i)
    browser.close()
