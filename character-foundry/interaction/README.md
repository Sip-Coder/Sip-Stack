# Character interaction lab

Offline validation only. The production renderer and Original do not import this directory.
From here run `node --test` with Node 22 or newer. No package install is required for the core.

## Run all six scenarios

From this directory use Node 22+, Python 3.10+, Python Playwright and its
Chromium browser. Set `CHROME` to an installed Chromium executable when
needed. Install the pinned **offline only** packages in the ignored directory.

```sh
npm install --prefix .bench --ignore-scripts --no-audit --no-fund --save-exact three@0.170.0 three-mesh-bvh@0.8.3 @dimforge/rapier3d-compat@0.19.3
python validate.py --stills --experiments
```

The command starts its own loopback servers. It runs unit tests, fresh
captures, the BVH comparison, mutation controls, the measured screen and
a desktop/mobile review check. Optional `--stills` adds 14 labeled images.
Optional `--experiments` adds timing data and separate candidate results.
Only experiments need Rapier. Use `--reuse` with the same options to recheck
saved evidence. Stale or missing inputs fail verification.

| Exit | Meaning |
|---|---|
| 0 | All measured baseline conditions passed |
| 1 | At least one physical interaction was rejected |
| 2 | Incomplete validation or a tooling failure |

Open `.bench/review.html` or inspect `.bench/interaction-review.zip`.
The zip contains the standalone page, traces, receipts, test outputs,
diagnostics, optional experiments and a SHA-256 manifest. Extract it
into an empty `.bench` at the matching code revision to recheck. Keep
the archive itself elsewhere when running the command again. Results
for Uni and Sip Academy are combined only if both editions pass.
The report retains their individual measurements.

On docs tree `43ba4be5d151`, expect exit **1**. Porter, spoon and vat pass.
Picker, tasting host and apple fail. A passing candidate never overrides
a baseline rejection. See below for the scope of each observation.

## Trace contract

Use metres, seconds and one shared coordinate frame per trace. Inspect world matrices after posing.
Convert skin vertices into the prop frame before measuring them. Positive gaps mean daylight,
negative gaps mean penetration. The closest point on each individual pad matters. A global
minimum across the whole hand would let one touching finger hide four floating ones.

1. Name affordances on the asset, e.g. a handle between two stops, a stem or a support plane.
   Assign each a signed gap interval in `limits`. Distinguish physical radii from socket residuals.
2. Define `states` with required observations, support contacts, optional arm names and explicit
   successor names. A self-loop is implicit. Set start, end, maximum sample interval and maximum
   translation speed. For a handoff require both giver and receiver in an overlap state.
3. Pass `audit(spec, frames)` chronological samples with `t, state, id, visible, position, gaps`.
   Use stable object identities, not a newly assigned label each frame. For each required arm,
   provide `arms[name] = {root, wrist, upper, fore}` in the same space. A flight phase requires
   launch velocity on the last supported frame and checks gravity through the first landing
   sample. Split at the impact instant. Do not apply free flight to an attached tool.
4. Reject malformed input (exceptions), any failure, incomplete motion or missing data.
   Inspect the first failure per reason and the times of minimum and maximum gap. Run
   independent mesh, motion and reverse-seek checks before approving a replacement.

See [the executable handoff and drop examples](audit.test.mjs). `geometry.mjs` includes
capsule and capped-cylinder distances, an apple profile, oriented boxes, box pairs,
a two-link reach bound and a ballistic rim-plane query. The scalar box kernels assume
prevalidated finite inputs and positive half-extents. A negative reach residual only
rules out length violations. It does not establish joint feasibility, friction or balance.

## Capture and reject

Install Python Playwright and Chromium in your development environment. Set CHROME
to a system Chromium executable if needed. The Python script serves docs on an ephemeral
loopback port and injects only the named offline modules in a fresh page per scene.

```sh
python capture.py picker
node check.mjs picker
```

The checker exits 1 for rejected scenes. This is independent of the unit tests of
the checker itself. On b434cb8, the picker is **rejected** under a strict free-drop
and inventory-continuity policy. The 531 samples and reverse seeks agree. Stem
residual stays below 0.001 mm through 2.65 s. Minimum wall and bunch clearances
are 6.16 and 7.79 mm. But at 2.66 s the other bunch slot moves 848 mm from the
lug to the vine. The loop replenishes stock without an exit path. The released
bunch eases through 12.22 mm over 90 ms. If unsupported from rest at 2.65 s,
it would hit in about 50 ms. The measured center deviates 5.14 mm from free fall
at 2.70 s. Confirm whether the fingers guide the stem before changing the drop.
The check matches the two slots across the loop. It cannot infer persistent
identity from vertex colors alone.

## Optional Rapier comparison

```sh
npm install --prefix .bench --ignore-scripts --no-audit --no-fund --save-exact @dimforge/rapier3d-compat@0.19.3
node benchmark.mjs
```

Reproduces the [picker experiment](../../characters-review/realism-review/README.md)
on current geometry. Only the benchmark imports Rapier. Shapes and transforms
are prebuilt. Each timed pass repeats the same 531 pairs 20 times, alternates
engine order and checks counts. Four warmup passes precede 15 timed passes.
Times below are median / worst pass in ns per pair on one Xeon Platinum 8573C
cloud instance, Node v24.22.1. These are direct CPU shape calls including JS/WASM
boundary costs. They exclude mesh extraction, broad phase, dynamics and rendering.

| Workload | Contacts | Analytical | Rapier | Disagreements |
|---|---:|---:|---:|---:|
| Actual picker AABBs | 0 / 531 | 76 / 421 | 7,578 / 14,141 | 0 |
| Synthetic rotating handle vs sphere | 152 / 531 | 1,727 / 2,740 | 5,626 / 10,095 | 0 |

Both methods also identified 531 deliberately overlapped picker pairs. Axis-aligned
broad-phase boxes alone produced 266 false positives on the rotating control.
Rapier's compatibility module measured 2,238,719 bytes on disk and took 276 ms
to import and initialize in this run. Keep the analytical checks for these shapes.
The controlled handle does not measure production hand penetration. A dynamics
solver is useful when the outcome of contact is unknown, not for replaying this
fixed animation. Repeat measurements on target devices before shipping anything.

## Carried loads and rigid grips

Run `python capture.py campus porter` and `node check.mjs campus porter`.
Contacts use each model's authoring metres. For Village the stage scale cancels
when transforming skinned vertices into handle space. The camera-centered gait
unfolds its route. Reconstruct its two legs before checking for a return.
Do not feed decreasing times to the stateful walking solver.

| Asset | Affordance and visibility check | Observed baseline |
|---|---|---|
| Village Porter | Ten finger patches inside the finite spans of two handle cylinders. Require crate boards and both handles drawn, the 8.4 kg dynamics input every frame and the case midpoint between the supports. | 1,081 poses at 30 Hz over 36 s including both stops. Pad compression 0.402–0.826 mm. |
| Pia | Five distal pads against the apple profile. Check that the same object stays visible and moves through an inspection. | 396 poses per edition at 60 Hz. Largest gap 0.261 mm rounded up. |
| Chef Leo | Five digits in the straight 30 mm diameter region of the beech handle. Require the spoon cup, movement and rotation. | 415 poses per edition at 60 Hz. Largest gap 0.259 mm. |

Campus traces include Uni and Sip Academy, then repeat the samples in reverse.
The grip checks supplement the mesh-specific tests in tools. They measure the
nearest vertex on each patch. They cannot prove clearance between vertices.
The Porter test verifies the authored load signal and lateral bracketing under
a centered-load assumption. It does not weigh individual bottles or solve torques.
Visibility checks cover scene graph and draw ranges, not occlusion or fragment discard.

## Tasting service and vat work

`python capture.py host vat` samples the Winery tasting host (shots-1) and the
Village cellar worker. `node check.mjs host vat` emits one JSON object per scene,
including failures and times. Running both commands without names covers all six
scenarios (campus contains two). Do not reuse captures after changing the checkout.

**Winery** — At 60 Hz over 821 poses, both the bottle and glass move through
held, simultaneous support, parked and pickup phases. The counter alone is
16 mm below the bases. Five downward rays per base also test horizontal tray
triangles. The radial thumb check passes. The glass pinky moves beyond 1.5 mm
at 7.517 and 7.533 s while the thumb remains engaged. This is an advisory on
release. Test the device's actual mesh if substituting a different glass.

The stream anchor stays within 0.006 mm of its initial bottle-local socket.
All 146 active samples point downhill. Minimum projected clearance to the
outer rim is 25.50 mm. The measured stream reaches the splash plane on 121
frames from 0.9 to 2.9 s. **Rejected** on two independent cues. Splash height
rises by over 40 micrometres without contact on 17 frames starting at 0.767 s.
At 8.75 s the wine disk starts shrinking while the glass is parked, with no
observed consumer or drain. These are animation signals, not measured volume.
The test uses the existing vertical stream convention and a level receiver.
It cannot detect a stream hidden by opaque scenery.

**Cellar** — Two 3.85 s strokes at 60 Hz give 463 poses. Each palm is checked
in shaft space and nine separate tooth strips exclude the slots. Check the
deformed surface, fragment intrusion and recovery after withdrawal. Both
presses reach 85 mm depth, with 850 surface samples each. Tests pass under
0.5 mm contact and fragment tolerances. Palm socket fit is not a pad-pressure
measurement. See tools/check-upgrade-village-vat.py for independent heel,
body transfer, recoil and lag checks.

## What-if trials

Read [the research notes](RESEARCH.md) before choosing a solver. Run
`node trials.mjs` after capturing picker and host on this revision.
This prints measurements only. It cannot approve a replacement.

- **Grip fitting.** `fitGrip` solves a bounded, fixed-orientation translation
  for candidate pad sites. A low weighted mean error never excuses a missed
  individual pad. `fitArm` solves an arm triangle with a supplied elbow pole
  and optional bend limits in radians. The live picker uses its observed elbow
  as the pole. Reconstructing it from the observed shoulder, wrist and fixed
  lengths agrees within 0.001 mm. This is a consistency check, not proof
  of a biologically correct range or obstacle-free motion.
- **Picker.** On a deep copy, replace only the first 90 ms of post-release
  vertical translation with an unpowered drop and an inelastic landing.
  At 100 Hz the first supported frame moves from 2.74 to 2.70 s. The
  inventory jump still rejects the trial. The original wall observation
  is not a recomputed triangle test of the replacement. Re-render the
  candidate, recheck finger contact and model an explicit removal or
  finite-stock end before proposing any runtime change.
- **Wine.** Emit a vertical parcel at each active frame with zero initial
  velocity. Weight it by squared stream scale times elapsed time. Intersect
  the moving rim and splash planes separately under 9.81 m/s², interpolating
  between adjacent receiver samples. This prototype predicts first impact
  at 0.841 s and last at 3.230 s. No parcels miss the rim. The sum of source,
  in-flight, spilled and received fractions stays within 2e-15 of one for
  this capture. The last parcel arrives after the source stops. The receiving
  plane is observed, not recomputed from a solved vessel volume. Do not fit
  this model to viscous fluids or an inclined glass without new validation.

## Evidence identity

Use a clean, tracked docs checkout for capture. Each trace gets a sibling
`.receipt.json` with the Git revision, docs tree ID, Chromium version and
SHA-256 hashes of the raw bytes and probe inputs. The checker, benchmark and
trials refuse stale inputs. Recapture after a production or probe change.
Foundry-only commits can reuse observations on the same docs tree. These
hashes detect accidental mixing and corruption. They do not authenticate a sender.

## Frame review

After capturing all scenes, run `node report.mjs` to build the standalone
`.bench/review.html`. Optional `python stills.py` **before** that command adds
14 matched studio stills. Use the same Chromium setup as for capture. The
render step is slower on software WebGL. Use `python check-review.py` to
exercise both layouts with Playwright and check the issue jumps against
their measured times.

Open the generated file offline. Choose a trace, metric and frame. Red lines
mark the first observation of each failure type. The black cursor follows the
slider, arrow keys and frame selections. Values are signed and the scale runs
from the displayed minimum to maximum. Images stay at their labeled times.
Campus stills show Uni. The two Academy traces have independent measurements.
A successful page build is independent of whether an interaction passes.
Run `node check.mjs` for the rejection status.

## Triangle confirmation for campus grips

The analytical proxy can certify a gap to the wrong surface. For a release
decision on apple or spoon, run the optional triangle pass after capture.
The package lives under the ignored scratch directory. The probe uses the
page's Three.js r170 and loads the BVH module only inside Playwright.

```sh
npm install --prefix .bench --ignore-scripts --no-audit --no-fund --save-exact three@0.170.0 three-mesh-bvh@0.8.3
python mesh.py
node check.mjs --mesh campus
node report.mjs --mesh
```

The third command currently exits 1. Use `node check.mjs --mesh` for the full
suite. Plain `node check.mjs` still runs the analytical screen. The report
labels which surface it displays. Never sign off a failed shell by rerunning
only the screen.

Build one BVH for each rigid prop in its local frame after updating the
peel's child transform. Reuse it for every forward and reverse sample.
Measure closest triangle distance for each skinned pad vertex, using two
independent parity rays for sign. Disagreement stops the capture. This
requires a closed shell and does not cover thin open surfaces. Verify the
closest distance between entire pad triangles and the shell at frames
0, 120, 229 and 267 as a separate unsigned check. Exclude triangles crossing
pad boundaries. A zero distance indicates contact or intersection, without
a penetration depth.

Apply the existing pad bounds unchanged. For all five patches in tolerance,
average the near-surface vertices per pad. Project each centre onto the
plane normal to the tool axis. Require the thumb and mean finger direction
to occupy opposing hemispheres. Report nearest-point reversals separately.
This test assumes the measured wrap grasp and a vertical local Y axis.
It cannot establish force closure. The nearest vertex can change without
slipping, so its shift alone is unsuitable as a rejection threshold.

On the baseline docs tree `43ba4be5d151`, both campuses reproduce these results.

- The apple proxy predicts about 0.26 mm clearance. Actual peel distances at
  the index, pinky and thumb are about 0.379, 1.187 and 0.465 mm. All three
  miss the 0.32 mm limit in all 396 samples. Whole triangles confirm about
  0.379, 1.187 and 0.346 mm at the four inspected poses. Correct the fingers
  individually. Moving the whole hand risks worsening the middle finger's
  existing 0.029 mm compression.
- All five spoon patches meet their limits across 415 frames. The single
  nearest vertex suggests failed opposition in 31 frames. Patch opposition
  stays negative throughout, with a worst cosine of about −0.563.

On this CPU in headless Chromium the instrumented pass averaged 21–28 µs
per tested peel vertex and 8–9 µs per spoon vertex, including transform,
closest distance, two rays, contact accumulation and four face spot checks
amortized over both directions. This is offline work. The Rapier box
microbenchmark performs a different query and is not a speed comparison
with these measurements.

## Bounded apple fit on copies

Run `python mesh.py --fit` and then `node check-fit.mjs`. The ordinary
`node check.mjs --mesh` still evaluates the unmodified poses. The candidate
keeps the wrist, palm, first two finger rings and prop fixed. Project the
first unsupported pad vertex of minimum gap towards its closest peel
triangle, targeting 0.20 mm clearance. Limit each shift to 1.25 mm.
Blend the displacement into the digit over six rings. Reuse the resulting
prop-space offset at every pose without accumulating it.

In both editions the index, pinky and thumb shifts were 0.179, 0.987 and
0.265 mm. The other two digits needed no change. Across 396 frames each
way, the 482 affected triangles did not intersect the peel. Maximum edge
length change was 2.52% for edges longer than 0.1 mm. The trial screen uses
a provisional 5% strain ceiling and rejects short edges opening by more
than 0.01 mm. These are engineering bounds for the experiment.
A passing trial still needs a rig-level implementation, release and
regrasp tests, hand self-collision checks and visual review of skin and
nail deformation. No geometry is returned to the renderer.

## Between-frame collision

`sweep(a,b,c,d)` accepts two boxes at the beginning of a step and the
corresponding two boxes at the end. Each box is an array of three centre
coordinates followed by three half extents. The function intersects the
six linear face inequalities over time. It returns null or normalized
entry and exit fractions and a flag distinguishing overlap from tangency.
It is exact for linearly interpolated axis-aligned faces. Subdivide
rotations and curved paths or provide conservative envelopes.

The picker has 529 clear interpolated intervals. One interval ending at
2.66 s remains unresolved and rejected for discontinuous inventory. The
check skips teleports rather than drawing a fictitious sweep across them.
For validation, the benchmark adds 531 synthetic tool/support casts with
constant extents, both bodies translating and all endpoints clear. The
analytical query and Rapier 0.19.3 both found 266 crossings. An example
run on the same Xeon measured 271 ns and 9,300 ns per cast respectively.
Maximum impact-time difference was below 0.000001 of a step. These casts
measure a controlled workload, separate from the observed picker.
