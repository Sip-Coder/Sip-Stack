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

## Sample the five benchmarks

Serve the existing studio with `python -m http.server 8758 --bind 127.0.0.1 --directory ../../docs`. In a second terminal in this directory, use a Python environment with Playwright and Chromium. Set CHROME to the browser executable when using a system installation. Use a fresh output directory for films. FFmpeg with H.264 encoding is needed only for the film.

```sh
python -B capture.py http://127.0.0.1:8758 /tmp/takes --film
python -B verify_capture.py /tmp/takes
python -B benchmarks.py /tmp/takes
```

Use `--actor host` for a single take. The browser loads the same upgraded actors as the studio. The reference film uses neutral orthographic lighting and the clip's actual clock. The adapter exports separate `<actor>.json` and `<actor>.review.json` files. The CSV lists each landmark and its highest point in time. Blank cells represent measurements that do not apply.

| Performer | How to read the take |
|---|---|
| Winery tasting host | Use the stem-and-bottle performance in shots-1. Grip transforms carry the hands. The preceding seam transforms coincide with the elbows. Test the complete cycle with the repeated endpoint. |
| ISG Visitor 03 | Recover gallery travel before measuring the live heel and toe vertices. The two hands are mesh centroids. Only this take has explicit plant masks. |
| Village Porter | Remove the opposing camera translation and convert village units to metres. Inspect the ankles against the case and the wrist holds. |
| Heroes Roma and Sippy | Run the full test-floor sequence in 60 Hz controller ticks, sampled at 30 Hz with camera follow removed. Review walk, run, jump, roll, expression and rest separately. Foot joint origins do not identify the loaded sole. |

### First review

At the initial benchmark, the host's raised hand peaked around 3.07 s on one side and 5.97 s on the other. Scrub each alongside its own elbow and shoulder, then compare the settling beats. Carry that ordering into a new action only when the supporting hand and task warrant it. Preserve the prop contact over any expressive overlay.

The host's endpoint position error was below 0.01 mm and its largest endpoint velocity mismatch about 0.036 m/s. Visitor 03's observed planted drift was below 0.001 mm. Review the Porter's left ankle near 7.3 s and both heroes' roll around 8.4–9.2 s. These exceeded generic thresholds. Inspect impact and support frames before editing. Intentional fast actions should have their own acceptance limits.

## Reference preparation

See [ComfyUI recipes](workflows/README.md) for the CPU video pass and the separate Wan and AnimateDiff lanes.
