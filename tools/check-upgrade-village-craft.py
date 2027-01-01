"""Revisit a full stave inspection and rowing stroke, including their seams."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda message: print(message.text, flush=True) if message.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      for(const [name,period] of [['Oarsman',Math.PI],['Cooper',2*Math.PI/1.34]]) {
        const row=cast.find(r=>r.name===name && r.tab==='Village');
        const root=villageModel(row,true),worker=root.userData.worker;
        villageStudy(root,row);
        const {bones,sides,head,chest}=worker.rig;
        const markers=[bones[head],bones[chest],...worker.hands,...worker.targets,
          ...worker.feet.map(f=>f.ankle),...sides.flatMap(s=>[bones[s.elbow],
            ...s.fingers.map(chain=>bones[chain[2]])])];
        function pose(t) {
          root.userData.animate(t);
          root.updateMatrixWorld(true);
          return markers.map(m=>worker.g.worldToLocal(m.getWorldPosition(new T.Vector3())));
        }
        const frames=Array.from({length:97},(_,i)=>pose(i*period/96));
        let worst=0;
        for(let i=96;i>=0;i--) {
          const sample=pose(i*period/96);
          sample.forEach((p,k)=>worst=Math.max(worst,p.distanceTo(frames[i][k])*1000));
        }
        console.log(name+' reverse drift '+worst.toFixed(4)+' mm');
        if(!(worst<.01)) throw Error(name+' pose depends on playback direction');
        // At the first reversal the hands straddle the peak of their
        // respective rails. Measure axial travel over a 200 ms window.
        if(name==='Cooper') {
          const center=(Math.PI/2-.35)/1.34;
          function axial(t) {
            pose(t);
            return worker.targets.map(m=>m.position.y*m.parent.scale.x/worker.g.scale.y);
          }
          const a=axial(center-.1),b=axial(center+.1);
          const travel=a.map((p,i)=>1000*Math.abs(p-b[i]));
          console.log('Stave reversal travel in mm '+travel.map(x=>x.toFixed(2)));
          if(!travel.every(x=>x>2 && x<3)) throw Error('Missing tactile pause or frozen hands');
        }
        dispose(root);
      }
    }""")
    browser.close()
