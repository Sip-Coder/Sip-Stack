# Character Foundry · Continuity

Offline diagnostics for artists and rig reviewers. Nothing here loads into the shipped character viewer. Keep the source mesh, bone hierarchy, motion clocks, hair and cloth under their existing owners. Work on a copy and return measured frames to the owner.

## Quick check

Use Python 3.11+ with NumPy, Pillow, Playwright and jsonschema 4.18+ for the full suite. The basic clip checker uses NumPy alone. Write generated files outside the checkout.

```sh
python -m unittest discover -v
python reference.py /tmp/dual.json
python continuity.py /tmp/dual.json
python reference.py /tmp/linear.json --method linear
python continuity.py /tmp/linear.json
```

The last command **should exit 1**. At the 80° endpoint of this deliberately severe rigid twist, the 50/50 linear blend contracts a 24-sided midsection to cos(40°) of its initial width, 99.14 → 75.95 mm. The normalized dual quaternion blend keeps 99.14 mm. These are controlled fixtures, not measurements of people or limits for production actors.

## Posed mesh interchange

Use the JSON emitted by `reference.py` as an editable example. A clip has `actor`, `units` equal to `m`, `limits` and ordered `frames`. Each frame supplies:

- `t` in seconds. Repeat a timestamp to test pause or reverse seek. Mark an ordinary forward interval with `step: true`. Keep the same time origin and sample order across passes.
- `rings` as [row][column][XYZ] positions from shoulder to skull. Use at least three rows and six columns. Order each approximately convex section around its perimeter, with no duplicate closing vertex. Corresponding columns must follow the same skin strip. Keep the vertex ordering stable. Export after deformation in one coordinate system.
- `anchors` as two XYZ targets in that system, for the mean of the first and last rows respectively. Obtain targets independently from the collar and skull frames with calibrated rest offsets. Reusing measured centres as targets hides drift.
- Required for audit, `cover` as two rows of signed distances in metres, lower then upper, one per column. Measure actual boundary intersections independently. Positive means buried. A missing intersection needs investigation. Never encode it as an arbitrary large number.
- Optional `seam` as pairs of nonzero normals in the same space at the same physical crossing. Interpolate triangle normals by barycentric coordinates. Annotate which angles were screened for deliberate hard edges.

### Interpreting limits

| Key | Direction | What the check sees |
| --- | --- | --- |
| anchor_mm | maximum | End centre displacement from its moving target |
| width_mm | minimum | Smallest projected caliper width across the rings |
| advance_mm | minimum | Signed longitudinal progress of a column along the local centreline |
| bend_deg | maximum | Turn between adjacent longitudinal edges |
| lower_mm, upper_mm | minimum | Signed end cover, default 0.6 in |
| twist_deg | maximum | Rotation about the transported local axis between neighbouring rings, default 20 degrees |
| seam_deg | maximum | Angle between paired normals |
| speed_m_s | maximum | Peak point speed across marked forward steps, including any root travel |
| replay_mm | maximum | Largest per-vertex drift on repeated times, including nonzero times |

The first four limits are mandatory. Optional limits require matching evidence. Exit codes are 0 for pass, 1 for a threshold failure and 2 for invalid input. Results identify the sample and timestamp. Calibrate limits per asset, pose set and sampling frequency using the approved neutral, extreme and return poses. A negative advance is a local reversal. The caliper can miss an inward dent, so inspect the row edges and silhouettes as well. Use a common body frame to exclude travel. Verify normals separately for playback.

## Review and handoff

See [anatomy and deformation](anatomy.md). Include the source revision, actor and cast, action, timestamp, camera, light, units, before and after metrics, and whether a surface was occluded. Attach the smallest failing clip. Send anchor or shoulder-path findings to the rig owner and facial surface findings to the face owner. Keep corrective shapes out of both production systems until those owners review the result.

## Benchmark the gallery

See [capture protocol and observations](benchmarks.md). Serve the same checkout from the repository root with `python -m http.server 8767 --bind 127.0.0.1 --directory docs`. In a second shell from this directory, with NumPy, Pillow, Playwright and Chromium installed, run

```sh
CHROME=/usr/bin/chromium python benchmark.py http://127.0.0.1:8767 /tmp/neck-take
python review.py /tmp/neck-take
```

Omit CHROME for Playwright-managed Chromium. Use a new folder. For one character append e.g. `--actor aline-074`. Open the local `review.html` for matched start and peak views. Switch to depth to check registration. Check `summary.json` for extrema and timestamps. The reviewer checks all captures present in the folder, so verify the five actor keys for a full run. Keep working captures outside Git.

## Groom attachment

Use the [Blender Hair Curves and card workflow](hair.md) for independent skin attachment checks, including a blink and separate left and right growth regions. The procedural patches and presets are lab fixtures. Review the five live actors separately.

## ComfyUI

Follow the [registered hair conditioning workflow](conditioning.md). The weight-free overlay verifies placement before any optional model run. The graph builder never submits jobs or downloads models.

## Cervical landmarks and movement constraints

```sh
python cervical.py example /tmp/markers.json
python cervical.py check /tmp/markers.json > /tmp/measurements.json
python landmark_sheet.py /tmp/study.html --clip /tmp/markers.json
```

Open the local HTML to scrub the eight-second fixture from front, rear, profile, elevated and underside views. A translucent overlay marks the first sample. The controls play 30 samples per second and display input timestamps. Uneven samples retain their original index order. For real-time review, supply a 30 Hz clip. The view follows C7 with fixed world axes. Put a travelling subject into a common thorax frame before review.

Use the example to author a clip from calibrated anatomical landmarks. Each sample supplies `t` in seconds, optional `label` and `markers` in Y-up metres with +Z anterior and +X anatomical left. Supply the same markers for `rest`. Include eight spine points ordered C7, C6, C5, C4, C3, C2, C1, skull base. Include the upper sternum, occiput and optionally nose. On each side include the sternoclavicular joint, acromion, mastoid and mandibular angle. Keep the rig owner's shoulder joint distinct from the acromion. Use measured offsets specific to each build. No production actor exposes all these landmarks in the gallery captures.

Calibrate maximum limits per clip. `link_error_mm` measures absolute drift of any spine segment or clavicle chord. `bend_deg` measures the largest adjacent centreline turn. Append `_pct` to any key in the output's `change_pct` record to limit its absolute percentage change from rest. Signed changes remain in the measurements. Exit 1 means a supplied limit was exceeded. The tool reports violations without clamping the motion. [Anatomical assumptions and controls](anatomy.md#interpreting-the-landmark-fixture) explain the differences between spans and muscle length.

## Jaw and collar surface checks

For the three benchmark rigs with a labeled loft, run the [contact sweep](crossings.md). It reports whole-clip intersections, normal changes, any clear sight lines to the lower edge and measured lighting over the projected jaw.

## Native skinning comparison

The [Blender twist control](anatomy.md#blender-control-for-corrective-shape-keys) compares linear blending, Preserve Volume and four driven pre-skin corrective keys at every degree through a signed twist and return.

## Export an experiment

Keep studies local until approved. To bundle a trusted local PNG, HTML report, Blender fixture or ZIP archive with the [shared contract](../README.md#team-contract), prepare a JSON run record. Include the full 40-character source commit as `revision`, actor and pose, source permissions, tool versions, input hashes, commands and any graph, model, settings and seed information. Example for a synthetic fixture with unresolved rights and a fresh output directory

```sh
python experiment.py /tmp/twist.blend /tmp/run.json /tmp/twist-review \
  --character twist-fixture-001 --kind deformation --version v001 --license-terms pending
```

The packager copies the artifact and run record, verifies their hashes and writes an adjacent manifest last. It sets the stage to experiment and every review to untested. The shared gate must reject this stage even if the local measurements pass. Keep the exact record with the asset. Increment the version when bytes change. The helper checks structure and integrity only. It cannot establish ownership, authorize publication or promote a candidate.
