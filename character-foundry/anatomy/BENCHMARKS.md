# Four production references

Run in this directory from a complete checkout. The optional capture uses
the same Python Playwright and Chromium as the repository's character
checks. A private loopback server serves the checkout's docs. Only the
disposable page receives sampling callbacks.

```sh
CHROME=/usr/bin/chromium python -B capture.py
python -B verify.py
python -B audit.py out/Visitor03.json
```

Use `--actor Astra` or another listed ID for a single capture. Keep the
default 30 Hz for regression. `--out` changes the working folder. Full
clips and per-character audits are local working data. The clips use the
same world-coordinate format as the command-line analyzer. The replay
number is computed during capture from the same timestamps in reverse.
Run capture again to test a changed production revision.

## Measured reference

Sampled with the repository studies present at the merge of #327.
Figures below are sampled maxima. Horizontal slip is measured from the
first loaded frame of each independent marker. Body centre estimates
exclude external loads because these actors supply no calibrated masses.

| Study | Frames | Time span (s) | Loaded knee | Peak knee | Shoulder turn relative to pelvis | Slide (mm) |
|---|---:|---:|---:|---:|---:|---:|
| ISG Visitor03 | 259 | 8.567 | 42.34° | 55.50° | −15.65° to 10.47° | <0.001 |
| Village Porter | 1052 | 35.027 | 33.83° | 53.88° | −9.08° to 9.11° | <0.001 |
| Village Harvester | 507 | 16.860 | 32.65° | 53.63° | −9.13° to 9.61° | <0.001 |
| Astra picker | 160 | 5.300 | both feet fixed | 85.43° | −0.46° to 2.82° | <0.001 |

All 1,978 frames were sampled again backward. Maximum displacement on
replay and measured segment-length ranges were below 0.001 mm. The picker
also returned to the opening pose at the seam. The three travel studies
exclude the next cycle's first frame. Resetting the gallery to its
starting point would introduce an artificial backward jump in world space.

## How to interpret each study

- **Visitor03** uses the third ISG human in catalogue order. The gallery
  stride callback gives hips, knees, ankles and travel in centimetres.
  Outsole endpoints come from deformed vertices. Arms have no corresponding
  joint callback. The sampler transports three bind points per side using
  local affine weights over 96 nearby sleeve or forearm vertices. The
  three arm-length alerts remain visible. The largest apparent change
  was 3.20% at the left upper arm. Cloth motion and estimation error are
  confounded with articulation. Exclude these estimates from precision
  bone-length assertions. Review the silhouette before changing a rig.
- **Porter and Harvester** use joint centres in the actor frame plus
  unfolded route travel. The ankle marker rotates with the shoe. A
  planted heel can release as the toe takes load. The Porter carries a
  wide case and the Harvester reaches away, so their 31.10° and 36.20°
  peak lateral arm angles should not be judged like idle arm separation.
  Maximum body-only centre excursions beyond padded support were 99 and
  112 mm during travel. They are dynamic diagnostics, not fall predictions.
- **Astra** uses the station 1 picker callbacks in scene metres. The floor
  is the reported boot marker height. The hip reaches 105.32° and elbow
  131.15° with both soles down. Applying a walking knee threshold here
  would reject the intended squat.

A smoke test at 3 Hz skipped a whole Porter swing and reported 575 mm
of apparent slide. Inferring support from height on a rolling Visitor
shoe also produced false positives. The production adapters use solver
support flags when available and select the lower marker or both when
flat. Use adequate sampling and contact labels before attributing a
finding to an animator. The verifier checks observed motion, replay,
support and measured lengths. An audit may still flag estimated
landmarks for manual review.

## Check upper-arm negative space on Visitor 03

```sh
CHROME=/usr/bin/chromium python capture.py --actor Visitor03 --sections --out out/sections
python sections.py out/sections/Visitor03.json
```

The optional probe intersects posed sleeve and sweater triangles with three
horizontal planes. Each plane follows the corresponding arm at a fraction of
the vertical distance from estimated shoulder to elbow. Subtract the outer
sweater edge from the inner sleeve edge in the horizontal shoulder direction.
Measurements are signed millimetres in a shoulder-aligned orthographic view.

| Section down the arm | Left min / median / max | Right min / median / max |
|---|---:|---:|
| 40% | −20.5 / −17.0 / −15.5 | −20.8 / −18.4 / −15.9 |
| 60% | 6.4 / 13.0 / 15.8 | 4.4 / 8.4 / 13.8 |
| 80% | 28.8 / 38.5 / 47.6 | 30.3 / 34.6 / 46.4 |

At 30 Hz the widest lower-sleeve openings occurred near 0.70 s on the
right and 1.29 s on the left. Check those poses and the shoulder estimate
alert at 7.01 s from front and three-quarter angles. The arm swings past
the backpack strap. The strap can occupy part of the apparent space.
Negative values indicate overlapping projections near the sewn shoulder,
not proven cloth penetration. Do not globally narrow the shoulders based
on the distal gap. Review the upper arm, elbow, clothing and bag separately.

## Stress the transfer across builds and capture rates

```sh
CHROME=/usr/bin/chromium python capture.py --hz 60 --out out/hz60
CHROME=/usr/bin/chromium python capture.py --hz 120 --out out/hz120
python stress.py out/hz60
python stress.py out/hz120
python stress.py out --against out/hz120
```

The matrix in stress.py varies shoulder and hip width, torso length,
stature, thigh-to-shin ratio and shoe length. These are synthetic probes.
They have no demographic or medical labels. Each line gives one result
and the exit code fails on a flagged transfer. The screens apply only
to these four upright studies, where the source knees remain slightly
flexed. A subject standing at full extension would need a different
review criterion. Compare measured motions at matching capture rates.

### Terminal swing

Transferring the foot after rotating new limb lengths originally let
the first stance sample determine its world anchor. On a long-thigh
build this almost straightened the Harvester's right knee immediately
before heel strike. The updated solver first maps the measured shoe
path with sole-length and hip-width offsets. It reserves up to 16° of
the source bend, limited to 92% of measured flexion. The shared pelvis
correction uses a short time envelope so its descent starts before
the reach limit. The foot lock and calibrated bone lengths remain hard
constraints when feasible. Inspect the reported miss otherwise.

| Long-thigh test | Earlier | Updated |
|---|---:|---:|
| Harvester right knee at 13.711 s, 60 Hz | 6.03° | 14.36° |
| Harvester peak flexion rate, 60 Hz | 490.70°/s | 404.75°/s |
| Harvester right knee position difference, 30 vs 120 Hz | 7.67 mm | 1.02 mm |
| Porter right knee position difference, 30 vs 120 Hz | 7.77 mm | 0.75 mm |

At 30 and 120 Hz, 507 Harvester, 1,052 Porter and 160 Astra timestamps
align per build. Both knees across the eight builds differed by at most
1.54 mm. The gallery period yields different frame grids, so its test
uses independent runs at each rate. Do not interpolate over a contact
change to manufacture an aligned sample.

All 96 transfers passed independently. The smallest knee angle was
14.21° and the largest added pelvis correction was 0.336 mm rounded up.
Peak knee speed reached 405.71°/s at 120 Hz. These are sampled extremal
values for this matrix and should not be generalized as anatomical limits.

## Distinguish travel from a working hold

Run `python gait.py out/Harvester.json` after capture. Use uniform samples
at 24 Hz or higher. This is a forward, level walk screen. It counts a
strike when either sole marker first supports weight after swing. Count
only complete same-side strike pairs containing one opposite strike.
Set aside strides with at least 120 ms under 0.08 m/s horizontal hip
speed. This heuristic can miss a short pause or exclude slow travel.
A missing median means insufficient evidence. Astra works in place.

At 30 Hz the **left-side medians** are below. The first two columns
count both sides. Clearance uses the lower sole marker over the middle
half of swing. Correlations pair shoulder-relative wrist and hip-relative
ankle travel along the pelvis forward axis on the same side.

| Actor | Strides | Set aside | Steps/min | Stance | Double support | Clearance | Wrist vs ankle L / R |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Visitor 03 | 5 | 1 | 100.4 | 58.3% | 16.7% | 15.1 mm | −.93 / −.92 |
| Harvester | 22 | 2 | 138.5 | 57.7% | 14.2% | 27.0 mm | −.96 / +.37 |
| Porter | 72 | 4 | 133.4 | 55.6% | 11.5% | 30.6 mm | +.93 / +.84 |

[Pirker and Katzenschlager](https://pmc.ncbi.nlm.nih.gov/articles/PMC5318488/)
describe typical adult stance around 60% and reciprocal free arm swing.
The loaded case and asymmetric harvest pose constrain those arms.
Do not force them into free swing. Visitor arm landmarks are estimates.
Higher rates reproduced all stride counts and correlation signs. Contact
times are quantized by a frame. At 120 Hz Visitor stance reads 56.8%.

No retained stride at 30, 60 or 120 Hz triggered the review cues of
nonpositive travel, ground contact at mid-swing, more than 15 mm ankle
reversal per sample or more than 5° knee hyperextension in sagittal
projection. These are editorial cues. Ankle reversal depends on sample
rate. A rotated hip axis can distort sagittal measurements. Inspect
excluded starts and stops separately and keep the whole-clip audit.

## Visitor 03 elbow sensitivity

The sleeve construction point E0 in `docs/tour-people.js` is not the
walking rotation pivot. In the free arm, the construction point is at
107.3 cm plus the height adjustment, −3.81 cm in depth. The walking
transform uses 132.3 − 25.1 cm plus that adjustment and −1.68 + 0.21 cm.
This gives 23.42 mm of bind-space separation. Both estimates below use
the same affine sleeve sampling method. The guide remains the default
so earlier captures and the regression gate are reproducible.

```sh
export CHROME=/usr/bin/chromium
python capture.py --actor Visitor03 --out out/guide
python capture.py --actor Visitor03 --pivot --out out/pivot
python sensitivity.py out/guide/Visitor03.json out/pivot/Visitor03.json
cp out/guide/Visitor03.json out/guide.json
cp out/pivot/Visitor03.json out/pivot.json
python review.py out/elbow.html out/guide.json out/pivot.json
```

Choose **Keep time and orbit** and switch takes at 7.07 s. Switching
pauses on the nearest elapsed sample, clamping at the destination end.
For repeated trials set `--patch-size 48` or `--patch-size 192` on
both capture commands. This changes all sleeve neighbourhoods together.
Within each pair, only the elbow probes may differ.

| Vertices | Peak guide length change | Peak pivot length change | Guide flare | Pivot flare |
| ---: | ---: | ---: | ---: | ---: |
| 48 | 3.326% | 1.892% | 22.014° | 22.232° |
| 96 | 3.205% | 1.856% | 21.911° | 22.116° |
| 192 | 2.455% | 1.800% | 21.776° | 21.969° |

Each row covers 259 frames, both sides and both arm segments. At 96
vertices the two elbow estimates diverged by up to 23.96 mm in motion.
The 60 and 120 Hz trials agreed within 0.002 percentage points on peak
length change. The 22° flare review depends on probe selection. Record
the uncertainty instead of picking a patch that clears both screens.
Neither estimate proves that the skeleton stretches. For certification,
use the evaluated rig's joint matrices before clothing deformation.

## Evaluate soles between Blender keys

The saved FK controls interpolate rotations. A foot pinned on adjacent
keys can still dip between them. The disk check evaluates the actual
world transform at ¼, ½ and ¾ of every key interval. Check both sole
markers against the floor even in swing. Measure horizontal drift from
the beginning of each uninterrupted contact. Check height only on
contacts shared by both endpoints. Use the floor in the take, including
the elevated Astra station. Frame numbers in the report start at one.

| Compact rig | 30 Hz drift / depth (mm) | 60 Hz | 120 Hz |
| --- | ---: | ---: | ---: |
| Visitor 03 | 0.064 / 0.185 | 0.049 / 0.097 | 0.053 / 0.076 |
| Porter | 0.151 / 0.419 | 0.043 / 0.148 | 0.015 / 0.046 |
| Harvester | 0.191 / 0.639 | 0.049 / 0.225 | 0.013 / 0.069 |
| Astra | 0.012 / 0.019 | 0.005 / 0.005 | 0.005 / 0.001 |

Each column uses a fresh procedural capture at the requested rate,
followed by transfer, bake and reload in Blender 4.3.2. Subdividing an
existing action does not recover missing source detail. Use 30 Hz for
the benchmark gate and 120 Hz when preparing these four compact rigs
for slow playback. The optional strict check rejects drift above 0.1 mm,
absolute planted height above 0.2 mm or penetration above 0.2 mm.
At 120 Hz all four passed over 53,601 continuous marker samples. This
covers discrete samples, without a continuous guarantee or shoe meshes.

```sh
CHROME=/usr/bin/chromium python capture.py --actor Harvester --hz 120 --out out/dense-input
python pipeline.py out/dense-input/Harvester.json compact-build.json out/harvester-v002 \
  --character village-harvester-compact --version v002 \
  --source "Sip-Stack $(git rev-parse HEAD) Harvester 120 Hz local capture" \
  --license "Internal experiment only. Rights review required." \
  --frame 980 --yaw 25 --blender --strict-plants
```

Use `--strict-plants` after the clip argument of `check_bake.py` to
reject a previously saved bake. Without the switch, inspect the
`Subframes` JSON separately from keyed pose agreement.
