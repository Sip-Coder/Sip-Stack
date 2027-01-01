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
