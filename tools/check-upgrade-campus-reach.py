"""Measure the posed Campus strips, including the shipped web and distal pad."""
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
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'log' else None)
    page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {Vector3}=await import('three');
      const rigs=new WeakMap();
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const failures=[];
      for(const base of [27,168]){
        let count=0,worst=0;
        for(let id=0;id<105;id++){
          const row=cast[base+id];
          const root=await revision(row,new AbortController().signal);
          const times=[0,2.24,4.4,.3];
          root.userData.animate(0);
          const hands=[];
          root.traverseVisible(mesh=>{
            const pos=mesh.geometry?.attributes.position;
            const rig=rigs.get(pos?.array);
            if(!rig)return;
            for(const g of rig.groups){
              if(!g.name.startsWith('Hand'))continue;
              const work=g.to-g.from===3*1157;
              const resting=(id===5||id===8)?g.side===1:id===6?g.side===-1:
                [38,39,41,44,49,56,62].includes(id);
              if(work || (resting && g.to-g.from===3*681))hands.push({g,pos,work});
            }
          });
          count+=hands.length;
          for(const t of times){
            if(!hands.length)break;
            root.userData.animate(t);
            for(const {g,pos,work} of hands){
              const n=work?9:8,m=work?16:12;
              const lengths=[];
              const center=new Vector3(),prev=new Vector3(),v=new Vector3();
              for(let d=0;d<4;d++){
                let reach=0;
                for(let k=0;k<m;k++){
                  center.setScalar(0);
                  const start=g.vert+(work?437:209)+(m*d+k)*n;
                  for(let j=0;j<n;j++)center.add(v.fromBufferAttribute(pos,start+j));
                  center.divideScalar(n);
                  if(k)reach+=center.distanceTo(prev);
                  prev.copy(center);
                }
                lengths.push(reach);
              }
              const ratios=lengths.map(x=>x/lengths[1]);
              const error=Math.max(...ratios.map((x,d)=>Math.abs(x-[.88,1,.94,.72][d])));
              worst=Math.max(worst,error);
              const detail=[base,id,row.name,g.name,t,...ratios.map(x=>x.toFixed(4))].join(' ');
              if(!(error<=.02)){failures.push(detail);console.log('FAIL '+detail);}
              else if(t===2.24)console.log(detail);
            }
          }
          dispose(root);
        }
        console.log('Campus '+base+' hands '+count+' max error '+worst);
        if(count!==102)throw Error('Unexpected Campus grip count '+count);
      }
      if(failures.length)throw Error('Visible finger lengths '+failures.length+' failures, first '+failures[0]);
    }""")
    browser.close()
