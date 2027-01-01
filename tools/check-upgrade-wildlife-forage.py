"""Check independent feeding performances across paired wildlife variants."""
import os
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(sys.argv[1].rstrip('/') + '/people/')
    page.wait_for_selector('article')
    rows = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const out=[],animals=cast.filter(r=>r.tab==='Sip Equip'&&r.kind==='Wildlife');
      for(const [id,head] of [[3,1],[7,2]]){
        const pair=await Promise.all([id,id+1].map(i=>revision(animals[i],new AbortController().signal)));
        let sum=0,peak=0;
        for(let i=0;i<240;i++){
          const [a,b]=pair.map(r=>{
            r.userData.animate(i/240*r.userData.duration,0);
            return r.skeleton.bones[head].quaternion;
          });
          const gap=a.angleTo(b);
          sum+=gap*gap;
          peak=Math.max(peak,gap);
        }
        out.push({id,rms:Math.sqrt(sum/240),peak,seconds:pair.map(r=>r.userData.duration)});
      }
      return out;
    }""")
    browser.close()
    print(rows)
    for row in rows:
        assert row['rms'] > .15 and row['peak'] > .22, row
