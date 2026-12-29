"""Check the posed shoes, knees and free hands of the two student rosters through stops and starts."""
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
      const ids = subset.length ? subset : [3,4,7,9,10,11,79,...Array.from({length:17},(_,i)=>i+14)]
      let rig, legs, path
      for (const key of ['createCrew','createVisitor','fromMesh']) {
        const build=TourPeople[key]
        TourPeople[key]=(arg,...params)=>{
          const spec=key==='fromMesh' ? arg.spec : arg
          spec.inspectStride=(feet,travel)=>{legs=feet;path=travel}
          return rig=build(arg,...params)
        }
      }
      const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
      const rate=30
      for (const edition of ['Uni','Sip Academy']) for (const id of ids) {
        const row=cast.find(r=>r.tab===edition && r.image.endsWith('/'+
          (edition==='Uni'?'uni-':'pedia_uni-')+id+'.webp'))
        legs=null
        const actor=await revision(row,new AbortController().signal)
        try {
          let timing
          actor.traverse(n=>{if(n.userData.studioTiming) timing=n.userData.studioTiming})
          const {arrival,pause,offset,strides}=timing
          const span=arrival+pause, start=span-offset%span+.00001
          const shoes=rig.groups.filter(g=>g.shoe)
          if(!legs || shoes.length!==2 || (id>=10)!==!!arrival) throw Error('No stance '+row.name)
          const hands=rig.groups.filter(g=>g.name.startsWith('Hand')&&!g.held)
          const reading=rig.groups.some(g=>g.name==='Folded guide')
          if (hands.length!==(reading?1:2) || hands.some(g=>g.to-g.from!==681*3))
            throw Error(row.name+' unexpected free hand '+hands.map(g=>(g.to-g.from)/3))
          // Sample the actual fingertip centres, even when the arm swings
          // across the camera. The changing span from web to tip isolates
          // finger articulation from a translation or turn of the palm.
          const sample=(first)=>{
            const p=[0,0,0]
            for(let i=0;i<24;i++) p[i%3]+=rig.positions[first+i]*125
            return p
          }
          const ranges=hands.map(()=>[Infinity,0])
          let tipGap=Infinity
          function fingers(hand,h) {
            const tips=[]
            for(let j=0;j<5;j++){
              const base=hand.from+3*(209+96*j)
              const tip=sample(base+24*(j===4?10:11))
              for(const p of tips) tipGap=Math.min(tipGap,distance(tip,p))
              tips.push(tip)
              if(j===2) {
                const span=distance(tip,sample(base+24*2))
                ranges[h][0]=Math.min(ranges[h][0],span)
                ranges[h][1]=Math.max(ranges[h][1],span)
              }
            }
          }
          // Use the actual skinned buffer. At lift-off compare the flat
          // foot with the same foot at the end of the acceleration ramp.
          function extents(shoe){
            let min=Infinity,max=-Infinity,low=Infinity
            for(let i=shoe.from;i<shoe.to;i+=3) {
              min=Math.min(min,rig.positions[i+2])
              max=Math.max(max,rig.positions[i+2])
              low=Math.min(low,rig.positions[i+1])
            }
            return {z:50*(min+max)+path,low:100*low}
          }
          function launch(t){
            actor.userData.animate(start+t,1/rate)
            return extents(shoes.find(g=>g.side===1)).z
          }
          const drift=Math.abs(launch(0)-launch(.46))
          const count=Math.ceil(rate*span), swings={1:0,[-1]:0}, prev={}, bends=[]
          let gap=0,slip=0,error=0,pop=0,peak=0,lift=0,idle=0
          for (let k=0;k<=count;k++) {
            const time=k/rate
            actor.userData.animate(start+time,1/rate)
            if(k%4===0) hands.forEach(fingers)
            let floor=Infinity
            for (const shoe of shoes) {
              const s=shoe.side, old=prev[s]
              const {x,z,ay,az,kx,ky,kz,hx,hy,hz,sn,cs,planted}=legs[s]
              const {low}=extents(shoe)
              const ankle=[x,ay,az],knee=[kx,ky,kz],hip=[hx,hy,hz]
              const thigh=distance(knee,hip),shin=distance(knee,ankle)
              error=Math.max(error,Math.abs(thigh-38.32),Math.abs(shin-38.32))
              const anchor=[x,path+z-(sn<0 ? -6.37 : 18.31)*(1-cs)]
              floor=Math.min(floor,low)
              lift=Math.max(lift,low)
              if (old) {
                if (old.planted && !planted) swings[s]++
                if (old.planted && planted && time<span) slip=Math.max(slip,distance(anchor,old.anchor))
                if ((k-1)/rate>=arrival && time<span) idle=Math.max(idle,distance(ankle,old.ankle))
                peak=Math.max(peak,distance(knee,old.knee))
                pop=Math.max(pop,Math.abs(hy-old.hy))
              }
              if (planted) {
                gap=Math.max(gap,Math.abs(low))
                const cos=(distance(hip,ankle)**2-thigh**2-shin**2)/(2*thigh*shin)
                if (!arrival || time<arrival) bends.push(Math.acos(cos)*180/Math.PI)
              }
              prev[s]={planted,knee,anchor,hy,ankle}
            }
            gap=Math.max(gap,Math.abs(floor))
          }
          bends.sort((a,b)=>a-b)
          const median=bends[Math.floor(bends.length/2)], expected=arrival ? strides : 0
          const curl=Math.min(...ranges.map(([min,max])=>max-min))
          const result={hands:hands.length,tipGap,curl,id,edition,name:row.name,frames:count+1,drift,slip,error,gap,idle,
            median,min:bends[0],pop,peak,lift,swings}
          console.log(JSON.stringify(result,(k,v)=>typeof v==='number'?+v.toFixed(6):v))
          if (!(tipGap>13 && curl>.1 && drift<.001 && slip<.001 && gap<.001 && error<.001 && idle<.001 &&
                swings[1]===expected && swings[-1]===expected && (!arrival||lift>3) &&
                bends[0]>5 && median<25 && pop<1.8 && peak<6.5)) throw Error(JSON.stringify(result))
        } finally {dispose(actor)}
      }
    }""", args.ids)
    browser.close()
