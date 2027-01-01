# Sip Character Foundry · Anatomy

This is an offline body lab. Run commands here with Python 3.10 or newer.
No production model imports the lab. The core has no package dependencies.

```sh
python -m unittest discover -v
python -c 'import json, body; print(json.dumps(body.Build().rest(), indent=2))'
```

## Build one review package

After [capturing the references](BENCHMARKS.md), install Pillow for the
control map. For a complete example, put Blender 4.3.2 on PATH and run

```sh
python pipeline.py out/Porter.json compact-build.json out/porter-v001 \
  --character village-porter-compact --version v001 \
  --source "Sip-Stack $(git rev-parse HEAD) Porter 30 Hz local capture" \
  --license "Internal experiment only. Rights review required." \
  --frame 110 --yaw 30 --blender
```

Drop `--blender` for a package without the FK rig. Supply a fresh folder
and a new version for changed bytes. Use a reviewed, uniformly sampled
input at 24 Hz or above for walking. Select the zero-based frame and
camera yaw for the **transferred** pose. Open the review HTML locally,
select the original and transferred takes and inspect the same time.
The body JSON, Motion tracks, audit, walking report where applicable,
PNG control, OpenPose points and run record each have a Foundry manifest.
The run record hashes the inputs and local tools. Keep the original take
and build so their hashes can be verified. Pass the PNG to the
[ComfyUI preview](CONDITIONING.md) separately. No worker is started.

For slow playback use the [strict Blender sole check](BENCHMARKS.md#evaluate-soles-between-blender-keys).
The default records between-key drift in the run JSON for review.
The command stops on a target audit finding or an unreachable target
over 0.1 mm. Use `transfer.py` separately to diagnose. Source warnings
remain visible in the viewer. A requested Blender bake must reopen and
pass the motion check before the package appears. All artifacts remain
experiments pending independent review. The package excludes wardrobe,
cargo and production meshes. It cannot certify a carried load or grip.

## Coordinate contract

A pose is a dictionary of 16 joint centres and sole markers. Keys are
`left_` and `right_` plus shoulder, elbow, wrist, hip, knee, ankle, heel
and toe. Use anatomical sides. The subject faces +Z with anatomical left
along +X, Y up. Coordinates are finite XYZ triples in metres in a common
world frame. Heel and toe mark the underside of the shoe. The pelvis and
upper trunk centres are the midpoints of the hips and shoulders.
Wrist centres are endpoints only. Leave distal articulation and everything
above the shoulder line with their owners.

Use **measured target dimensions**. Build defaults are an illustrative
neutral mannequin. Capture joint centres in a bind pose, measure the
distance between each adjacent pair, and enter separate values for each
segment. Preserve the subject's shoulder width independently of hip width.
The symmetric Build assumes equal bilateral lengths. Use the analysis API
with a measured reference pose for asymmetric characters.

```python
from body import Build, retarget, solve

source = Build().rest()
target = Build(upper_arm=.29, thigh=.44, shoulder_width=.36, hip_width=.21)
pose, error_m = retarget(source, target, {"left": (.105, .075, 0)})
elbow, wrist, miss_m = solve(pose["left_shoulder"], (.28, 1.1, .22),
                              (.4, 1.15, -.2), target.upper_arm, target.forearm)
```

Scale **root displacement relative to the first frame** by the target to
source leg length ratio, then place the pelvis over the scene floor before
calling retarget. Preserve the moving shoulder midpoint and shoulder axis
so that a shrug or counter-rotation survives transfer. The solver transfers
directions and reconstructs the foot basis. It does not infer axial twist.
For animation, choose a knee pole ahead of the knee and an elbow pole
behind or beside the arm. Keep the pole continuous across straight poses.
The analytic solver projects an unreachable goal to the permitted reach
interval. Zero flexion is straight. A nonzero residual requires moving
the root, changing the timing or releasing contact. Never scale a limb
to hide the residual. An ankle pin alone allows the sole to rotate.

See [evidence and licensing](RESEARCH.md) for calibration, rigging and
source selection.

## Analyze a world-space clip

```sh
mkdir -p out
python - <<'PY'
from body import Build
import json
p = Build().rest()
frames = [{"t": i/30, "pose": p} for i in range(31)]
with open("out/neutral.json", "w") as f:
    json.dump({"schema": "sip-body/1", "task": "stand", "frames": frames}, f)
PY
python audit.py out/neutral.json --strict
```

Use `walk`, `carry`, `stand` or `work`. Supply strictly increasing frame
times in seconds and an optional top-level `reference` pose. By default
the first sample supplies limb lengths, which hides constant calibration
errors. For each frame optionally provide these fields.

- `contacts` is the list of loaded markers such as `["left_heel","left_toe"]`.
  An empty list means no support. Without labels the lab infers contact
  from marker height within 4 mm of `floor_m` (default zero). The floor
  is flat and stationary. Transform a moving support into its own frame
  first. Height alone cannot distinguish a low swing from stance.
- `load` accepts e.g. `{"mass_ratio":0.12,"point":[0,1.1,0.25]}`.
  Point is the cargo centre. Ratio is cargo mass divided by body mass.

`--samples` includes the body centre estimate and active contacts for each
frame. `--limits path.json` overrides individual Limits fields. `--strict`
exits 1 on findings. Inspect flags with their worst sample times and
individual joint ranges. Zero findings cannot certify a rig.

- Length change is absolute fractional departure from calibration.
  Slide is horizontal displacement from the first point of each continuous
  heel or toe contact. Separate anchors allow rocker motion.
- Elbow and knee use zero at extension. Hip angle is thigh departure from
  the descending torso axis in 3D. Positive ankle angle means the shin
  approaches the toe direction. A high loaded knee angle during a walk
  merits review together with peak angular speed and pelvis height.
- Flare measures lateral upper-arm angle relative to the shoulder axis.
  It screens hanging arms during walking and standing. It cannot measure
  skin, jacket or satchel thickness. Shoulder counter-turn is relative to
  pelvis heading. Low excursion after four strikes flags a possible rigid
  walk. Cadence includes work stops between the first and last strike.
- The centre proxy places 60% of mass 62% up the torso. On each side,
  thigh, shin, foot, upper arm and forearm midpoints carry 10%, 5%, 1%,
  2.5% and 1.5%. These illustrative weights absorb untracked parts.
  The convex support hull is padded by 40 mm for shoe breadth. Distance
  beyond it is a static warning only in standing. This ignores inertial
  forces, extra contact with furniture and person-specific mass distribution.

[Capture and verify the four benchmarks](BENCHMARKS.md)

[Project or import a body pose for ComfyUI](CONDITIONING.md). Pillow is required for raster tests.

## Retarget a complete take

```sh
python transfer.py out/Porter.json compact-build.json out/shorter.json
python audit.py out/shorter.json --strict
python conditioning.py out/shorter.json out/shorter-pose --frame 110 --yaw 30
```

Use a fresh output path. `compact-build.json` is an example with shorter
legs and wider hip spacing, without assigned age or sex. For each subject
replace its dimensions from a measured rig. Transfer scales horizontal
travel around the initial pelvis centre and scales pelvis height above the
ankle line. It preserves the source torso and limb directions before
applying explicit foot constraints. Each foot can progress from heel to
flat to toe. A double contact holds heading. A single contact pivots.
Position corrections fade into swing over 160 ms. A below-floor swing
is lifted as a rigid shoe. The algorithm assumes a stationary flat floor,
forward-bending knees and correctly labelled contact. Pivots with a
sliding or deliberately turning sole require adjusted labels.

Both planted legs share a vertical root correction capped at 60 mm.
Inspect the peak IK miss, contact report and pose before using the result.
Bad step length or incompatible targets remain visible. This is a body
guide, with no retargeting of cargo, prop sockets, gaze, fingers, axial
twist or skin weights. Load metadata is omitted because a new prop pose
must be calibrated separately. Review the whole take around any transfer,
including rate changes and the loop seam.

The four full benchmark clips were each transferred to Build defaults and
the supplied compact example. All eight reported less than 0.001 mm peak
IK miss, sole penetration and stance drift at the sampled times. Peak knee
speed was 374.02°/s on the default Harvester at 30 Hz. The measured contact is at landmarks,
not the entire rendered shoe.

## Experimental team handoff

Use a new directory for each attempt. Keep the character and rig slug
stable and increment the version when bytes change. Provide the source
run record and actual rights information. For example, given environment
variables referring to your records, run

```sh
python handoff.py out/Astra.json out/review --character astra-picker-01 \
  --version v001 --source "$RUN_URI" --license "$TERMS" --loop
python ../motion/analyze.py out/review/*-tracks-v001.json
```

The source record should retain the checkout revision, exact input
hashes, permissions, tool versions, graph and model hashes, seed and
receipt where applicable. The bundle includes a body clip, metrics and
a constant-rate Motion take with separate heel and toe masks. Only set
`--loop` for a closed clip including the duplicated endpoint. Do not
use it for unrolled travel. Contact masks inherit the audit's source
labels or floor-height assumptions. Check inferred contacts manually.

Each file has an adjacent [v1 manifest](../contracts/asset.schema.json)
with SHA-256. The manifests deliberately mark all certification checks
untested and stage experiment. The [core gate](../core/gate.py) should
return “Experiment only”. A local audit never grants production approval.
See [independent review](../quality/HANDOFF.md).

## Blender and Rigify

`blender_capture.py` reads an existing generated Basic Human Rigify rig.
Use a disposable copy of a trusted scene. The exporter evaluates each
frame without adding keys or saving the .blend. It restores the scene
time even if a marker is missing. Blender frame-change handlers can
still run. Verify any drivers before using their evaluated motion.

Create a JSON calibration with `floor_m` in world metres plus `left_heel`,
`left_toe`, `right_heel`, `right_toe` as three-number arrays. Use the
actual shoe surface at a flat reference pose. Heel points are local to
DEF-foot.L/R and toe points local to DEF-toe.L/R. Given a measured
world point in Blender units and the evaluated armature object, compute
each array in Blender's Python console using this expression.

```python
list((armature.matrix_world @ armature.pose.bones[bone_name].matrix).inverted() @ world_point)
```

The pose bones use the rig's actual axes. Convert to metres only once
during export. The exporter expects Blender +X anatomical left, +Z up,
−Y forward at neutral. It includes object transforms, scene unit scale
and fractional fps. Use a fresh output file. Apply mirrored scales and
resolve nonuniform animated scale before judging limb lengths.

```sh
blender -b --disable-autoexec study.blend --python-exit-code 1 \
  -P blender_capture.py -- rig shoes.json out/rig.json --first 1 --last 121 --task walk
python audit.py out/rig.json
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P check_rigify.py
```

The final command independently generates a Basic Human rig in a factory
scene. It tests calibration, split forearm endpoints, frame restoration
and a deliberate 100 mm root slide. Blender 4.3.2 measured 100.00002 mm on
21 samples at 30/1.001 fps. Custom DEF naming schemes need an explicit
adapter. Rigify-generated scripts or rigs are not included in this lab.

## Scrub the captures

Generate a self-contained page in a new file after capture. Open the
result in a browser. It does not load remote resources.

```sh
python review.py out/compare.html out/Visitor03.json out/Porter.json out/Harvester.json out/Astra.json
CHROME=/usr/bin/chromium python check_review.py out/compare.html
```

Select a take and move the timeline, click the knee graph or jump to a
review flag. Reverse plays the captured data backward. The separate
capture step evaluates the actual rig backward. Rotate the two views
together to inspect a knee or shoulder. Gold shows the coarse mass
estimate. Feet and knee angles use anatomical left and right. Geometry
is schematic. No rendered clothing or anatomical surface is implied.
The test writes a PNG beside the page and requires Python Playwright.

[Run the build and frame-rate stress matrix](BENCHMARKS.md#stress-the-transfer-across-builds-and-capture-rates).

## Bake a reusable FK guide

Begin with a clip from transfer.py. Use Blender 4.3.x from the command
line. This creates a **new**, body-only Blender file in a factory scene.
It will not overwrite an existing file or load a production scene.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  -P blender_bake.py -- out/shorter.json out/porter-guide.blend
blender -b --disable-autoexec out/porter-guide.blend --python-exit-code 1 \
  -P check_bake.py -- out/shorter.json
```

Select the armature in Blender. Frame 1 is the first input sample.
The pelvis travels in world space. The trunk reaches the shoulder
midpoint and follows the shoulder axis. Two clavicle guides, upper
arms and forearms end at the wrists. Half-pelvis bones connect to
thighs, shins and separate sole markers. The rig has 17 bones and
no other body regions. It is a measurement and transfer guide, with
no mesh, facial controls, fingers or source character materials.

Only the trunk translates. Bone rotations are parent-relative quaternion
keys at the input sample rate. A transported basis avoids arbitrary
roll flips between samples. On a closed clip the baker distributes
residual roll around each longitudinal axis. The landmarks cannot
identify actual muscle or forearm twist. Inspect orientation before
attaching a skin or mapping to character controls. The check evaluates
every stored frame in both directions with a 0.1 mm position limit.
It also checks the closing orientation when all points return within
0.01 mm. Between-key interpolation and deformation weights need separate
review. This exporter uses the Blender 4.3 Action API.

For cadence, signed knee bend, arm phase and swing clearance see
[walking benchmarks](BENCHMARKS.md#distinguish-travel-from-a-working-hold).

## Review moving balance

```sh
python balance.py out/Porter.json
python balance.py out/Porter.json --case-ratio .15 --samples
```

[Hof, Gazendam and Sinke (2005)](https://doi.org/10.1016/j.jbiomech.2004.03.025)
describe an extrapolated centre of mass for an inverted pendulum. The
lab approximates its length with median centre height above the floor.
Add horizontal velocity times `sqrt(height / 9.80665)` to the centre.
Use world travel, a level floor and at least 20 Hz. Velocity uses a
100 ms centred difference with linear sampling and shorter endpoint
windows. Do not differentiate a wrapped gallery reset. Vertical motion
and strong trunk rotation violate the approximation, especially when
picking. Use this to choose frames for inspection.

Measure horizontal distance outside the same padded support hull as
the static screen. The default padding is 40 mm. Set `--radius` in
metres for sensitivity. The time-weighted mean uses trapezoids over
adjacent supported samples. The median summarizes individual samples.
A missing contact gives no margin. In the sample output, positive
fore-aft and lateral margins indicate room inside those projected limits.
Both projections can be positive outside a diagonal hull. Inspect the
full hull distance as well. Moving beyond the current stance routinely
precedes the next foot strike. There is no automatic fall verdict.

For real load data, use each frame's measured load field. The case
scenario is a **hypothesis** for the Porter with no load data. It adds
a fraction of body mass at the wrist midpoint without changing poses.
It cannot infer the actual centre of the case or model compensatory lean.
The captured 120 Hz Porter gives these horizontal distances in mm.

| Case / body mass | Median centre shift | Mean static outside | Mean extrapolated outside |
| --- | ---: | ---: | ---: |
| 0% | 0 | 19.51 | 186.23 |
| 5% | 11.78 | 18.56 | 197.17 |
| 15% | 32.27 | 18.20 | 216.81 |
| 30% | 57.09 | 19.95 | 240.98 |

At 30 Hz the 15% scenario gave 18.31 and 217.12 mm respectively.
The opposite changes from the unloaded readings illustrate why a static
projection alone is insufficient. The long Visitor 03 pause makes its
sample median particularly sensitive to contact timing. Mean static
distance changed from 30.80 to 32.29 mm between 30 and 120 Hz, while
the sample median moved from 13.88 to 46.93 mm. Review travel and holds
separately before changing a rig.
