# Body conditioning for ComfyUI

Use Python 3.11+ with Pillow 10 or newer for raster export and the Foundry
client. All maps are working files. The output directory must be new.
The two graphs are **API JSON** for the client, not editor layouts.
Neither uses a custom node.

## Project a measured pose

After [capture](BENCHMARKS.md), choose a frame and camera. Examples here
use the 30 Hz captures. Yaw is a world camera angle in degrees. The picker
faces across the scene, so a different angle helps expose the elbows.

```sh
python conditioning.py out/Visitor03.json out/visitor-map --frame 104 --yaw -20
python conditioning.py out/Harvester.json out/pick-map --frame 245 --yaw 25
python conditioning.py out/Porter.json out/case-map --frame 110 --yaw 30
python conditioning.py out/Astra.json out/astra-map --frame 80 --yaw -65
```

Each directory contains body.png, a black RGB map with colour-coded
OpenPose-style limbs, and body.json, one person's flat COCO-18 XY and
confidence triplets in pixels. The central link uses a 2D shoulder
midpoint. Face slots are zero. Hands, fingers and a neck transform are
absent. Hands remain the responsibility of the hands department.
The projection follows the pelvis horizontally, keeps a common floor
line and uses a constant 2 m vertical span on a 512 × 768 canvas.
Increase `--height-m` for tall subjects. Keep it fixed across a shot.
A side view can occlude the far arm or leg. Inspect a quarter view too.
The projected map loses depth and world travel. Do contact analysis on
the 3D clip before projection.

## Import one tracked person

Pass a JSON object with `layout`, integer `width` and `height`, and
`points`. Use the detector's unmirrored anatomical labels. Select one
person consistently upstream. No person-association model is included.

| Layout | Points |
|---|---|
| mediapipe33 | 33 normalized image landmark objects with x, y and visibility |
| coco17 | 17 pixel triples [x,y,score] |
| dwpose133 | Raw COCO WholeBody order, 133 pixel triples. Only the first body set is read |
| openpose18 | 18 pixel triples, including already reordered DWPose output |
| body25 | 25 pixel triples in OpenPose BODY_25 order |

For a flat OpenPose vector, group consecutive triples first. For normalized
confidence values, the default inclusion threshold is 0.5. Missing or
off-canvas joints remove their links. Empty controls fail. The importer
keeps the input resolution. Letterbox images preserving aspect ratio or
change both the latent and control dimensions to match. Neither depth nor
limb length is inferred from 2D landmarks.

```sh
python conditioning.py out/detection.json out/detection-map --threshold 0.65
```

## Validate a private worker

Use [the Foundry worker instructions](../README.md) in a disposable
environment. Copy a selected 512 × 768 body.png into the worker input
directory under that exact name. Reserve the name on a private worker
or change both graphs to a unique filename. Avoid overwriting shared
inputs. The following commands assume port 8188.

```sh
python preflight.py
python ../core/comfy.py preview.api.json out/preview
```

Preflight reads input names, enumerated options and link types from
object_info. It reports unresolved model placeholders. It cannot
validate model family compatibility. The preview job needs no weights.
Check the decoded 256 × 384 PNG against the source, the receipt hash
and the expected joint layout. An HTTP error or missing receipt is a
failed test. Use a new output folder for every attempt.

## Condition a model

Copy control.api.json to out/approved.api.json. Replace both REPLACE-
fields with approved filenames from the worker. Pair the base checkpoint
and an OpenPose-compatible ControlNet of the same architecture. Use
safetensors, retain licence records and record both file hashes. Review
the prompt, seed and camera. The template targets a conventional single
CLIP latent diffusion checkpoint with a compatible VAE. ApplyControlNet
conditions both positive and negative encodings before sampling. Initial
strength 0.85 and end fraction 0.9 are tuning choices.

```sh
python ../core/comfy.py out/approved.api.json out/generation
```

Keep a copy of the exact submitted graph, receipt, model hashes and
source pose. Compare shoulder span, elbow side, knee alignment and sole
placement with the map. Pixel guidance is approximate. Never promote a
generated frame automatically.

## Validation record

ComfyUI 0aa03ca6f28b8002ead556df2a00683e9ee023c3 on CPU with Torch
2.16.0+cpu, offline and custom nodes disabled. The three preview node
signatures and ten generation node signatures matched. Four real preview
jobs decoded to the expected resolution and matched receipt hashes.
Largest per-channel mean absolute difference versus a Pillow box-filter
reference was 0.038 on a 0–255 scale. The control graph has **not** run
diffusion. There were no approved model weights in the worker.
