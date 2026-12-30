"""Check the shared body canon and the campus and village studio copies."""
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
    result = page.evaluate("""async () => {
      const canon = await import('../upgrades/body-proportions.js');
      const {revision} = await import('../upgrades/revision.js');
      const {villageModel} = await import('./village-live.js');
      const {villageStudy} = await import('../upgrades/village.js');
      const fail = (message) => { throw Error(message); };
      if (canon.BODY_CANON.version !== 1) fail('Canon version changed');
      if (typeof canon.segmentLengths !== 'function' || typeof canon.canonFor !== 'function') fail('Missing canon helpers');
      const male = canon.segmentLengths(1.7562, {sex:'male'});
      if (Math.abs(male.upperArm / male.forearm - canon.BODY_CANON.male.upperOverFore) > 0.01) fail('Male arm ratio');
      if (canon.BODY_CANON.female.biacromialOverHip >= canon.BODY_CANON.male.biacromialOverHip) fail('Shoulder canon');
      const source = canon.segmentLengths.toString() + canon.canonFor.toString();
      if (/three|document|window/.test(source)) fail('Canon helpers are not pure');

      const row = cast.find(r => r.image.endsWith('cast-cellar-worker.webp'));
      const root = villageModel(row, true);
      villageStudy(root, row);
      // villageStudy drops the worker handle. Read the fitted bones from the rig.
      let elbow, wrist, shoulder, knee, ankle, hip;
      root.traverse(o => {
        if (!o.isBone) return;
        if (o.name === 'L elbow' || o.name === 'elbow') elbow = o;
        if (o.name === 'L wrist' || o.name === 'wrist') wrist = o;
        if (o.name === 'L shoulder' || o.name === 'shoulder') shoulder = o;
        if (o.name === 'L knee' || o.name === 'knee') knee = o;
        if (o.name === 'L ankle' || o.name === 'ankle') ankle = o;
        if (o.name === 'L hip' || o.name === 'hip') hip = o;
      });
      const len = (a, b) => a.position.distanceTo(b.position);
      // Child offsets are the segment lengths after the studio fit.
      const upper = elbow.position.length();
      const forearm = wrist.position.length();
      const thigh = knee.position.length();
      const shank = ankle.position.length();
      if (!(upper > 0.292 && forearm > 0.239)) fail('Village arms did not lengthen');
      if (!(thigh > 0.409 && shank > 0.403)) fail('Village legs did not lengthen');
      if (Math.abs(upper / forearm - 1.223) < 0.002) fail('Village arm ratio unchanged');

      const pia = cast.find(r => r.tab === 'Uni' && r.image.endsWith('uni-6.webp'));
      const campus = await revision(pia, new AbortController().signal);
      campus.userData.animate(0);
      let crown = -1e9, sole = 1e9;
      campus.traverse(o => {
        if (!o.isMesh || !o.geometry?.attributes?.position) return;
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          crown = Math.max(crown, p.getY(i));
          sole = Math.min(sole, p.getY(i));
        }
      });
      if (!(crown - sole > 1.73)) fail('Campus neck did not lengthen');
      return {upper, forearm, thigh, shank, campusStature: crown - sole};
    }""")
    print(result)
    browser.close()
