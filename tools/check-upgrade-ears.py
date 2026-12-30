"""Exercise the two head attachments independently of hair and camera motion."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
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
          const source=await model(row,signal)
          const head=m=>m.getObjectByName(index?'face and band':'sippy-head')
          const skin=m=>index?head(m).children.find(n=>n.name==='Roma face and band'&&n.material.metalness<.1)
                              :m.getObjectByName('sippy-face-sculpt')
          const before=skin(source).geometry.index.count
          const rig=await revision(row,signal)
          const expect=(ok,label)=>{if(!ok)throw Error(row.name+' '+label)}
          const profile=head(rig)
          const result={name:row.name,count:0,side:[],frames:0,anchor:0}
          const pad=new T.Vector3(),closest=new T.Vector3(),tri=new T.Triangle()
          if(index) {
            const removed=before-skin(rig).geometry.index.count/4
            expect(removed===4*16*8*6,'replaced oval triangles '+removed)
            expect(skin(source).geometry.index.count===before,'original head changed')
          }
          for(const side of [-1,1]){
            const ear=profile.getObjectByName('Auricle '+side)
            expect(!source.getObjectByName('Auricle '+side),'edited original')
            const g=ear.geometry,p=g.attributes.position
            expect(p.array.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite),'invalid ear')
            const box=new T.Box3().setFromBufferAttribute(p)
            const size=box.getSize(new T.Vector3())
            expect(size.y>.055&&size.y<.13&&size.z>.025,'profile dimensions')
            const A=g.index.array
            let best=1,area=1,concha=0
            pad.set((index?.086:.070)*side, index?.060:.053, .004)
            for(let k=0;k<A.length;k+=3) {
              tri.setFromAttributeAndIndices(p,A[k],A[k+1],A[k+2])
              area=Math.min(area,tri.getArea())
              best=Math.min(best,tri.closestPointToPoint(pad,closest).distanceTo(pad))
              tri.getNormal(closest)
              const mid=tri.getMidpoint(new T.Vector3())
              if(closest.x*side>.3&&Math.abs(mid.y-(index?.082:.070))<.025)concha++
            }
            expect(area>1e-12&&concha>100,'inverted or pinched folds')
            result.side.push({height:1000*size.y,minArea:area,stud:index?1000*best:null})
            if(index) expect(best<.006,'detached stud '+best)
            result.count++
          }
          const inv=new T.Matrix4()
          for(const key of ['Run','Jump','Emote','Roll']){
            rig.userData.selectAction(key)
            for(let f=0;f<=96;f+=3){
              rig.userData.animate(f/60,3/60)
              rig.updateMatrixWorld(true)
              inv.copy(profile.matrixWorld).invert()
              for(const sign of [-1,1]){
                const e=profile.getObjectByName('Auricle '+sign)
                const v=pad.setFromMatrixPosition(e.matrixWorld).applyMatrix4(inv)
                result.anchor=Math.max(result.anchor,v.length())
              }
              result.frames++
            }
          }
          expect(result.anchor<1e-6,'ear slipped during motion')
          dispose(rig)
          dispose(source)
          return result
        }""", i), flush=True)
    browser.close()
