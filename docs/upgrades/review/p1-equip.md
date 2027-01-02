# Codex P1 · 1B · Equip neck sockets

Draft #437 depends on [#432](https://github.com/Sip-Coder/Sip-Stack/pull/432). Independent review by Cloud 10. Roma coordinates merging.

## Measurements

[Raw check output](p1-sockets/results.txt) · [Review PDF](p1-equip.pdf) · [Reader B front and three-quarter](p1-sockets/reader.webp)

| Fitting preset | Lean | Width / head | Depth / head | Torso | Skull 14 | Skull 15 | Lag |
|---|---:|---:|---:|---:|---:|---:|---|
| Packing operator · male | 13.45° | .521 | .535 | .695 in | 1.312 in | 1.770 in | [110 ms](p1-sockets/4-timing.csv) |
| Reader B · female | 15.51° | .460 | .471 | .642 in | 1.038 in | 1.469 in | [110 ms](p1-sockets/36-timing.csv) |
| Coffee barista · standard | 16.74° | .521 | .535 | .733 in | .924 in | 1.408 in | [110 ms](p1-sockets/28-timing.csv) |

Equip exports no sex field. The male and female entries are explicit review presets, independent of head scale. Other staff use a common fit unless a profile is supplied. Ratios use the shared 8.39-inch chin-to-crown reference. Lean uses the centers of the end rows.

The 16 control stations now include a sampled midpoint in every interval, for 31 rings. Width and depth use station 7. For each of 10 poses the probe transforms the posed lower facial triangles into skull space and casts upward from below the shell under every column of the last three rings. It subtracts the first intersection height from the sampled height and applies the skull scale. A missed triangle fails. Station 14 includes the intervening half-station. The torso still uses the first authored skin ring as its reference.

The original draft measured upper depth from the bone origin. The [skull-edge probe on 3e24808](p1-sockets/before-skull-edge.txt) fails that draft on all three subjects, with missed intersections on the operator and barista. The before log uses −inf for a missed ray. The maximum adjacent ring distance fell from 0.710 to 0.497 inches, including the effect of increased sampling density. The new limit is 0.50 inches. The test samples 59 points across each of 61 projected chords in four directions. It also bounds normal changes, slope, RGB steps and replay error.

## Four-times views

Read front, profile, rear and three-quarter across each row. The rows show rest, turns of ±70°, pitch of ±45°, tilt of ±35°, 55° look-up, protraction and shrug. Comparison pairs use the same camera and head targets with the earlier 3e24808 neck modules on the left and the revised fit on the right.

| Wearer | Four views | Before and after |
|---|---|---|
| Packing operator | [Sheet](p1-neck-4.webp) | [Pairs](p1-sockets/4-pairs.webp) |
| Reader B | [Sheet](p1-neck-36.webp) | [Pairs](p1-sockets/36-pairs.webp) |
| Coffee barista | [Sheet](p1-neck-28.webp) | [Pairs](p1-sockets/28-pairs.webp) |

[Rest](p1-sockets/rest.webp) · [SCM in rotation](p1-sockets/rotation.webp) · [Opposite rotation](p1-sockets/reverse.webp) · [Throat folds](p1-sockets/fold.webp) · [Extension](p1-sockets/extension.webp) · [Side compression](p1-sockets/tilt.webp) · [Opposite tilt](p1-sockets/reverse-tilt.webp) · [Look up](p1-sockets/look-up.webp) · [Protraction](p1-sockets/protraction.webp) · [Trapezius lift](p1-sockets/shrug.webp)

The chain samples the authored pose at a wrapped time 110 ms before the displayed head. Each timing file compares 40 delayed rotations to independent seeks. This requires a second pose evaluation. The head, cloth and wrist transforms come from the current sample. The original four rings nest inside the outer surface. A combined indexed mesh in chest coordinates joins samples from the lower facial triangles, neck and torso for area-weighted normals. The intersection also samples the jaw triangles’ interpolated colour and normal. Separate render buffers preserve the facial morph targets. The skull and collar retain their authored motion.

[Matched lift crops](p1-sockets/lift.webp) show neutral above shrug. The stress pose uses a 0.315-inch input to the existing corrective. The live hand-height driver peaks at 0.252 inches.

## Devices and cost

[Desktop profiles](p1-equip-desktop.webp) · [Results](p1-sockets/desktop.txt) · [Operator](p1-neck-4.webp) · [Reader B](p1-neck-36.webp) · [Barista](p1-neck-28.webp)

[Tablet profiles](p1-equip-tablet.webp) · [Results](p1-sockets/tablet.txt) · [Operator](p1-sockets/4-tablet.webp) · [Reader B](p1-sockets/36-tablet.webp) · [Barista](p1-sockets/28-tablet.webp)

[Phone profiles](p1-equip-phone.webp) · [Results](p1-sockets/phone.txt) · [Operator](p1-sockets/4-phone.webp) · [Reader B](p1-sockets/36-phone.webp) · [Barista](p1-sockets/28-phone.webp)

[Phone cost](p1-sockets/phone-frame.txt) uses the median of 11 synchronized 390×844 low-tier frames after two warm-ups. The update includes the full performance and delayed sample. Rendering adds a single lit actor and pixel readback. Chromium ran in software on a shared machine, so these timings cannot predict physical phone performance.

- Packing operator used 112.80 ms to update and 380.30 ms for the whole frame.
- Reader B used 46.00 ms to update and 295.00 ms for the whole frame.
- Coffee barista used 76.20 ms to update and 332.60 ms for the whole frame.

[Second run](p1-sockets/phone-repeat.txt) with two Mesa threads and fewer concurrent tasks measured 236.20, 175.70 and 195.20 ms per frame respectively. The large variation reflects shared CPU contention.

## Reproduction

Serve the main and candidate docs trees on separate local ports. Run tools/check-upgrade-neck.py with the candidate URL and --device desktop, tablet or phone. Use --frame-cost for the separate phone probe. Run tools/check-upgrade-neck-base.py with both URLs and an output path. The [People pixel sheet](p1-base-pixels.webp) shows main c120bde, the candidate and absolute difference from top to bottom. The 1440×900 initial People view had zero changed pixels. All captures use project-owned models.
