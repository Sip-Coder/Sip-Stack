"""Find live hand geometry on three Studio actors and check batch exclusion."""
import argparse
import json
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.route('**/people/people.js', lambda route: route.fulfill(body=''))
    page.goto(args.url.rstrip('/') + '/people/')
    for actor in ('uni-0', 'shots-1', 'cast-porter'):
        result = page.evaluate("""async id=>{
          const {revision}=await import('../upgrades/revision.js')
          const {createSurface}=await import('../upgrades/surface.js')
          const {batchProps}=await import('../upgrades/scene-optimize.js')
          const row=cast.find(r=>r.image.endsWith('/'+id+'.webp'))
          const signal=new AbortController().signal
          const root=await revision(row,signal)
          const finish=await createSurface(root,row,signal)
          const hands=[]
          root.traverseVisible(n=>{
            if(!n.isMesh)return
            const a=n.geometry.attributes
            // Campus deforms the contiguous body including its hand ranges.
            if((id==='uni-0' && a.stitch && a.dye && a.locks) ||
               n.userData.palms || a.handDetail || a.handMap)
              hands.push({node:n,g:n.geometry,mask:n.layers.mask})
          })
          const guard=batchProps(root,{tier:'low',finish})
          finish.prepareBatches?.()
          function audit(){
            for(const {node,g,mask} of hands)
              if(!mask || node.layers.mask!==mask || node.geometry!==g)throw Error(id+' batched hand')
          }
          audit()
          root.userData.animate(.7,1/60)
          guard()
          audit()
          return hands.map(({node,g,mask})=>({actor:id,name:node.name||node.parent?.name,
            attributes:Object.keys(g.attributes),vertices:g.attributes.position.count,
            skinned:!!node.isSkinnedMesh,usage:g.attributes.position.usage,
            before:mask,after:node.layers.mask}))
        }""", actor)
        print(json.dumps(result), flush=True)
        assert result, actor
    browser.close()
