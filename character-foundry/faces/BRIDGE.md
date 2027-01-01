# Expression rehearsal and rig interface

This is a control-space rehearsal and a transport test. The calibration ruler is a diagnostic object. It has no character identity. No benchmark has been re-rigged in the app. A successful round trip measures numerical fidelity only.

## Queue and check

Install the package as described in README.md. Restart the local worker after updating the package. [The editor rehearsal](workflows/rehearsal.ui.json) exposes a character selector. [Its API graph](workflows/rehearsal.api.json) produces a JSON take in the review node's history. Rehearsal does not load weights.

```sh
python queue_rehearsal.py "$OUT/takes"
# Or author offline
python performance.py "$OUT/local"
python -B -m unittest discover
```

Time is absolute, 60 samples per second, endpoints 0 and 480 included. Interpolate linearly between samples. Resetting or reversing the clock requires no state. Left and right refer to the performer. Each artist-directed take follows rest, welcome, concern, surprise and settle. These are cue labels. There is no inference of an actor's emotional state. The takes vary blink onset, asymmetry, smile, brow and jaw amplitude. They are starting directions, not fits to the actors' maximum excursions.

| Intent | Controls | Review |
|---|---|---|
| AU45 blink and AU5 raise | eyeBlink, eyeWide per side | Stagger by milliseconds. Eyelids slide around the cornea. Confirm gaze remains stable and no eyeball shrinks. |
| AU6 and AU12 | cheekSquint and mouthSmile | Corners start before cheek lift. Preserve the infraorbital fold. Do not inflate the entire cheek. |
| AU1 and AU4 | browInnerUp and browDown | Give the inner and outer regions room to move independently. Check the forehead in profile. |
| AU15 and AU16 | mouthFrown and mouthLowerDown | Maintain lip volume and a readable lower lip. Check the wet line and lip seal. |
| AU26, lip seal, rounded vowel | jawOpen, mouthClose and mouthFunnel | Let the brow lead surprise, then open about a placed hinge. A lip seal, jaw drop and lip part are separate controls. Use an artist corrective for AU25. |
| Quiet release | small jaw modulation, cheekPuff at zero | Check for pinched lips, held cheeks and rigid pauses. The jaw cue is not a lung simulation. |

The generator enforces a modest cheek budget, two bilateral blinks with 2–7 samples above 90% closure per side, bounded per-frame weight change and second difference, nonzero jaw and expression peaks, finite unit ranges, and seam continuity. These are fixture-specific tolerances. Explicitly held cheeks, long blinks and speech need separate tests. Score the actual deformed surface as well as the control stream.

## ComfyUI → Blender → Three.js

Use a disposable Blender background process. Tested in Blender 4.3.2, Node 24.22.1 and Three.js r170, matching the gallery revision. Generate the technical fixture for every take and run the reverse-seek test. Keep npm dependencies outside the source checkout.

```sh
mkdir "$OUT/glbs"
for actor in Sippy Roma Chef-Leo Aline; do
  blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
    -P blender_rehearse.py -- "$OUT/takes/$actor.json" "$OUT/glbs/$actor.glb" --fixture
done
npm install --prefix "$OUT/deps" --ignore-scripts three@0.170.0
node check_bridge.mjs "$OUT/takes" "$OUT/glbs" "$OUT/deps/node_modules/three"
```

The ruler raises one independent point 20 mm per unit of control. Compare the embedded glTF weights and evaluated marker positions to the JSON, and compare direct Three.js binding to the same JSON. The test caught a one-frame start offset when keying from frame one. Starting at frame zero yields an eight-second clip.

For an approved morph asset in Blender, replace the factory startup scene with a trusted disposable copy and specify the mesh names. Keep unneeded objects out of the export. Supply aliases only for actual target names, e.g. a JSON object mapping jawOpen to JawDrop. The script does not create anatomical keys on production assets. Use relative keys with no existing animation or drivers. Do not bind a joint and a morph that both drop the mandible.

```sh
blender -b --disable-autoexec character-copy.blend --python-exit-code 1 \
  -P blender_rehearse.py -- "$OUT/takes/Roma.json" "$OUT/roma-study.glb" --mesh Face Lips
```

Isolate a copy of the rig with independent morph weights, including all required targets. In a preview tool import bindFace from three.mjs, bind once, call seek(seconds), then restore() on release. For example:

```js
import {bindFace} from './three.mjs'
const player = bindFace(previewRoot, approvedTake)
player.seek(5.5)
player.seek(1.2)
player.restore()
```

Disable competing animation tracks on the preview mesh. A missing target is a binding failure, not permission to approximate with head or neck scaling. The adapter assumes the authored neutral is the initial weight and uses the available range toward one. Inspect inverted normals, inner-lip collisions, jaw width, cheek motion, eye closure, and transitions on every mapped character. Do not treat the generic ruler as proof that a particular face can perform the take.

## Offline performance on existing cast geometry

```sh
python capture.py http://127.0.0.1:8291 "$OUT/study" --takes "$OUT/takes"
python check_take.py "$OUT/study"
```

Use the capture environment from README.md. The optional `--stride 30` records fewer images while retaining every 60 Hz measurement. The default stride of four records 121 frames per actor. Store each attempt separately.

The preview builds independent instances using the gallery's own imports. It holds the body and camera still to isolate expression, restores Hero controller transforms before posing, and invokes the existing Hero faceCue and campus expression interfaces. It writes no production files. The facial controls are many-to-one. Both eyes close together on these rigs. The Hero smile and round-vowel targets include jaw motion. The campus rig accepts a mouth opening in centimetres through its breath input, plus purse, attention and smile. The preview collapses laterality and cannot produce all 18 actions independently. These artistic mappings are inspector controls, not a replacement for a rig or an actor-approved take.

The check measures width between fixed jaw and cheek vertices, forward cheek displacement along the camera axis, central mouth-lining travel, corner span and exact replay of rendered PNGs on the same device. The measurements depend on the bind-marker choices. They do not measure tissue volume or bite force. The Sippy lash-margin and campus lid gaps use mesh points. Roma has a separate closed-eye surface, so the check uses her underlying aperture scale. Thresholds apply only to this rehearsal. More than 3.5% cheek widening, 4.5% jaw-width drift, 3 mm cheek advance, a lip step above 1 mm per tick, or a lip second difference above 0.22 mm per tick squared triggers review. The checker also holds rigid corners, fewer or more than two closures, missing reverse samples, or a loop seam. Never relax the gate to approve a take. Change the acting or investigate the instrument.

In the first Sippy preview, applying the full round-vowel target produced a 1.385 mm lip step. Lowering the Hero smile and vowel gain brought it to 0.840 mm. The four calibrated previews returned to the same first-frame pixels. This test does not establish correct speech timing or an absence of intraoral collisions.

### Debug identity drift at eyelid closure

Run the following after the full default-stride rehearsal. Use the same renderer, resolution, versions and files.

```sh
python stability.py "$OUT/study" "$OUT/face.task"
python capture.py http://127.0.0.1:8291 "$OUT/anchors" --takes "$OUT/takes" --markers "$OUT/study" --stride 30
python check_take.py "$OUT/anchors"
python compare_surface.py "$OUT/study" "$OUT/anchors"
```

The first pass aligns six eye-corner and bridge points to the initial image using translation, positive scale and rotation. It checks 14 *different* central-face points and reports the largest residual as a percentage of the initial projected iris separation. It is a stability check within a take, not a cross-character match. A hold is appropriate if the reference is missing. A closed eye can disturb the anchor fit even when the nose has barely moved.

The second pass casts rays from the reference pixels onto the posed skin and stores triangle indices and barycentric weights in memory. Those fixed surface points are evaluated through all 481 ticks. Their displacements use the locked camera, with no per-frame image alignment. The comparison requires matching image pixels at shared sample times. Verify apparent drift above 3% manually even if the skin is stable. A missing detection also warrants review. The detector can project an anatomical label on a different part of the face. Neither method guarantees that label is correct.

In the local four-person study, all 484 images returned face estimates. The worst apparent shifts on Sippy and Roma were 5.13% and 7.44% during closure. The corresponding projected surface shifts at those instants were both under 0.001%. Across the 14 tested skin anchors and all four characters, the largest displacement was 0.443% or less. Retain the warnings. Avoid refitting a character's nose or jaw to compensate for the detector. All 36 shared camera samples matched on replay.

## Experiment handoff

Use the same reviewed revision throughout. Create a new run directory outside Git and keep it for independent reproduction. Start a local worker as described in README.md. Set MODEL to the pinned Face Landmarker task. Run from the faces directory.

```sh
RUN=$(mktemp -d)
URL=http://127.0.0.1:8291
python queue_rehearsal.py "$RUN/takes"
python capture.py "$URL" "$RUN/poses" --takes "$RUN/takes"
python check_take.py "$RUN/poses"
python stability.py "$RUN/poses" "$MODEL"
python capture.py "$URL" "$RUN/tracked" --takes "$RUN/takes" --stride 30 --markers "$RUN/poses"
python compare_surface.py "$RUN/poses" "$RUN/tracked"
```

Record the actual environment in $RUN/provenance.json. Both repository and comfyui must be full Git revisions. The other fields are nonempty strings. Record input permissions accurately including any restrictions.

```json
{
  "repository": "<Sip-Stack commit used for the capture>",
  "comfyui": "<worker source commit>",
  "chromium": "<browser version>",
  "three": "<renderer revision>",
  "python": "<interpreter version>",
  "mediapipe": "<detector package version>",
  "torch": "<worker torch version>",
  "input_permissions": "<who supplied the inputs, permitted use and outstanding clearances>"
}
```

```sh
python handoff.py "$RUN" "$RUN/delivery" v001 "$RUN/provenance.json"
for m in "$RUN"/delivery/*.manifest.json; do python ../core/gate.py "$m"; done
```

Expect **Experiment only** for each gate invocation. A different failure or acceptance needs investigation. Use a new version and directory for changed bytes. Each submitted asset is a control JSON file with an adjacent v1 manifest. Its source points to a content-addressed evidence record. The script verifies the actual control bytes and reconstructed API graph against the receipt, recalculates metrics from local capture logs and compares shared renders. It cannot authenticate the operator, worker, model execution or supplied provenance. Keep the full run and reproduction instructions alongside the delivery. Never upgrade a status solely from bench results. The rights, physical-device, expression and identity decisions remain open.

## Eye and jaw detail

```sh
python capture.py "$URL" "$RUN/detail" --takes "$RUN/takes" --detail
python blink.py "$RUN/poses" "$RUN/detail" > "$RUN/blinks.json"
```

This second camera pass records both blink windows at 60 Hz and checks one exact reverse seek per window. Compare the 768 × 288 eye crops with the corresponding held-camera trace. The measurements come from the trace. A frame file alone cannot prove contact. Contact means under 8% of the local open span. Count the steps from 90% to contact, consecutive samples in contact, then steps back to 90%. The limits apply only to the two intended bilateral blinks. Recheck any bounce, one-sided closure, fastest step above 42% of open span or reopening faster than closing. Roma’s aperture scale is a proxy. In particular inspect her first reopening at ticks 70–72 for overlap between the separate crescent and opening eye, even if timing passes.

Use the five cue stills at 0°, 55° and 90° to inspect the chin and the junctions between lips, teeth and facial shell. Check whether an open mouth is accompanied by a downward jaw arc. Compare each actor only to their own rest pose. Check profile clearance visually, including moustache and hair occlusion. A width check cannot prove that the jaw rotates correctly.

## Roma’s reopening study

```sh
python capture.py "$URL" "$RUN/pair" --takes "$RUN/takes" --detail --lid-pair
python lash.py "$RUN/pair" > "$RUN/lash.json"
```

The opt-in pair builds two disposable copies of Roma from one take. The first uses her authored controls. The second brings the existing curved closed lash onto the upper contour, delays eye recession and hides the remaining thin eye strip at contact. It never changes the face shell, gaze target or original runtime. This is a specific fitting for Roma’s current socket and lash geometry. Refit if buildEye changes. The channel trace alone did not catch the two visible edges.

The 768 × 288 front crop fixes exposure and pose. In each eye take the median first dark row over 88 central columns. A single blink should follow one downward motion and one return. For each possible turning frame measure the largest step in the wrong direction before or after it, then report the smallest such error. This conservative pixel metric cannot distinguish pupil from lash or diagnose actual lid collision. Review the fitted edges and the oblique stills. The front metric does not certify profile views or every intermediate pose.

In the initial run the worst wrong-way step across the four eye tracks fell from 8 px to 0.5 px, with identical open endpoints. Keep this fitting in the study until an artist accepts the lower closed line and the transitions at both corners. The eye visibility threshold and changing depth still need subframe testing on a live rig.

## Chin path and lip separation

On a new rehearsal capture run `python jaw.py "$RUN/poses"`. The two rig families number the upper and lower opening edges in opposite order. Project their signed difference along the initial eye-based up axis to catch crossing that a plain distance misses. Record one central skin vertex about 0.30 eye spans below the lower lip, its bind coordinates and its displacement in the fixed view basis. Review the chosen point against profile stills if the topology changes.

Measure opening from tick 300 to peak gap during the directed surprise through tick 414. Positive chin drop means down, positive retreat means away from the camera. Limits detect a missing performance, frozen chin or reversed lips on these takes only. A chin surface point includes soft tissue. This cannot recover skeletal hinge position or prove mouth closure. A near-perfect correlation is expected when one shape driver controls both aperture and jaw. It does not prove an independent lip seal. Check the minimum gap separately and request a dedicated closure test for speech.

## Separate bilabial contact fixture

```sh
python seal.py "$URL" "$RUN/contact"
python check_seal.py "$RUN/contact"
```

This one-second silent test uses the focus mouth target on each Hero, independently from the eight-second performance. It asks whether the lip margins can make an /m/ contact. For each disposable actor the source and corrective use the same skin weights at every tick. The extra oral shape moves the lower inner edge 60% of the way up and the upper edge 40% down to a common three-dimensional point per column. The outer lip borders stay fixed. The shallow cavity and tooth **display strips** collapse behind the seal. A local material term darkens the contact crease. These are stage-specific oral patches, not a solution for articulated teeth or tongue geometry. Do not export the degenerate interior triangles as production topology.

Compare all 33 Sippy or 35 Roma columns at 60 Hz. Check signed vertical crossing, 3D separation through ticks 24–36 inclusive, maximum per-frame change, symmetric return and identical neutral images. Sample every 31st face vertex to catch accidental changes to the underlying shell. Inspect the front sequence and 55° and 85° stills for a fused lip, exposed teeth or corner clipping. Reverse seeks redraw four study frames per character. The default gallery, rehearsal and production blendshape sets are unchanged.

On the test rigs the largest contact separation fell from 3.245 mm and 0.956 mm respectively to zero at sampled margins. The fastest vertical step increased to 0.454 and 0.173 mm per tick, below this one-second fixture's 0.55 mm limit. This demonstrates contact in isolation. The motion still needs transitions into vowels, lip release under speech and independent art review. A relaxed smile need not seal.

## Check the exterior contact shape in Blender and Three.js

These commands transfer the actual two lip patches from each disposable Hero. They use the same Blender and Three.js versions and dependencies as the control ruler.

```sh
python seal.py "$URL" "$RUN/exterior" --exterior
python check_seal.py "$RUN/exterior"
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  -P blender_contact.py -- "$RUN/exterior"
node check_contact.mjs "$RUN/exterior" "$OUT/deps/node_modules/three"
```

The exporter maps Y-up coordinates to Blender Z-up in metres. A throwaway UV encodes vertex correspondence through mesh reindexing. The loader seeks backward through every sample and compares every decoded position to the source interpolation. It independently checks all opposing edge pairs at the hold. Both tolerances are 0.001 mm. Keep the geometry and GLB private. No face shell, teeth, texture, production UV or other body parts are exported. This is a geometric transport test, not an installable mouth.
