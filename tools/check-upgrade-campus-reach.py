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
              if(work || g.to-g.from===3*681)hands.push({g,pos,work,mesh});
            }
          });
          count+=hands.length;
          for(const t of times){
            if(!hands.length)break;
            root.userData.animate(t);
            for(const {g,pos,work,mesh} of hands){
              const n=work?9:8,m=work?16:12;
              const baseVertex=g.vert+(work?437:209);
              const vertex=i=>new Vector3().fromBufferAttribute(pos,i);
              const seam=mesh.geometry.attributes.stitch.getW(baseVertex+n);
              const welded=seam<-10000 || g.sewn;
              // Free and tool meshes alias the three facing vertices.
              // Ignore the spare slots, which the renderer never draws.
              const paths=Array.from({length:4},(_,d)=>Array.from({length:m},(_,k)=>{
                const center=new Vector3();
                for(let j=0;j<n;j++){
                  const shared=seam<-10000 && !k && d && j>=1 && j<=3;
                  center.add(vertex(baseVertex+(shared?m*(d-1)*n+n-j:(m*d+k)*n+j)));
                }
                return center.divideScalar(n);
              }));
              const avg=(a,b)=>a.clone().lerp(b,.5);
              const web=paths.slice(1).map((right,d)=>{
                const left=paths[d],start=avg(left[0],right[0]);
                const tangent=avg(left[2],right[2]).sub(start).normalize();
                if(welded){
                  const root=baseVertex+m*d*n;
                  const j=g.sewn && g.side<0?1:n-3;
                  const join=vertex(root+j+1);
                  return join.sub(start).dot(tangent);
                }
                const rim=Array.from({length:work?23:11},(_,j)=>vertex(baseVertex-1-j));
                rim.sort((a,b)=>a.distanceToSquared(start)-b.distanceToSquared(start));
                return Math.max(0,avg(rim[0],rim[1]).sub(start).dot(tangent));
              });
              const lengths=paths.map((path,d)=>path.slice(1).reduce((sum,v,k)=>
                sum+v.distanceTo(path[k]),0)-((web[d]??web[2])+(web[d-1]??web[0]))/2);
              const ratios=lengths.map(x=>x/lengths[1]);
              const error=Math.max(...ratios.map((x,d)=>Math.abs(x-[.88,1,.94,.72][d])));
              worst=Math.max(worst,error);
              const detail=[base,id,row.name,g.name,t,work,seam,web.map(v=>Math.round(v*1000)),...ratios.map(x=>x.toFixed(4))].join(' ');
              if(!(error<=.02)){failures.push(detail);console.log('FAIL '+detail);}
              else if(t===2.24)console.log(detail);
            }
          }
          dispose(root);
        }
        console.log('Campus '+base+' hands '+count+' max error '+worst);
        if(count!==231)throw Error('Unexpected Campus hand count '+count);
      }
      if(failures.length)throw Error('Visible finger lengths '+failures.length+' failures, first '+failures[0]);
    }""")
    browser.close()
