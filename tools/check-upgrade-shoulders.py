"""Check shoulder seams in motion and the fit of the leather over the yoke."""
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
          const find=(m,name)=>m.getObjectByName(name)
          const skin=m=>find(m,'Subcutaneous torso and neck').geometry.attributes.position
          const neutral=skin(source).array.slice()
          const rig=await revision(row,signal)
          const expect=(ok,label)=>{if(!ok) throw Error(row.name+' '+label)}
          const point=(g,i)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i)
          const totals={name:row.name,samples:0,width:1,turn:0,gap:0,control:0}
          for(const sign of [-1,1]){
            const key='Set-in shoulder '+sign
            expect(!find(source,key),'modified archived yoke')
            const cap=find(rig,key)
            const g=cap.geometry
            expect(cap.parent.name==='chest'&&g.attributes.position.array.every(Number.isFinite),'bad shoulder')
            if(index===1) continue
            const id='Sippy leather pack strap '+sign
            const old=find(source,id).geometry
            const next=find(rig,id).geometry
            const columns=next.userData.pattern.columns
            for(const cloth of [old,next]){
              let last
              for(let j=4;j<=14;j++){
                const k=columns*j, v=point(cloth,k+columns-1).sub(point(cloth,k))
                if(cloth===next) totals.width=Math.min(totals.width,v.length())
                const field=cloth===next?'turn':'control'
                if(last) totals[field]=Math.max(totals[field],T.MathUtils.radToDeg(v.angleTo(last)))
                last=v
              }
            }
            // Sample the contact from the outer face of the leather to the pad,
            // using radial rays in the common parent frame.
            const ray=new T.Raycaster()
            const local=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
            for(let j=5;j<=13;j++){
              const p=point(next,columns*j+4)
              const direction=new T.Vector3(0,.125-p.y,.035-p.z).normalize()
              ray.set(p,direction)
              const hit=ray.intersectObject(local,false)[0]
              expect(hit,'strap misses shoulder')
              totals.gap=Math.max(totals.gap,hit.distance)
            }
            local.material.dispose()
          }
          if(!index) {
            expect(totals.turn<18&&totals.control>40,'rolled leather '+JSON.stringify(totals))
            expect(totals.width>.016&&totals.gap<.008,'saddle fit '+JSON.stringify(totals))
          }
          // The two cloth edges must coincide through the arm swing, and
          // the center of each embroidered crest must stay close to the cloth.
          const seams=index?[]:[-1,1].map(sign=>{
            const side=sign===1?'L':'R'
            const arm=find(rig,'upperArm'+side)
            const stitch=find(rig,'Set-in shoulder '+sign)
            const sleeve=find(rig,'sippy-sleeve-'+side)
            const crest=find(arm,'Embroidered sleeve vine')
            const {columns,along}=sleeve.geometry.userData.pattern
            const saddle=stitch.geometry.userData.pattern
            expect(saddle.columns===columns&&crest,'missing armhole or crest')
            const grid=new T.Triangle(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Vector3()
            const crestPoint=new T.Vector3(),c=new T.Vector3()
            const idx=sleeve.geometry.index
            const vertex=(out,n)=>sleeve.getVertexPosition(idx.getX(n),out).applyMatrix4(sleeve.matrixWorld)
            return ()=>{
              for(let i=0;i<columns;i++){
                sleeve.getVertexPosition(along*columns+i,a).applyMatrix4(sleeve.matrixWorld)
                const join=(columns+sign*columns/4-i)%columns
                stitch.getVertexPosition(saddle.along*columns+join,b).applyMatrix4(stitch.matrixWorld)
                totals.separation=Math.max(totals.separation,a.distanceTo(b))
              }
              crest.getWorldPosition(crestPoint)
              let closest=Infinity
              for(let j=15*columns*12;j<22*columns*12;j+=12){
                for(const k of [j,j+3]){
                  grid.set(vertex(a,k),vertex(b,k+1),vertex(c,k+2))
                  grid.closestPointToPoint(crestPoint,q)
                  closest=Math.min(closest,crestPoint.distanceTo(q))
                }
              }
              totals.crest=Math.max(totals.crest,closest)
            }
          })
          totals.crest=totals.separation=0
          const p=new T.Vector3()
          const torso=find(rig,'Subcutaneous torso and neck')
          for(const mode of ['Run','Emote','Roll','Jump','Walk']){
            rig.userData.selectAction(mode)
            for(let f=0;f<=80;f+=4){
              rig.userData.animate(f/60,4/60)
              rig.updateMatrixWorld(true)
              for(let j=0;j<skin(rig).count;j+=17){
                torso.getVertexPosition(j,p)
                expect(Number.isFinite(p.length()),mode+' skin')
              }
              for(const measure of seams)measure()
              totals.samples++
            }
          }
          expect(totals.separation<.00001&&totals.crest<.002,'armhole fit '+JSON.stringify(totals))
          expect(neutral.every((v,i)=>v===skin(source).array[i]),'changed original shoulder')
          // Render the hidden upper-arm layers in red and keep every other
          // visible mesh as a depth occluder. An exposed triangle used to
          // show through the jacket only from low or three-quarter angles.
          const view=new T.WebGLRenderer({antialias:false})
          const w=260,h=210
          view.setSize(w,h)
          const camera=new T.OrthographicCamera(-.208,.208,.168,-.168,.001,2)
          const pixels=new Uint8Array(w*h*4),gl=view.getContext()
          const chest=find(rig,'chest')
          const materials=[]
          let arms=0
          rig.traverseVisible(mesh=>{
            if(!mesh.isMesh)return
            const mark=/^(Left|Right) arm (skin|liner)$/.test(mesh.name)||(!index&&mesh.name.startsWith('Sleeve lining '))
            const mat=new T.MeshBasicMaterial({color:mark?0xffffff:0,side:mesh.material.side,vertexColors:mark})
            materials.push([mesh,mesh.material])
            mesh.material=mat
            if(!mark)return
            const pos=mesh.geometry.attributes.position
            const mask=new Float32Array(3*pos.count)
            for(let j=0;j<pos.count;j++)mask[j*3]=+(pos.getY(j)>.74)
            mesh.geometry.setAttribute('color',new T.BufferAttribute(mask,3))
            arms++
          })
          expect(arms===(index?2:4),'missing arm liners')
          let exposed=0
          const modes=index?['Run']:['Run','Emote','Walk']
          for(const action of modes){
            rig.userData.selectAction(action)
            const target=new T.Vector3()
            for(let f=0;f<=78;f++){
              if(f)rig.userData.animate(f/60,1/60)
              if(![8,29,46,78].includes(f))continue
              rig.updateMatrixWorld(true)
              target.set(0,.135,.03).applyMatrix4(chest.matrixWorld)
              for(const a of [-2.18,-1.07,0,.72,2.16]){
                camera.position.set(.58*Math.sin(a),.135+.29*Math.sin(a),.03+.58*Math.cos(a))
                  .applyMatrix4(chest.matrixWorld)
                camera.lookAt(target)
                view.render(rig,camera)
                gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
                for(let j=0;j<pixels.length;j+=4) exposed+=+(pixels[j]>127)
              }
            }
          }
          expect(gl.getError()===gl.NO_ERROR,'arm mask render')
          totals.exposed=exposed
          expect(exposed===0,'exposed upper arm pixels '+exposed)
          for(const [mesh,material] of materials){
            mesh.material.dispose()
            mesh.material=material
          }
          view.dispose()
          dispose(source)
          dispose(rig)
          return index?{name:row.name,samples:totals.samples,exposed}:totals
        }""", i), flush=True)
    browser.close()
