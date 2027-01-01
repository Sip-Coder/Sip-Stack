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

### Paired camera review

Use `python capture.py http://127.0.0.1:8758 /tmp/reels --views` and then `python verify_views.py /tmp/reels` with FFmpeg and ffprobe on PATH. Use a fresh output folder. --views records all five performers by default. Use --actor to isolate one and run the verifier once all five are present. --film remains the separate full-rate host reference for tracking.

The front and side cameras render in one browser pass with identical controller history. They face the initial forward and lateral axes. They follow forward travel on the Porter and heroes. Visitor 03 stays in the portrait frame while the numerical data adds gallery travel for plant tests. The films show every other sample at half the take rate. Frame k corresponds to sample 2k. The final duplicated loop endpoint is excluded. Keep the full JSON clock for derivatives. Compare measurements to another unfilmed capture on the same revision to check repeatability. Software WebGL can take several minutes per actor.

### First review

At the initial benchmark, the host's raised hand peaked around 3.07 s on one side and 5.97 s on the other. Scrub each alongside its own elbow and shoulder, then compare the settling beats. Carry that ordering into a new action only when the supporting hand and task warrant it. Preserve the prop contact over any expressive overlay.

The host's endpoint position error was below 0.01 mm and its largest endpoint velocity mismatch about 0.036 m/s. Visitor 03's observed planted drift was below 0.001 mm. Review the Porter's left ankle near 7.3 s and both heroes' roll around 8.4–9.2 s. These exceeded generic thresholds. Inspect impact and support frames before editing. Intentional fast actions should have their own acceptance limits.

## Reference preparation

See [ComfyUI recipes](workflows/README.md) for the CPU video pass and the separate Wan and AnimateDiff lanes.

## From reference to moving bones

Run the capture above and put the **full** silent host film through the CPU graph at 384×576. Keep the original frame rate and frame zero. Use the resulting video path below. Use a separate Python environment for the legacy MediaPipe Solutions API (tested with mediapipe==0.10.21). Use the capture environment for Playwright.

```sh
/path/to/pose/bin/python track.py "$VIDEO" /tmp/pour --frames 30 240
python compare.py /tmp/takes/host.json /tmp/pour/tracked.json
for name in Sippy Roma; do
  python transfer.py http://127.0.0.1:8758 /tmp/pour/tracked.json /tmp/review --target "$name" --film
done
```

Use fresh output paths. Omit --film for a still. For other sources, use a single unmirrored performer facing the camera, constant frame rate, stationary camera and visible wrists. The tracker saves raw estimates before trimming. Review visibility and the repair list alongside the video. It rejects boundary gaps and gaps longer than two frames at the default 0.7 threshold. The symmetric filter needs future samples. Hip-centred monocular estimates cannot establish world translation or ground contact.

The 410-frame CPU reference lost a wrist near frame 13. The interval [30,240) passed with zero interpolations. Against the studio transforms, median direction error across the four segments ranged from 12.8° to 17.7°. Left upper arm error reached 54.6° at source frame 186. Check depth and occlusion there. The tracker estimates a wrist while the source uses a grip transform. For an owned rig, pass its capture JSON directly to transfer.py to avoid this estimation loss.

The experiment keeps shoulder anchors and bone lengths, transports swing in parent order and exports four local quaternion tracks. Each clip is target-specific. Replay through Three.AnimationClip.parse and AnimationMixer on a fresh matching skeleton, using LoopOnce. Run the avatar dressing callback for the sleeves as in transfer.js. The measured limits are 0.01° segment error and 0.01 mm each for length change and reverse seek mismatch. These compare the target to the input track. Passing them does not clear a performance for release. Review elbow limits, axial twist, hand contacts and intersections. The clip excludes prop constraints, fingers, lower body and loop closure.

## Editable Blender study

Use Blender 4.3.2 in an isolated process. The script creates a blank scene with a four-bone armature, fixed shoulder anchors and 30/26 cm segments. It maps Y-up to Blender Z-up, solves against each parent's evaluated pose and keys local rotation quaternions. The take's first sample is frame 1.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender_bake.py -- /tmp/pour/tracked.json /tmp/pour.blend
```

The script verifies all 16 F-curves and compares evaluated bone directions against every source frame twice, forward and backward. Both the 210-frame tracked segment and the direct 411-frame host take passed within 0.000001 unit-vector distance. These are arm studies with no skin. Open the saved file, select the rig and frame the selection in the Graph Editor. Keep a copy of the dense linear bake. Euler filtering has no role on these quaternion curves.

For edits, isolate the anticipation, pour apex, supporting-hand lift and settle in the Dope Sheet. Move the four components together. Use auto-clamped Bézier handles on sparse custom influence curves for the approach and release. Avoid introducing overshoot on held contacts. When reducing keys, check subframes, normalize rotations and remeasure the grip path against the prop. Retest the endpoints and tangent continuity after setting any cyclic modifiers. Use the tested Blender version until the action access has been ported to layered Actions.

## Motion matching experiment

Run `python match.py /tmp/takes/visitor.json 40` to find other ways of continuing Visitor 03's current step. The first run ranked frame 112 highest with 7.53 mm pose RMS, 0.027 m/s velocity RMS and 2.00 mm trajectory RMS. Pass `--goal 0 .12 0 .16 0 .16` to request a brake. An empty list means no compatible candidate. A high score indicates the closest available sample may still miss the intention.

This is an offline exhaustive search within one aligned take. Match the preceding, current and next heel/toe states exactly and exclude the immediate 600 ms neighbourhood. Use offsets from the portrait landmark as a pose proxy, world velocities and future XZ travel at 200/400/600 ms. Costs use adjustable scales of 5 cm, 0.3 m/s and 10 cm. The first feature is sensitive to head motion. Use a pelvis or root when available. For a larger library, align facing, partition by intent, carried object and support, precompute features, include a continuation bias and evaluate candidate blends. Keep the planted foot fixed while blending, then remeasure slip. Never splice solely on a small score.

## Direct a performance

For the seven-second tracked pour, add `--acting welcome` or `--acting weary` to transfer.py, using a fresh directory per take. These authored alternatives preserve the sample clock. The clip gains local chest and head tracks. Feed the sidecar's face object to the matching avatar's faceCue at the same sample. It drives the eyelids and expression separately from AnimationMixer.

- Lead the pour with a small shoulder turn. Let the eyes track the active hand, shift attention to the glass around the first apex, then acknowledge the guest. The nod and smile respond to the completion of a task.
- Use a critically damped chest turn to trail the intention. The head tracks lateral wrist position with bounded gain. The pitch, blink schedule and breathing are authored. This is approximate gaze and an upper-body lean. The lower body remains fixed.
- The weary take eases the shoulders more slowly, increases flexion, lengthens the breath and delays the return to the guest by 260 ms. Test whether the hesitation reads in silhouette before adding facial detail. These are direction choices, not diagnostic rules about people.
- For a production pour, lock the glass and bottle to their sockets. Solve the hands after the body layer, check joint limits, measure support-foot drift and preview the garment pass. Transfer of the arm directions alone does not guarantee a stationary grip. Bake the whole cue sequence before seeking so pause and reverse playback have no live spring state.

See the [production and rights guide](PRODUCTION.md) for the actor briefs, licensing decisions and runtime handoff.

## Shared grip targets

Use the direct host capture. The default direction transfer reproduces the source segment directions but can miss a grip because the actors have different proportions. To compare both methods on identical targets, run the following with the capture server still running.

```sh
for actor in Roma Sippy; do
  for mode in measure solve; do
    python transfer.py http://127.0.0.1:8758 /tmp/takes/host.json "/tmp/$mode" --target "$actor" --sockets "$mode"
  done
done
python verify_sockets.py /tmp/measure /tmp/solve
```

The green rings mark desired positions. Red dots mark wrist origins. Use --film for the complete review. For each actor, centre the source on the mean shoulder midpoint, then fit both paths with one constant uniform scale and translation. Reserve 5 mm before extension. Reject major rescaling, ambiguous elbow planes and unreachable poses. The solve preserves fixed upper and lower arm lengths and uses the source elbow as the bend guide. Replay checks world-space wrist centres through the mixer. In solve mode maxAngle measures playback of the corrected directions.

| Study | Path scale | Peak left miss | Peak right miss | Peak after solve |
|---|---:|---:|---:|---:|
| Sippy | 0.9046 | 64.12 mm | 77.38 mm | <0.001 mm |
| Roma | 0.8189 | 65.42 mm | 70.40 mm | <0.001 mm |

This measures a mathematical wrist proxy across 411 samples. Scaling the entire path changes reach and separation. A physical prop needs the palm-to-wrist offset, orientation, thumb and finger contacts, collision tests and constraints for objects of fixed size. Use a different staging if those constraints make a pose unreachable. The two acting variations move the chest, so they are excluded from this fixed-shoulder experiment.

## Close and audit rotational loops

A closed wrist path can still return with a different forearm roll. For a direct take with duplicated endpoints, add --close-loop to transfer.py. The tool verifies the source segment directions close and checks that the accumulated residual is axial. It spreads this roll around each segment and counter-rotates the child before processing the next joint. Open takes and the acting layer are excluded. Use the last key for interpolation and omit its duplicate from a repeating film.

```sh
python transfer.py http://127.0.0.1:8758 /tmp/takes/host.json /tmp/closed --target Sippy --sockets solve --close-loop
python rotations.py /tmp/closed/Sippy.clip.json --loop --strict
```

The audit uses the shortest relative rotation in parent space, allowing opposite quaternion signs. The default review limits are 0.1° of pose mismatch and 15°/s difference between the last and first interval velocities. Set --seam and --velocity to adjust. Use these for uniformly sampled or linear/spherical interpolated keys. For spline animation first sample the evaluated curve.

On the host study, ordinary direction transfer accumulated 22.53° on the right forearm. The two-bone solves accumulated up to 12.83° on Sippy and 12.05° on Roma. With closure enabled all 16 tested tracks had equal endpoint orientations. Maximum velocity mismatch was 13.39°/s or less. Wrist error in both solved clips stayed under 0.001 mm. This controls roll drift, without inferring the original wrist orientation from a line segment.

## Transfer weight shift while holding the feet

For a separate direct-pour experiment, apply --balance with --sockets solve. Use the same input for each actor. This study covers standing only.

```sh
for actor in Sippy Roma; do
  python transfer.py http://127.0.0.1:8758 /tmp/takes/host.json /tmp/stance --target "$actor" --sockets solve --balance --close-loop
done
python verify_balance.py /tmp/takes/host.json /tmp/stance
```

Copy the host's relative pelvis displacement in metres. Leave 8 mm of flexion at maximum height. Use the line between shoulders for turn and roll, and the sagittal offset above the pelvis for chest pitch. Solve both knees toward forward poles and restore each foot's world orientation. Fit the two wrist trajectories to the moving shoulders with one scale for the whole performance. This changes the staging from the fixed-shoulder test. Compare each result to its own goals.

Both actors reproduced the 93 mm lateral shift over 411 keys with ankle translation drift below 0.001 mm in the forward and reverse checks. The solved wrist paths also stayed within 0.001 mm of their proxies. This is a kinematic constraint check. The study does not measure ground forces, physical balance, finger closure or mesh contact. Inspect the path beside the hips during the return. The twelve channels include the pelvis position, chest, four arm and six leg rotations. The hands and head inherit their parent motion.

## Find holds and repeats inside a take

Run `python intervals.py /tmp/takes/visitor.json` to review every part of a take without trimming to the end of the action. Start is inclusive, stop exclusive. Divide each index by the reported fps for seconds. The --hold option defaults to 0.5 seconds. A hold stays within the freeze radius of its first sample. Fully planted windows are labelled when contact masks are present. A repeat needs three copies with at least 1 cm RMS motion about their mean. The score uses RMS differences between adjacent copies divided by that motion. Use --limits to set the freeze and repeat thresholds.

These are review candidates. A held grip or a parent joint pivot can be stationary by design. Parent subtraction removes translation only. Pair the position analysis with rotation and video review. The first five-performer scan found holds in four takes and no qualifying repeated sequence at the default tolerance. A synthetic test puts a repeated gesture between two unrelated movements to verify detection away from the endpoint.

### Integration smoke test

After capturing the full host JSON and the seven-second tracked take, run `python smoke_transfer.py http://127.0.0.1:8758 /tmp/takes/host.json /tmp/pour/tracked.json`. This exercises the plain arm, acting, wrist-only and planted-stance paths on real browser rigs. The script uses temporary outputs. Run it alongside the standard-library unit tests when changing any optional layer.

## Release the grip when the action ends

For the original 13.6794-second pour, add --release to --sockets solve. Run the original and revised versions into separate folders for both actors. Run `python verify_release.py /tmp/solve /tmp/released` on the results. Match the balance and loop options between passes.

The bottle is down before the glass. Fade the left grip out over 5.52–6.35 seconds and back over 9.63–10.47 seconds. Fade the right grip out over 7.72–8.48 seconds and back over 9.95–10.78 seconds. These are hand-authored windows on the full source clock. Retime them if editing the source. During release, blend toward the direction transfer using the target bone lengths. Allow extra room near the hips at low hand height. Keep 5 mm in reserve at full extension.

The overlay tracks the active goal, which changes during release. The verifier compares held targets and checks lateral wrist offsets during the shared 8.9–9.4 second rest. Inspect the fingers, hips and sleeves independently. Wrist distance from the centreline cannot certify a collision-free hand.
