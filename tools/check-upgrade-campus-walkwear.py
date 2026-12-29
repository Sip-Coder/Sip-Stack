"""Check walking and reading outfits by projecting the animated triangles."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Root of the served docs directory')
parser.add_argument('rows', nargs='*', type=int, help='Optional cast indices for a single fitting')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.on('console', lambda c: print(c.text, flush=True) if c.type == 'log' else None)
    page.evaluate("""async rows=>{
      const {revision}=await import('../upgrades/revision.js')
      const {dispose}=await import('./models.js')
      const {TourPeople}=await import('../campus/people.js?v=carry1')
      const rigs=new WeakMap()
      for(const name of ['createVisitor','createCrew','fromMesh']){
        const make=TourPeople[name]
        TourPeople[name]=(...args)=>{
          const rig=make(...args)
          rigs.set(rig.positions,rig)
          return rig
        }
      }
      // Bin projected triangles in 1 cm cells. Test the exact ray at each
      // sampled garment vertex, not a clearance to the nearest cell centre.
      // Lateral rays pass through the hand or cuff toward the torso. For
      // bags hanging from a belt use front-to-back rays through the thigh.
      function envelope(pos,I,groups,axis,limit=61){
        const grid=Array.from({length:80*(limit+1)},()=>[])
        const h=2-axis
        const column=v=>Math.floor(100*pos[v+h])+40
        const height=v=>Math.floor(100*pos[v+1])-50
        function project(){
          for(const cell of grid)cell.length=0
          for(const g of groups)for(let k=g.start;k<g.end;k+=3){
            const a=3*I[k],b=3*I[k+1],c=3*I[k+2]
            const low=Math.min(height(a),height(b),height(c))
            if(low>limit)continue
            const high=Math.max(height(a),height(b),height(c))
            if(high<0)continue
            const from=Math.max(0,Math.min(column(a),column(b),column(c)))
            const to=Math.min(79,Math.max(column(a),column(b),column(c)))
            for(let y=Math.max(0,low);y<=Math.min(limit,high);y++)
              for(let x=from;x<=to;x++)grid[y*80+x].push(k)
          }
        }
        function clearance(v,side){
          let outer=-Infinity
          const x=pos[v+h],y=pos[v+1]
          for(const k of grid[height(v)*80+column(v)]){
            const a=3*I[k],b=3*I[k+1],c=3*I[k+2]
            const bx=pos[b+h]-pos[a+h],by=pos[b+1]-pos[a+1]
            const cx=pos[c+h]-pos[a+h],cy=pos[c+1]-pos[a+1]
            const px=x-pos[a+h],py=y-pos[a+1]
            const det=bx*cy-by*cx
            if(Math.abs(det)<1e-12)continue
            const u=(px*cy-py*cx)/det,w=(py*bx-px*by)/det
            if(u<0||w<0||u+w>1)continue
            const depth=(1-u-w)*pos[a+axis]+u*pos[b+axis]+w*pos[c+axis]
            outer=Math.max(outer,side*depth)
          }
          return 1000*(side*pos[v+axis]-outer)
        }
        return {project,clearance}
      }

      let count=0,bags=0,packs=0
      for(const [i,row] of cast.entries()) {
        if(!['Uni','Sip Academy'].includes(row.tab)||row.kind!=='Human'||rows.length&&!rows.includes(i))continue
        const id=parseInt(row.image.split('-').pop())
        if(![3,4,7,9,10,11,79].includes(id)&&!(id>=14&&id<=30))continue
        const a=await revision(row,new AbortController().signal)
        try {
          let body
          a.traverse(o=>{if(o.geometry?.attributes.locks)body=o})
          const {position,garment}=body.geometry.attributes
          if(!garment||garment.count!==position.count)throw Error(i+' missing garment coordinates')
          const pos=position.array
          const {groups,indices}=rigs.get(pos)
          const {offset,arrival,pause}=body.userData.studioTiming
          const belt=groups.find(g=>/Harvest pouch|Crossbody bag/.test(g.name))
          const thigh=belt&&envelope(pos,indices,groups.filter(g=>g.trouser),2)
          const pack=groups.find(g=>g.name==='Leather backpack')
          const coat=pack&&envelope(pos,indices,groups.filter(g=>/coat|jacket|sweater/.test(g.name)),2,112)
          const torso=envelope(pos,indices,groups.filter(g=>!g.arm&&!g.shoe&&!g.head),0)
          const arms=groups.filter(g=>g.arm&&!g.held)
          let hand=Infinity,cuff=Infinity,bag=Infinity,strap=Infinity
          const period=arrival+pause
          for(let j=0;j<40;j++){
            const t=j*period/40+period-offset%period
            a.userData.animate(t,.05)
            torso.project()
            for(const g of arms){
              const finger=g.name.startsWith('Hand')
              for(let v=g.from;v<g.to;v+=3){
                // Exclude the joined sleeve cap and attached upper arm.
                if(pos[v+1]<.5||pos[v+1]>1.108)continue
                const d=torso.clearance(v,g.side)
                if(finger)hand=Math.min(hand,d)
                else cuff=Math.min(cuff,d)
              }
            }
            if(belt){
              thigh.project()
              for(let v=belt.from;v<belt.to;v+=3){
                // Below the loops, through the lower case and flap.
                if(pos[v+1]<.755||pos[v+1]>.928||pos[v+2]<.02)continue
                bag=Math.min(bag,thigh.clearance(v,1))
              }
            }
            if(pack){
              coat.project()
              // Front-facing webbing across both lapels. Each strap's
              // 32 x 3 grid precedes its edge cords and two adjusters.
              const pitch=32*3+2*33*4+2*11*4
              for(let s=0;s<2;s++)for(let j=9;j<=22;j++)for(let k=0;k<3;k++){
                const v=pack.from+3*(s*pitch+j*3+k)
                strap=Math.min(strap,coat.clearance(v,1))
              }
            }
          }
          console.log(i+' '+row.name+' hand='+hand.toFixed(2)+' cuff='+cuff.toFixed(2)+
            (belt?' bag='+bag.toFixed(2):'')+(pack?' strap='+strap.toFixed(2):'')+' mm')
          if(!(Number.isFinite(hand+cuff)&&hand>0&&cuff>0&&(!belt||(bag>0&&bag<20))))throw Error('Garment fit '+i)
          if(pack&&!(strap>0&&strap<25))throw Error('Backpack fit '+i)
          if(belt)bags++
          if(pack)packs++
          count++
        }finally{dispose(a)}
      }
      if(!(rows.length?count===rows.length:count===48&&bags===10&&packs===14))throw Error('Incomplete outfit coverage')
    }""", args.rows)
    browser.close()
