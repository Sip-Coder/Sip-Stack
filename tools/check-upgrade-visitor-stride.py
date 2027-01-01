"""Measure changes in visitor hip, knee and ankle motion through all four strides."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Root of the served docs directory')
parser.add_argument('ids', nargs='*', type=int, help='Optional visitor numbers 1 to 36')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'log' else None)
    page.evaluate("""async ids=>{
      const {model,dispose}=await import('./models.js')
      const {museumStudy}=await import('../upgrades/museum.js')
      const visitors=cast.filter(a=>a.tab==='ISG'&&a.kind==='Human')
      if(visitors.length!==36) throw Error('Incomplete gallery')
      const fps=60
      const norm=p=>Math.hypot(...p)
      const diff=(p,q)=>p.map((x,i)=>x-q[i])
      for(const id of ids){
        const actor=await model(visitors[id-1],new AbortController().signal,true)
        const spec=actor.userData.wardrobe
        museumStudy(actor)
        const {walk,pause}=spec.studioTiming
        let legs
        spec.inspectStride=feet=>{legs=feet}
        const stats={id,frames:0,hip:0,knee:0,ankle:0,hipThird:0,kneeThird:0}
        const last={}
        // First differences are frame displacements, second differences
        // show how sharply these change. Report both higher orders in mm.
        function sample(key,side,p){
          const entry=last[key+side]??={}
          const d=entry.p && diff(p,entry.p)
          const a=entry.d && diff(d,entry.d)
          if(a) stats[key]=Math.max(stats[key],10*norm(a))
          if(entry.a && key!=='ankle')
            stats[key+'Third']=Math.max(stats[key+'Third'],10*norm(diff(a,entry.a)))
          Object.assign(entry,{p,d,a})
        }
        try {
          const end=Math.ceil(walk*fps)+2
          // Begin just before the loop, while both soles are still down.
          for(let f=-3;f<=end;f++){
            actor.userData.animate(walk+pause+f/fps)
            stats.frames++
            for(const s of [-1,1]){
              const {x,ay,az,kx,ky,kz,hx,hy,hz}=legs[s]
              sample('hip',s,[hx,hy,hz])
              sample('knee',s,[kx,ky,kz])
              sample('ankle',s,[x,ay,az])
            }
          }
          const report=JSON.stringify(stats,(k,v)=>typeof v==='number'?+v.toFixed(5):v)
          console.log(report)
          if(!(stats.hip<1.1 && stats.knee<4 && stats.ankle<5.3 &&
            stats.hipThird<.8 && stats.kneeThird<4.3)) throw Error('Abrupt visitor step '+report)
        }finally{dispose(actor)}
      }
    }""", args.ids or list(range(1, 37)))
    browser.close()
