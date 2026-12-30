"""Measure jaw motion and lip perimeter against both moving face surfaces."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    for i in range(2):
        print(page.evaluate("""async index=>{
          const T=await import('three')
          const {revision}=await import('../upgrades/revision.js')
          const {model,dispose}=await import('./models.js')
          const signal=new AbortController().signal
          const row=cast[index]
          const original=await model(row,signal)
          const rig=await revision(row,signal)
          const find=m=>m.getObjectByName(index?'face and band':'sippy-head')
          const skin=m=>index?find(m).children.find(n=>n.name==='Roma face and band'&&n.material.metalness<.1)
                          :m.getObjectByName('sippy-face-sculpt')
          const face=skin(rig),p=face.geometry.attributes.position
          const lips=index?[rig.getObjectByName('Roma smile')]:find(rig).children.filter(
            o=>o.geometry?.attributes.position.count===231&&o.morphTargetInfluences?.length===5)
          const result={name:row.name,frames:0,gap:-100,inner:100,chin:0,step:0}
          const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify(result))}
          check(lips.length===(index?1:2)&&!skin(original).morphTargetInfluences?.length,'original')
          const mouth=new T.Vector3(),ref=new T.Vector3(),tmp=new T.Vector3()
          const active=new Set(),indices=face.geometry.index.array
          let chin=0,min=1
          for(let j=0;j<p.count;j++){
            const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
            if(z>.021&&y<.051&&Math.abs(x)<.036)active.add(j)
            const d=Math.abs(x)+Math.abs(y-.013)
            if(z>.026&&d<min){min=d;chin=j}
          }
          const tris=[],pts=Array.from({length:p.count},()=>null)
          for(const j of active)pts[j]=new T.Vector3()
          for(let j=0;j<indices.length;j+=3){
            const [a,b,c]=[pts[indices[j]],pts[indices[j+1]],pts[indices[j+2]]]
            if(a&&b&&c)tris.push(new T.Triangle(a,b,c))
          }
          const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1))
          let last=null
          function sample(){
            result.frames++
            for(const j of active)face.getVertexPosition(j,pts[j])
            result.chin=Math.max(result.chin,1000*pts[chin].distanceTo(ref.fromBufferAttribute(p,chin)))
            if(last)result.step=Math.max(result.step,1000*pts[chin].distanceTo(last))
            last=pts[chin].clone()
            for(const upper of [false,true]){
              const mesh=lips[index||upper?0:1]
              mesh.updateMatrix()
              for(const rim of [false,true]){
                const row=index?(upper?18:12)+(rim===upper?5:0):(rim===upper?6:0)
                const width=index?35:33
                for(let x=3;x<width-2;x+=4) {
                  mesh.getVertexPosition(row*width+x,mouth).applyMatrix4(mesh.matrix)
                  ray.origin.set(mouth.x,mouth.y,.15)
                  let depth=0
                  for(const tri of tris)if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,tmp))depth=Math.max(depth,tmp.z)
                  check(depth>.027,'missing skin')
                  const gap=1000*(mouth.z-depth)
                  if(rim)result.gap=Math.max(result.gap,gap)
                  else result.inner=Math.min(result.inner,gap)
                }
              }
            }
          }
          for(const action of ['Emote','Run','Jump']){
            rig.userData.selectAction(action)
            last=null
            for(let f=0;f<=125;f++){
              rig.userData.animate(f/60,1/60)
              sample()
            }
          }
          check(result.chin>1&&result.step<1.5,'chin')
          check(result.gap<.25&&result.inner>-.25,'lip seam')
          dispose(original);dispose(rig)
          return result
        }""", i), flush=True)
    # Cheek deflation must leave the mandible seated. A jaw that falls back
    # with the cheek reads long and soft in profile.
    print(page.evaluate("""async ()=>{
      const {revision}=await import('../upgrades/revision.js')
      const signal=new AbortController().signal
      const seats=[]
      const sideZ=(p,count,y,x0,x1,band,scale=1)=>{
        let best=-1e9
        for(let i=0;i<count;i++){
          const x=Math.abs(p.getX(i)*scale), yy=p.getY(i)*scale, z=p.getZ(i)*scale
          if(x<x0||x>x1||Math.abs(yy-y)>band) continue
          if(z>best) best=z
        }
        return best
      }
      for(const [index,name,jawMin,dropMax,underMin] of [
        [0,'Sippy',0.036,0.004,0.0058],
        [1,'Roma',0.045,0.004,0.0030],
      ]){
        const rig=await revision(cast[index],signal)
        const skin=index?rig.getObjectByName('Roma face and band'):rig.getObjectByName('sippy-face-sculpt')
        const p=skin.geometry.attributes.position
        const jaw=sideZ(p,p.count,0.028,0.028,0.052,0.0022)
        const cheek=sideZ(p,p.count,0.056,0.028,0.052,0.0022)
        let under=1
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
          if(Math.abs(x)<0.012&&z>0.005&&z<0.035&&y<under) under=y
        }
        const seat={name,jaw:+jaw.toFixed(4),cheek:+cheek.toFixed(4),drop:+(cheek-jaw).toFixed(4),under:+under.toFixed(4)}
        if(!(jaw>=jawMin&&cheek-jaw<=dropMax&&under>=underMin))
          throw Error('jaw seat '+JSON.stringify(seat))
        seats.push(seat)
      }
      for(const [index,name,jawMin,mouthMin] of [
        [3,'Astra Sippy',114.5,143.0],
        [4,'Astra Roma',96.0,140.0],
      ]){
        const rig=await revision(cast[index],signal)
        rig.userData.animate?.(0)
        const face=rig.getObjectByName('Guide expression')
        const p=face.geometry.attributes.position
        const n=56*60*6
        const jaw=sideZ(p,n,-106,70,110,3,1000)
        let mouth=-1e9
        for(let i=0;i<n;i++){
          const x=p.getX(i)*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000
          if(Math.abs(x)<12&&Math.abs(y+90)<3&&z>mouth) mouth=z
        }
        const seat={name,jaw:+jaw.toFixed(1),mouth:+mouth.toFixed(1)}
        if(!(jaw>=jawMin&&mouth>=mouthMin))
          throw Error('jaw seat '+JSON.stringify(seat))
        seats.push(seat)
      }
      return seats
    }"""), flush=True)
    browser.close()
