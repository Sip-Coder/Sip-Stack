"""Validate both load-bearing legs and actual shoe vertices through the gallery stop."""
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
      const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
      const fps=24
      for(const id of ids){
        const actor=await model(visitors[id-1],new AbortController().signal,true)
        const spec=actor.userData.wardrobe
        museumStudy(actor)
        const {walk,pause}=spec.studioTiming
        const {position}=actor.geometry.attributes
        const shoes={}
        let legs,travel,frames=0
        const inspect=spec.studioStep
        spec.studioStep=(m,...params)=>{
          for(const g of m.groups) if(g.shoe&&!shoes[g.side]){
            // Observe the actual flat sole in world space. Checking an
            // assumed pivot here used to mask sliding on larger shoes.
            const floor=[]
            for(let i=g.from;i<g.to;i+=3) if(m.V[i+1]===0) floor.push(i/3)
            if(!floor.length) throw Error('Missing sole '+g.name)
            const edge=sign=>floor.reduce((a,b)=>sign*(m.V[3*a+2]-m.V[3*b+2])>0?a:b)
            shoes[g.side]={...g,heel:edge(-1),toe:edge(1)}
          }
          return inspect(m,...params)
        }
        spec.inspectStride=(pair,cm)=>{legs=pair;travel=cm;frames++}
        let error=0,peak=0,pop=0,gap=0,slip=0,rise=0,lift=0,broken=0
        const bends=[],last={},contacts={1:0,[-1]:0}
        const length=38.32
        const end=walk+pause
        const n=Math.ceil(end*fps)
        try {
          for(let k=0;k<=n;k++){
            actor.userData.animate(k/fps,1/fps)
            let floor=Infinity
            for(const s of [-1,1]){
              const l=legs[s],{x,y,ay,az,kx,ky,kz,hx,hy,hz,z,sn,cs,planted}=l
              const ankle=[x,ay,az],hip=[hx,hy,hz],knee=[kx,ky,kz]
              const A=dist(ankle,knee),B=dist(hip,knee)
              error=Math.max(error,Math.abs(A-length),Math.abs(B-length))
              const bend=Math.acos((dist(hip,ankle)**2-A*A-B*B)/(2*A*B))*180/Math.PI
              const shoe=shoes[s]
              let bottom=Infinity
              for(let i=shoe.from/3;i<shoe.to/3;i++) bottom=Math.min(bottom,100*position.getY(i))
              floor=Math.min(floor,bottom)
              const prev=last[s]
              const world=i=>[100*position.getX(i),100*position.getY(i),travel+100*position.getZ(i)]
              const heel=world(shoe.heel),toe=world(shoe.toe)
              if(planted&&Math.min(Math.abs(heel[1]),Math.abs(toe[1]))>.00001)throw Error("No pivot contact "+id)
              if(planted){
                gap=Math.max(gap,Math.abs(bottom))
                if(prev?.planted&&k/fps<end){
                  if(Math.abs(heel[1])+Math.abs(prev.heel[1])<.00001) slip=Math.max(slip,dist(prev.heel,heel))
                  if(Math.abs(toe[1])+Math.abs(prev.toe[1])<.00001) slip=Math.max(slip,dist(prev.toe,toe))
                }
                if(k/fps<walk) bends.push(bend)
              }else{
                if(prev?.planted)contacts[s]++
                lift=Math.max(lift,bottom)
              }
              if(prev){
                peak=Math.max(peak,dist(knee,prev.knee))
                pop=Math.max(pop,Math.abs(hy-prev.hy))
                if((k-1)/fps>=walk&&k/fps<end) rise=Math.max(rise,dist(ankle,prev.ankle))
              }
              last[s]={heel,toe,knee,hy,ankle,planted}
            }
            broken=Math.max(broken,Math.abs(floor))
          }
          bends.sort((a,b)=>a-b)
          const median=bends[Math.floor(bends.length/2)]
          const metric={id,frames,error,gap,slip,rise,broken,lift,median,min:bends[0],peak,pop}
          console.log(JSON.stringify(metric,(k,v)=>typeof v==='number'?+v.toFixed(5):v))
          if(!(frames===n+1&&contacts[-1]===4&&contacts[1]===4&&error<.001&&gap<.001&&
              slip<.001&&rise<.001&&broken<.001&&lift>3&&bends[0]>5&&median<25&&peak<8&&pop<2.2)) {
            throw Error('Gallery step '+JSON.stringify(metric))
          }
        }finally{dispose(actor)}
      }
    }""", args.ids or list(range(1, 37)))
    browser.close()
