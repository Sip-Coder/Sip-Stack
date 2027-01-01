"""Paired campus animals should differ at equal times and replay exactly."""
import os
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(sys.argv[1].rstrip('/') + '/people/')
    page.wait_for_selector('article')
    pairs = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const signal=new AbortController().signal;
      const sample=(root,t)=>{
        root.userData.animate(t,0);
        root.updateMatrixWorld(true);
        const pose=[];
        root.traverse(n=>pose.push(...n.matrix.elements));
        return pose;
      };
      const out=[];
      for(let i=409;i<=430;i++){
        const a=await revision(cast[i],signal),b=await revision(cast[i+22],signal);
        let distinct=0;
        for(const t of [0,.37,1.2,3.5,6.9,10.1]) {
          const x=sample(a,t),y=sample(b,t);
          if(x.length!==y.length||!x.every(Number.isFinite)||!y.every(Number.isFinite))
            throw Error('Invalid pair '+i);
          if(x.some((v,k)=>Math.abs(v-y[k])>.001)) distinct++;
          sample(b,t+4);
          if(sample(b,t).some((v,k)=>Math.abs(v-y[k])>1e-7)) throw Error('Seek '+i);
        }
        out.push([i,cast[i].name,distinct]);
        dispose(a);dispose(b);
      }
      return out;
    }""")
    browser.close()
    for pair in pairs:
        print(*pair)
        assert pair[2] >= 5, pair
