"""Measure the actual shoe vertices after posing and a backward seek."""
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROME"),
                                args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.route("**/people/people.js", lambda route: route.fulfill(body=""))
    page.goto(sys.argv[1].rstrip("/")+"/people/")
    page.on("console", lambda msg: print(msg.text, flush=True) if msg.type == "log" else None)
    page.evaluate("""async () => {
      const {TourPeople}=await import('../campus/people.js?v=carry1')
      const {revision}=await import('../upgrades/revision.js')
      const {dispose}=await import('./models.js')
      let rig
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key]
        TourPeople[key]=(...args)=>rig=build(...args)
      }
      for(const id of ['uni-17','pedia_uni-17','tours-isg01']){
        const row=cast.find(r=>r.image.endsWith('/'+id+'.webp'))
        if(id.startsWith('tours-')){
          dispose(await revision(row,new AbortController().signal))
          const portrait=window.visitorPortrait
          window.visitorPortrait=(...args)=>{
            const figure=portrait(...args)
            rig=figure.rig
            return figure
          }
        }
        const actor=await revision(row,new AbortController().signal)
        let timing,body
        actor.traverse(n=>{
          if(n.userData.studioTiming)timing=n.userData.studioTiming
          if(n.userData.rollShoes)body=n
        })
        const {arrival,pause,offset,pace}=timing
        const start=timing.ramp ? timing.ramp/2 : arrival+pause-offset%(arrival+pause)+.23
        const period=timing.ramp ? (timing.walk-timing.ramp)/4 : 1/pace
        const shoes=rig.groups.filter(g=>g.shoe)
        const p=rig.positions, allowed=new Uint8Array(p.length)
        let stature=body?.userData.proportionFit?.stature/100
        if(!stature){stature=0;for(let i=1;i<p.length;i+=3)stature=Math.max(stature,p[i])}
        let maxLift=0,contact=0,ratio=0,repeat
        for(const g of shoes)allowed.fill(1,g.from,g.to)
        for(const k of [...Array(41).keys(),20]){
          actor.userData.animate(start+(1+k/40)*period,.01)
          if(k===20){
            if(repeat && repeat.some((v,i)=>allowed[i]&&Math.abs(v-p[i])>1e-6))throw Error('seek')
            repeat=p.slice()
          }
          for(const g of shoes){
            let z0=Infinity,z1=-Infinity,low=Infinity
            for(let i=g.from;i<g.to;i+=3){
              z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])
              low=Math.min(low,p[i+1])
            }
            if(!(low>=-1e-5))throw Error("floor penetration")
            ratio=Math.max(ratio,(z1-z0)/stature)
            function sole(a,b){
              let floor=Infinity
              for(let i=g.from;i<g.to;i+=3){
                const u=(p[i+2]-z0)/(z1-z0)
                if(u>=a&&u<=b)floor=Math.min(floor,p[i+1])
              }
              return floor
            }
            const heel=sole(0,.2),tip=sole(.87,1),ball=sole(.70,.83)
            if(tip<.001 && heel>maxLift){maxLift=heel;contact=ball}
          }
        }
        console.log(JSON.stringify({id,ratio,maxLift,contact}))
        if(shoes.length!==2 || !(ratio>.135 && ratio<.17 && maxLift>.025 && contact<.004))throw Error(id)
        if(!body)throw Error('missing flex')
        actor.userData.animate(start+1.52*period,.01)
        const before=p.slice()
        body.userData.rollShoes()
        if(before.some((v,i)=>!allowed[i]&&v!==p[i]))throw Error('outside shoe group')
        dispose(actor)
      }
      // The near walker's moving packet also contains leather accessories.
      // Check both boot rings independently of the studio selector.
      const T=await import('three'),rubber=new T.Color(0x281f1b)
      const row=cast.find(r=>r.image.endsWith('/tours-astra04.webp'))
      const walker=await revision(row,new AbortController().signal)
      let repeat
      for(const time of [.32,.9,.32]){
        walker.userData.animate(time)
        const contacts=[]
        for(const node of walker.children)if(node.isMesh && node.visible){
          const {position:p,color,astraSurface}=node.geometry.attributes
          if(!astraSurface)continue
          const ids=[]
          for(let i=0;i<Math.min(p.count,node.geometry.drawRange.count);i++){
            if(Math.abs(color.getX(i)-rubber.r)<1e-6 && Math.abs(color.getY(i)-rubber.g)<1e-6 &&
               Math.abs(color.getZ(i)-rubber.b)<1e-6)ids.push(i)
          }
          if(ids.length!==288)continue
          for(const i of [ids[0],ids[144]]){
            const lift=p.getY(i+48)-p.getY(i)
            if(lift>.05)contacts.push(Math.abs(p.getY(i+18)-p.getY(i)))
          }
        }
        console.log(JSON.stringify({time,contacts}))
        if(contacts.length!==1||contacts[0]>.0001)throw Error('estate toe-off')
        if(time===.32){
          if(repeat!=null&&Math.abs(repeat-contacts[0])>1e-7)throw Error('estate seek')
          repeat=contacts[0]
        }
      }
      dispose(walker)
      // Hero rig coordinates are normalized to standing height.
      for(const id of ['cast-sippy','cast-roma']){
        const actor=await revision(cast.find(r=>r.image.endsWith('/'+id+'.webp')),new AbortController().signal)
        actor.userData.selectAction('Walk')
        actor.userData.animate(0,.05)
        actor.updateMatrixWorld(true)
        for(const side of ['L','R']){
          const foot=actor.getObjectByName('foot'+side),v=new T.Vector3()
          const local=foot.matrixWorld.clone().invert()
          let heel=Infinity,toe=-Infinity
          foot.traverse(n=>{
            if(!n.isMesh)return
            const map=local.clone().multiply(n.matrixWorld),p=n.geometry.attributes.position
            for(let i=0;i<p.count;i++){
              v.fromBufferAttribute(p,i).applyMatrix4(map)
              heel=Math.min(heel,v.z)
              toe=Math.max(toe,v.z)
            }
          })
          const length=toe-heel
          console.log(JSON.stringify({id,side,length}))
          const skin=actor.getObjectByName((side==='L'?'Left':'Right')+' foot skin')
          if(!skin?.isSkinnedMesh||!skin.geometry.attributes.position.count)throw Error(id+' missing foot skin')
          for(const action of ['Idle','Walk']){
            actor.userData.selectAction(action)
            let clearance=Infinity
            for(let frame=0;frame<90;frame++){
              actor.userData.animate(0,1/60)
              actor.updateMatrixWorld(true)
              const map=foot.matrixWorld.clone().invert().multiply(skin.matrixWorld)
              for(let i=0;i<skin.geometry.attributes.position.count;i++){
                skin.getVertexPosition(i,v).applyMatrix4(map)
                clearance=Math.min(clearance,toe-v.z)
              }
            }
            console.log(JSON.stringify({id,side,action,clearanceMM:clearance*foot.getWorldScale(v).z*1000}))
            if(!(clearance>.002))throw Error(id+' foot skin beyond toe cap')
          }
          if(!(length>=.145&&length<=.16))throw Error(id+' sneaker length')
        }
        // A shorter heel can delay support during a tuck. Use the same
        // hip acceleration limits as check-upgrade-hero-roll on the fitted rig.
        actor.userData.selectAction('Roll')
        const hips=actor.getObjectByName('hips'),path=[]
        let peak=0
        for(let k=0;k<48;k++){
          if(k)actor.userData.animate(0,1/60)
          path.push(hips.getWorldPosition(new T.Vector3()).sub(actor.position))
          if(k>=2)peak=Math.max(peak,path[k].clone().addScaledVector(path[k-1],-2)
            .add(path[k-2]).length()*3600)
        }
        console.log(JSON.stringify({id,rollHipAcceleration:peak}))
        if(!(peak>0&&peak<(id==='cast-roma'?350:450)))throw Error(id+' roll support')
        dispose(actor)
      }
      // Equip's lower outsole ring alternates bottom and welt vertices.
      // Check both shoes in their local sagittal plane, sampling the posed
      // vertices separately for world-space clearance.
      for(const id of ['shots-7','shots-3','shots-1']){
        const actor=await revision(cast.find(r=>r.image.endsWith('/'+id+'.webp')),new AbortController().signal)
        const {duration,animate,equipPanels}=actor.userData
        const {skinIndex,position}=actor.geometry.attributes
        const v=new T.Vector3()
        for(const joint of [equipPanels.z-1,equipPanels.w-1]){
          const bone=actor.skeleton.bones[joint],ids=[]
          for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===joint)ids.push(i)
          if(ids.length<26)throw Error(id+' missing shoe')
          const extent=ids.map(i=>position.getZ(i)*bone.scale.z)
          const length=(Math.max(...extent)-Math.min(...extent))/actor.userData.equipStature
          console.log(JSON.stringify({id,joint,length}))
          if(!(length>=.15&&length<=.16))throw Error(id+' Equip length')
          if(id==='shots-1')continue
          const ring=ids.slice(4,26).filter((_,i)=>i%2===0)
          let airborne=0,peak=0,flex=0,low=Infinity,repeat
          for(const k of [...Array(121).keys(),37]){
            animate(duration*k/120)
            actor.updateMatrixWorld(true)
            let height=Infinity
            for(const i of ids)height=Math.min(height,actor.getVertexPosition(i,v).y)
            low=Math.min(low,height)
            const y=i=>position.getY(i)*bone.scale.y,z=i=>position.getZ(i)*bone.scale.z
            const heel=ring[5],toe=ring[0],dz=z(toe)-z(heel),dy=y(toe)-y(heel)
            if(dz<.15)throw Error(id+' missing outsole span')
            const deviation=Math.max(...ring.map(i=>
              Math.abs((y(i)-y(heel))*dz-(z(i)-z(heel))*dy)/Math.hypot(dz,dy)))
            if(height>.025){
              airborne++
              peak=Math.max(peak,deviation)
            }
            if(height<.004)flex=Math.max(flex,deviation)
            if(k===37){
              const sample=ids.flatMap(i=>[y(i),z(i)])
              if(repeat&&sample.some((x,j)=>Math.abs(repeat[j]-x)>1e-6))throw Error(id+' swing seek')
              repeat=sample
            }
          }
          console.log(JSON.stringify({id,joint,airborne,peak,flex,low}))
          if(airborne<20||peak>.008||low<-.00001)throw Error(id+' swing sole or floor')
        }
        dispose(actor)
      }
    }""")
    browser.close()

subprocess.run([sys.executable, str(Path(__file__).with_name("check-upgrade-village-oars.py")),
                sys.argv[1]], check=True)
