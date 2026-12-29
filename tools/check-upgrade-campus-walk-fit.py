"""Measure garment joins, knee volume and cuff clearance on 40 upgraded walkers."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Root of the served docs directory")
parser.add_argument("ids", nargs="*", type=int, help="Optional zero-based student ids in each edition")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.on("console", lambda msg: print(msg.text, flush=True) if msg.type == "log" else None)
    page.evaluate("""async subset => {
      const {TourPeople} = await import('../campus/people.js?v=carry1')
      const {revision} = await import('../upgrades/revision.js')
      const {dispose} = await import('./models.js')
      const ids = subset.length ? subset : [10,11,79,...Array.from({length:17},(_,i)=>i+14)]
      let rig, supports, path
      for (const key of ['createCrew','createVisitor','fromMesh']) {
        const build=TourPeople[key]
        TourPeople[key]=(arg,...params)=>{
          const spec=key==='fromMesh' ? arg.spec : arg
          spec.inspectStride=(feet,travel)=>{supports=feet;path=travel}
          return rig=build(arg,...params)
        }
      }
      const T=await import('three')
      const panels=(group)=>{
        const I=rig.indices,result=[]
        for(let i=group.start;i<group.end;) {
          const base=I[i],w=Math.max(I[i+1],I[i+2])-base
          const step=6*(I[i+(w-1)*6]===base+w-1?w:w-1)
          let rows=1
          do {i+=step;rows++} while(i<group.end&&I[i]===base+w*(rows-1))
          const point=(r,c)=>new T.Vector3().fromArray(rig.positions,3*(base+r*w+c))
          const centre=r=>{
            const p=new T.Vector3()
            for(let k=0;k<w;k++)p.add(point(r,k))
            return p.divideScalar(w)
          }
          result.push({w,rows,point,centre,base})
        }
        return result
      }
      for (const edition of ['Uni','Sip Academy']) for (const id of ids) {
        const row=cast.find(r=>r.tab===edition && r.image.endsWith('/'+
          (edition==='Uni'?'uni-':'pedia_uni-')+id+'.webp'))
        supports=null
        const actor=await revision(row,new AbortController().signal)
        try {
          let timing
          actor.traverse(n=>{if(n.userData.studioTiming) timing=n.userData.studioTiming})
          const {arrival,pause,offset,pace}=timing
          const span=arrival+pause, start=span-offset%span+.00001
          const legs=rig.groups.filter(g=>g.trouser).map(g=>panels(g).find(p=>p.w>20&&p.rows>30))
          const short=rig.groups.filter(g=>g.name.startsWith('Forearm')&&!g.held&&panels(g)[0].w===15)
          const cuffs=short.map(g=>({
            arm:panels(g)[0],
            band:panels(rig.groups.find(h=>h.side===g.side&&h.name.startsWith('Sleeve')))[4]
          }))
          const staff=legs[0].w===27
          const seam=staff?29:25,knee=staff?17:14
          const shoes=rig.groups.filter(g=>g.shoe)
          let gap=0,expose=Infinity,volume=1,peak=0,snap=0
          let skin=1,clearance=0,slip=0
          const plants={},caps=[]
          function area(panel,row) {
            const {w,point}=panel,m=panel.centre(row)
            let sum=0
            for(let j=0;j<w;j++)
              sum+=point(row,j).sub(m).cross(point(row,(j+1)%w).sub(m)).length()
            return sum
          }
          const rest=[],last=[]
          const rate=24
          for(let k=0;k<=28;k++) {
            // One entire walking stride plus the launch, braking and pause.
            const time=k<25?.23+(1+k/24)/pace:k===25?0:k===26?.34:k===27?arrival-.26:arrival+pause*.5
            actor.userData.animate(start+time,1/rate)
            if(!supports||shoes.length!==2)throw Error('Missing foot supports')
            for(const shoe of shoes) {
              const leg=supports[shoe.side]
              const anchor=path+leg.z-(leg.sn<0?-6.37:18.31)*(1-leg.cs)
              if(leg.planted) {
                let floor=Infinity
                for(let v=shoe.from+1;v<shoe.to;v+=3)floor=Math.min(floor,rig.positions[v])
                clearance=Math.max(clearance,1000*Math.abs(floor))
                if(k<25&&plants[shoe.side]!=null)slip=Math.max(slip,10*Math.abs(anchor-plants[shoe.side]))
              }
              plants[shoe.side]=leg.planted?anchor:null
            }
            const [a,b]=legs
            for(let r=seam-1;r<a.rows;r++)for(let j of [0,a.w-1])gap=Math.max(gap,1000*a.point(r,j).distanceTo(b.point(r,j)))
            for(const [i,leg] of legs.entries()) {
              const {w,point,centre}=leg, mid=centre(knee)
              if(k&&k<25)peak=Math.max(peak,1000*mid.distanceTo(last[i]))
              last[i]=mid
              const cross=area(leg,knee)
              rest[i]??=cross
              volume=Math.min(volume,cross/rest[i],rest[i]/cross)
              for(let r=knee-2;r<=seam-1;r++) {
                const front=Math.floor(w/4)
                const d=point(r,front), delta=d.clone().sub(point(r-1,front))
                const next=point(r+1,front).sub(d)
                snap=Math.max(snap,delta.angleTo(next)*180/Math.PI)
              }
            }
            for(const [i,{arm,band}] of cuffs.entries()) {
              const cross=area(arm,5)
              caps[i]??=cross
              skin=Math.min(skin,cross/caps[i],caps[i]/cross)
              const wrist=arm.centre(9),elbow=arm.centre(5),hem=band.centre(0)
              const direction=elbow.clone().sub(wrist).normalize()
              expose=Math.min(expose,1000*hem.sub(elbow).dot(direction))
            }
          }
          const report={edition,id,gap,volume,snap,peak,expose,skin,clearance,slip}
          console.log(JSON.stringify(report))
          if(!(gap<.01&&volume>.98&&snap<27&&peak<80&&expose>16&&skin>.89&&clearance<.01&&slip<.01))throw Error(JSON.stringify(report))
        } finally{dispose(actor)}
      }
    }""", args.ids)
    browser.close()
