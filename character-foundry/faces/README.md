# Sip Character Foundry | Faces

This directory is an offline authoring and inspection kit. It does not patch the runtime, change the head or neck skeleton, or replace character identities. Read [the sourcing decisions](RESEARCH.md) before selecting a model. See [the four-character evidence](BENCHMARKS.md) for measured failures and review priorities.

## Reproduce the four reference sets

From the repository root serve the existing gallery in a separate terminal.

```sh
python -m http.server 8291 --bind 127.0.0.1 --directory docs
```

Use Python 3.12 in a local virtual environment, Chromium and the system GLES runtime (Debian package libgles2). Keep all outputs and model files outside the checkout.

```sh
cd character-foundry/faces
python -m pip install playwright mediapipe==1.5.0 pillow
export CHROME=/usr/bin/chromium
OUT="$(mktemp -d)"
python capture.py http://127.0.0.1:8291 "$OUT"
curl -fL https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task -o "$OUT/face.task"
python landmarks.py "$OUT" "$OUT/face.task"
python screen.py "$OUT/landmarks.json"
python -B -m unittest discover
```

The baseline is a specific 0.2 s pose, not a universal neutral. Source revision b434cb8, Heroes Sippy 0 and Roma 1 in Idle, Uni Chef Leo 27 and Aline 74 in their existing actions. The camera tracks the eye axis, looks from five angles and clips foreground props 1.8 eye spans in front of the framing plane. Review frames for clipping. Camera transforms and projections are saved in each capture.json. These views use authored materials with a controlled light, not the full gallery environment.

Only compare like poses, lenses, detector versions and lighting. The stored measurements are projected distances divided by the projected iris-center distance. They differ from the 3D lash or lid spacing used to frame the shots. Limits in screen.py are provisional artistic tolerances, not clinical norms. Never average the four face shapes. Manually review both profiles for silhouette and every held result. Regenerate comparison reports in a separate folder. Do not overwrite baselines.json to pass a candidate.

Initial evidence on Chromium and CPU MediaPipe gave 12/12 detections at 0° and ±35°, and 2/8 at ±70°. The screen rejected the 12 cross-character substitutions in this small set and synthetic swollen cheeks, jaw narrowing, lid and lip-gap errors. This is a regression fixture, not a general identity accuracy estimate.

## Run inside ComfyUI

Validated against ComfyUI 0.50.0 (0aa03ca6f28b8002ead556df2a00683e9ee023c3), frontend 1.62.4, Torch 2.16.0+cpu, Python 3.12, MediaPipe 1.5.0 and Pillow 13. No diffusion checkpoint, GPU, IP-Adapter, external API or identity encoder is needed for this inspection workflow.

1. Use a dedicated local [ComfyUI](https://github.com/Comfy-Org/ComfyUI) install with its own Python environment. Install the host requirements, then `python -m pip install mediapipe==1.5.0` in that environment and run `python -m pip check`. Copy this entire faces directory into `ComfyUI/custom_nodes/sip_faces` or symlink it. Do not copy a model or an input into the repository.
2. Place the verified `face.task` from above at `ComfyUI/models/sip_faces/face_landmarker.task`. Copy each reference yaw_0.png into the local ComfyUI input directory under its subject name, e.g. Sippy.png or Chef-Leo.png.
3. Launch from ComfyUI with `python main.py --cpu --listen 127.0.0.1 --offline`. Load [inspect.ui.json](workflows/inspect.ui.json), select a single input and the intended character and queue it. The preview marks landmarks and highlights measured points in gold. A HOLD needs correction or manual review. REVIEW means within the current limits, never automatic approval.
4. Alternatively run `python queue_face.py Sippy.png Sippy "$OUT/review"` from this directory. The client posts [inspect.api.json](workflows/inspect.api.json) to the loopback server and writes overlay.png and review.json. Set `--port` to match the server. Exit 1 on HOLD. See `SipFaceReview` output text in job history for the same JSON. The third plate output contains expression estimates, or JSON null for a missing face. Reject held plates before using scores. They are not animation-ready deltas.
5. Keep this service local. ComfyUI may store inputs, cached results, previews, prompt metadata and job history. Clear these according to the job's retention policy. ComfyUI custom nodes execute Python. Review other extensions before installation.

Detector yaw beyond 12° or pitch beyond 20° routes the plate to review. These limits are for the four authored camera fixtures. Hair, asymmetry and closed eyes require an artist even if the numeric result is within limits. A correctly framed alternative rig may still shift the landmarks.

## Calibrate the rig before retargeting

Run from faces with OUT still pointing to the five-view capture and matching detector. Use a new folder for motion. These commands exercise the existing rigs, with no change to character art.

```sh
python multiview.py "$OUT"
python capture.py http://127.0.0.1:8291 "$OUT/motion" --motion 10
python native.py http://127.0.0.1:8291 "$OUT/native"
python observe.py "$OUT/motion" "$OUT/face.task"
python calibrate.py "$OUT/motion" "$OUT/native"
```

The multiview experiment uses the two ±35° view matrices only. It solves a least-squares 3D point per landmark, then projects through the unused frontal camera. Reject ill-conditioned pairs. Do not use profile contour landmarks as permanent vertex correspondences. The visible surface changes with view. The reported errors are in percent of the projected frontal iris separation and include detector error. This tests agreement across views of one asset, not identity preservation across two revisions.

For animation, track 0.2–10.2 seconds inclusive. The Heroes are in Emote. Uni roles retain their existing work. Each 60 Hz sample advances the controller once. Every fourth pose yields a 384 px plate, so the image cadence can miss brief closures. Hero mouth probes use the center rows of the authored oral opening via Mesh.getVertexPosition including current morph weights. The campus probes use the middle lining column and lid-strip margins. Distances are between rendered endpoints in world space, reported in millimetres assuming one world unit per metre. They do not measure skeletal hinge excursion. Hero socket scale is unitless and must not be reported as actual lid clearance. The jaw and cheek probes are repeatable skin markers. Do not compare absolute sizes across different character styles.

`calibrate.py` reports within-character Pearson correlation between the native aperture and two estimators on matching timestamps. A constant input yields no correlation. Small native ranges, insufficient samples and mismatched clocks must not be taken as evidence of a good fit. The image estimates are observations only. Do not send jawOpen directly to a jaw bone without an actor-specific calibration and an independent motion test.

### Local benchmark observations

At b7cb8d9, all 604 animation plates returned a single detection. The numbers below use 151 paired measurements per actor. A detector response does not guarantee a good estimate. The columns show Pearson r against the authored central mouth opening and the largest error across five frontal contour landmarks in the separate held-out view experiment.

| Reference | Motion span at 15 Hz | jawOpen r | Projected lip gap r | Contour error |
|---|---:|---:|---:|---:|
| Sippy | 12.98 mm | 0.23 | 0.79 | 10.27% |
| Roma | 16.16 mm | −0.08 | 0.91 | 23.11% |
| Chef Leo | 8.11 mm | −0.49 | 0.95 | 7.66% |
| Aline | 0.51 mm | −0.17 | 0.32 | 11.72% |

Aline's current action barely opens her mouth. Use this as a quiet-work example, not as speech calibration. For all four prefer the native mouth controls. A projected gap can offer a secondary cue after calibration. Require manual review of any automatic reconstruction. At 60 Hz the campus eyelid margins came within 0.5 mm bilaterally for 3–4 consecutive samples per closure on Leo and 3 on Aline. Those are near-contact intervals only, not total blink durations. The Hero cheek spans varied by 1.10 and 1.65 mm respectively while their lateral jaw markers stayed within 0.002 mm of their original width. These results describe the source rigs. They do not establish medical limits.

See [the expression and rig bridge](BRIDGE.md) for the ComfyUI rehearsal, Blender shape keys and Three.js round trip.

## Controlled skin comparison

Use the same checkout, browser and GPU as the five reference views. Run after landmarks.py with a fresh output folder.

```sh
python capture.py http://127.0.0.1:8291 "$OUT/light" --skin
python skin.py "$OUT/light" "$OUT" > "$OUT/skin.json"
```

The 64 renders cover four actors, two cameras (0° and +35°), two key positions (studio and grazing from camera right at frontal pose) and four shaders per combination. The authored shader is rendered again after each restoration and compared pixel for pixel. The three probes retain vertex colors, normals and base color on a stock metallic-zero MeshStandardMaterial with roughness 0.42, 0.52 and 0.62. The Uni head uses a separate index group on cloned geometry. Custom shader details, including freckles, can be lost. Compare **between probes** to isolate roughness. Comparing against the source also changes the shader implementation. Never promote these probes as skin replacements.

The checker requires identical studio source PNGs. It reuses the studio landmark coordinates for every lighting pass at that angle. Inspect the reported pixel circles before trusting results, particularly around Chef Leo’s moustache. Omit the far cheek at +35° because the nose can occlude it. Each patch reports mean and 95th percentile relative luminance after decoding sRGB and the percentage with at least one channel at 255. A saturated red channel warrants inspection even when luminance is low. These are display measurements, not radiometry or evidence of subsurface scattering. For backlighting and texture review follow [the material notes](RESEARCH.md).

## Run the combined desktop bench

Prepare the local worker and gallery first using the steps above. Also copy Roma/yaw_35.png into ComfyUI/input as angled.png and Sippy/yaw_70.png as profile.png for the expected holds. Verify those filenames and the four front plates before starting. The worker reads these preloaded tests. It does not upload or replace its inputs from the new captures.

```sh
RUN="$OUT/bench"
python -B bench.py "$RUN" "$OUT/face.task" --port 8188 --live
```

The destination must be new and outside the repository. Run from this directory using a fixed checkout. Use --detector-python with an absolute interpreter path if MediaPipe lives in a different environment. Configure CHROME as above. Include --live for the additional ten-second authored-action calibration pass. Omit it to run only the other checks. Expect several minutes of WebGL rendering on CPU. The runner uses the local studio and submits seven inspection jobs and four animation jobs. There are no paid inference calls.

A failing command stops the run and leaves its log. The steps.jsonl file records the commands, timings and exit codes. Only completed runs have completed.json. These logs include local paths. Keep them internal. Inspect screen.log, multiview.log, patches.log, tracked/comparison.json, poses/audit.json and the jaw, blink, lash and seal logs. A completed run can contain expected negative controls, missed profile detections and unresolved landmark warnings. Use [the bridge instructions](BRIDGE.md) for Blender export and quarantined handoff. Neither is performed by the runner.

## Offline review

After a full bench run, use `python review.py "$RUN" "$RUN/review.html"`. This writes a single internal HTML file with 20 reference angles and 60 expression stills. No network sources or external scripts are embedded. Open in a JavaScript-capable browser. Where local HTML is restricted, serve a folder containing only the review file on the loopback interface. The report includes character imagery. Treat it as private. Images are high-quality JPEG previews for visual review. Use the source PNGs for measurements. The viewer records no approval and makes no runtime changes.
