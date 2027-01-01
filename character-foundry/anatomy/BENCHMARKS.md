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
