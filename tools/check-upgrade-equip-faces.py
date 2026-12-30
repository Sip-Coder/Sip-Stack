"""Check the three reshaped Equip jaws, resting cheeks, beard seating and blink replay."""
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
    print(page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      const {closure} = await import('../upgrades/equip-attention.js');
      const check = (ok, why) => { if (!ok) throw Error(why); };
      const chinOf = actor => {
        const g = actor.getObjectByName('Facial contours').geometry.attributes.position;
        let chin = 1;
        for (let i = 0; i < g.count; i++)
          if (Math.abs(g.getX(i)) < .012 && g.getZ(i) > .04) chin = Math.min(chin, g.getY(i));
        return chin;
      };
      const chins = {};
      const cheeks = {};
      const cheekOf = actor => {
        const g = actor.getObjectByName('Facial contours').geometry.attributes.position;
        const lips = actor.getObjectByName('Lip contours').geometry.attributes.position;
        let buccal = -9, lipZ = -9;
        for (let i = 0; i < g.count; i++) {
          const x = g.getX(i), y = g.getY(i), z = g.getZ(i);
          if (y > .055 && y < .076 && Math.abs(x) > .026 && Math.abs(x) < .050 && z > .03)
            buccal = Math.max(buccal, z);
        }
        for (let i = 0; i < lips.count; i++)
          if (Math.abs(lips.getX(i)) < .008) lipZ = Math.max(lipZ, lips.getZ(i));
        return {buccal, lipZ};
      };
      for (const id of [1, 25, 34, 35]) {
        const row = cast.find(r => r.image.endsWith('/shots-' + id + '.webp'));
        const root = await revision(row, new AbortController().signal);
        try {
          const actor = root.userData.duetSide ? root.children[0] : root;
          chins[id] = chinOf(actor);
          cheeks[id] = cheekOf(actor);
          if (id === 35) check(actor.getObjectByName('Fitted beard'), 'Guest B lost the beard');
          if (id === 1) check(actor.getObjectByName('Fitted spectacles'), 'Host lost the glasses');
          const phase = (id * .618033989) % 1;
          let mid = 0;
          while (mid < 5 && closure(mid, phase, id) < 1) mid += 1 / 120;
          check(mid < 5 && closure(mid, phase, id) === 1, id + ' missing a full blink');
          root.userData.animate(.82);
          const eyes = actor.getObjectByName('Tracking irises');
          const snap = eyes.geometry.attributes.position.array.slice();
          root.userData.animate(3.1);
          root.userData.animate(.82);
          check(snap.every((v, i) => v === eyes.geometry.attributes.position.array[i]), id + ' blink seek drifted');
        } finally { dispose(root); }
      }
      check(chins[25] > .019 && chins[25] < .021, 'Untouched barista chin moved ' + chins[25]);
      for (const id of [1, 34, 35]) check(chins[id] > .016 && chins[id] < .023, id + ' chin left the shortened jaw ' + chins[id]);
      check(cheeks[25].buccal > .084 && cheeks[25].lipZ > .094, 'Untouched barista cheek or lips moved');
      for (const id of [1, 34, 35]) {
        check(cheeks[id].buccal < .083, id + ' lower cheek stayed puffed ' + cheeks[id].buccal);
        check(cheeks[id].lipZ < .0945, id + ' lips stayed pushed forward ' + cheeks[id].lipZ);
      }
      // Eye source points sit near the origin. A lower-face drop must not
      // drag them, or the lids close over the iris.
      for (const id of [1, 34, 35]) {
        const row = cast.find(r => r.image.endsWith('/shots-' + id + '.webp'));
        const root = await revision(row, new AbortController().signal);
        try {
          const actor = root.userData.duetSide ? root.children[0] : root;
          const pos = actor.geometry.attributes.position;
          const joint = actor.geometry.attributes.skinIndex;
          const eye = actor.userData.equipPanels.y + 3;
          let low = 1;
          for (let i = 0; i < pos.count; i++) if (joint.getX(i) === eye) low = Math.min(low, pos.getY(i));
          check(low > -.006, id + ' eye points were dragged down ' + low);
          const iris = actor.getObjectByName('Tracking irises').geometry.attributes.position;
          let minY = 1, maxY = -1, minX = 1, maxX = -1;
          for (let i = 0; i < 41; i++) {
            minY = Math.min(minY, iris.getY(i)); maxY = Math.max(maxY, iris.getY(i));
            minX = Math.min(minX, iris.getX(i)); maxX = Math.max(maxX, iris.getX(i));
          }
          check(maxY - minY > .0055 && maxX - minX > .02, id + ' eye opening collapsed');
        } finally { dispose(root); }
      }
      return {chins, cheeks};
    }"""))
    browser.close()
