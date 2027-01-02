"""Check independent lock volumes and gaps in their rear projection."""
import os
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),
                                 args=['--enable-unsafe-swiftshader'])
    for tier, width, height in [('high', 1440, 900), ('mid', 768, 1024), ('low', 390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                is_mobile=tier == 'low', has_touch=tier == 'low')
        page.route('**/people/people.js', lambda route: route.fulfill(body=''))
        page.goto(sys.argv[1].rstrip('/') + '/people/?tier=' + tier)
        page.on('console', lambda m: print(tier, m.text, flush=True) if m.type == 'log' else None)
        page.evaluate("""async () => {
          const T=await import('three')
          const {revision}=await import('../upgrades/revision.js')
          const {createSurface}=await import('../upgrades/surface.js')
          const {dispose}=await import('./models.js')
          for(const id of ['cast-harvester','cast-cellar-worker','cast-oarsman','cast-pier-hand','shots-4']){
            const row=cast.find(r=>r.image.endsWith('/'+id+'.webp'))
            const actor=await revision(row,new AbortController().signal)
            const surface=await createSurface(actor,row,new AbortController().signal)
            surface.apply({})
            actor.userData.animate(0,0)
            actor.updateMatrixWorld(true)
            const locks=actor.getObjectByName('Brim locks')
            const {index,attributes:{position:p}}=locks.geometry
            const parent=Array.from({length:p.count},(_,i)=>i),edges=new Map()
            function component(i){
              while(parent[i]!==i)i=parent[i]
              return i
            }
            // Intersect every projected triangle edge with 1 mm columns
            // across the central 120 mm. Lowest intersection is the tip line.
            const hem=Array(121).fill(Infinity)
            for(let j=0;j<index.count;j+=3){
              for(let k=0;k<3;k++){
                const a=index.getX(j+k),b=index.getX(j+(k+1)%3)
                parent[component(a)]=component(b)
                const edge=Math.min(a,b)*p.count+Math.max(a,b)
                edges.set(edge,(edges.get(edge)||0)+1)
              }
            }
            // Include the rest of the groom. A continuous underlayer
            // can hide the gaps even when the added locks are separate.
            const local=locks.parent.matrixWorld.clone().invert()
            function project(mesh,accept=()=>true){
              const {index,attributes:{position}}=mesh.geometry
              const map=local.clone().multiply(mesh.matrixWorld)
              const points=Array.from({length:position.count},(_,i)=>accept(i)
                ? mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(map).multiplyScalar(1000)
                : null)
              const point=i=>points[index?index.getX(i):i]
              for(let j=0;j<(index?.count??position.count);j+=3){
                for(let k=0;k<3;k++){
                  const a=point(j+k),b=point(j+(k+1)%3)
                  if(!a||!b||a.x===b.x||Math.min(a.z,b.z)>0)continue
                  const from=Math.max(-60,Math.ceil(Math.min(a.x,b.x)))
                  const to=Math.min(60,Math.floor(Math.max(a.x,b.x)))
                  for(let c=from;c<=to;c++){
                    const y=a.y+(b.y-a.y)*(c-a.x)/(b.x-a.x)
                    hem[c+60]=Math.min(hem[c+60],y)
                  }
                }
              }
            }
            project(locks)
            if(actor.userData.equipPanels){
              const {skinIndex,finishMask}=actor.geometry.attributes
              project(actor,i=>skinIndex.getX(i)===actor.userData.equipPanels.y&&finishMask.getY(i)>.9)
              const strands=actor.getObjectByName('Combed strands')
              if(strands)project(strands)
            }else{
              project(actor.getObjectByName('Swept hair'))
              project(actor.getObjectByName('Hair wisps'))
            }
            const count=new Set(parent.map((_,i)=>component(i))).size
            const open=[...edges.values()].filter(n=>n!==2).length
            // Count gaps at least 5 mm deep between tips on either side.
            // Count each contiguous opening only once.
            let gaps=0,inside=false,depth=0
            for(let i=1;i<hem.length-1;i++){
              const floor=Math.max(Math.min(...hem.slice(Math.max(0,i-16),i)),
                                   Math.min(...hem.slice(i+1,i+17)))
              depth=Math.max(depth,hem[i]-floor)
              const gap=hem[i]-floor>=5
              if(gap&&!inside)gaps++
              inside=gap
            }
            console.log(JSON.stringify({id,count,open,gaps,depthMM:Number(depth.toFixed(1))}))
            if(open||count<10||gaps<3||depth<15||!hem.every(Number.isFinite))throw Error(id+' rear locks')
            surface.dispose?.()
            dispose(actor)
          }
        }""")
        page.close()
    browser.close()
