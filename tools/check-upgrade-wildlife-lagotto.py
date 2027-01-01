"""Check four-beat lateral sequence, support and distance across both scent stops."""
import os
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(sys.argv[1].rstrip('/') + '/people/')
    page.wait_for_selector('article')
    result = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const r=await revision(cast[406],new AbortController().signal);
      const paws=[0,1,2,3].map(i=>r.getObjectByName('Paw '+i));
      let last=[], support=4, distance=0, slip=0, stops=0;
      const strikes=[];
      for(let k=0;k<=3984;k++){
        r.userData.animate(k/240,1/240);
        const planted=paws.map(p=>p.position.y<=.0240001);
        support=Math.min(support,planted.filter(Boolean).length);
        const dz=[];
        for(const [i,p] of paws.entries()){
          if(k&&planted[i]){
            if(last[i]) dz.push(last[i].z-p.position.z);
            else strikes.push(i);
          }
        }
        if(k){
          const step=Math.min(...dz);
          distance+=step;
          slip=Math.max(slip,Math.max(...dz)-step);
          if(!step&&planted.every(Boolean))stops++;
        }
        last=paws.map((p,i)=>planted[i]&&p.position.clone());
      }
      return {strikes,support,distance,slip,stops};
    }""")
    browser.close()
    print(result)
    order = [0, 1, 2, 3] * 13
    assert any(result['strikes'] == order[i:i+48] for i in range(4))
    assert result['support'] >= 3 and result['slip'] < 1e-6
    assert abs(result['distance'] - 12*.262) < 1e-5 and result['stops'] > 720
