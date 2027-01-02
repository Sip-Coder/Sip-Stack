# Rolls and object handoffs

Sippy and Roma had abrupt vertical reversals as ground support changed. Retiming their existing tuck before the floor solve lowers peak hip acceleration at 60 Hz from 1,900 to 1,378 ft/s² and from 1,785 to 1,082 ft/s² respectively. The original duration and the floor solver are unchanged. The marked clips show the original sequence at one fifth speed.
Astra reused a grape slot for the basket and vine. Separate props now dissolve in place at the loop handoff. Over 2.65–2.66 seconds the old basket stem moved about 40 inches. It now stays put while the next stem moves 0.002 inches. The delivered fruit retains the authored settling roll.
The host splash used to play with a 2.19 inch air gap at 0.80 seconds. It now waits for the stream endpoint to reach the liquid, at 0.90 seconds in the 100 Hz check.
Source: project WebGL models only. Main d463a77 and 65fa60d have identical releases for these four performers.

[PDF](hero-roll.pdf)

## Hive round 2b · entry and release

Each marked clip pairs current main `66ae7aa` on the left with 5F on the right. These are project-owned WebGL renders. Playback is at one tenth speed from 60 Hz samples, except for the idle camera orbit. Orange marks the review frame. The original profile clips below document the earlier timing pass.

### Roll entry

The earlier 5F version replaced the relaxed pose with fixed bends. The revised version saves the last non-roll upper-arm and forearm rotations on each side and blends them into the tuck over the first 18% of retimed phase. It never resamples a blended pose as its reference. Both modes step from their reset pose. Duration remains 0.62 s.

The table shows the largest world quaternion change in degrees across the four joints. The two numbers in each column cover the last standing tick to the trigger and the trigger to the next tick. The numerical baseline is the previous PR head `365def2`. The **clips** compare against main as requested.

| Performer and action | Trigger tick | Previous 5F | Revised 5F |
|---|---:|---:|---:|
| [Sippy Sequence](hero-roll/sippySequence.mp4) | 506 | 4.77 / 12.08 | 2.74 / 6.24 |
| [Sippy Roll](hero-roll/sippyRoll.mp4) | 5 | 4.78 / 12.08 | 2.79 / 6.24 |
| [Roma Sequence](hero-roll/romaSequence.mp4) | 506 | 9.10 / 9.43 | 1.88 / 6.36 |
| [Roma Roll](hero-roll/romaRoll.mp4) | 5 | 9.03 / 9.43 | 1.82 / 6.36 |

### Wine service

* [Counter, 8.50–9.00 s](hero-roll/counter.mp4). The coaster stays fixed. On main the wine falls through the stem. From 8.50 to 9.00 s its width drops from 3.13 to 0.76 inches and its base drops from 3.78 to 1.57 inches above the glass foot. The export animates both the bone and individual vertices. During reset the revised wine retains the settled shape and fades inside the bowl. The delivery check measures the skinned width and base through 9.30 s, then seeks back.
* [Stem close-up, 7.30–7.80 s](hero-roll/pinky.mp4). The hand opens as it sets down the glass. In `equip-grips.js`, pressure on the glass side releases at 7.440 s plus 0.014 s per finger. The little finger (index 3) starts at 7.482 s and finishes at 7.757 s. At 7.500 s it is 0.018 s into that deliberate release. The paired views retain the same grip timing.
* Main sampled every 0.001 s shows stream and splash beginning to grow at 0.650 s. The splash scale first exceeds 0.001 at 0.651 s. At 0.897 s the stream endpoint first reaches the moving surface. The measured lead is about 0.247 s. The 0.80 s mark in the earlier clip is a sample **time**, not a lead of 0.80 s. The revised splash is first visible at 0.90 s in the 100 Hz delivery check.

### Reproduction views

* [Sippy in the main lineup](hero-roll/lineup.webp) and [low front-to-rear trouser orbit](hero-roll/seat.mp4). The cloth remains joined at the seat in this pose.
* [Sippy head, 2.05–2.35 s](hero-roll/head.mp4) shows the Sequence stride through the reported turn.
* [Porter ankle, 7.15–7.45 s](hero-roll/porter.mp4) shows the overlapping boots separating in profile.
* [Aline, 9.35–9.65 s](hero-roll/aline.mp4) shows the torso and paddle together during the bend.

These four views do not reproduce an opening or an abrupt break at the marked frames. No changes were made to these motions or seams.

## Desktop · 1440 × 900

| Camera | Before | After |
|---|---|---|
| cowl-back | ![Before cowl-back](hero-roll/before-desktop-cowl-back.webp) | ![After cowl-back](hero-roll/after-desktop-cowl-back.webp) |
| cowl-front | ![Before cowl-front](hero-roll/before-desktop-cowl-front.webp) | ![After cowl-front](hero-roll/after-desktop-cowl-front.webp) |
| cowl-profile | ![Before cowl-profile](hero-roll/before-desktop-cowl-profile.webp) | ![After cowl-profile](hero-roll/after-desktop-cowl-profile.webp) |
| cowl-quarter | ![Before cowl-quarter](hero-roll/before-desktop-cowl-quarter.webp) | ![After cowl-quarter](hero-roll/after-desktop-cowl-quarter.webp) |
| picker-front | ![Before picker-front](hero-roll/before-desktop-picker-front.webp) | ![After picker-front](hero-roll/after-desktop-picker-front.webp) |
| picker-profile | ![Before picker-profile](hero-roll/before-desktop-picker-profile.webp) | ![After picker-profile](hero-roll/after-desktop-picker-profile.webp) |
| picker-quarter | ![Before picker-quarter](hero-roll/before-desktop-picker-quarter.webp) | ![After picker-quarter](hero-roll/after-desktop-picker-quarter.webp) |
| pour-front | ![Before pour-front](hero-roll/before-desktop-pour-front.webp) | ![After pour-front](hero-roll/after-desktop-pour-front.webp) |
| pour-profile | ![Before pour-profile](hero-roll/before-desktop-pour-profile.webp) | ![After pour-profile](hero-roll/after-desktop-pour-profile.webp) |
| pour-quarter | ![Before pour-quarter](hero-roll/before-desktop-pour-quarter.webp) | ![After pour-quarter](hero-roll/after-desktop-pour-quarter.webp) |
| roma-front | ![Before roma-front](hero-roll/before-desktop-roma-front.webp) | ![After roma-front](hero-roll/after-desktop-roma-front.webp) |
| roma-profile | ![Before roma-profile](hero-roll/before-desktop-roma-profile.webp) | ![After roma-profile](hero-roll/after-desktop-roma-profile.webp) |
| roma-quarter | ![Before roma-quarter](hero-roll/before-desktop-roma-quarter.webp) | ![After roma-quarter](hero-roll/after-desktop-roma-quarter.webp) |
| sippy-front | ![Before sippy-front](hero-roll/before-desktop-sippy-front.webp) | ![After sippy-front](hero-roll/after-desktop-sippy-front.webp) |
| sippy-profile | ![Before sippy-profile](hero-roll/before-desktop-sippy-profile.webp) | ![After sippy-profile](hero-roll/after-desktop-sippy-profile.webp) |
| sippy-quarter | ![Before sippy-quarter](hero-roll/before-desktop-sippy-quarter.webp) | ![After sippy-quarter](hero-roll/after-desktop-sippy-quarter.webp) |

## Tablet · 768 × 1024

| Camera | Before | After |
|---|---|---|
| cowl-back | ![Before cowl-back](hero-roll/before-tablet-cowl-back.webp) | ![After cowl-back](hero-roll/after-tablet-cowl-back.webp) |
| cowl-front | ![Before cowl-front](hero-roll/before-tablet-cowl-front.webp) | ![After cowl-front](hero-roll/after-tablet-cowl-front.webp) |
| cowl-profile | ![Before cowl-profile](hero-roll/before-tablet-cowl-profile.webp) | ![After cowl-profile](hero-roll/after-tablet-cowl-profile.webp) |
| cowl-quarter | ![Before cowl-quarter](hero-roll/before-tablet-cowl-quarter.webp) | ![After cowl-quarter](hero-roll/after-tablet-cowl-quarter.webp) |
| picker-front | ![Before picker-front](hero-roll/before-tablet-picker-front.webp) | ![After picker-front](hero-roll/after-tablet-picker-front.webp) |
| picker-profile | ![Before picker-profile](hero-roll/before-tablet-picker-profile.webp) | ![After picker-profile](hero-roll/after-tablet-picker-profile.webp) |
| picker-quarter | ![Before picker-quarter](hero-roll/before-tablet-picker-quarter.webp) | ![After picker-quarter](hero-roll/after-tablet-picker-quarter.webp) |
| pour-front | ![Before pour-front](hero-roll/before-tablet-pour-front.webp) | ![After pour-front](hero-roll/after-tablet-pour-front.webp) |
| pour-profile | ![Before pour-profile](hero-roll/before-tablet-pour-profile.webp) | ![After pour-profile](hero-roll/after-tablet-pour-profile.webp) |
| pour-quarter | ![Before pour-quarter](hero-roll/before-tablet-pour-quarter.webp) | ![After pour-quarter](hero-roll/after-tablet-pour-quarter.webp) |
| roma-front | ![Before roma-front](hero-roll/before-tablet-roma-front.webp) | ![After roma-front](hero-roll/after-tablet-roma-front.webp) |
| roma-profile | ![Before roma-profile](hero-roll/before-tablet-roma-profile.webp) | ![After roma-profile](hero-roll/after-tablet-roma-profile.webp) |
| roma-quarter | ![Before roma-quarter](hero-roll/before-tablet-roma-quarter.webp) | ![After roma-quarter](hero-roll/after-tablet-roma-quarter.webp) |
| sippy-front | ![Before sippy-front](hero-roll/before-tablet-sippy-front.webp) | ![After sippy-front](hero-roll/after-tablet-sippy-front.webp) |
| sippy-profile | ![Before sippy-profile](hero-roll/before-tablet-sippy-profile.webp) | ![After sippy-profile](hero-roll/after-tablet-sippy-profile.webp) |
| sippy-quarter | ![Before sippy-quarter](hero-roll/before-tablet-sippy-quarter.webp) | ![After sippy-quarter](hero-roll/after-tablet-sippy-quarter.webp) |

## Phone · 390 × 844

| Camera | Before | After |
|---|---|---|
| cowl-back | ![Before cowl-back](hero-roll/before-phone-cowl-back.webp) | ![After cowl-back](hero-roll/after-phone-cowl-back.webp) |
| cowl-front | ![Before cowl-front](hero-roll/before-phone-cowl-front.webp) | ![After cowl-front](hero-roll/after-phone-cowl-front.webp) |
| cowl-profile | ![Before cowl-profile](hero-roll/before-phone-cowl-profile.webp) | ![After cowl-profile](hero-roll/after-phone-cowl-profile.webp) |
| cowl-quarter | ![Before cowl-quarter](hero-roll/before-phone-cowl-quarter.webp) | ![After cowl-quarter](hero-roll/after-phone-cowl-quarter.webp) |
| picker-front | ![Before picker-front](hero-roll/before-phone-picker-front.webp) | ![After picker-front](hero-roll/after-phone-picker-front.webp) |
| picker-profile | ![Before picker-profile](hero-roll/before-phone-picker-profile.webp) | ![After picker-profile](hero-roll/after-phone-picker-profile.webp) |
| picker-quarter | ![Before picker-quarter](hero-roll/before-phone-picker-quarter.webp) | ![After picker-quarter](hero-roll/after-phone-picker-quarter.webp) |
| pour-front | ![Before pour-front](hero-roll/before-phone-pour-front.webp) | ![After pour-front](hero-roll/after-phone-pour-front.webp) |
| pour-profile | ![Before pour-profile](hero-roll/before-phone-pour-profile.webp) | ![After pour-profile](hero-roll/after-phone-pour-profile.webp) |
| pour-quarter | ![Before pour-quarter](hero-roll/before-phone-pour-quarter.webp) | ![After pour-quarter](hero-roll/after-phone-pour-quarter.webp) |
| roma-front | ![Before roma-front](hero-roll/before-phone-roma-front.webp) | ![After roma-front](hero-roll/after-phone-roma-front.webp) |
| roma-profile | ![Before roma-profile](hero-roll/before-phone-roma-profile.webp) | ![After roma-profile](hero-roll/after-phone-roma-profile.webp) |
| roma-quarter | ![Before roma-quarter](hero-roll/before-phone-roma-quarter.webp) | ![After roma-quarter](hero-roll/after-phone-roma-quarter.webp) |
| sippy-front | ![Before sippy-front](hero-roll/before-phone-sippy-front.webp) | ![After sippy-front](hero-roll/after-phone-sippy-front.webp) |
| sippy-profile | ![Before sippy-profile](hero-roll/before-phone-sippy-profile.webp) | ![After sippy-profile](hero-roll/after-phone-sippy-profile.webp) |
| sippy-quarter | ![Before sippy-quarter](hero-roll/before-phone-sippy-quarter.webp) | ![After sippy-quarter](hero-roll/after-phone-sippy-quarter.webp) |

## Marked comparisons

The orange border marks the reported sample. For the rolls the clips use the 30 Hz Sequence clock. The regression check uses the individual Roll action at 60 Hz, including entry and recovery. Sequence and Roll peaks differ with sampling and starting pose.

| Performer | Inspect | Clip |
|---|---|---|
| Sippy | 8.60 s, transfer from boots to shoulder | [Profile pair](hero-roll/sippy.mp4) |
| Roma | 8.87 s, pack to recovery | [Profile pair](hero-roll/roma.mp4) |
| Grape picker | 2.66 s, basket and replacement sprig | [Release](hero-roll/picker.mp4) |
| Tasting host | 0.80 s, empty air below the stream | [Impact](hero-roll/pour.mp4) |

The picker is a looping demonstration. At the reset the two separate clusters fade in place over half a second. No path carries the previous fruit back to the vine. The drop itself already rolls onto the floor of the lug. The existing picker test measured the supporting berry within rounding error of the board.

## Other reports

* On the current lineup Sippy already has a joined trouser seat and leg lining. No open seam was visible. At 60 Hz the largest head turn from 2.00 to 2.40 s was 0.47°, below the reported 12° jump.
* The 14-second Porter take at 30 Hz did not flag an ankle discontinuity at 7.3 s. The right ankle acceleration peak was at 12.17 s and the left at 1.97 s. Neither was treated as evidence of a broken ankle.
* Aline's figure-eight paddle stroke has a continuous, bounded torso bend. The authored upper limit is about 12.1° before the glance correction. No isolated break was found at 9.5 s.
* The oar check passed. The Visitor 03 motion capture did not flag a discontinuity. These advisories remain open for close surface review. No hand, sleeve or neck geometry was altered.
* Roma’s knit fold covered the entire front of the neck at rest. Only the front edge is scooped down, holding the back and lower seam in place. [Marked idle camera orbit](hero-roll/cowl.mp4) starts at the flagged front view. The roll clips isolate the timing change before this independent collar adjustment.

Recheck with `check-upgrade-hero-roll.py`, `check-upgrade-delivery.py`, `check-upgrade-heroes.py`, `check-upgrade-hero-threads.py`, `check-upgrade-hero-faces.py`, `check-upgrade-astra-picker.py` and `check-upgrade-equip-service.py` in tools. Pass the server URL rooted at docs/ to each check.
