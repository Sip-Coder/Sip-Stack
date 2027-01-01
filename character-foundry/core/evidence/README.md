# From a live rig to a ComfyUI input

At [ad2d7c9](https://github.com/Sip-Coder/Sip-Stack/commit/ad2d7c9) the production viewer was served from a local checkout and measured in a disposable Chromium session. These are diagnostic captures. No weights, character edits or publication to the viewer were involved.

## Pia · apple grip

| Upgrade II capture | Depth inside the visible hand mask |
|---|---|
| ![Pia dorsal grip](pia-dorsal-rgb.png) | ![Depth registration](pia-dorsal-proof.png) |

The stock ComfyUI proof replaced only the selected region. The hands department checker accepted the output. Correct alignment does not prove that every finger contacts the apple. Check the pinky-side palm in profile before approving the grip.

Follow the [hand capture instructions](../../hands/README.md) and run the model-free proof with subject pia and angle dorsal. Use the same folder for capture and verification.

## ISG Visitor 03 · walk

![Body conditioning map at frame 104](visitor03.png)

The pose preview is a 256 × 384 conditioning map at frame 104 with camera yaw −20°. It illustrates the input to the worker. The measurements below come from the entire [259-sample trace audit](visitor03.audit.json).

| Segment ending at | Peak length change | Time |
|---|---:|---:|
| Left elbow | 3.20% | 7.006 s |
| Left wrist | 2.31% | 7.073 s |
| Right wrist | 2.25% | 0.930 s |

**Hold for rig review.** All three exceed the 2% screen. Reverse playback reproduced sampled points with zero measured difference. Arm centers are inferred from sleeves. Compare actual shoulder, elbow and wrist pivots at these times before changing the rig or blaming bone stretch.

Follow [benchmark capture](../../anatomy/BENCHMARKS.md) for Visitor03 and [conditioning](../../anatomy/CONDITIONING.md) for frame 104. In a new local worker input folder stage body.png, then run core/comfy.py with anatomy/preview.api.json. The map omits facial and finger articulation.
