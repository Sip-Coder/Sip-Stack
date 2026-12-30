"""Check studio hero idle life: planted feet, replay, blinks and reduced motion."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()


def run(page, reduced):
    return page.evaluate("""async reduced => {
      const T = await import('three');
      const {loadAvatar} = await import('../characters/avatar-builder.js');
      const {createActor} = await import('../characters/rig.js');
      const {createController, FIXED_DT: dt} = await import('../characters/motion.js');
      const {setModelDetail} = await import('../characters/model-tier.js');
      const {heroStudy} = await import('../upgrades/hero.js');
      const {blinkAmount, breath, weightShift} = await import('../upgrades/hero-life.js');
      const report = {};
      for (const [i, name] of [[0,'sippy'],[1,'roma'],[2,'hummin']]) {
        const rig = createActor(name, [1.78,1.68,1.85][i]);
        const build = await loadAvatar(name, 'high');
        rig.studio = true;
        const pose = build(rig);
        setModelDetail(rig.root, 'high');
        const ctrl = createController(rig);
        await rig.loadSecondary();
        const enhance = heroStudy(rig);
        const input = {x:0,z:0,emote:false,run:false,roll:false,jump:false};
        const step = (f) => {
          const frame = ctrl.step(dt, input);
          enhance(frame, f * dt);
          pose(frame);
          ctrl.finishPose();
          rig.root.updateWorldMatrix(true, true);
          return frame;
        };
        const snap = () => ({
          hx: rig.hips.position.x, hz: rig.hips.rotation.z,
          cx: rig.chest.rotation.x, hy: rig.head.rotation.y,
          sl: rig.upperArmL.rotation.z, sr: rig.upperArmR.rotation.z,
          fl: rig.footL.getWorldPosition(new T.Vector3()).toArray(),
          fr: rig.footR.getWorldPosition(new T.Vector3()).toArray(),
        });
        ctrl.reset(0,0);
        const first = [];
        let ground = 0, slide = 0, chest = 0, head = 0, hip = 0, shoulder = 0;
        let planted = null;
        for (let f = 0; f < 240; f++) {
          const frame = step(f);
          const poseNow = snap();
          first.push(poseNow);
          chest = Math.max(chest, Math.abs(poseNow.cx));
          head = Math.max(head, Math.abs(poseNow.hy));
          hip = Math.max(hip, Math.abs(poseNow.hx), Math.abs(poseNow.hz));
          shoulder = Math.max(shoulder, Math.abs(poseNow.sl), Math.abs(poseNow.sr));
          for (const c of ctrl.contacts) {
            if (c.planted) ground = Math.max(ground, Math.abs(c.support.y));
          }
          if (f === 20) planted = poseNow;
          if (f > 20 && planted) {
            slide = Math.max(slide,
              Math.hypot(poseNow.fl[0]-planted.fl[0], poseNow.fl[2]-planted.fl[2]),
              Math.hypot(poseNow.fr[0]-planted.fr[0], poseNow.fr[2]-planted.fr[2]));
          }
        }
        ctrl.reset(0,0);
        let replay = 0;
        for (let f = 0; f < 240; f++) {
          step(f);
          const poseNow = snap();
          const prev = first[f];
          replay = Math.max(replay,
            Math.abs(poseNow.hx-prev.hx), Math.abs(poseNow.hy-prev.hy),
            Math.abs(poseNow.cx-prev.cx), Math.abs(poseNow.fl[0]-prev.fl[0]));
        }
        if (ground > 0.002) throw Error(name + ' idle foot lifted ' + ground);
        if (slide > 0.004) throw Error(name + ' idle foot slid ' + slide);
        if (replay > 1e-9) throw Error(name + ' idle replay drifted ' + replay);
        report[name] = {ground, slide, chest, head, hip, shoulder, replay, reduced};
      }
      const blinks = [];
      let prev = 0;
      for (let i = 0; i <= 900; i++) {
        const v = blinkAmount(i / 60, 2, 3);
        if (prev < 0.5 && v >= 0.5) blinks.push(i / 60);
        prev = v;
      }
      if (blinks.length < 3) throw Error('too few sippy blinks ' + blinks.length);
      const gaps = blinks.slice(1).map((t,i) => t - blinks[i]);
      const mean = gaps.reduce((a,b)=>a+b,0) / gaps.length;
      const spread = Math.max(...gaps) - Math.min(...gaps);
      if (spread < 0.35) throw Error('blink gaps stayed periodic ' + JSON.stringify(gaps));
      const close = [];
      for (let u = 0; u <= 0.24; u += 1/60) close.push(blinkAmount(blinks[0] + u, 2, 3) > 0.02 ? u : null);
      report.blinks = {count: blinks.length, mean, spread, sample: blinks.slice(0,6)};
      report.breath = breath(1.2, 1);
      report.weight = weightShift(2.4, 1, false);
      return report;
    }""", reduced)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    live = browser.new_page(reduced_motion='no-preference')
    live.goto(args.url.rstrip('/') + '/people/')
    live.wait_for_selector('article')
    full = run(live, False)
    quiet = browser.new_page(reduced_motion='reduce')
    quiet.goto(args.url.rstrip('/') + '/people/')
    quiet.wait_for_selector('article')
    still = run(quiet, True)
    for name in ('sippy', 'roma', 'hummin'):
        if still[name]['hip'] > full[name]['hip'] * 0.45 + 1e-4:
            raise SystemExit(name + ' reduced-motion hip still large ' + str(still[name]))
        if name != 'hummin' and still[name]['chest'] > full[name]['chest'] * 0.55 + 1e-4:
            raise SystemExit(name + ' reduced-motion breath still large ' + str(still[name]))
    print(full)
    print(still)
    browser.close()
