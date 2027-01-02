# Codex P1 · 1B · Equip neck sockets

Draft #437 depends on [#432](https://github.com/Sip-Coder/Sip-Stack/pull/432). Independent review by Cloud 10. Roma coordinates merging.

## Measurements

[Raw check output](p1-sockets/results.txt) · [Review PDF](p1-equip.pdf) · [Reader B front and three-quarter](p1-sockets/reader.webp)

| Fitting preset | Forward lean | Width / head | Depth / head | Lower overlap | Upper overlap | Delayed input |
|---|---:|---:|---:|---:|---:|---|
| Packing operator · male | 13.42° | .521 | .535 | .735 in | 1.431 in | [110 ms](p1-sockets/4-timing.csv) |
| Reader B · female | 16.13° | .460 | .471 | .710 in | 2.121 in | [110 ms](p1-sockets/36-timing.csv) |
| Coffee barista · standard | 14.75° | .521 | .535 | .775 in | 2.380 in | [110 ms](p1-sockets/28-timing.csv) |

Equip exports no sex field. The male and female entries are explicit review presets, independent of head scale. Other staff use a common fit unless a profile is supplied. Ratios use the shared 8.39-inch chin-to-crown reference. The test measures a front-to-back diameter and side-to-side diameter at row 7. Lean uses the centers of the end rows.

Overlap is the smallest axial distance across all 72 vertices in each pair of end rows over ten poses. The lower reference is the first authored torso skin ring. The upper reference is the head-local origin at the jaw. These are socket-plane depths. They cannot establish containment inside a watertight skull or torso. The separate gap test samples 59 points across each of 61 projected chords in four directions. It also checks adjacent linear RGB differences in the neck skin. A shadow or material mismatch across separate draw calls still requires visual review.

## Four-times views

Read front, profile, rear and three-quarter across each row. The rows show rest, turns of ±70°, pitch of ±45°, tilt of ±35°, 55° look-up, protraction and shrug. Comparison pairs use the same camera and head targets with the earlier 2385df0 neck modules on the left and the revised fit on the right.

| Wearer | Four views | Before and after |
|---|---|---|
| Packing operator | [Sheet](p1-neck-4.webp) | [Pairs](p1-sockets/4-pairs.webp) |
| Reader B | [Sheet](p1-neck-36.webp) | [Pairs](p1-sockets/36-pairs.webp) |
| Coffee barista | [Sheet](p1-neck-28.webp) | [Pairs](p1-sockets/28-pairs.webp) |

[Rest](p1-sockets/rest.webp) · [SCM in rotation](p1-sockets/rotation.webp) · [Opposite rotation](p1-sockets/reverse.webp) · [Throat folds](p1-sockets/fold.webp) · [Extension](p1-sockets/extension.webp) · [Side compression](p1-sockets/tilt.webp) · [Opposite tilt](p1-sockets/reverse-tilt.webp) · [Look up](p1-sockets/look-up.webp) · [Protraction](p1-sockets/protraction.webp) · [Trapezius lift](p1-sockets/shrug.webp)

The chain samples the authored pose at a wrapped time 110 ms before the displayed head. Each timing file compares 40 delayed rotations to independent seeks. This requires a second pose evaluation. The head, cloth and wrist transforms come from the current sample. The original four skin rings nest inside the new 16-row surface. Its normals are recomputed and blended with the torso skin and the nearby lower skull. The endpoints overlap without welding or renumbering the exported mesh.

## Reproduction

Serve the main and candidate docs trees on separate local ports. Run tools/check-upgrade-neck.py with the candidate URL and tools/check-upgrade-neck-base.py with both URLs and an output path. The [People pixel sheet](p1-base-pixels.webp) shows main c120bde, the candidate and absolute difference from top to bottom. The 1440×900 initial People view had zero changed pixels. All captures use project-owned models.
