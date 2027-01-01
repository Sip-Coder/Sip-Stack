# Hand foundry

Run these commands from `character-foundry/hands` with Python 3.10 or later. The core has no external dependencies. It writes local studies only. Never replace a character or the Original mesh with a generated image.

## Pose and contact gate

```sh
python -m unittest -v
python poses.py output/frames
python validate.py output/frames/*.json
printf '%s\n' '{"shape":"cylinder","axis":[1,0,0],"length":128,"radius":2,"center":[0,27,36]}' > output/stem.json
python fit.py glass output/stem.json > output/thin-stem.json
python validate.py output/thin-stem.json
```

These 14 original studies are starting poses for both sides. They are generic adult-sized proxies, not actor measurements or MANO exports. Use the measured local scale of the target character. Each frame is a JSON object in millimetres. +Y points toward the knuckles, +Z toward the palm surface. The right thumb socket is on +X, the left on −X. Reflect X for the opposite side. A prop must be in this same frame. In a shot transform both hand and prop from the same animation sample.

* `wrist` and `forearm_end` are independently measured joint centres. The palm supplies sockets, neutral tangents, an inward normal, thumb opposition and surface samples. Do not infer sockets from the measured digit roots when auditing a rig.
* Each of five named chains has three links with ordered joint labels, start and end centres, and two positive radii. Thumb CMC–MCP–IP includes the mobile metacarpal. Never add a thumb DIP. The other links start at MCP–PIP–DIP. Use the little and ring metacarpals to cup the palm.
* `constraints.json` defines studio rejection limits for this scale, not medical standards. Signed bend uses the local flexion plane. Side bend, joint gaps, wrist gaps, unit errors, absent digits and extra links reject a frame. JSON metrics use degrees and millimetres.
* `object` is a sphere or finite solid cylinder. Negative signed margin means intrusion. Required distal pads must reach within 1.5 mm. The validator samples tapered links every 0.5 mm or less and checks palm surface samples. Intrusion over 1.5 mm rejects the frame. For a stem or handle use its local solid section. Never treat the entire hollow bowl as solid.
* Optional `skin` has evaluated `vertices` and polygon index lists in `faces`. Supply one welded human skin patch, without nails, accessories or separate garment geometry. This adds disconnected-island and vertex penetration tests. Triangle interiors, self-collision, pad pressure, temporal sliding and visual seams still need review. A pass without skin is a proxy pass only.
* `fit.py` adjusts a nearby target with bounded joint-space search, penalizing penetration and departure from the authored shape. It does not rescale bones or move the prop. Failed fits exit nonzero. Adjust the wrist target or seed pose before retrying.

## Mechanical exception

Hummin has five **mechanical** assemblies with two hinge IDs each. Never run the human fitting, remeshing, anatomical limits or human image generation on this character. `python mechanical.py record.json` checks both `handL` and `handR` lists on a `{"kind":"hummin","units":"mm"}` record. Each material plate has a zero-based `finger`, `joint`, `rest_span` and at least two `samples` of endpoint pairs. The inventory must cover ten hinges per side. Plate span change above 0.05 mm fails. Hinge travel and chassis clearance require the live rig check in `../../tools/check-upgrade-hummin.py`.

## Capture the live benchmarks

Use the repository's Playwright environment and Pillow. From this directory run `python -m http.server 8383 --bind 127.0.0.1 --directory ../../docs` and in another terminal run

```sh
CHROME=/usr/bin/chromium python capture.py http://127.0.0.1:8383 output/benchmark
python check_capture.py output/benchmark
python mechanical.py output/benchmark/plates.json
```

Use a trusted local checkout. The script opens a disposable browser context. It reads the upgraded poses, leaves source files untouched and writes 70 PNGs plus two JSON records. Use a fresh output folder per time sample. The cameras follow the local wrist and digit bases. Dorsal, palm and lateral are orthographic. Underside looks obliquely along the wrist. Perspective uses a 28° lens angle. The camera clips unrelated foreground anatomy. The static counter and tray are omitted in the host study. Only Hummin's right glove is shown, while both assemblies are measured. Mechanical images intentionally have no human mask.

| Subject | Default time | What to inspect |
|---|---|---|
| Pia, Uni 6 | 2.24 s | Apple occlusion, little finger web, thumb pad and rounded contact arc |
| Chef Leo, Uni 0 | 4.4 s | Thin spoon shaft, opposing thumb, fingertip return, wrist transition |
| Winery host, Equip 1 | 2 s | Light stem hold versus load-bearing bottle hand, finger separation and palm cup |
| Hummin, Heroes | 0.55 s | Rigid plates on independent hinges, clearances and palm insert |

Use `--pia`, `--leo`, `--host` or `--hummin` in seconds to sample additional poses. The default gates assume a **held** grip. A release should fail a held-grip check. Never move a prop to pass a test. For temporal checks run the existing campus-resting, tool-palms, equip-touch and hummin scripts under `../../tools/check-upgrade-*.py` against the same server.

The RGB, depth and white-on-black visible-hand masks share projection and framing. The depth pass is relative and near-white, with black background. Do not use it to estimate metric clearance. Occluding props remain outside the masks. Check masks near webs, wrist edges and thin glass before use. A hand disappearing behind an opaque prop is expected in some views.

The signed measurements are in prop-local millimetres. Pia uses the analytic peel profile, Leo the turned handle radius and the host the production stem and bottle contact cylinders (4 and 37.8 mm). These are vertex-to-proxy checks, not exact triangle intersection. Reports order digits from index to little, then thumb. Pia and Leo require five distal contacts and a connected indexed hand. The host uses the closest point on each digit and requires the thumb plus two fingers. Review remaining gaps individually. The Hummin record samples two endpoints on each material plate across the controller sequence.

## ComfyUI hand-only studies

[Compatibility and rights review](SOURCES.md) covers tested versions, research-only dependencies, datasets and the model-family boundary. Keep ComfyUI and optional MediaPipe in separate environments. Neither is needed for the core geometry tests.

1. Start a trusted local ComfyUI instance. The tested command from its installation was `python main.py --cpu --listen 127.0.0.1 --port 8189 --disable-all-custom-nodes --disable-auto-launch`. Set the shell variable `COMFY` to the installation directory. Use a clean input folder or a unique `--take`.
2. Run the benchmark capture above with a square resolution divisible by 8. Inspect RGB, relative depth and white hand masks. Reject occluders painted white, cropped fingers or a bad grip before any synthesis.
3. Run the model-free proof first. It replaces the visible hand interior with depth so registration errors stand out. The companion API prompt is saved alongside the output.

```sh
python comfy.py output/benchmark pia dorsal --input "$COMFY/input" --port 8189 --queue
```

4. For production use, review the model rights first. Place an SD 1.5 checkpoint in `models/checkpoints` and its matching SD 1.5 depth ControlNet in `models/controlnet`. Record source, revision, hashes, license and reviewer for both in your job record. The script neither downloads models nor verifies their family from names. Use their actual ComfyUI names. To reproduce the local research setup, [check both file hashes](SOURCES.md#reproducing-the-local-depth-experiment) before starting.

```sh
python comfy.py output/benchmark leo perspective --input "$COMFY/input" --port 8189 \
  --checkpoint "$SD15_CHECKPOINT" --depth "$SD15_DEPTH" --seed 307 --take spoon01
```

This stages the inputs and exports the prompt. Add `--queue` to execute locally. Choose `pia`, `leo`, `host-glass` or `host-bottle`. The stock-node [proof](workflows/proof.api.json) and [study](workflows/study.api.json) files are ComfyUI **API** prompts for the Pia example, not canvas serializations. The study file contains placeholders. Generate a prompt with the CLI instead of sending the placeholders. The default study uses VAE encoding, a one-pixel inward mask, depth conditioning, 24 Euler steps, CFG 5 and 0.32 denoise. Both noise and final compositing are masked. The output check rejects an unchanged edit or changes above one RGB code value on fully black mask pixels.

For a controlled repeat, keep the camera, seed and model pair fixed. Use another take label and vary only the study strength, for example `--take spoon02 --denoise 0.15`. Review small nails, the base of the thumb and skin color against the original. Lower denoise still involves a VAE round trip and may blur details.

Use multiple camera views with the same seed for comparison. They are independent images and do not guarantee multi-view consistency. Do not apply generated textures, replace faces or publish these studies automatically. Compare against the source prop silhouette, checks and contact evidence. Repair the 3D rig before accepting a new binding. Hummin is blocked from this path.

### Optional landmark overlay

Install MediaPipe and Pillow in their own environment and supply a reviewed task file locally. Run `python landmarks.py output/benchmark /path/to/hand_landmarker.task`. The overlays and `landmarks/detections.json` include candidates and explicit manual-review statuses. They do not modify masks, change grips or override rejection. A missed detection behind the apple is not a missing-digit diagnosis.

New captures include projected terminal ring centres for all five digits. The overlay marks these in cyan and detector joints in white. The JSON lists image-space differences in pixels, including hidden digits. Any difference above 5% of the image width sends that view to manual review. This threshold is a triage heuristic. Foreshortening, occlusion and the difference between the ring centre and the anatomical tip all affect it. Legacy captures without projected tips cannot perform this comparison.

## Blender rig and retopology studies

Use Blender 4.3.2 in a **fresh background process**. These tools refuse an open file. Give each build a new destination. The generator only accepts human study proportions from `poses.py` or a fitted grasp from `fit.py`. Keep artist files and downloaded meshes out of the study directory.

```sh
python poses.py output/frames
blender -b --factory-startup --python-exit-code 1 -P blender_hand.py -- output/rigs output/frames/*.json
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P verify_rig.py -- output/rigs/*.blend
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P render_studies.py -- output/clay output/rigs/*-R.blend
```

A JSON audit is written for every evaluated study. A rejected frame emits no new blend and the process exits nonzero. The surface audit checks a connected skin, BVH overlap of non-neighbor faces, prop separation on the subdivided mesh and the distal weighted vertices of every required pad. This is discrete geometry validation, not swept collision detection. Preview clay renders are pose studies. The shaft and sphere are contact proxies.

* The forearm cut has one 28-edge boundary. Match this loop to a duplicate wrist on a working copy. Preserve the character's existing silhouette, color, detail maps and hand scale. Rebuild edge flow on that copy instead of using voxel remesh as a final deformation cage.
* Each finger socket shares its web with the next. The thumb exits a separate thenar opening. Rings narrow before joints, leave space inside the bend, broaden at the knuckles and flatten over the nail patch. Keep nail faces on the skin. No separate pinky shell is needed.
* The armature has a forearm, palm, four metacarpals and 15 joint links. Keep the palm cupping weights when transferring a binding. Do not count the thumb metacarpal twice. Inspect the wrist while twisting the forearm. Match seam positions and normals on both sides of the join.
* Each study has its own rest pose and matching topology. It is not a keyed animation. To adjust a contact, select the distal link in Pose mode, enable its **Pad target** IK constraint and move the matching `Pad.<digit>.<side>` empty. It targets the centre of the pad, so leave the pad radius between target and prop. Stretch is disabled. The middle and terminal joints use local X flexion limits relative to that pose. Keep the thumb base free to oppose. FK locks alone do not certify a new pose.
* The smoke test opens each exported rig, verifies weights, joint count, targets and bone lengths, moves the index pad about 1 mm, and checks that the MCP remains seated. It never saves edits. Rebuild and repeat the actual surface audit for new poses. Never apply this retopology to Hummin.

For a reproducible temporary build use `python smoke.py`. It runs the unit suite, exports all 14 studies, reopens and exercises the IK bindings, then checks that an intersecting thumb fails without writing a blend file. This gate is local because the repository character workflow filters out the foundry path.

### Rechecking a take

Capture into an empty directory. Each queued result gets a local receipt binding the three input layers, measurements, API graph and output by SHA-256. Run `python receipt.py output/benchmark/*.receipt.json` after moving a batch or before review. A changed file fails verification. These are integrity checks, not signatures. The graph identifies weights by filename only. Record the model digests and runtime separately. The pixel count measures changes exceeding one code value in any channel. Failed mask checks discard the local candidate. The separate ComfyUI server may retain its own copy. Supply a different `--take` for a new graph or render.

### Offline visual review

Build a self-contained HTML file from the 70 checked images. Select a layer to compare all five angles in one row. Choose any frame to enlarge it. Esc returns to the row. The mechanical row has only RGB and depth.

```sh
python review.py output/benchmark output/review.html
CHROME=/usr/bin/chromium python check_review.py output/review.html
```

To build the complete model-free set on a running loopback instance:

```sh
for subject in pia leo host-glass host-bottle; do
  for angle in dorsal palm lateral underside perspective; do
    python comfy.py output/benchmark "$subject" "$angle" --take batch \
      --input "$COMFY/input" --port 8189 --queue || break 2
  done
done
python review.py output/benchmark output/proofs.html --proofs batch
```

Add `--proofs batch` for a full set of 20 verified human proofs made with `--take batch`. Use `--proofs` alone for unnamed takes. Add `--studies output` to include the seven right-hand rows after rendering to `output/clay` with the corresponding audits under `output/rigs`. Use a new HTML filename for each review. Measurements are static, in the same order as the digits on the rig. A positive margin is a gap. Review the actual grips even where the minimal contact rule passes.

### Held contact through a cycle

```sh
CHROME=/usr/bin/chromium python capture.py http://127.0.0.1:8383 output/cycle --sweep 60
python check_capture.py output/cycle
```

Use 24, 30 or 60 fps. The still must be in a held pose. The additional numeric sweep samples through the wrap and revisits the quarter mark. Pia (6.58 s) and Leo (6.90 s) keep the prop. The tasting host deliberately sets down each vessel. The release and close times follow the wine action in `equip-grips.js`. Contact is required under full pressure. With every finger released the hand must clear the proxy. The intervening ramps and all other frames retain the penetration limit. A change over 0.05 mm on backward seek rejects the loop. Update the timings with authored changes to the actions, independently of measured gaps.

`heldMinMM` and `heldMaxMM` are per-digit ranges while holding. `stepMM` is the largest one-frame change in **margin** over the whole loop including withdrawal. It cannot detect tangential slip. Inspect the raw `cycle.rows` in measurements.json before diagnosing a large step. These distances are to the chosen contact section, so they cannot rule out collision with the bowl or neck.

### Check an edited Blender study

Keep the matching source frame. After moving a pad target or posing a joint, save a working copy and run the following from this directory.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P posed.py -- \
  output/rigs/fruit-R.blend output/frames/fruit-R.json output/posed-fruit.json --frames 1 12 24
```

Omit `--frames` for the saved frame. The read-only inspector evaluates constraints at each requested frame. It transforms bones, the subdivided skin and the rigid contact proxy back into palm space, then checks current flexion, joint connections, self-overlap, pad contact and penetration. Moving the entire study rigidly preserves contact. A mismatched bind pose, detached metacarpal or unsupported transform stops the command. Failed geometric checks produce a nonzero exit with details in a new JSON file.

Use this on trusted generated studies with unchanged topology, names, neutral axes, radii, modifier setup and proxy geometry. Keep unit scale. It checks sampled frames and cannot certify intermediate motion, custom meshes or a wrist graft onto a different character.

### Measure a human wrist graft

On a disposable Blender working copy, keep hand and forearm as separate objects until the join passes. Mark both objects with the string custom property `hand_kind` set to `human`. Give each mesh a vertex group named `Wrist seam` with weight 1 on its open edge ring only. Match vertex counts and keep evaluation order stable. With Blender scene units set correctly, run:

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P wrist_export.py -- \
  work.blend Hand Forearm R output/join.json --frames 1 8 16 24
python wrist.py output/join.json
```

The exporter reads evaluated world positions in mm and geometric vertex normals. The first frame establishes the closest cyclic pairing in either winding direction. Subsequent frames must maintain it. Review at rest and maximum twist. A point mismatch over 0.25 mm or a normal mismatch over 15° rejects the join. These are adjustable production review tolerances, separate from the 1 mm wrist centre limit. Error indices are zero-based sample and hand-loop positions. This test cannot assess UVs, material seams or custom split shading. Do not use it on Hummin's independent plates.

### Slow CPU jobs and interrupted clients

The local client prints the ComfyUI job ID and waits up to one hour. If interrupted, repeat the exact command with `--resume JOB_ID` in place of `--queue`. Keep the same running server, source directory, staged layers, take label, seed and model names. Recovery reads history and the saved image without submitting another prompt. The returned job ID and API graph must match. The same mask check and local receipt apply. A cleared server history cannot be reconstructed. A matching filename does not prove the model or staged bytes remained unchanged during an interruption.

### Compare generated candidates

Run `python compare.py output/comparison.html output/benchmark/*-study.receipt.json` after sampling. You can supply receipts from multiple folders. This rechecks the hashes, reruns the outside-mask test and embeds the source, study, mask and depth for offline inspection. Move the split across each finger and switch between complete views to check the wrist transition. Reject an edit that loses a tendon, creates a crease across the wrong joint or hides the contact edge. Return to the posed mesh for any anatomical or contact repair.
