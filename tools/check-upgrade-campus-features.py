"""Track the actual eyelid edges and the roots of the new brow and lash strips."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Root of the served docs directory")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.on("console", lambda m: print(m.text, flush=True) if m.type == "log" else None)
    page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js')
      const {dispose}=await import('./models.js')
      const T=await import('three')
      const point=(p,index)=>new T.Vector3().fromBufferAttribute(p,index)
      for(const offset of [27,168]) for(const id of [0,1,2,5,6,8,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,80,81,82,83,86,87,88,89,90,91,92,93,94,95,96,97,98,103,104]){
        const row=cast[offset+id]
        const actor=await revision(row,new AbortController().signal)
        const detail=actor.getObjectByName('Lashes and brow fibres')
        const {position:p,locks,stitch}=detail.parent.geometry.attributes
        const hair=detail.geometry.attributes.position
        const eyes=[],brows=[]
        let lower=0,upper=0
        for(let i=0;i<p.count;i++){
          if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2) eyes.push(i)
          if(Math.abs(locks.getZ(i)-.36)<.001) {
            if(Math.abs(locks.getZ(i-1)-.36)>.001) brows.push([])
            brows.at(-1).push(i)
          }
          if(Math.abs(locks.getZ(i)+.23)<.001) upper++
          if(Math.abs(locks.getZ(i)+.4)<.001) lower++
        }
        if(eyes.length!==2||brows.length!==2||!lower||lower!==upper) throw Error('Feature mask '+row.name)
        const frames=132
        let min=1,max=0,worst=0,length=0,jump=0,previous
        const stored=hair.array.slice()
        for(let k=0;k<=frames;k++){
          actor.userData.animate(k/24,1/24)
          // Measure the actual opening after deformation, in metres.
          const gap=eyes.reduce((a,i)=>a+point(p,i+12).distanceTo(point(p,i+12+11*25)),0)*.5
          min=Math.min(min,gap);max=Math.max(max,gap)
          if(k)jump=Math.max(jump,Math.abs(gap-previous))
          previous=gap
          if(k%3 && gap>.001) continue
          for(const [side,eye] of eyes.entries()){
            const lid=Array.from({length:25},(_,i)=>point(p,eye+11*25+i))
            const brow=brows[side].map(i=>point(p,i))
            for(let i=0;i<67;i++){
              const start=9*(side*67+i)
              const root=point(hair,start).lerp(point(hair,start+1),.5)
              const tip=point(hair,start+8)
              // Nearest vertex overestimates distance to the patch.
              const skin=i<24?lid:brow
              let d=Infinity
              for(const v of skin)d=Math.min(d,root.distanceToSquared(v))
              worst=Math.max(worst,Math.sqrt(d))
              length=Math.max(length,root.distanceTo(tip))
            }
          }
        }
        actor.userData.animate(0,0)
        let drift=0
        for(let j=0;j<stored.length;j++) drift=Math.max(drift,Math.abs(stored[j]-hair.array[j]))
        const metrics={name:row.name,index:offset+id,min,max,worst,length,jump,drift}
        console.log(JSON.stringify(metrics))
        if(!(min<.0008&&max>.003&&worst<.005&&length<.006&&jump<.008&&drift<.00001))
          throw Error(JSON.stringify(metrics))
        dispose(actor)
      }
    }""")
    browser.close()
