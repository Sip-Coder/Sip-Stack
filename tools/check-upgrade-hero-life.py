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
      const {breath, weightShift} = await import('../upgrades/hero-life.js');
      const report = {}, blinks = [];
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
        let replay = 0, previous = 0;
        // Record the actual cue sent to Sippy during a full expression
        // cycle. The first four seconds also serve as the body replay.
        const frames = name === 'sippy' ? 901 : first.length;
        for (let f = 0; f < frames; f++) {
          const frame = step(f);
          if (name === 'sippy') {
            const v = frame.faceCue.studioBlink;
            if (!(v>=0 && v<=1)) throw Error('Invalid eyelid cue '+v);
            if (previous < .5 && v >= .5) blinks.push(f * dt);
            previous = v;
          }
          if (f >= first.length) continue;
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
      if (blinks.length < 3) throw Error('too few sippy blinks ' + blinks.length);
      const gaps = blinks.slice(1).map((t,i) => t - blinks[i]);
      const mean = gaps.reduce((a,b)=>a+b,0) / gaps.length;
      const spread = Math.max(...gaps) - Math.min(...gaps);
      if (spread < 0.35) throw Error('blink gaps stayed periodic ' + JSON.stringify(gaps));
      report.blinks = {count: blinks.length, mean, spread, sample: blinks.slice(0,6)};
      report.breath = breath(1.2, 1);
      report.weight = weightShift(2.4, 1, false);

      const {followGaze, saccadeAt, idleCacheStats, makeBlinker, makeSaccades, blinkAmount} = await import('../upgrades/hero-life.js');
      const lifeGain = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.16 : 1);
      const ease = x => { const a = Math.min(1, Math.max(0, x)); return a * a * (3 - 2 * a); };
      const drift = (t, seed = 0) => 0.55 * Math.sin(t * 0.73 + seed) + 0.30 * Math.sin(t * 0.73 * 1.6180339887 + seed * 2.3) + 0.15 * Math.sin(t * 0.73 * 1.4142135624 * 1.7 + seed * 4.1);
      const hash01 = (n, salt = 0) => { const x = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };
      function oldSaccade(time, salt = 0, range = 0.34) {
        let t = 0, n = 0, fromX = 0, fromY = 0, toX = 0, toY = 0, start = -1, dur = 0.05;
        let jumped = false, jumpAt = -1;
        while (t <= time) {
          n++;
          fromX = toX; fromY = toY;
          toX = (hash01(n, salt) * 2 - 1) * range;
          toY = (hash01(n, salt + 3) * 2 - 1) * range * 0.42;
          const amp = Math.hypot(toX - fromX, toY - fromY);
          dur = 0.028 + 0.055 * Math.min(1, amp / Math.max(range, 1e-4));
          start = t;
          jumped = amp > range * 0.58;
          jumpAt = jumped ? t : jumpAt;
          t += 0.38 + 2.35 * hash01(n, salt + 11);
        }
        const u = start < 0 ? 1 : Math.min(1, (time - start) / dur);
        const k = ease(u);
        const g = lifeGain();
        return {
          x: (fromX + (toX - fromX) * k + 0.007 * drift(time * 3.1, 2 + salt)) * g,
          y: (fromY + (toY - fromY) * k + 0.004 * drift(time * 2.7, 4 + salt)) * g,
          jumped: jumped && time - start < 0.04,
          jumpAt,
        };
      }
      function oldFollow(time, salt = 3, robot = false) {
        const steps = Math.max(0, Math.round(time * 60));
        let yaw = 0, pitch = 0, vy = 0, vp = 0;
        const w = robot ? 4.2 : 5.6;
        const dt = 1 / 60;
        for (let i = 1; i <= steps; i++) {
          const gaze = oldSaccade(i * dt, salt, robot ? 0.28 : 0.32);
          const wantYaw = Math.abs(gaze.x) > 0.04 ? (robot ? 0.22 : 0.38) * gaze.x : 0;
          const wantPitch = (robot ? 0.12 : 0.24) * gaze.y;
          vy += (w * w * (wantYaw - yaw) - 2 * w * vy) * dt;
          yaw += vy * dt;
          vp += (w * w * (wantPitch - pitch) - 2 * w * vp) * dt;
          pitch += vp * dt;
        }
        const g = lifeGain();
        if (robot) {
          const servo = Math.tanh(3.2 * drift(time * 0.42, 21 + salt));
          return {yaw: g * (yaw + 0.007 * servo), pitch: g * (pitch + 0.004 * drift(time * 0.33, 24 + salt)), tilt: g * 0.003 * drift(time * 0.28, 27 + salt)};
        }
        return {yaw: g * (yaw + 0.009 * drift(time * 0.6, 12 + salt)), pitch: g * (pitch + 0.005 * drift(time * 0.5, 15 + salt)), tilt: g * 0.004 * drift(time * 0.4, 18 + salt)};
      }
      const samples = [0, 0.37, 8, 8.5, 29.2, 120, 300];
      let poseErr = 0;
      for (const robot of [false, true]) {
        for (const t of samples) {
          const now = followGaze(t, 3, robot);
          const was = oldFollow(t, 3, robot);
          poseErr = Math.max(poseErr, Math.abs(now.yaw - was.yaw), Math.abs(now.pitch - was.pitch), Math.abs(now.tilt - was.tilt));
          const look = saccadeAt(t, 3, 0.32);
          const lookWas = oldSaccade(t, 3, 0.32);
          poseErr = Math.max(poseErr, Math.abs(look.x - lookWas.x), Math.abs(look.y - lookWas.y), Math.abs(look.jumpAt - lookWas.jumpAt));
        }
      }
      const reverse = followGaze(300, 3, false);
      const back = followGaze(8, 3, false);
      const again = followGaze(300, 3, false);
      poseErr = Math.max(poseErr, Math.abs(reverse.yaw - again.yaw), Math.abs(back.yaw - oldFollow(8, 3, false).yaw));
      if (poseErr > 1e-12) throw Error('followGaze pose drifted from the previous implementation ' + poseErr);

      for (let t = 0; t <= 3600; t += 30) followGaze(t, 3, false);
      const timed = t => {
        const runs = [];
        for (let i = 0; i < 21; i++) {
          const a = performance.now();
          for (let k = 0; k < 40; k++) followGaze(t, 3, false);
          runs.push((performance.now() - a) / 40);
        }
        runs.sort((a, b) => a - b);
        return runs[10];
      };
      const cost8 = timed(8), cost300 = timed(300), cost3600 = timed(3600);
      const limit = Math.max(cost8 * 8, 2);
      if (cost300 > limit || cost3600 > limit) throw Error('followGaze cost grew ' + JSON.stringify({cost8, cost300, cost3600, limit}));
      if (cost300 > 4 || cost3600 > 4) throw Error('followGaze cost unbounded ' + JSON.stringify({cost8, cost300, cost3600}));
      for (let i = 0; i < 20; i++) saccadeAt(4, 3, 0.2 + i * 0.01);
      followGaze(12, 3, false);
      followGaze(12, 7, false);
      followGaze(12, 3, true);
      const cache = idleCacheStats();
      if (cache.saccades > cache.cap || cache.springs > cache.cap || cache.blinks > cache.cap) throw Error('idle cache grew past its cap ' + JSON.stringify(cache));

      // Blink schedule must match the previous full rescan, including a reverse seek.
      function blinkShape(u) {
        if (u < 0 || u > 0.24) return 0;
        if (u < 0.07) return ease(u / 0.07);
        if (u < 0.09) return 1;
        return 1 - ease((u - 0.09) / 0.15);
      }
      function oldBlink(time, salt, gazeSalt) {
        const until = time + 2.4;
        const starts = [0.82 + 0.18 * hash01(1, salt)];
        while (starts[starts.length - 1] < until) {
          const i = starts.length, last = starts[i - 1];
          const gap = 2.45 + 3.9 * hash01(i, salt);
          starts.push(last + gap);
          if (hash01(i, salt + 7) < 0.16) starts.push(last + gap + 0.27);
        }
        let t = 0, n = 0, fromX = 0, toX = 0, yaw = 0, vy = 0;
        const w = 5.6, dt = 1 / 60;
        while (t <= until) {
          n++;
          fromX = toX;
          toX = (hash01(n, gazeSalt) * 2 - 1) * 0.32;
          if (Math.abs(toX - fromX) > 0.22) starts.push(t + 0.03);
          t += 0.38 + 2.35 * hash01(n, gazeSalt + 11);
        }
        for (let i = 1; i <= Math.max(0, Math.round(until * 60)); i++) {
          const gaze = oldSaccade(i * dt, gazeSalt, 0.32);
          const want = Math.abs(gaze.x) > 0.04 ? 0.38 * gaze.x : 0;
          const prev = yaw;
          vy += (w * w * (want - yaw) - 2 * w * vy) * dt;
          yaw += vy * dt;
          if (Math.abs(yaw - prev) > 0.018) starts.push(i * dt + 0.02);
        }
        starts.sort((a, b) => a - b);
        const unique = [];
        for (const s of starts) {
          if (!unique.length) unique.push(s);
          else {
            const gap = s - unique[unique.length - 1];
            if ((gap >= 0.22 && gap <= 0.34) || gap >= 1.85) unique.push(s);
          }
        }
        let v = 0;
        for (let k = unique.length - 1; k >= 0 && unique[k] > time - 0.3; k--)
          v = Math.max(v, blinkShape(time - unique[k]));
        return v;
      }
      let blinkErr = 0;
      for (const [salt, gaze] of [[2, 3], [5, 7]]) {
        for (const t of [0, 0.37, 8, 8.5, 29.2, 120, 300, 8, 300]) {
          blinkErr = Math.max(blinkErr, Math.abs(blinkAmount(t, salt, gaze) - oldBlink(t, salt, gaze)));
        }
      }
      if (blinkErr > 1e-12) throw Error('blink pose drifted from the previous implementation ' + blinkErr);

      // Worst idle sample, including blinks, walked forward so a rebuild would show up.
      const heroes = [
        {blink: 2, gaze: 3, id: 1, robot: false},
        {blink: 5, gaze: 7, id: 2, robot: false},
        {blink: 11, gaze: 13, id: 3, robot: true},
      ];
      const blinker = makeBlinker(11), saccade = makeSaccades(13);
      const idleCost = t => {
        const a = performance.now();
        for (const h of heroes) {
          if (h.robot) {
            saccade.step(t, 0.28);
            if (saccade.jumped) blinker.trigger(t);
            blinker.value(t);
          } else blinkAmount(t, h.blink, h.gaze);
          saccadeAt(t, h.gaze, h.robot ? 0.28 : 0.32);
          followGaze(t, h.robot ? 13 : h.gaze, h.robot);
          breath(t, h.id);
          weightShift(t, h.id, h.robot);
        }
        return performance.now() - a;
      };
      const worst = {8: 0, 300: 0, 3600: 0};
      for (let f = 0; f <= 3600 * 60; f++) {
        const t = f / 60;
        const cost = idleCost(t);
        for (const mark of [8, 300, 3600]) {
          if (t > mark - 5 && t <= mark) worst[mark] = Math.max(worst[mark], cost);
        }
      }
      const nativeMedia = window.matchMedia.bind(window);
      let forceReduced = false;
      window.matchMedia = query => query.includes('prefers-reduced-motion') ? {matches: forceReduced} : nativeMedia(query);
      let toggle = 0;
      for (let k = 0; k < 4; k++) {
        forceReduced = k % 2 === 0;
        toggle = Math.max(toggle, idleCost(3595 + k / 60));
      }
      window.matchMedia = nativeMedia;
      const frameLimit = Math.max(worst[8] * 2, 1);
      if (worst[300] > frameLimit || worst[3600] > frameLimit || toggle > frameLimit) {
        throw Error('idle worst frame grew ' + JSON.stringify({worst, toggle, frameLimit}));
      }
      report.follow = {poseErr, blinkErr, cost8, cost300, cost3600, limit, cache, worst, toggle, frameLimit, reduced};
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
