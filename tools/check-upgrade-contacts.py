"""Run against a served docs/ URL. Exercise the studio rigs and posed geometry."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    results = page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      const T = await import('three');
      const results = [];
      function check(ok, message) {
        if (!ok) throw Error(message);
      }
      async function study(key, test) {
        const row = cast.find(r => r.image.endsWith('/'+key+'.webp'));
        check(row, 'Missing study '+key);
        const root = await revision(row, new AbortController().signal);
        try {
          results.push(key+' '+row.name+' · '+test(root));
        } catch (error) {
          throw Error(key+' '+row.name+' · '+error.message);
        } finally {
          dispose(root);
        }
      }

      // Project each skinned upper leg vertex onto the front of the coat.
      // Below the hem the ray has no hit, so those points are unconstrained.
      function coat(root) {
        const [waist,,left,right] = root.userData.equipPanels.toArray();
        const {index,attributes:{skinIndex}} = root.geometry;
        const legs = [], hem = new Map(), faces = [];
        for (let i=0;i<skinIndex.count;i++) {
          const bone = skinIndex.getX(i);
          if (bone===left-4 || bone===right-4) legs.push(i);
          if (bone===waist+2) hem.set(i,new T.Vector3());
        }
        for (let i=0;i<index.count;i+=3) {
          const tri = [0,1,2].map(k=>hem.get(index.getX(i+k)));
          if (tri.every(Boolean)) faces.push(new T.Triangle(...tri));
        }
        const ray = new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1));
        const point = new T.Vector3(), hit = new T.Vector3();
        let minimum = Infinity;
        // Include the two known failing poses as well as the entire pour.
        const times = Array.from({length:48},(_,i)=>i*root.userData.duration/48);
        for (const time of [...times,7.90,8.01]) {
          root.userData.animate(time);
          root.updateMatrixWorld(true);
          for (const [i,p] of hem) root.getVertexPosition(i,p);
          let covered = 0;
          for (const i of legs) {
            root.getVertexPosition(i,point);
            ray.origin.set(point.x,point.y,.5);
            let front = -Infinity;
            for (const {a,b,c} of faces) {
              if (ray.intersectTriangle(a,b,c,false,hit)) front = Math.max(front,hit.z);
            }
            if (front<=0) continue;
            covered++;
            const gap = front-point.z;
            check(gap>.001,'Less than 1 mm coat clearance at '+time+' s');
            minimum = Math.min(minimum,gap);
          }
          check(covered>0,'No leg vertices under coat');
        }
        return (1000*minimum).toFixed(1)+' mm minimum front clearance';
      }
      await study('shots-54',coat);
      await study('shots-86',coat);

      // Gait is stateful. Step continuously through both route reversals.
      for (const key of ['cast-harvester','cast-porter']) await study(key,root=>{
        const pelvis = root.getObjectByName('pelvis');
        let lowest = Infinity;
        for (let i=0;i<=30*60;i++) {
          root.userData.animate(i/60,1/60);
          const y = pelvis.position.y;
          check(y>.7,'Hip collapsed at '+i/60+' s');
          lowest = Math.min(lowest,y);
        }
        return lowest.toFixed(3)+' m minimum hip height';
      });

      // Sofia sets down the garnish and opens the tweezers between transfers.
      for (const key of ['uni-89','pedia_uni-89']) await study(key,root=>{
        const food = root.getObjectByName('Garnish'), tongs = root.getObjectByName('Tweezers');
        root.userData.animate(0);
        const start = food.position.clone();
        root.userData.animate(1.72);
        check(food.position.y>start.y+.12,'Garnish stays on plate');
        check(tongs.position.distanceTo(food.position)<.14,'Tweezers lose the garnish');
        root.userData.animate(3.44);
        check(food.position.x>start.x+.14 && Math.abs(food.position.y-start.y)<.002,'Missed deposit');
        check(tongs.position.distanceTo(food.position)>.2,'Tweezers never release');
        return 'lift, transfer and release';
      });

      await study('shots-6',root=>{
        const mallet = root.getObjectByName('Cooper’s mallet');
        const driver = root.getObjectByName('Hoop driver');
        mallet.geometry.computeBoundingBox();
        driver.geometry.computeBoundingBox();
        const bottom = new T.Vector3(), top = new T.Vector3();
        function gap(phase) {
          root.userData.animate(phase*root.userData.duration);
          mallet.localToWorld(bottom.set(0,mallet.geometry.boundingBox.min.y,0));
          driver.localToWorld(top.set(0,driver.geometry.boundingBox.max.y,0));
          return bottom.distanceTo(top);
        }
        for (const beat of [0,.25,.5]) {
          check(gap(beat+.16)>.15 && gap(beat+.25)<.001,'Missed mallet strike');
        }
        return 'three mallet strikes';
      });
      await study('shots-8',root=>{
        const probe = root.getObjectByName('Probe'), vessel = root.skeleton.bones[0];
        function tip(phase) {
          root.userData.animate(phase*root.userData.duration);
          return vessel.worldToLocal(probe.getWorldPosition(new T.Vector3()));
        }
        const start = tip(0), dipped = tip(.5), end = tip(1);
        check(start.y>.05 && dipped.y<0 && Math.hypot(dipped.x,dipped.z)<.02,'Probe missed sample');
        check(start.distanceTo(end)<.001,'Probe fails to return');
        return 'probe enters and clears vessel';
      });
      return results;
    }""")
    print(*results, sep='\n')
    browser.close()
