"""Verify primary insertions, feather lengths and bilateral recovery in hand space."""
import os
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(sys.argv[1].rstrip('/') + '/people/')
    page.wait_for_selector('article')
    results = page.evaluate("""async()=>{
      const T=await import('three'),{revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const out=[];
      for(const id of [398,399,400,401,407]){
        const signal=new AbortController().signal;
        const original=await model(cast[id],signal);
        const r=await revision(cast[id],signal);
        const fans=[1,-1].map(s=>r.getObjectByName('wrist'+s).children[1]);
        original.traverse(n=>{
          if(n.isMesh&&fans.some(f=>f.geometry===n.geometry))throw Error('Shared fan '+id);
        });
        function points(t){
          r.userData.animate(t,0);
          return fans.map(f=>{
            f.updateMatrix();
            const p=f.geometry.attributes.position;
            if(p.count!==420)throw Error('Unexpected feather layout');
            return Array.from({length:10},(_,j)=>[1,19].map(k=>
              new T.Vector3().fromBufferAttribute(p,42*j+k).applyMatrix4(f.matrix)));
          });
        }
        const start=points(0);
        let drift=0,stretch=0,mirror=0,spread=0;
        const angle=fan=>fan[0][1].clone().sub(fan[0][0]).angleTo(fan[9][1].clone().sub(fan[9][0]));
        for(let i=1;i<=480;i++){
          const [a,b]=points(i/120);
          spread=Math.max(spread,Math.abs(angle(a)-angle(start[0])));
          a.forEach(([root,tip],j)=>{
            const [base,end]=start[0][j];
            drift=Math.max(drift,root.distanceTo(base));
            stretch=Math.max(stretch,Math.abs(root.distanceTo(tip)-base.distanceTo(end)));
            mirror=Math.max(mirror,b[j][1].setX(-b[j][1].x).distanceTo(tip));
          });
        }
        if(JSON.stringify(points(0))!==JSON.stringify(start))throw Error('Seek '+id);
        out.push({id,drift,stretch,mirror,spread});
        dispose(original);dispose(r);
      }
      return out;
    }""")
    browser.close()
    for row in results:
        print(row)
        assert max(row['drift'], row['stretch'], row['mirror']) < 1e-6 and row['spread'] > .05, row
