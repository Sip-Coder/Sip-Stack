"""Check Equip studio body-segment ratios against the local EQUIP_CANON."""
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
      const T = await import('three');
      const {revision} = await import('../upgrades/revision.js');
      const {model, dispose} = await import('./models.js');
      const staff = cast.filter(row => row.tab === 'Sip Equip' && row.kind === 'Human');
      const check = (ok, message) => { if (!ok) throw Error(message); };
      check(staff.length === 125, 'Incomplete staff list');
      const wrist = new T.Vector3();
      const stats = {staff: staff.length, uaFaMin: 9, uaFaMax: 0, thShMin: 9, thShMax: 0,
        biacGainMin: 9, peopleThSh: 0, verts: 0};
      function segments(actor) {
        actor.userData.animate(0);
        actor.updateMatrixWorld(true);
        const bones = actor.skeleton.bones;
        const pan = actor.userData.equipPanels;
        const left = pan.z, right = pan.w;
        const sides = [left, right].map(i => ({
          hip: bones[i-4], knee: bones[i-3], ankle: bones[i-1],
          sh: bones[i], el: bones[i+1], hand: bones[i+3]
        }));
        let ua = 0, fa = 0, th = 0, shin = 0;
        for (const side of sides) {
          wrist.set(0, .056 * side.hand.scale.y, 0).applyQuaternion(side.hand.quaternion).add(side.hand.position);
          ua += side.sh.position.distanceTo(side.el.position);
          fa += side.el.position.distanceTo(wrist);
          th += side.hip.position.distanceTo(side.knee.position);
          shin += side.knee.position.distanceTo(side.ankle.position);
        }
        return {
          uaFa: ua / fa, thSh: th / shin,
          biac: sides[1].sh.position.x - sides[0].sh.position.x
        };
      }
      for (const row of staff) {
        const base = await model(row, new AbortController().signal);
        const root = await revision(row, new AbortController().signal);
        try {
          const actor = root.userData.duetSide ? root.children[0] : root;
          check(actor.geometry.attributes.position.count === base.geometry.attributes.position.count,
            row.name + ' vertex count changed');
          check(actor.skeleton.bones.length === base.skeleton.bones.length, row.name + ' bone count changed');
          stats.verts += actor.geometry.attributes.position.count;
          const after = segments(actor);
          stats.uaFaMin = Math.min(stats.uaFaMin, after.uaFa);
          stats.uaFaMax = Math.max(stats.uaFaMax, after.uaFa);
          stats.thShMin = Math.min(stats.thShMin, after.thSh);
          stats.thShMax = Math.max(stats.thShMax, after.thSh);
          check(after.uaFa > 1.10 && after.uaFa < 1.22, row.name + ' upper-arm ratio ' + after.uaFa);
          check(after.thSh > 1.18 && after.thSh < 1.26, row.name + ' thigh ratio ' + after.thSh);
          // The People clip stays on the original 0.445 / 0.434 leg lengths.
          const bones = base.skeleton.bones;
          const {position, skinIndex} = base.geometry.attributes;
          let waist, arms = [];
          for (let i = 0; i < position.count - 2; i++) {
            if (position.getX(i) || position.getX(i+2)) continue;
            const a = position.getY(i), b = position.getY(i+2);
            if (a === Math.fround(.041) && b === Math.fround(.080)) waist = skinIndex.getX(i);
            if (a === Math.fround(-.262) && b === Math.fround(-.240)) arms.push(skinIndex.getX(i));
          }
          base.userData.animate(0);
          const thigh = bones[arms[0]-4].position.distanceTo(bones[arms[0]-3].position);
          const shin = bones[arms[0]-3].position.distanceTo(bones[arms[0]-1].position);
          stats.peopleThSh = thigh / shin;
          check(Math.abs(stats.peopleThSh - 1.025) < 0.01, row.name + ' People legs moved');
          if (root.userData.duetSide) {
            const partner = segments(root.children[1]);
            check(partner.thSh > 1.18 && partner.thSh < 1.26, row.name + ' partner thigh ratio');
          }
        } finally {
          dispose(base);
          dispose(root);
        }
      }
      check(stats.thShMin > 1.21 && stats.thShMax < 1.23, JSON.stringify(stats));
      return stats;
    }"""))
    browser.close()
