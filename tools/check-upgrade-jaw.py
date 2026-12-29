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
    browser.close()
