"""Verify contact, continuity and leg fit on the 13 Equip aisle upgrades."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async ()=>{
      const T = await import('three');
      const {revision} = await import('../upgrades/revision.js');
      const {equipModel} = await import('./equip-live.js');
      const {dispose} = await import('./models.js');
      const check = (ok, msg) => {if (!ok) throw Error(msg)};
      const N = 96;
      const stats = {frames:0, hip:0, elbow:0, knee:0, shoe:0, minRise:1e6, maxRise:0,
        sole:0, legError:0, seamError:0, maxStrideAdjustment:0};
      const v = new T.Vector3(), w = new T.Vector3();
      for (const id of [7,15,31,51,59,67,75,83,91,99,107,115,123]) {
        const row = cast.find(r => r.tab==='Sip Equip' && r.image.endsWith('/shots-'+id+'.webp'));
        const actor = await revision(row, new AbortController().signal), raw = await equipModel(row);
        const {duration, animate, action, equipPanels:{x:h,z:left,w:right}} = actor.userData;
        check(action==='Walk the aisle', 'Unexpected actor '+id);
        const B = actor.skeleton.bones;
        const {skinIndex:j, position:p} = raw.geometry.attributes;
        const feet = [], seams = [];
        let waist;
        for (let i=0;i<p.count;i++) {
          const n = j.getX(i);
          if (n===left-1 || n===right-1) feet.push(i);
          if (p.getX(i) || p.getZ(i)<.07) continue;
          if (n===h && p.getY(i)===Math.fround(.006)) waist = i;
          if ((n===left-4 || n===right-4) && p.getY(i)===Math.fround(.028)) {
            const side = n===left-4 ? -1 : 1;
            for (let k=0;k<=8;k++)
              seams.push([i+((k-1)*side+12)%12, waist+(k*side+16)%16]);
          }
        }
        check(seams.length===18 && feet.length, 'Cannot locate waist or shoes '+id);
        const tracks = [[h,'hip']];
        for (const a of [left,right]) tracks.push([a+1,'elbow'], [a-3,'knee'], [a-1,'shoe']);
        const path = tracks.map(()=>[]);
        for (let f=0;f<N;f++) {
          const t = f*duration/N;
          animate(t);
          raw.userData.animate(t);
          actor.updateMatrixWorld(true);
          stats.frames++;
          tracks.forEach(([joint],i)=>path[i].push(B[joint].position.clone()));
          for (const [s,e] of seams) stats.seamError = Math.max(stats.seamError,
            actor.getVertexPosition(s,v).distanceTo(actor.getVertexPosition(e,w)));
          let floor = Infinity;
          for (const i of feet) floor = Math.min(floor,actor.getVertexPosition(i,v).y);
          stats.sole = Math.max(stats.sole, Math.abs(floor));
          for (const a of [left,right]) {
            const thigh = B[a-4], shin = B[a-3], foot = B[a-1], source = raw.skeleton.bones[a-1];
            check(foot.position.y===source.position.y && foot.position.x===source.position.x &&
              foot.quaternion.equals(source.quaternion), 'Shoe contact changed '+id);
            stats.maxStrideAdjustment = Math.max(stats.maxStrideAdjustment, Math.abs(foot.position.z-source.position.z));
            stats.legError = Math.max(stats.legError,
              Math.abs(thigh.position.distanceTo(shin.position)-.445*thigh.scale.y),
              Math.abs(shin.position.distanceTo(foot.position)-.434*shin.scale.y));
          }
        }
        animate(duration*13/N);
        for (const [i,[joint,key]] of tracks.entries()) {
          const track = path[i];
          check(B[joint].position.distanceTo(track[13])<1e-7,'Seek changed pose '+id);
          // Change in displacement per 1/96 stride, in millimetres. Include the loop.
          for (let k=0;k<N;k++) {
            v.copy(track[(k+1)%N]).add(track[(k+N-1)%N]).addScaledVector(track[k],-2);
            stats[key] = Math.max(stats[key],1000*v.length());
          }
        }
        const heights = path[0].map(p=>p.y*1000);
        const rise = Math.max(...heights)-Math.min(...heights);
        stats.minRise = Math.min(stats.minRise,rise);
        stats.maxRise = Math.max(stats.maxRise,rise);
        dispose(actor);
        dispose(raw);
      }
      const report = JSON.stringify(stats);
      check(stats.frames===1248 && stats.hip<1.4 && stats.elbow<2.2 && stats.knee<10.5 && stats.shoe<4.6,report);
      check(stats.minRise>40 && stats.maxRise<48 && stats.sole<.0006,report);
      check(stats.legError<1e-6 && stats.seamError<1e-6 && stats.maxStrideAdjustment<.022,report);
      return stats;
    }"""))
    browser.close()
