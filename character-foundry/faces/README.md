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
