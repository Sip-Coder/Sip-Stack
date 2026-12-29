"""Screen free hands and forearms for deep intersections with clothes or bags."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Root of the served docs directory")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const {model,dispose} = await import('./models.js')
      const {museumStudy} = await import('../upgrades/museum.js')
      const visitors = cast.filter(a=>a.tab==='ISG' && a.kind==='Human')
      // Bin by height and depth at 5 mm resolution, keeping the lateral
      // extent of each side. Approximate clearance, not a mesh distance.
      const grid = new Float32Array(200*160)
      const cell = (y,z)=>Math.floor(y*200-90)*160+Math.floor(z*200+80)
      const inside = (y,z)=>y>.45 && y<1.45 && Math.abs(z)<.4
      let hand=Infinity, arm=Infinity, fabric=Infinity, frames=0
      for (const row of visitors) {
        const actor = await model(row,new AbortController().signal,true)
        const spec = actor.userData.wardrobe
        museumStudy(actor)
        const step=spec.studioStep
        let groups
        spec.studioStep=(m,...params)=>{ groups=m.groups; return step(m,...params) }
        const pos=actor.geometry.attributes.position.array, idx=actor.geometry.index.array
        const {walk,pause}=spec.studioTiming
        try {
          for (let j=0; j<51; j++) {
            const t=j<32 ? walk*j/32 : walk+pause*(j-32)/19
            actor.userData.animate(t,1/20)
            frames++
            for (const side of [-1,1]) {
              grid.fill(0)
              const add=(x,y,z)=>{
                if (inside(y,z)) {
                  const i=cell(y,z)
                  grid[i]=Math.max(grid[i],x*side)
                }
              }
              const edge=(a,b)=>add((pos[a]+pos[b])/2,(pos[a+1]+pos[b+1])/2,(pos[a+2]+pos[b+2])/2)
              for (const g of groups) {
                if (g.arm || g.shoe || g.head || (g.trouser && g.side!==side)) continue
                for (let v=g.from; v<g.to; v+=3) add(pos[v],pos[v+1],pos[v+2])
                for (let i=g.start; i<g.end; i+=3) {
                  const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
                  if (pos[a]*side<.065 && pos[b]*side<.065 && pos[c]*side<.065) continue
                  edge(a,b); edge(b,c); edge(c,a)
                }
              }
              for (const g of groups) {
                if (!g.arm || g.held || g.side!==side || !/Hand|Forearm|Sleeve|Cuff/.test(g.name)) continue
                // The upper sleeve is sewn to the body. Screen the
                // loose fabric below the elbow and the entire cuff.
                const cloth=/Sleeve|Cuff/.test(g.name)
                let gap=Infinity
                for (let v=g.from; v<g.to; v+=3) {
                  const y=pos[v+1],z=pos[v+2]
                  if ((!cloth || y<1.108) && inside(y,z)) gap=Math.min(gap,side*pos[v]-grid[cell(y,z)])
                }
                if (!(gap>(cloth ? .001 : .004))) throw Error([row.name,g.name,t,gap].join(' '))
                if (g.name.startsWith('Hand')) hand=Math.min(hand,gap)
                else if (cloth) fabric=Math.min(fabric,gap)
                else arm=Math.min(arm,gap)
              }
            }
          }
        } finally {dispose(actor)}
      }
      if (frames!==1836 || !Number.isFinite(hand+arm+fabric)) throw Error('Incomplete clearance check')
      return {frames,handMM:hand*1000,forearmMM:arm*1000,sleeveMM:fabric*1000}
    }"""))
    browser.close()
