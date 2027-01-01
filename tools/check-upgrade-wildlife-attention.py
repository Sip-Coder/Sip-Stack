"""Track gaze pauses and breathing between landing, lateral hop and takeoff."""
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
      const out=[];
      for(const id of [398,399,400,401]){
        const root=await revision(cast[id],new AbortController().signal);
        const head=root.getObjectByName('bird head');
        const height=[],yaw=[];
        let previous,fastest=0,still=0,hold=0,down=0;
        for(let i=0;i<=840;i++){
          const t=17+i/120;
          root.userData.animate(t,1/120);
          const speed=previous?previous.angleTo(head.quaternion)*120:0;
          fastest=Math.max(speed,fastest);
          still=speed<.05?still+1:0;
          hold=Math.max(hold,still);
          previous=head.quaternion.clone();
          height.push(head.position.y);
          yaw.push(head.rotation.y);
          if(head.rotation.x>.68) down++;
        }
        const range=a=>Math.max(...a)-Math.min(...a);
        out.push({id,hold:hold/120,fastest,breath:range(height),yaw:range(yaw),down:down/120});
      }
      return out;
    }""")
    browser.close()
    print(rows)
    for row in rows:
        assert row['hold'] > .4 and row['fastest'] < 9 and row['yaw'] > .7, row
        assert .004 < row['breath'] < .007, row
    assert rows[2]['down'] > 1.5 and rows[1]['down'] == 0
