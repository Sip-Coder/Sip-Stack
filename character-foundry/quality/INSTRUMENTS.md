# Measurement protocol

Use Python 3.11+, Playwright, Chromium, NumPy, opencv-python-headless and Blender for the full instrument suite. These are QA workstation tools only. From quality, write to new directories.

```sh
python capture.py --views /tmp/control 0 2 63 398 575
python capture.py --views /tmp/repeat 0 2 63 398 575
python visual.py /tmp/control /tmp/repeat /tmp/views 0 2 63 398 575
python audit.py /tmp/report --evidence /tmp/views
python capture.py --profile 120 /tmp/phone 0 63 466
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender_probe.py -- fixtures/meshes.json /tmp/blender.json
python -m unittest -v
```

Check for skipped tests. An absent optional instrument leaves that work untested. Store source revision, tool versions, raw inputs and reports with the review. Re-run baselines on driver, camera, pose, renderer or lighting changes. A repeat capture tests determinism only. Use an independently approved earlier capture directory for regression testing. Keep the fixtures out of the production evidence directory.

## Tool selection

- [Playwright emulation](https://playwright.dev/python/docs/emulation) controls the CSS viewport, touch and pixel ratio. Probe the production revision factory in Chromium using the page import map. Record browser and Three.js versions. Mobile mode measures a 390 × 360 WebGL framebuffer at DPR 1 in a 390 × 844 viewport, five warm-up frames followed by synchronized draw and readback. Queueing and software rasterization distort the result. Require an independent trace on target hardware at actual DPR, representative load and thermal equilibrium. Reject context loss. Track peak GPU bytes separately.
- [Three.js renderer statistics](https://threejs.org/docs/pages/WebGLRenderer.html) count objects and calls. For first-pass estimates use the [r170 texture sizing guidance](https://github.com/mrdoob/three.js/blob/r170/manual/en/textures.html) and unique geometry backing stores. The 250k triangle screen is per visible appearance, which can include several actors. It is a triage threshold.
- [OpenCV SSIM](https://docs.opencv.org/4.x/d5/dc4/tutorial_video_input_psnr_ssim.html) measures local structure with an 11 × 11 Gaussian, sigma 1.5, 8-bit constants and a neutral composite. Measure only the union of foreground masks. Separately test silhouette IoU on alpha ≥ 64 and record border contact. Compare front, side, rear and overhead, preserving the worst view. Each actor is independently framed, so check absolute scale separately. Pose zero and 128 px cannot certify close facial detail, blink timing, material fidelity or occluded fingers. Record SSIM as loss (1 minus score). Same-version Chromium and Three.js are required. A human inspects lighting, intended edits and clipping.
- [scikit-image metrics](https://scikit-image.org/docs/stable/api/skimage.metrics.html) provide a useful independent implementation. Match data range, Gaussian and covariance settings before comparing scores. [PerceptualDiff](https://github.com/perceptualdiff/perceptualdiff) is an alternative for displayed differences but does not establish silhouette completeness, anatomy or identity. No learned model or weights are needed here.
- Blender 4.3.2 Mesh.validate changes bad geometry in place. Load plain vertex and triangle arrays into a disposable mesh. Any correction is evidence of a defect. Check zero area and edge incidence separately. Open edges on a declared closed part reject, while unclassified boundaries require review for seams, cloth, cards or split UVs. This adapter cannot infer missing semantic parts from an otherwise valid surface. A rig-specific part inventory and posed samples remain required.

## Relationship to the 35 existing checks

The authoritative list comes from tools/character-gate.py. Preserve every assertion, timeout and nonzero exit. Each row below describes the scope read from its implementation.

| Checks | What they cover | What remains |
|---|---|---|
| reviews, actors | Local review links, Original isolation, paired rendering, geometry and actions | Neither establishes licensing or semantic completeness |
| face-contour, guide-portrait, hero-continuity, equip-continuity, village-listening | Jaw and lid motion, guides, visor, seeks and listener behavior | Approved identity references and signed review |
| wrist-blend, wrist-fit, nape, neckwear, visitor-clearance, museum-pack | Wrist transitions, upper seams, collars, free arms and backpacks | Full clothing collision across pose and LOD |
| visitors, visitor-stride, village-walk, anatomy | Foot planting, stride transitions, work stops and paused viewer controls | The anatomy check exercises UI, not anthropometric limits |
| campus-grasp, hero-hands, servo, astra-hands | Grip and finger geometry, robot gloves, sleeves | Hand-specific joint limits and task intent |
| campus-grading, campus-pours, campus-crates, freight-roll, equip-cradle, village-oars, village-vat, astra-press, astra-picker | Gaze, two-hand support, wheels, work tools and moving contacts | Other rigs require their own contact masks |
| campus-grip-material, fibre-motion | Controlled grip renders and hair highlights | Whole-library PBR, color and GPU budgets |
| wildlife-perch, wildlife-waterfowl, campus-herd | Perching, paddling, stance and grazing | Species-specific reference ranges |

Do not distribute a suite-level pass over all appearances. A browser test can target one pose or one rig. Mobile hardware, full provenance, graph replay and commercial review need independent evidence.

### Scope and units

The production adapter retains individual readings only when a named section has a completed pass and a specific subject key. It uses the production gallery ordering for ISG visitor numbers, direct cast indices for campus jobs and wildlife, and exact collection plus name for unique roles. Its coverage is partial. Aggregates such as a minimum over a whole collection stay at suite level. Retained readings preserve the original test’s names and units. Check the linked check-upgrade script before comparing them. Only normalized independent samples can earn a verified point.

Run `python live_probe.py` to verify capture completion, revision checks, camera bounds on an Astra path walker and an independent four-view replay. This browser test is separate from unittest discovery.
