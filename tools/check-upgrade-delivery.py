"""Check the visible studio delivery props around release, impact and reverse seeks."""
import os
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    p=b.new_page(reduced_motion='reduce')
    p.goto(sys.argv[1].rstrip('/')+'/people/')
    p.wait_for_selector('article')
    print(p.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js')
      const actor=key=>revision(cast.find(r=>r.image.endsWith('/'+key+'.webp')),new AbortController().signal)
      const picker=await actor('tours-astra01')
      const basket=picker.getObjectByName('Previous delivery'),cane=picker.getObjectByName('Next sprig')
      if(!basket || !cane)throw Error('missing clusters')
      const source=picker.children.find(n=>n.geometry?.attributes.astraSurface&&Number.isFinite(n.geometry.drawRange.count))
      const first=n=>Array.from(n.geometry.attributes.position.array.subarray(0,3))
      const sample=t=>{
        picker.userData.animate(t)
        if(source.geometry.groups[0].count!==cane.geometry.attributes.position.count)throw Error('duplicate')
        return [first(source),first(basket),first(cane),basket.userData.coverage,cane.userData.coverage]
      }
      const a=sample(2.65),b=sample(2.66)
      const step=a.slice(0,3).map((v,i)=>Math.hypot(...v.map((x,j)=>x-b[i][j])))
      if(Math.max(...step)>.001||Math.abs(a[3]-b[3])>.04)throw Error(JSON.stringify([a,b]))
      sample(3.7)
      if(JSON.stringify(sample(2.65))!==JSON.stringify(a))throw Error('picker seek')
      const host=await actor('shots-1')
      const [,,,,jet,splash]=host.skeleton.bones
      let hits=0,firstHit=null
      for(let i=60;i<320;i++){
        host.userData.animate(i/100)
        if(splash.scale.x>.001){
          if(jet.position.y-jet.scale.y>splash.position.y)throw Error('early splash '+i)
          hits++;firstHit??=i/100
        }
      }
      if(hits<190)throw Error('lost pour '+hits)
      host.userData.animate(.8)
      if(splash.scale.x>.001)throw Error('reverse pour')
      return {stepInches:step.map(x=>x/.0254),firstHit,hits}
    }"""),flush=True)
    b.close()
