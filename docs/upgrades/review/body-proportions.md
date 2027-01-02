# Shared body proportions

[Review index](../REVIEW.md) · [Matched views and measurement lines](body-proportions.pdf)

**Review branch only.** Roma should wait for reviewed P1 neck and hat work
and independent Cloud 10 QA. Repeat the checks and image review on the
combined branch. The screenshots compare the isolated study with main
`d463a77`. No change to the shared neck seam or absolute head size is
included. A 7–7.5 heads-per-height pass is out of scope.

## What to inspect

Each split keeps People on the left. Compare the studio half of Main with
the studio half of Review fit at 0.35 seconds. The orthographic camera
tracks each subject with a fixed scale from the People reference. Views
cover front, 40° and profile at 1440 × 900, 768 × 1024 and 390 × 844.
For Fern the companion is hidden after posing to expose the seated arm.
For the cellar worker use the profile to see the legs behind the vat.
The hull obscures the seated rower's lower legs in the normal boat view.
These are model comparisons rendered at the stated viewports. The site
controls are tested separately.

| Study | Measure | Main | Review fit |
| --- | --- | ---: | ---: |
| [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6) | Shoulder pattern scale | 1 | 1.0021 |
| [Fern](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) | Shoulder pattern scale | 1 | 1.0376 |
| [Cellar worker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-cellar-worker) | Upper arm / forearm | 1.2232 | 1.2270 |
| [Oarsman](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-oarsman) | Neck bind span | 1.97 in | 2.35 in |
| [Stair walker](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-stair-walker) | Neck bind span | 1.97 in | 2.38 in |
| [Cantina host](https://sip-coder.github.io/Sip-Stack/#upgrades/village/cast-taster) | Upper arm / forearm | 1.2232 | 1.2318 |
| [Receiving grower](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-3) | Shoulder span / stature | 20.63% | 22.86% |
| [Espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) | Shoulder span / stature | 21.52% | 22.16% |

Pia and Fern gain 0.69 and 0.63 in of neck length in their bind geometry.
The Village spans are local to the unscaled rig. Absolute dimensions vary
with each character's scene scale. The shoulder measurements for Equip
use actual posed joint centres divided by the same recorded standing
height. The shot IDs select fitting patterns explicitly. Confirm these
assignments with art direction, especially on ambiguous appearances.

## Baseline and interpretation

Current main already has solved grips, fitted sleeve caps, articulated
straps and a narrowed pouch. Keep those solvers. The common canon blends
68% toward ANSUR II and Drillis and Contini targets. Campus widening falls
off toward the constrained wrist. Village arms ease only partway to
preserve the grasp. The parent transforms of the staircase and boat are
excluded from inverse bind matrices. The absolute Equip clip is fitted
before IK. The case, waist and straps keep their authored anchors.

With the first wider fit the closest satchel clearance fell to 0.011 in.
The revised outer gusset and passing arm provide 0.289 in, compared with
0.232 in on main. In a separate 260 × 400 fixed-camera studio test, the
grower changed 3.14% of pixels and the barista 0.73% at a threshold of
more than eight levels in any RGB channel.

## Reproduction and source

Serve `docs/` locally and set `CHROME=/usr/bin/chromium`. Run
`python tools/check-upgrade-body-proportions.py http://127.0.0.1:8000`,
then the Village walk and oars, campus walk fit and Equip shoulder and
stride checks. Run the rig and motion suites via `tools/check-people.mjs`
with Three.js 0.170.0. The unmodified studio suite timed out clicking
`#browse` at line 108 on this machine.

Code and aggregate anatomical ratios adapted from this project's #202
and #206. The common module records the survey references. Images use
only project-owned models and materials rendered locally. No private
reference material, external images or new runtime dependencies.
