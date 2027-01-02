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
      // Test skinned vertices, not just the scale of the wine bone.
      const T=await import('three')
      const {skinIndex}=host.geometry.attributes
      const ids=Array.from({length:skinIndex.count},(_,i)=>i).filter(i=>skinIndex.getX(i)===3)
      const liquid=host.geometry.groups.find(g=>skinIndex.getX(host.geometry.index.getX(g.start))===3)
      const sampleWine=time=>{
        host.userData.animate(time)
        host.updateMatrixWorld(true)
        const points=ids.map(i=>host.getVertexPosition(i,new T.Vector3()))
        const bounds=new T.Box3().setFromPoints(points)
        return [bounds.min.y-host.skeleton.bones[2].position.y,bounds.max.x-bounds.min.x,
                host.material[liquid.materialIndex].opacity]
      }
      const full=sampleWine(8.5)
      if(full[0]<.095 || full[1]<.079 || full[2]<.999)throw Error('missing wine')
      let previous=1
      for(let i=510;i<=558;i++){
        const [base,width,opacity]=sampleWine(i/60)
        if(Math.abs(base-full[0])>.0001 || Math.abs(width-full[1])>.0001 ||
           opacity>previous+.00001)throw Error('wine moved through stem at '+i)
        previous=opacity
      }
      if(previous>.001 || JSON.stringify(sampleWine(8.5))!==JSON.stringify(full))
        throw Error('wine reset or reverse seek')
      return {stepInches:step.map(x=>x/.0254),firstHit,hits}
    }"""),flush=True)
    b.close()
