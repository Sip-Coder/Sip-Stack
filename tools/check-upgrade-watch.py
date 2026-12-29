"""Measure Sippy’s two gaze directions, dial alignment and jaw clearance through a watch check."""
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
    page.evaluate("""async ()=>{
          const T=await import('three')
          const {loadAvatar}=await import('../characters/avatar-builder.js')
          const {createActor}=await import('../characters/rig.js')
          const {createController,FIXED_DT:dt}=await import('../characters/motion.js')
          const {setModelDetail}=await import('../characters/model-tier.js')
          const {heroStudy}=await import('../upgrades/hero.js')
          const name='sippy'
          const rig=createActor(name,1.78)
          const build=await loadAvatar(name,'high')
          rig.studio=true
          const pose=build(rig)
          setModelDetail(rig.root,'high')
          const ctrl=createController(rig)
          await rig.loadSecondary()
          const enhance=heroStudy(rig)
          const p=new T.Vector3(),q=new T.Quaternion()
          const log=(...a)=>console.log(JSON.stringify([name,...a]))
          const input={x:0,z:0,emote:false,run:false,roll:false,jump:false}
          function step(f){
           input.emote=f===5
           const frame=ctrl.step(dt,input)
           enhance(frame,f*dt)
           pose(frame)
           ctrl.finishPose()
           rig.root.updateWorldMatrix(true,true)
           return frame
          }
          const check=(ok,label)=>{if(!ok) throw Error(name+' '+label)}

          const world=n=>n.getWorldPosition(new T.Vector3())

          const watch=rig.garments.surfaces.watch[0].parent.children[1]
          const face=rig.head.getObjectByName('sippy-head')
          const eyes=face.children.filter(g=>g.children.some(n=>n.material?.userData.blueprintId==='sclera'))
          const apertures=eyes.map(g=>{
            const globe=g.children.find(n=>n.material?.userData.blueprintId==='sclera')
            const shader={uniforms:{},vertexShader:'',fragmentShader:''}
            globe.material.onBeforeCompile(shader)
            return shader.uniforms.eyeGaze
          })
          ctrl.reset(0,0)

          check(eyes.length===2,'missing eye')
          const skin=face.getObjectByName('sippy-face-sculpt')
          const knit=rig.chest.getObjectByName('Folded knit collar')
          const strap=rig.garments.surfaces.watch[0]
          const rim=[],chin=[],a=new T.Vector3(),b=new T.Vector3()
          const matrix=new T.Matrix4()
          let start=Infinity
          for(let j=0;j<strap.geometry.attributes.position.count;j++) {
            const y=strap.geometry.attributes.position.getY(j)
            start=Math.min(start,y)
          }
          for(let j=0;j<skin.geometry.attributes.position.count;j++){
            skin.getVertexPosition(j,p)
            if(p.y<.036&&p.z>.012&&Math.abs(p.x)<.049)chin.push(j)
          }
          for(let j=0;j<knit.geometry.attributes.position.count;j++) {
            knit.getVertexPosition(j,p)
            if(knit.geometry.attributes.uv.getY(j)>.96&&p.z>.023)rim.push([j,new T.Vector3()])
          }
          const r={samples:0,strap:1000*(start-rig.handL.position.y)*rig.height,gap:999,distance:999,miss:0,tilt:0,step:0}
          const last=[]
          ctrl.reset(0,0)
          for(let f=0;f<=150;f++){
            const frame=step(f),u=frame.emote
            if(u<0)continue
            const read=u>.35&&u<.625
            const w=world(watch)
            const eyeDirection=p.copy(world(eyes[0])).add(world(eyes[1])).multiplyScalar(.5).sub(w)
            if(read)r.tilt=Math.max(r.tilt,eyeDirection.angleTo(a.set(0,0,1).applyQuaternion(watch.getWorldQuaternion(q)))*180/Math.PI)
            for(const [k,eye] of eyes.entries()){
              const site=apertures[k].value
              // Invert the shader's projected gaze at the horizontal and
              // vertical radii of its dome. Use physical head axes.
              a.set(site.x/.0196,site.y/.0162,0)
              a.z=Math.sqrt(1-a.lengthSq())
              a.applyQuaternion(face.getWorldQuaternion(q))
              if(last[k])r.step=Math.max(r.step,180/Math.PI*last[k].angleTo(a))
              last[k]=a.clone()
              if(!read)continue
              b.copy(w).sub(world(eye))
              r.samples++
              r.distance=Math.min(r.distance,b.length()*1000)
              r.miss=Math.max(r.miss,180/Math.PI*b.angleTo(a))
            }
            // Search the upper collar for points underneath the low jaw.
            // Limit each horizontal offset to three rig-local thousandths.
            matrix.copy(rig.chest.matrixWorld).invert().multiply(face.matrixWorld)
            for(const [j,out] of rim)knit.getVertexPosition(j,out)
            for(const j of chin){
              skin.getVertexPosition(j,a).applyMatrix4(matrix)
              for(const [,pt] of rim){
                if(Math.abs(a.x-pt.x)>.003||Math.abs(a.z-pt.z)>.003)continue
                r.gap=Math.min(r.gap,(a.y-pt.y)*rig.height*1000)
              }
            }
          }
          log(r)
          check(r.samples>60&&r.miss<1&&r.distance>240&&r.tilt<15,'watch aim')
          check(r.step<10&&r.gap>0&&r.gap<999&&r.strap>1,'proximal fit')
    }""")
    browser.close()
