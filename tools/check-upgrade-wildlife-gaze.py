"""Check ear-to-ear tilt in the level swim frame, including turns and dips."""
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
      const out=[],axis=new T.Vector3();
      for(const id of [417,418,419,420,421,439,440,441,442,443]){
        const r=await revision(cast[id],new AbortController().signal),body=r.children[0];
        const head=body.children.find(n=>n.name.endsWith(' head'));
        let peak=0,turn=0,headRoll=0,hullRoll=0;
        for(let i=0;i<=720;i++){
          r.userData.animate(i/60,1/60);
          const tilt=axis.set(0,0,1).applyQuaternion(head.quaternion).applyQuaternion(body.quaternion).y;
          headRoll+=tilt*tilt;
          hullRoll+=body.rotation.x**2;
          peak=Math.max(peak,Math.abs(Math.asin(tilt)));
          turn=Math.max(turn,Math.abs(axis.set(1,0,0).applyQuaternion(head.quaternion).z));
        }
        out.push({id,peak,turn,ratio:Math.sqrt(headRoll/hullRoll)});
      }
      return out;
    }""")
    browser.close()
    print(results)
    for row in results:
        assert row['ratio'] < .45 and row['peak'] < .024 and row['turn'] > .45, row
