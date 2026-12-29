"""Check attached roots across the campus, gallery and estate portrait rigs."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Served docs directory")
parser.add_argument("rows", nargs="*", type=int)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.on("console", lambda c: print(c.text, flush=True) if c.type == 'log' else None)
    print(page.evaluate("""async subset=>{
      const {revision}=await import('../upgrades/revision.js')
      const {dispose}=await import('./models.js')
      const T=await import('three')
      const pt=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3()
      const root=(p,i)=>pt.fromBufferAttribute(p,i).lerp(d.fromBufferAttribute(p,i+1),.5)
      // Recover bindings from actual triangle edges. The check uses no
      // internal comb state, including when the motion is scrubbed back.
      function bind(head,strands) {
        const {position:p,locks}=head.attributes,f=strands.attributes.position
        const idx=head.index.array, roots=[]
        let last=-1
        for(let i=0;i<strands.index.count;i+=6){
          const k=strands.index.getX(i)
          if(last!==k)roots.push(k)
          last=k+2
        }
        if(!roots.length)throw Error('No ribbons')
        const edges=[]
        for(let i=0;i<idx.length;i+=3) {
          const j=idx[i],k=idx[i+1],l=idx[i+2]
          if(locks.getZ(j)<.55||locks.getZ(k)<.55||locks.getZ(l)<.55)continue
          edges.push(j,k,k,l,l,j)
        }
        const samples=[]
        for(let n=0;n<9;n++){
          const k=roots[Math.floor((roots.length-1)*n/8)]
          root(f,k)
          let near=Infinity,match
          for(let i=0;i<edges.length;i+=2) {
            const x=edges[i],y=edges[i+1]
            a.fromBufferAttribute(p,x)
            b.fromBufferAttribute(p,y).sub(a)
            const t=T.MathUtils.clamp(d.subVectors(pt,a).dot(b)/(b.lengthSq()||1),0,1)
            const distance=a.addScaledVector(b,t).distanceToSquared(pt)
            if(distance<near){near=distance;match={k,x,y,t}}
            if(near<1e-16)break
          }
          samples.push(match)
        }
        return samples
      }
      let count=0,heads=0,checked=0,replay=0,error=0,budget=0,span=0
      for(const [i,row] of cast.entries()){
        if(subset.length&&!subset.includes(i))continue
        if(!(row.tab==='ISG'||(row.kind==='Human'&&(['Uni','Sip Academy'].includes(row.tab)||row.image.includes('tours-astra')))))continue
        const rootModel=await revision(row,new AbortController().signal)
        try {
          rootModel.userData.animate(.37)
          const tests=[]
          rootModel.traverse(obj=>{
            if(!obj.geometry?.attributes.locks)return
            const hair=obj.getObjectByName('Swept fibres')
            if(!hair||hair.parent!==obj||!hair.material.forceSinglePass)throw Error('Missing hair '+i)
            const {position:p,normal:n}=hair.geometry.attributes
            budget=Math.max(budget,p.count)
            const anchors=bind(obj.geometry,hair.geometry)
            tests.push({anchors,p,n,P:obj.geometry.attributes.position,rest:p.array.slice()})
            heads++
          })
          if(!tests.length)throw Error('Missing head '+i)
          for(const t of [1.52,3.137,.37]) {
            rootModel.userData.animate(t)
            for(const {anchors,p,n,P,rest} of tests) {
              if(!p.array.every(Number.isFinite)||!n.array.every(Number.isFinite))throw Error('Nonfinite hair '+i)
              for(const {k,x,y,t:u} of anchors) {
                const anchor=a.fromBufferAttribute(P,x).lerp(b.fromBufferAttribute(P,y),u)
                error=Math.max(error,1000*root(p,k).distanceTo(anchor))
                if(error>.001)throw Error('Root slip '+i+' / '+error)
                checked++
              }
              for(let j=0;j<p.count;j+=2)span=Math.max(span,1000*a.fromBufferAttribute(p,j).distanceTo(b.fromBufferAttribute(p,j+1)))
              if(t===.37)for(let j=0;j<p.array.length;j++)replay=Math.max(replay,1000*Math.abs(p.array[j]-rest[j]))
            }
          }
          if(++count%32===0)console.log(JSON.stringify({count,heads,error,replay,span,budget}))
        }finally{dispose(rootModel)}
      }
      const result={count,heads,checked,error,replay,budget,span}
      if(!(count===(subset.length||256)&&span<1.3&&replay<.002&&budget<28000))throw Error(JSON.stringify(result))
      return result
    }""", args.rows))
    browser.close()
