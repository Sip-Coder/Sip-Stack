# Character Foundry · Motion

Use Python 3.10+ from this directory. Keep takes and reports outside the checkout.

## Review a take

```sh
python -B -m unittest discover
python analyze.py /path/to/take.json > /tmp/review.json
```

A take uses constant-rate **metres, seconds, Y up**. All tracks share an origin and a sample count. Pass a contact mask only for a world-space point that is stationary during support. A foot rolling onto its toe needs distinct masks for heel and toe. This tiny fixture demonstrates the format.

```json
{
  "fps": 30,
  "loop": false,
  "points": {
    "hip": [[0,1,0],[0,1,0.02],[0,1,0.04],[0,1,0.06]],
    "heel": [[0,0,0],[0,0,0],[0,0,0],[0,0.01,0.01]]
  },
  "contacts": {"heel": [true,true,true,false]},
  "parents": {"heel":"hip"}
}
```

Review flags locate candidates for video inspection. A planted foot, deliberate hesitation or quiet grip can be correct. Defaults are initial screening thresholds. Use `--limits limits.json` to override any subset and `--strict` to fail on flags. Compare takes at the same sampling rate. Differentiation amplifies tracker noise. Preserve raw tracks, reject occlusions and compare a cleaned pass before correcting performance.

| Signal | Definition |
|---|---|
| acceleration, jerk | Largest norms of second and third finite differences, scaled by fps² and fps³. Units are m/s² and m/s³. The jerk frame is the earlier central sample. |
| slide | Largest horizontal drift in m from the start of each uninterrupted contact. No mask means unmeasured. |
| freeze | Maximum displacement in m from the first sample over the take. With a parent, subtract its position first. This cannot see axial twist. |
| repeat | Best normalized RMS mismatch for three consecutive copies ending at the last frame, with periods from 0.25 to 3 seconds. Inspect the reported lag. Crop to the action of interest first. |
| seam, velocity | For a loop containing both endpoints, compare end positions and second-order endpoint velocities in m and m/s. Remove intended root travel before testing a locomotion cycle. |

The analyzer never infers support from a slow hand or a stationary camera. It accepts additional metadata for provenance and annotations.
