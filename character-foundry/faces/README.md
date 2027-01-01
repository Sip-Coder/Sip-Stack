# Sip Character Foundry | Faces

This directory is an offline authoring and inspection kit. It does not patch the runtime, change the head or neck skeleton, or replace character identities. Read [the sourcing decisions](RESEARCH.md) before selecting a model.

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
