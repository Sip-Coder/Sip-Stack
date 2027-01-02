# Studio performance · Round 3

[Review PDF](studio-batches.pdf) · [Measurements and samples](studio-batches/measurements.csv) · [Main parent submissions](studio-batches/pre-parents.json) · [Draft parent submissions](studio-batches/post-parents.json)

**Draft #446 awaits independent review.** The paused Split targets hold on the three measured tiers. Advancing the pose rebuilds the floor and key shadows, so live frames still exceed the targets. Keep the motion and phone results in scope for the next decision.

The branch includes main through `870e563d138a6e628aa76814bd11705e9455e4fe`. The first comparison used `f5030a6d` after #433 and #445. Hummin was recaptured after #439 at `613f1b2e`, along with a fresh Sippy mid-tier check and the mobile tests. The crew comparisons and hand checks were repeated after #441 at `870e563d`. Only the affected captures were replaced. These are local project renders.

## Hero draws

Each cell shows main → draft. Paused measurements orbit a loaded model. Moving measurements advance 42 steps to 0.70 seconds and draw the quarter view. Split includes both panes.

| Actor | Tier | Paused | Saved | Moving | Moving saved |
|---|---|---:|---:|---:|---:|
| Sippy | low | 973 → 293 | 69.9% | 973 → 436 | 55.2% |
| Sippy | mid | 1053 → 294 | 72.1% | 1053 → 516 | 51.0% |
| Sippy | high | 1055 → 296 | 71.9% | 1055 → 518 | 50.9% |
| Roma | low | 168 → 111 | 33.9% | 168 → 166 | 1.2% |
| Roma | mid | 201 → 112 | 44.3% | 201 → 199 | 1.0% |
| Roma | high | 203 → 114 | 43.8% | 203 → 201 | 1.0% |
| Hummin | low | 572 → 314 | 45.1% | 572 → 506 | 11.5% |
| Hummin | mid | 589 → 315 | 46.5% | 590 → 523 | 11.4% |
| Hummin | high | 591 → 317 | 46.4% | 592 → 525 | 11.3% |

Sippy’s stitch ranges retain their skin and weights. Feet and forearms keep individual transforms to avoid rounding at the sole and watch. Crew batching accepts only existing instances. Guards compare position, quaternion and scale directly for automatic transforms. A moved source retires its batch. Camera-only inspection reuses fixed light and floor maps. A pose, setting, model change or restored context invalidates them.

### Where the moving cost remains

First advancing phone frame, mid tier at DPR 2. Counts include both panes and postprocessing. The parent files identify separate parent instances by runtime ID. An unnamed parent can use its child label. The three largest named entries below combine identical labels from both panes across passes.

| Actor | Colour and screen | Shadow | Floor | Largest named groups |
|---|---:|---:|---:|---|
| Sippy | 296 | 150 | 70 | chest (42), sippy (40), sippy-head (23) |
| Roma | 114 | 62 | 23 | roma (47), roma authored hair (46), chest (12) |
| Hummin | 323 | 186 | 13 | forearmR (21), forearmL (21), footR (20) |

Merging across moving parent frames would freeze relative movement. Hair, eyelids, skin and hand assemblies also carry independent deformation or shader state. Larger savings during animation require a different rendering approach or further visual validation.

## Phone timing

Chromium with SwiftShader, 390 × 844 CSS pixels, low tier, DPR 1. Five timed frames per mode per build, collected sequentially with one scheduled redraw and a blocking pixel read. Advancing samples step 1/60 s each. The CSV contains all 180 sample times. Results describe this shared software renderer only. Roma Original still costs more despite unchanged draw count. Timing alone cannot identify the cause.

| Actor | Mode | Paused median ms | Change | Moving median ms | Change |
|---|---|---:|---:|---:|---:|
| Sippy | Original | 385 → 324 | -15.8% | 347 → 326 | -6.1% |
| Sippy | Upgrade | 1650 → 1639 | -0.7% | 1661 → 1794 | 8.0% |
| Sippy | Split | 1560 → 1006 | -35.5% | 1217 → 1176 | -3.4% |
| Roma | Original | 243 → 298 | 22.6% | 241 → 272 | 12.9% |
| Roma | Upgrade | 1650 → 1522 | -7.8% | 1615 → 1634 | 1.2% |
| Roma | Split | 1244 → 1092 | -12.2% | 1301 → 1305 | 0.3% |
| Hummin | Original | 349 → 349 | 0.0% | 350 → 338 | -3.4% |
| Hummin | Upgrade | 966 → 920 | -4.8% | 1285 → 1124 | -12.5% |
| Hummin | Split | 1153 → 700 | -39.3% | 1061 → 856 | -19.3% |

[Mobile run](studio-batches/mobile.jsonl) · Fresh 390 × 844 touch profile at DPR 2 opened Upgrade. Stored Split and Original each survived reload. Separate capability fixtures selected low, mid and high.

## Hands and props

[Layer and geometry checks](studio-batches/hands.jsonl) · The Campus chef’s dynamic body includes the hand ranges. Equip exposes a dynamic Fingertips mesh. Village stores handDetail on the skinned worker. The test checks geometry identity and active render layers before and after a pose.

| Low tier | Main | Draft | Max channel difference |
|---|---:|---:|---:|
| Campus | 27 | 17 | 0 |
| Equip | 39 | 24 | 0 |
| Village | 92 | 50 | 1 |

## Visual evidence

87 equal-size comparisons reached a maximum absolute RGBA channel difference of 1 on a 0–255 scale. No matched pixel exceeded two levels. CSS viewports are 1440 × 900, 768 × 1024 and 390 × 844. PNGs contain the actual Studio drawing buffers. Motion uses desktop, and advance uses phone.

The DPR 2 cap study separately compares high desktop at 2.40 versus 1.45 MP and phones capped at 0.52 MP across tiers. Native sizes differ. The comparison resizes main with Lanczos, then records raw channel differences including transparent silhouette edges. Peaks can reach 255 at those edges. The two-level gate applies only to equal-size frames. Diff images show the maximum channel difference multiplied by 24. Inspect native pairs for fine detail.

| Suite and view | Main | Draft | Difference | Peak | Mean absolute error |
|---|---|---|---|---:|---:|
| views / high-desktop-hummin-split-front | [1426x900](studio-batches/views/high-desktop-hummin-split-front-main.png) | [1426x900](studio-batches/views/high-desktop-hummin-split-front-candidate.png) | [×24](studio-batches/views/high-desktop-hummin-split-front-diff.png) | 0 | 0.0 |
| views / high-desktop-roma-split-front | [1426x900](studio-batches/views/high-desktop-roma-split-front-main.png) | [1426x900](studio-batches/views/high-desktop-roma-split-front-candidate.png) | [×24](studio-batches/views/high-desktop-roma-split-front-diff.png) | 0 | 0.0 |
| views / high-desktop-sippy-split-front | [1426x900](studio-batches/views/high-desktop-sippy-split-front-main.png) | [1426x900](studio-batches/views/high-desktop-sippy-split-front-candidate.png) | [×24](studio-batches/views/high-desktop-sippy-split-front-diff.png) | 1 | 2e-06 |
| views / high-motion-hummin-split-quarter | [1426x900](studio-batches/views/high-motion-hummin-split-quarter-main.png) | [1426x900](studio-batches/views/high-motion-hummin-split-quarter-candidate.png) | [×24](studio-batches/views/high-motion-hummin-split-quarter-diff.png) | 0 | 0.0 |
| views / high-motion-roma-split-quarter | [1426x900](studio-batches/views/high-motion-roma-split-quarter-main.png) | [1426x900](studio-batches/views/high-motion-roma-split-quarter-candidate.png) | [×24](studio-batches/views/high-motion-roma-split-quarter-diff.png) | 0 | 0.0 |
| views / high-motion-sippy-split-quarter | [1426x900](studio-batches/views/high-motion-sippy-split-quarter-main.png) | [1426x900](studio-batches/views/high-motion-sippy-split-quarter-candidate.png) | [×24](studio-batches/views/high-motion-sippy-split-quarter-diff.png) | 1 | 1e-06 |
| views / high-phone-hummin-split-front | [376x844](studio-batches/views/high-phone-hummin-split-front-main.png) | [376x844](studio-batches/views/high-phone-hummin-split-front-candidate.png) | [×24](studio-batches/views/high-phone-hummin-split-front-diff.png) | 0 | 0.0 |
| views / high-phone-roma-split-front | [376x844](studio-batches/views/high-phone-roma-split-front-main.png) | [376x844](studio-batches/views/high-phone-roma-split-front-candidate.png) | [×24](studio-batches/views/high-phone-roma-split-front-diff.png) | 0 | 0.0 |
| views / high-phone-sippy-split-front | [376x844](studio-batches/views/high-phone-sippy-split-front-main.png) | [376x844](studio-batches/views/high-phone-sippy-split-front-candidate.png) | [×24](studio-batches/views/high-phone-sippy-split-front-diff.png) | 0 | 0.0 |
| views / low-desktop-campus-split-front | [974x616](studio-batches/views/low-desktop-campus-split-front-main.png) | [974x616](studio-batches/views/low-desktop-campus-split-front-candidate.png) | [×24](studio-batches/views/low-desktop-campus-split-front-diff.png) | 0 | 0.0 |
| views / low-desktop-equip-split-front | [974x616](studio-batches/views/low-desktop-equip-split-front-main.png) | [974x616](studio-batches/views/low-desktop-equip-split-front-candidate.png) | [×24](studio-batches/views/low-desktop-equip-split-front-diff.png) | 0 | 0.0 |
| views / low-desktop-hummin-split-front | [974x616](studio-batches/views/low-desktop-hummin-split-front-main.png) | [974x616](studio-batches/views/low-desktop-hummin-split-front-candidate.png) | [×24](studio-batches/views/low-desktop-hummin-split-front-diff.png) | 0 | 0.0 |
| views / low-desktop-hummin-split-quarter | [974x616](studio-batches/views/low-desktop-hummin-split-quarter-main.png) | [974x616](studio-batches/views/low-desktop-hummin-split-quarter-candidate.png) | [×24](studio-batches/views/low-desktop-hummin-split-quarter-diff.png) | 0 | 0.0 |
| views / low-desktop-hummin-split-right | [974x616](studio-batches/views/low-desktop-hummin-split-right-main.png) | [974x616](studio-batches/views/low-desktop-hummin-split-right-candidate.png) | [×24](studio-batches/views/low-desktop-hummin-split-right-diff.png) | 0 | 0.0 |
| views / low-desktop-roma-split-front | [974x616](studio-batches/views/low-desktop-roma-split-front-main.png) | [974x616](studio-batches/views/low-desktop-roma-split-front-candidate.png) | [×24](studio-batches/views/low-desktop-roma-split-front-diff.png) | 0 | 0.0 |
| views / low-desktop-roma-split-quarter | [974x616](studio-batches/views/low-desktop-roma-split-quarter-main.png) | [974x616](studio-batches/views/low-desktop-roma-split-quarter-candidate.png) | [×24](studio-batches/views/low-desktop-roma-split-quarter-diff.png) | 0 | 0.0 |
| views / low-desktop-roma-split-right | [974x616](studio-batches/views/low-desktop-roma-split-right-main.png) | [974x616](studio-batches/views/low-desktop-roma-split-right-candidate.png) | [×24](studio-batches/views/low-desktop-roma-split-right-diff.png) | 0 | 0.0 |
| views / low-desktop-sippy-split-front | [974x616](studio-batches/views/low-desktop-sippy-split-front-main.png) | [974x616](studio-batches/views/low-desktop-sippy-split-front-candidate.png) | [×24](studio-batches/views/low-desktop-sippy-split-front-diff.png) | 0 | 0.0 |
| views / low-desktop-sippy-split-quarter | [974x616](studio-batches/views/low-desktop-sippy-split-quarter-main.png) | [974x616](studio-batches/views/low-desktop-sippy-split-quarter-candidate.png) | [×24](studio-batches/views/low-desktop-sippy-split-quarter-diff.png) | 0 | 0.0 |
| views / low-desktop-sippy-split-right | [974x616](studio-batches/views/low-desktop-sippy-split-right-main.png) | [974x616](studio-batches/views/low-desktop-sippy-split-right-candidate.png) | [×24](studio-batches/views/low-desktop-sippy-split-right-diff.png) | 1 | 1e-06 |
| views / low-desktop-village-split-front | [974x616](studio-batches/views/low-desktop-village-split-front-main.png) | [974x616](studio-batches/views/low-desktop-village-split-front-candidate.png) | [×24](studio-batches/views/low-desktop-village-split-front-diff.png) | 1 | 1e-06 |
| views / low-motion-hummin-split-quarter | [974x616](studio-batches/views/low-motion-hummin-split-quarter-main.png) | [974x616](studio-batches/views/low-motion-hummin-split-quarter-candidate.png) | [×24](studio-batches/views/low-motion-hummin-split-quarter-diff.png) | 0 | 0.0 |
| views / low-motion-roma-split-quarter | [974x616](studio-batches/views/low-motion-roma-split-quarter-main.png) | [974x616](studio-batches/views/low-motion-roma-split-quarter-candidate.png) | [×24](studio-batches/views/low-motion-roma-split-quarter-diff.png) | 0 | 0.0 |
| views / low-motion-sippy-split-quarter | [974x616](studio-batches/views/low-motion-sippy-split-quarter-main.png) | [974x616](studio-batches/views/low-motion-sippy-split-quarter-candidate.png) | [×24](studio-batches/views/low-motion-sippy-split-quarter-diff.png) | 0 | 0.0 |
| views / low-phone-campus-split-front | [376x844](studio-batches/views/low-phone-campus-split-front-main.png) | [376x844](studio-batches/views/low-phone-campus-split-front-candidate.png) | [×24](studio-batches/views/low-phone-campus-split-front-diff.png) | 0 | 0.0 |
| views / low-phone-equip-split-front | [376x844](studio-batches/views/low-phone-equip-split-front-main.png) | [376x844](studio-batches/views/low-phone-equip-split-front-candidate.png) | [×24](studio-batches/views/low-phone-equip-split-front-diff.png) | 0 | 0.0 |
| views / low-phone-hummin-split-front | [376x844](studio-batches/views/low-phone-hummin-split-front-main.png) | [376x844](studio-batches/views/low-phone-hummin-split-front-candidate.png) | [×24](studio-batches/views/low-phone-hummin-split-front-diff.png) | 0 | 0.0 |
| views / low-phone-hummin-split-quarter | [376x844](studio-batches/views/low-phone-hummin-split-quarter-main.png) | [376x844](studio-batches/views/low-phone-hummin-split-quarter-candidate.png) | [×24](studio-batches/views/low-phone-hummin-split-quarter-diff.png) | 0 | 0.0 |
| views / low-phone-hummin-split-right | [376x844](studio-batches/views/low-phone-hummin-split-right-main.png) | [376x844](studio-batches/views/low-phone-hummin-split-right-candidate.png) | [×24](studio-batches/views/low-phone-hummin-split-right-diff.png) | 0 | 0.0 |
| views / low-phone-roma-split-front | [376x844](studio-batches/views/low-phone-roma-split-front-main.png) | [376x844](studio-batches/views/low-phone-roma-split-front-candidate.png) | [×24](studio-batches/views/low-phone-roma-split-front-diff.png) | 0 | 0.0 |
| views / low-phone-roma-split-quarter | [376x844](studio-batches/views/low-phone-roma-split-quarter-main.png) | [376x844](studio-batches/views/low-phone-roma-split-quarter-candidate.png) | [×24](studio-batches/views/low-phone-roma-split-quarter-diff.png) | 0 | 0.0 |
| views / low-phone-roma-split-right | [376x844](studio-batches/views/low-phone-roma-split-right-main.png) | [376x844](studio-batches/views/low-phone-roma-split-right-candidate.png) | [×24](studio-batches/views/low-phone-roma-split-right-diff.png) | 0 | 0.0 |
| views / low-phone-sippy-split-front | [376x844](studio-batches/views/low-phone-sippy-split-front-main.png) | [376x844](studio-batches/views/low-phone-sippy-split-front-candidate.png) | [×24](studio-batches/views/low-phone-sippy-split-front-diff.png) | 0 | 0.0 |
| views / low-phone-sippy-split-quarter | [376x844](studio-batches/views/low-phone-sippy-split-quarter-main.png) | [376x844](studio-batches/views/low-phone-sippy-split-quarter-candidate.png) | [×24](studio-batches/views/low-phone-sippy-split-quarter-diff.png) | 0 | 0.0 |
| views / low-phone-sippy-split-right | [376x844](studio-batches/views/low-phone-sippy-split-right-main.png) | [376x844](studio-batches/views/low-phone-sippy-split-right-candidate.png) | [×24](studio-batches/views/low-phone-sippy-split-right-diff.png) | 0 | 0.0 |
| views / low-phone-village-split-front | [376x844](studio-batches/views/low-phone-village-split-front-main.png) | [376x844](studio-batches/views/low-phone-village-split-front-candidate.png) | [×24](studio-batches/views/low-phone-village-split-front-diff.png) | 0 | 0.0 |
| views / low-tablet-campus-split-front | [664x903](studio-batches/views/low-tablet-campus-split-front-main.png) | [664x903](studio-batches/views/low-tablet-campus-split-front-candidate.png) | [×24](studio-batches/views/low-tablet-campus-split-front-diff.png) | 0 | 0.0 |
| views / low-tablet-equip-split-front | [664x903](studio-batches/views/low-tablet-equip-split-front-main.png) | [664x903](studio-batches/views/low-tablet-equip-split-front-candidate.png) | [×24](studio-batches/views/low-tablet-equip-split-front-diff.png) | 0 | 0.0 |
| views / low-tablet-hummin-split-front | [664x903](studio-batches/views/low-tablet-hummin-split-front-main.png) | [664x903](studio-batches/views/low-tablet-hummin-split-front-candidate.png) | [×24](studio-batches/views/low-tablet-hummin-split-front-diff.png) | 0 | 0.0 |
| views / low-tablet-hummin-split-quarter | [664x903](studio-batches/views/low-tablet-hummin-split-quarter-main.png) | [664x903](studio-batches/views/low-tablet-hummin-split-quarter-candidate.png) | [×24](studio-batches/views/low-tablet-hummin-split-quarter-diff.png) | 0 | 0.0 |
| views / low-tablet-hummin-split-right | [664x903](studio-batches/views/low-tablet-hummin-split-right-main.png) | [664x903](studio-batches/views/low-tablet-hummin-split-right-candidate.png) | [×24](studio-batches/views/low-tablet-hummin-split-right-diff.png) | 0 | 0.0 |
| views / low-tablet-roma-split-front | [664x903](studio-batches/views/low-tablet-roma-split-front-main.png) | [664x903](studio-batches/views/low-tablet-roma-split-front-candidate.png) | [×24](studio-batches/views/low-tablet-roma-split-front-diff.png) | 0 | 0.0 |
| views / low-tablet-roma-split-quarter | [664x903](studio-batches/views/low-tablet-roma-split-quarter-main.png) | [664x903](studio-batches/views/low-tablet-roma-split-quarter-candidate.png) | [×24](studio-batches/views/low-tablet-roma-split-quarter-diff.png) | 0 | 0.0 |
| views / low-tablet-roma-split-right | [664x903](studio-batches/views/low-tablet-roma-split-right-main.png) | [664x903](studio-batches/views/low-tablet-roma-split-right-candidate.png) | [×24](studio-batches/views/low-tablet-roma-split-right-diff.png) | 0 | 0.0 |
| views / low-tablet-sippy-split-front | [664x903](studio-batches/views/low-tablet-sippy-split-front-main.png) | [664x903](studio-batches/views/low-tablet-sippy-split-front-candidate.png) | [×24](studio-batches/views/low-tablet-sippy-split-front-diff.png) | 0 | 0.0 |
| views / low-tablet-sippy-split-quarter | [664x903](studio-batches/views/low-tablet-sippy-split-quarter-main.png) | [664x903](studio-batches/views/low-tablet-sippy-split-quarter-candidate.png) | [×24](studio-batches/views/low-tablet-sippy-split-quarter-diff.png) | 1 | 1e-06 |
| views / low-tablet-sippy-split-right | [664x903](studio-batches/views/low-tablet-sippy-split-right-main.png) | [664x903](studio-batches/views/low-tablet-sippy-split-right-candidate.png) | [×24](studio-batches/views/low-tablet-sippy-split-right-diff.png) | 1 | 1e-06 |
| views / low-tablet-village-split-front | [664x903](studio-batches/views/low-tablet-village-split-front-main.png) | [664x903](studio-batches/views/low-tablet-village-split-front-candidate.png) | [×24](studio-batches/views/low-tablet-village-split-front-diff.png) | 1 | 1e-06 |
| views / mid-desktop-hummin-split-front | [1378x871](studio-batches/views/mid-desktop-hummin-split-front-main.png) | [1378x871](studio-batches/views/mid-desktop-hummin-split-front-candidate.png) | [×24](studio-batches/views/mid-desktop-hummin-split-front-diff.png) | 0 | 0.0 |
| views / mid-desktop-roma-split-front | [1378x871](studio-batches/views/mid-desktop-roma-split-front-main.png) | [1378x871](studio-batches/views/mid-desktop-roma-split-front-candidate.png) | [×24](studio-batches/views/mid-desktop-roma-split-front-diff.png) | 0 | 0.0 |
| views / mid-desktop-sippy-split-front | [1378x871](studio-batches/views/mid-desktop-sippy-split-front-main.png) | [1378x871](studio-batches/views/mid-desktop-sippy-split-front-candidate.png) | [×24](studio-batches/views/mid-desktop-sippy-split-front-diff.png) | 0 | 0.0 |
| views / mid-motion-hummin-split-quarter | [1378x871](studio-batches/views/mid-motion-hummin-split-quarter-main.png) | [1378x871](studio-batches/views/mid-motion-hummin-split-quarter-candidate.png) | [×24](studio-batches/views/mid-motion-hummin-split-quarter-diff.png) | 0 | 0.0 |
| views / mid-motion-roma-split-quarter | [1378x871](studio-batches/views/mid-motion-roma-split-quarter-main.png) | [1378x871](studio-batches/views/mid-motion-roma-split-quarter-candidate.png) | [×24](studio-batches/views/mid-motion-roma-split-quarter-diff.png) | 0 | 0.0 |
| views / mid-motion-sippy-split-quarter | [1378x871](studio-batches/views/mid-motion-sippy-split-quarter-main.png) | [1378x871](studio-batches/views/mid-motion-sippy-split-quarter-candidate.png) | [×24](studio-batches/views/mid-motion-sippy-split-quarter-diff.png) | 1 | 1e-06 |
| views / mid-phone-hummin-split-front | [376x844](studio-batches/views/mid-phone-hummin-split-front-main.png) | [376x844](studio-batches/views/mid-phone-hummin-split-front-candidate.png) | [×24](studio-batches/views/mid-phone-hummin-split-front-diff.png) | 0 | 0.0 |
| views / mid-phone-roma-split-front | [376x844](studio-batches/views/mid-phone-roma-split-front-main.png) | [376x844](studio-batches/views/mid-phone-roma-split-front-candidate.png) | [×24](studio-batches/views/mid-phone-roma-split-front-diff.png) | 0 | 0.0 |
| views / mid-phone-sippy-split-front | [376x844](studio-batches/views/mid-phone-sippy-split-front-main.png) | [376x844](studio-batches/views/mid-phone-sippy-split-front-candidate.png) | [×24](studio-batches/views/mid-phone-sippy-split-front-diff.png) | 0 | 0.0 |
| caps / high-advance-hummin-split-front | [750x1688](studio-batches/caps/high-advance-hummin-split-front-main.png) | [480x1082](studio-batches/caps/high-advance-hummin-split-front-candidate.png) | [×24](studio-batches/caps/high-advance-hummin-split-front-diff.png) | 255 | 1.626223 |
| caps / high-advance-roma-split-front | [750x1688](studio-batches/caps/high-advance-roma-split-front-main.png) | [480x1082](studio-batches/caps/high-advance-roma-split-front-candidate.png) | [×24](studio-batches/caps/high-advance-roma-split-front-diff.png) | 255 | 1.258183 |
| caps / high-advance-sippy-split-front | [750x1688](studio-batches/caps/high-advance-sippy-split-front-main.png) | [480x1082](studio-batches/caps/high-advance-sippy-split-front-candidate.png) | [×24](studio-batches/caps/high-advance-sippy-split-front-diff.png) | 255 | 1.23207 |
| caps / high-desktop-hummin-split-front | [1950x1231](studio-batches/caps/high-desktop-hummin-split-front-main.png) | [1516x957](studio-batches/caps/high-desktop-hummin-split-front-candidate.png) | [×24](studio-batches/caps/high-desktop-hummin-split-front-diff.png) | 255 | 0.837287 |
| caps / high-desktop-roma-split-front | [1950x1231](studio-batches/caps/high-desktop-roma-split-front-main.png) | [1516x957](studio-batches/caps/high-desktop-roma-split-front-candidate.png) | [×24](studio-batches/caps/high-desktop-roma-split-front-diff.png) | 255 | 0.614207 |
| caps / high-desktop-sippy-split-front | [1950x1231](studio-batches/caps/high-desktop-sippy-split-front-main.png) | [1516x957](studio-batches/caps/high-desktop-sippy-split-front-candidate.png) | [×24](studio-batches/caps/high-desktop-sippy-split-front-diff.png) | 255 | 0.753539 |
| caps / high-phone-hummin-split-front | [750x1688](studio-batches/caps/high-phone-hummin-split-front-main.png) | [480x1082](studio-batches/caps/high-phone-hummin-split-front-candidate.png) | [×24](studio-batches/caps/high-phone-hummin-split-front-diff.png) | 255 | 1.629317 |
| caps / high-phone-roma-split-front | [750x1688](studio-batches/caps/high-phone-roma-split-front-main.png) | [480x1082](studio-batches/caps/high-phone-roma-split-front-candidate.png) | [×24](studio-batches/caps/high-phone-roma-split-front-diff.png) | 255 | 1.246427 |
| caps / high-phone-sippy-split-front | [750x1688](studio-batches/caps/high-phone-sippy-split-front-main.png) | [480x1082](studio-batches/caps/high-phone-sippy-split-front-candidate.png) | [×24](studio-batches/caps/high-phone-sippy-split-front-diff.png) | 255 | 1.234885 |
| caps / low-advance-hummin-split-front | [516x1162](studio-batches/caps/low-advance-hummin-split-front-main.png) | [480x1082](studio-batches/caps/low-advance-hummin-split-front-candidate.png) | [×24](studio-batches/caps/low-advance-hummin-split-front-diff.png) | 255 | 2.152967 |
| caps / low-advance-roma-split-front | [516x1162](studio-batches/caps/low-advance-roma-split-front-main.png) | [480x1082](studio-batches/caps/low-advance-roma-split-front-candidate.png) | [×24](studio-batches/caps/low-advance-roma-split-front-diff.png) | 255 | 1.595789 |
| caps / low-advance-sippy-split-front | [516x1162](studio-batches/caps/low-advance-sippy-split-front-main.png) | [480x1082](studio-batches/caps/low-advance-sippy-split-front-candidate.png) | [×24](studio-batches/caps/low-advance-sippy-split-front-diff.png) | 255 | 1.524184 |
| caps / low-desktop-hummin-split-front | [974x616](studio-batches/caps/low-desktop-hummin-split-front-main.png) | [974x616](studio-batches/caps/low-desktop-hummin-split-front-candidate.png) | [×24](studio-batches/caps/low-desktop-hummin-split-front-diff.png) | 0 | 0.0 |
| caps / low-desktop-roma-split-front | [974x616](studio-batches/caps/low-desktop-roma-split-front-main.png) | [974x616](studio-batches/caps/low-desktop-roma-split-front-candidate.png) | [×24](studio-batches/caps/low-desktop-roma-split-front-diff.png) | 0 | 0.0 |
| caps / low-desktop-sippy-split-front | [974x616](studio-batches/caps/low-desktop-sippy-split-front-main.png) | [974x616](studio-batches/caps/low-desktop-sippy-split-front-candidate.png) | [×24](studio-batches/caps/low-desktop-sippy-split-front-diff.png) | 0 | 0.0 |
| caps / low-phone-hummin-split-front | [516x1162](studio-batches/caps/low-phone-hummin-split-front-main.png) | [480x1082](studio-batches/caps/low-phone-hummin-split-front-candidate.png) | [×24](studio-batches/caps/low-phone-hummin-split-front-diff.png) | 255 | 2.160982 |
| caps / low-phone-roma-split-front | [516x1162](studio-batches/caps/low-phone-roma-split-front-main.png) | [480x1082](studio-batches/caps/low-phone-roma-split-front-candidate.png) | [×24](studio-batches/caps/low-phone-roma-split-front-diff.png) | 255 | 1.590624 |
| caps / low-phone-sippy-split-front | [516x1162](studio-batches/caps/low-phone-sippy-split-front-main.png) | [480x1082](studio-batches/caps/low-phone-sippy-split-front-candidate.png) | [×24](studio-batches/caps/low-phone-sippy-split-front-diff.png) | 255 | 1.511499 |
| caps / mid-advance-hummin-split-front | [730x1643](studio-batches/caps/mid-advance-hummin-split-front-main.png) | [480x1082](studio-batches/caps/mid-advance-hummin-split-front-candidate.png) | [×24](studio-batches/caps/mid-advance-hummin-split-front-diff.png) | 255 | 1.646203 |
| caps / mid-advance-roma-split-front | [730x1643](studio-batches/caps/mid-advance-roma-split-front-main.png) | [480x1082](studio-batches/caps/mid-advance-roma-split-front-candidate.png) | [×24](studio-batches/caps/mid-advance-roma-split-front-diff.png) | 255 | 1.218573 |
| caps / mid-advance-sippy-split-front | [730x1643](studio-batches/caps/mid-advance-sippy-split-front-main.png) | [480x1082](studio-batches/caps/mid-advance-sippy-split-front-candidate.png) | [×24](studio-batches/caps/mid-advance-sippy-split-front-diff.png) | 255 | 1.25507 |
| caps / mid-desktop-hummin-split-front | [1378x871](studio-batches/caps/mid-desktop-hummin-split-front-main.png) | [1378x871](studio-batches/caps/mid-desktop-hummin-split-front-candidate.png) | [×24](studio-batches/caps/mid-desktop-hummin-split-front-diff.png) | 0 | 0.0 |
| caps / mid-desktop-roma-split-front | [1378x871](studio-batches/caps/mid-desktop-roma-split-front-main.png) | [1378x871](studio-batches/caps/mid-desktop-roma-split-front-candidate.png) | [×24](studio-batches/caps/mid-desktop-roma-split-front-diff.png) | 0 | 0.0 |
| caps / mid-desktop-sippy-split-front | [1378x871](studio-batches/caps/mid-desktop-sippy-split-front-main.png) | [1378x871](studio-batches/caps/mid-desktop-sippy-split-front-candidate.png) | [×24](studio-batches/caps/mid-desktop-sippy-split-front-diff.png) | 0 | 0.0 |
| caps / mid-phone-hummin-split-front | [730x1643](studio-batches/caps/mid-phone-hummin-split-front-main.png) | [480x1082](studio-batches/caps/mid-phone-hummin-split-front-candidate.png) | [×24](studio-batches/caps/mid-phone-hummin-split-front-diff.png) | 255 | 1.648319 |
| caps / mid-phone-roma-split-front | [730x1643](studio-batches/caps/mid-phone-roma-split-front-main.png) | [480x1082](studio-batches/caps/mid-phone-roma-split-front-candidate.png) | [×24](studio-batches/caps/mid-phone-roma-split-front-diff.png) | 255 | 1.221606 |
| caps / mid-phone-sippy-split-front | [730x1643](studio-batches/caps/mid-phone-sippy-split-front-main.png) | [480x1082](studio-batches/caps/mid-phone-sippy-split-front-candidate.png) | [×24](studio-batches/caps/mid-phone-sippy-split-front-diff.png) | 255 | 1.243308 |

## Reproduction

Serve each docs directory separately. Set MAIN and DRAFT to the server roots and OUT to a fresh directory. Run from the candidate repository with Chromium, Playwright and Pillow installed.

```sh
mkdir -p "$OUT"
for suite in views caps phone; do
  python3 tools/check-upgrade-studio-draws.py "$MAIN" "$OUT/pre$suite" --baseline --suite "$suite" > "$OUT/pre$suite.log"
  python3 tools/check-upgrade-studio-draws.py "$DRAFT" "$OUT/post$suite" --suite "$suite" > "$OUT/post$suite.log"
done
python3 tools/compare-upgrade-studio-draws.py "$OUT" "$OUT/report"
python3 tools/check-upgrade-studio-mobile.py "$DRAFT" > "$OUT/report/mobile.jsonl"
python3 tools/check-upgrade-studio-exclusions.py "$DRAFT" > "$OUT/report/hands.jsonl"
```
