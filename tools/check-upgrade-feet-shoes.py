"""Measure the actual shoe vertices after posing and a backward seek."""
import os
import sys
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
        const before=p.slice()
        body.userData.rollShoes()
        if(before.some((v,i)=>!allowed[i]&&v!==p[i]))throw Error('outside shoe group')
        dispose(actor)
      }
    }""")
    browser.close()
