# Sip Character Foundry · Wardrobe

Offline prototypes. Keep the live character, rig, proportions, palette, distinctive motifs and accessories read-only. Work on duplicate evaluated collision proxies and separate garments. Nothing here loads into a production scene automatically.

## Draft

Run from this directory with Python 3.10+.

```sh
python3 draft.py out/patterns --allowance 8
python3 -m unittest discover -v
```

[patterns.json](patterns.json) contains seven reusable block studies. Each panel is a centered trapezoid specified by **top width, bottom width, height in millimetres, cut count**. Dimensions describe the stitch line. The SVG overlays a mitered cut line, grain arrow and feature centers with tooltips. Use nominal garment dimensions as starting values only. They are illustrative, not measurements of a character or factory-ready cuts. Add armscyes, crotch curves, darts, easing and seam-specific turnbacks during fitting. Measure the wearer in rest and bent poses before grading.

- Joins reference `panel.copy.edge`, zero-based, in clockwise SVG order from top. Sew opposite traversal directions, sampling both sides by equal arc-length fractions. Each edge is used once at most. Straight seams must agree within 0.25 mm. For gathered edges, split into smaller matched segments and author the gathering explicitly before export.
- Feature entries give panel, horizontal fraction across the local width, downward fraction from the top, and construction label. Mirror as needed for left and right handedness. Project onto the deformed triangle with stored barycentric weights. Use the same attachment for the seam and its trim.
- Material thickness is millimetres, mass is g/m², base color is sRGB. These are authoring presets. Calibrate against swatches and the existing character under neutral light. Layer order increases outwards. Add half the thickness of each surface plus a measured clearance between adjacent layers.
- A uniform cut margin is for layout. For a 6 mm double-turn hem reserve 12 mm plus thickness take-up at that edge. A bound edge uses its own strip. A folded placket needs its facing and overlap. Never enlarge the simulation rest panel by the margin.

## Construction and fit review

Use the repository's [Sippy](../../characters-review/sippy-detail-fabric.jpg), [Roma](../../characters-review/roma-detail-fabric.jpg) and [Hummin](../../characters-review/hummin-detail-fabric.jpg) review sheets. Inspect both sides, overhead, and grazing light in neutral, crouched, reaching and twisted poses. Repeat at mobile size.

| Assembly | Construction and inspection |
|---|---|
| Sippy jacket | Preserve the quilted dark vest, contrasting piping and hoodie. Build the quilt sandwich with restrained loft between bias stitch lines. Put zipper tapes on the facing with center clearance. Teeth follow the edge tangent and meet below the slider. Keep the pull rigid on its hinge and check chin clearance. |
| Cargo trousers | Set the waistband on pelvic anchors. Include seat ease and knee compression folds. Bellows side seams return into the patch, with bartacks at the opening. The flap overlaps the opening and retains a free lower edge. Anchor a shank button at one point with a short thread stand and a reinforced buttonhole opposite. |
| Roma | Preserve the mustard jacket and existing vine placement. Lay satin stitches across the drawn path with thread direction rotating through each turn. Use a height mask on the same UV island, or conform close-up stitches to the sleeve. Keep straps above embroidery and run the crossbody bag load to the shoulder. |
| Hummin apron | Join bib to skirt at the belt. Pin the strap ends and waist, allow the hem to lag a turn. Fold pocket hems first, stitch three edges, leave the mouth clear. Back the buckle with a folded tab. Thread webbing around the bar and back through the frame. Check the belt at full chassis rotation. |
| Scarf and pouch | Wind an open knitted strip around the collar with an inner clearance ring. Separate the crossing layers, roll the selvedge and taper the fringe. A pouch has a gusset and bottom, a rolled lid hinge and brass stud. Parent metal to rigid frames on the belt, never stretch it with the apron. |
| Bow, ribbon and bow tie | Follow the strip out from the pinch and back under itself. Shape an open return, compress the center into alternating pleats, then wrap the knot strip across both roots. Leave the side openings readable and vary the two returns. Run tails from behind the knot, turn their ends and keep the grain lengthwise. A bow tie sits on a neckband and usually omits tails. |

Use [embroidery.js](../../docs/characters/embroidery.js), [hummin-scarf.js](../../docs/characters/hummin-scarf.js), [hummin-cloth.js](../../docs/characters/hummin-cloth.js) and [hummin-pouches.js](../../docs/characters/hummin-pouches.js) as placement references. For close-ups use a turned edge and a recessed seam channel with offset topstitching. At distance bake thread relief into a normal map and keep only boundary-changing folds and hardware. A thin opaque back face can represent the lining on mobile. Avoid stacked coplanar decals.

[Research and commercial use](RESEARCH.md)

## Offline cloth lab

Python with NumPy (tested 2.3.5) or Blender 4.3.2 with bundled NumPy. No GPU, model downloads or network needed.

```sh
python3 cloth.py out/apron.npz
blender --background --factory-startup -t 2 --python-exit-code 1 -P blender_bake.py -- out/native.npz
python3 clearance.py out/apron.npz --margin-mm 1
python3 clearance.py out/native.npz --margin-mm 1
```

Both experiments use the Hummin-inspired skirt block, 13 × 15 vertices, Y up, metres, two seconds at 24 fps. A 112 mm sphere moves into a pinned panel to represent a moving knee. The top row stays fixed. A one-cycle pre-roll allows the sphere to enter gradually. Capture two more cycles, blend equivalent phases with smoothstep so the endpoints are the same sample, then check again. Native Blender uses two circular three-tap smoothing passes after the blend. Raw cloth is history-dependent. Export the processed cache for seeking.

- **CPU XPBD** uses area-weighted vertex mass, warp/weft structural springs, shear diagonals, two-edge distance bending proxies, three substeps and 40 iterations per substep. Each constraint solves Δλ = (−C − αλ)/(Σw + α), with α = compliance / Δt². Multipliers persist within a substep. The 5 mm collision allowance plus half thickness protects triangle interiors when projecting vertices. Treat these coefficients as illustrative. There is no friction or self-contact in this CPU study.
- **Blender** runs a fresh native point-cache bake with quad cloth, a pin group, self collision and an animated icosphere. The script converts Blender coordinates back to Y-up on extraction. The file saved is evaluated geometry. Blender modifier settings and intermediate caches stay offline.
- **Cache contract** is an NPZ with numeric arrays only. `frames[F,V,3]` includes the closing sample. `faces[T,3]` contains zero-based indices. `centers[F,K,3]` and `radii[K]` describe moving sphere proxies with fixed radii. For export keep `fps`, `rest[V,3]`, `uv[V,2]`, `pinned[P]`. Use the supplied grid ordering for structural metrics. Replace the synthetic sphere track with approved overlapping proxies fit to evaluated joints for another garment.
- **Clipping gate** measures closest points on triangles, edges and corners. For each linear interval the maximum relative vertex travel bounds the travel of every barycentric point. Certify spans with adequate endpoint clearance, recursively bisect uncertain spans and fail on unresolved cases. A fractional time index identifies between-frame contact. The minimum reported sample is an observation. Only the requested margin is certified. The test covers the supplied spheres, not arbitrary mesh self-intersections, nonlinear skinning, or every possible combination of poses. Use a full mesh narrow phase before character sign-off.

For this swatch target less than 4% peak positive edge extension, 15 mm peak step, 4 mm difference in one-frame displacements across the wrap, submicron pin drift and at least 1 mm certified gap. Recheck reduced clips and quantized geometry. Never ship an NPZ or a solver to the client.

## Mobile bake

```sh
OPENBLAS_NUM_THREADS=1 python3 mobile.py out/apron.npz out/apron.glb
OPENBLAS_NUM_THREADS=1 python3 mobile.py out/native.npz out/native.glb
```

The exporter fits up to eight signed principal components to the positions, then fits normal deltas to the same weights. A single standard glTF `weights` channel controls the mesh. Use a Three.js `GLTFLoader` and `AnimationMixer` with the first clip. Leave morph weights signed. A nonnegative clamp changes the fit. Advance the mixer with elapsed seconds or use `setTime` to scrub. No frame textures, per-frame allocations in client code or secondary physics are required. Keep the UVs for dressing later. The default export has only a color factor and roughness.

The reduction gate runs the swept sphere check on reconstructed float32 keyframes, checks a 4 mm maximum vertex error and an 8° 95th percentile normal error. It assumes linear interpolation between the same sample times for cloth and proxies. Check the original cache too. These budgets apply to the demonstration panel, not a fitted garment.

**Optional renderer test.** Provide a local Three.js r170 vendor directory with `three.module.min.js`, `utils/BufferGeometryUtils.js` and `loaders/GLTFLoader.js`. The first two files are in `docs/people/vendor`. Stage copies outside the repository alongside the [matching official loader](https://github.com/mrdoob/three.js/blob/r170/examples/jsm/loaders/GLTFLoader.js) under its MIT terms. With Python Playwright installed, run the following for each exported apron.

```sh
CHROME=/usr/bin/chromium python3 check_three.py /path/to/vendor out/apron.glb
```

The check intercepts all requests locally and compares actual WebGL pixels for different poses, a reverse seek and the loop boundary. Budget for the plain panel is one draw, 336 triangles, 195 vertices and eight morph targets. Reprofile on physical iOS and Android devices before signing off. GLB byte size does not include decoded GPU morph textures or texture mipmaps.

## Folded accessories

```sh
python3 folds.py out
python3 -m unittest test_folds
```

`ribbon.glb` and `bow-tie.glb` are independent accessory studies, each one double-sided mesh. Use them as alternatives. X goes across the wearer, Y up and Z forward. The origin is inside the knot. U runs along each strip. V crosses the width, including both open selvedges. Orient the fabric accordingly. No body attachment or collision approval is implied.

The two loops each follow a 166 × 54 mm cut strip out over the front, around an uncapped return, and behind the pinch. Alternating gathers compress the projected width. An iterative correction fits the integrated length of each warp and weft line. This preserves overall line lengths, not local strain or shear. A biased knot strip wraps the roots. The long variant has forked, staggered tails. The formal tie has a split UV closure behind the knot. Measure the neck before fitting this band.

Export screens static, non-neighboring triangles using bounding boxes and separating axes, including in-plane axes for coplanar triangles. Shared-index pairs are excluded. The neckband UV cut is identified as sewn for this check. Open hems and hidden strip ends are intentional. Thickness, neighboring folds, moving self-contact and actual neck clearance need separate inspection. Keep the garment as a study until those checks and the Foundry handoff pass.

## ComfyUI garment conditioning

Use the [Foundry worker setup](../README.md) with custom nodes disabled. Runs stay on a trusted local worker. Install Pillow for PNG staging. The first path is a deterministic no-weights test of the exact garment mask, protected areas, composite and return receipt.

```sh
worker=http://127.0.0.1:8188
inputs=/path/to/ComfyUI/input
mkdir -p out
python3 condition.py "$inputs" out/chart.api.json
python3 ../core/comfy.py out/chart.api.json out/chart-run --url "$worker"
python3 check_condition.py "$inputs" out/chart.api.json out/chart-run --url "$worker"
```

Use fresh paths per run. The last step verifies input, graph and output hashes, exact protected pixels and the synthetic patch. It also checks the **separate** ten-node inpainting graph's ports against the server. On ComfyUI 0.50.0 the chart changed 29,935 pixels and preserved all 35,601 protected pixels. The node signature test cannot verify inference or model suitability.

### Licensed inpaint review

1. Render a fixed camera from a duplicate garment, ideally an unlit UV crop with no face. Export an 8-bit RGB PNG and matching 8-bit grayscale PNGs for `edit` and `protect`. Use multiples of eight and equal dimensions. Use 255 to request edits and 255 in the protection image to override them. Protect outlines, skin, hair, fingers, logos, fasteners, signature embroidery, seams and all identity-bearing details. Allow a guard band for the model's latent downsampling.
2. Require reviewed rights and a recorded SHA-256 for the checkpoint, text encoder, VAE and any references. Use a compatible, self-contained inpainting checkpoint installed locally. Stage an API graph with the command below. It does not submit a job.

```sh
python3 condition.py "$inputs" out/repair.api.json --source crop.png --edit edit.png \
  --protect keep.png --checkpoint "$APPROVED_INPAINT" \
  --description "muted indigo twill, vertical warp, seam under light tension"
```

3. Inspect the graph. The positive prompt describes only the cloth. Both text branches feed `InpaintModelConditioning` along with the source and red-channel binary mask. The same effective mask gates the final composite after VAE decoding. Euler, 24 steps, seed 1701, CFG 5 and denoise 0.55 are review starting points. Check that the model supports them. Run the same core client and checker using the new graph and a new run directory.
4. Compare the source, result and difference overlay. Reject changed protected pixels, invented fasteners, altered garment boundaries, cross-view inconsistency or baked-in highlights. Use results as reference. Transfer vetted features in UV space and render all poses again. Avoid generating frames independently. Apply physical wrinkles through geometry and normals. Never use this step to replace an authored character.

Only the synthetic composite and live signature checks were exercised here. No trained checkpoint is bundled or cleared.

## Denim and wrinkle normal bake

The [materials team workflow](../materials/WORKFLOW.md) owns the seamless yarn recipe. Generate a mobile denim set there and validate it before passing the directory here. No tile code is copied into wardrobe.

```sh
tiles=../materials/.lab/tiles/denim-mobile-6
python3 dress.py "$tiles" out/apron.npz out/dressed
python3 check_three.py /path/to/vendor out/dressed/apron.glb
```

Use a fresh output directory. The dresser checks the input map hashes against the recipe, wraps the original physical tile in rest-panel millimetres, then adds a turned hem, recessed seam, interrupted topstitch and directional tension around pocket corners. The pocket is relief for distance viewing. Give a usable opening its own panel and anchors at close range. Wrinkles are locked to rest UVs and should be replaced by pose-dependent shapes for moving compression zones.

Generate the joint height field before differentiating. The swatch derivative accounts for changing panel width. Positive V in this GLB points down the PNG. Its tangent handedness is −1. This differs from a standalone flipped texture, so rebuild slopes from physical height to avoid an accidental second green inversion. Tangents use the mean pose. Check rotating highlights in large deformations. Keep base color in sRGB and perform thread blending in linear light. ORM shares occlusion R, roughness G and metal B. Each output contains three 256² PNGs embedded in the GLB. Budget about 1 MiB for decoded RGBA8 including mips when shared, plus geometry and morph storage. Validate residency on target hardware.

## Existing hero diagnostic

Use a full checkout with the existing `tools/characters-surfaces.mjs` helper. Serve `docs/` locally. Run from wardrobe with Playwright. These are **read-only baseline diagnostics**, separate from the synthetic apron release tests. Each returns nonzero on contact findings, missing selected pairs, unavailable surfaces or harness errors. Preserve the output and exit status. Do not treat a missing report as a pass.

```sh
CHROME=/usr/bin/chromium python3 audit_pose.py http://127.0.0.1:8000 hummin --stride 1
CHROME=/usr/bin/chromium python3 audit_pose.py http://127.0.0.1:8000 sippy --stride 1
CHROME=/usr/bin/chromium python3 audit_pose.py http://127.0.0.1:8000 roma --stride 1
```

The harness steps the 810-tick studio sequence in the same order as `docs/people/models.js`. Stride controls measurement frequency only. The default of 15 measures 54 poses. Use 1 for every fixed-step pose. This uses the studio's high-detail tier. The loader selects real skinned surfaces and applies the Upgrade II pose before comparison. The scene is private to the browser process.

- Hummin uses registered skirt, scarf and pouch pairs.
- Sippy uses registered hoodie, quilted vest and zipper-placket layer pairs.
- Roma's skinned outfit is batched. Compare the mounted pouch with that mesh. The test cannot independently isolate Roma's embroidery contacts.

Counts are triangle-pair intersections or enclosed vertices, **not penetration depth**. The helper uses containment only for suitable closed volumes. A concealed sewn junction can register a crossing. Inspect the indicated frame, surfaces and local sample in the original camera before making a fit judgment. These counts must not be reported as the quality department's exposed penetration in mm. Recheck in motion and at each supported tier before publishing any replacement.

Add `--project` to inspect frame zero in three orthographic views. The depth screen renders all visible opaque proxies, then isolates each layer. A near pixel indicates an inner surface within 0.003 mm of the nearest camera hit and 0.05–10 mm in front of the paired outer surface on that ray. The window is a diagnostic filter to avoid distant back surfaces. It excludes deeper overlaps. Report `nearPixels` alongside `commonPixels`, the number of rays hitting both layers. Zero common pixels means no coverage. Pixel coordinates start in the upper left. Double-sided, opaque geometry, projection, grazing angles and openings affect counts. They guide visual inspection only and do not override the triangle checks.

### Studio baseline at 3391ee5

Checked current scripted motion with `--stride 1` and separately `--stride 30 --project` on Chromium with software WebGL. Existing models were unchanged. No exclusions were added to make findings pass.

| Selected pair | Frames reporting contact / 810 | Frame zero near pixels, front / left / right camera positions |
|---|---:|---|
| Sippy hoodie vs shirt | 810 | 0 / 0 / 0 |
| Sippy quilted vest vs hoodie | 810 | 207 / 135 / 146 |
| Sippy quilted vest vs shirt | 810 | 0 / 0 / 0 |
| Sippy zipper plackets vs vest | 810 | 0 / 0 / 0 |
| Sippy zipper plackets vs hoodie | 810 | 59 / 45 / 33 |
| Roma pouch vs batched outfit | 794 | 5 / 0 / 4 |
| Hummin ten selected pairs | 0 | No flags where covered. Several rear pouch pairs lack front coverage. |

Sippy and Roma return exit code 1 on this baseline. Check the vest hem and front opening, then the pouch attachment behind Roma's strap. Some crossings may be internal construction. A garment change requires its own matched comparison. Hummin's selected surfaces returning zero does not certify untested layers or between-frame motion.

## Rigid hardware on moving cloth

```sh
python3 fastener.py "$tiles" out/apron.npz out/rivets.glb
CHROME=/usr/bin/chromium python3 check_three.py /path/to/vendor out/rivets.glb --studs
```

This optional close-up version uses three draws, 816 triangles and two nodes sharing one 240-triangle brass cap mesh. Keep the one-draw version for distance. Each marker resolves once in the apron UV island. Its translation follows the same barycentric weights on the **reduced** panel motion. Build an orthonormal basis from the posed triangle and use hemisphere-continuous quaternions to avoid a half-turn jump. Do not inherit cloth shear or nonuniform scale on metal. Seat data in node extras lets the renderer check the result.

The Chromium check samples 192 poses, including three subframes between consecutive animation keys. It compares both node origins to their cloth anchors and all 16 rim samples to nearby morphed triangles. A test mounting 10 mm inward and 12 mm below the pocket lip straddled a fold, with a −0.122 mm minimum signed gap despite negligible center drift. Moving the mounts to 8.5 mm inward and 21.5 mm below the lip gave +0.1199 to +0.1201 mm on the XPBD study. This narrow stand-off is intentional. It is measured against the actual mesh, not the baked normal. Recheck after any pattern, tier or timing change. The caps have open hidden backs and no simulated shank.

## Build and hand off an experiment

Use a Git checkout. Run the following inside wardrobe, using a **new** destination per job. Python 3.12, NumPy 2.3.5 and Pillow are sufficient for the default CPU path. It produces the seven SVG studies, the two folded accessories and the reduced XPBD panel.

```sh
OPENBLAS_NUM_THREADS=1 python3 build.py out/first --version v001
```

For all seven GLBs, add the Blender executable, a validated mobile denim recipe from the materials team and the local renderer module directory described above. Chromium playback runs for all five animated variants. The optional browser check uses Python Playwright. No ComfyUI checkpoint is needed to build the garments.

```sh
CHROME=/usr/bin/chromium OPENBLAS_NUM_THREADS=1 python3 build.py out/all --version v001 \
  --blender /usr/bin/blender --tiles ../materials/.lab/tiles/denim-mobile-6 \
  --vendor /path/to/vendor
```

Keep only runs with a complete `receipt.json` and verify its hashes before transfer. Each GLB has an adjacent [v1 manifest](../contracts/asset.schema.json) and a run record with generator hashes, versions and lab measurements. The identifiers refer to studies, never a live character revision. Change the version when bytes change. Keep raw caches and generated assets out of Git. Check the GLBs independently with Khronos glTF Validator. The Foundry gate must reject these handoffs as `Experiment only`. A successful lab run cannot approve identity, rights, mobile performance, geometry, motion, materials or human review. Follow the [production handoff](../OPERATIONS.md) for any candidate.

Verify a trusted local run with `python3 verify_run.py out/all` using the core team's `jsonschema` dependency. The checker compares the entire file tree to the receipt, matches each GLB with its manifest and run record, checks the schema and requires the core gate's experiment rejection. Receipts are integrity records, not authenticated permission to publish.

## Selecting a mobile treatment

Start with **apron-compact** for a dressed mobile preview. It uses the same XPBD cache as the detailed versions. The garment UV color is reduced in linear light, with scalar roughness and no normal or ORM textures. Keep the full normal bake for a close shot and the rigid fasteners for detail work. One instance of each treatment was checked independently. Mixing two versions on the same body or switching targets midstroke needs its own transition test.

| XPBD panel | Morph modes | Maps | GLB bytes | Maximum deviation | Minimum sampled gap |
|---|---:|---|---:|---:|---:|
| Plain | 8 | none | 52,692 | 1.54 mm | 3.44 mm |
| Compact | 5 | 128² base | 52,588 | 2.64 mm | 3.24 mm |
| Denim | 8 | 3 × 256² | 315,768 | 1.54 mm | 3.44 mm |
| Rivets | 8 | 3 × 256² | 325,340 | 1.54 mm | 3.44 mm |

Numbers refer to the base moving panel. PNG encoder and numerical library versions can change byte counts. The compact map costs about 85 KiB decoded at RGBA8 with a full mip chain, compared with 1 MiB for the three larger maps. Both exclude morph storage. Four modes missed the 4 mm maximum deviation budget at 4.36 mm. Five passed at 2.64 mm with 1.23° normal error at the 95th percentile, and the continuous 1 mm proxy gate passed again. The plain variant uses eight modes for a cleaner shape comparison.

### Convergence study

The 40-iteration, three-substep default balances fit and offline solve time for this grid. Doubling substeps improves peak strain, but changed the five-mode approximation from 2.64 to 3.54 mm. Raising mesh resolution alone made stretch worse with the unchanged iteration budget. Retune compliance and convergence at each resolution.

| Grid | Iterations × substeps | Peak positive edge extension | Eight-mode maximum error |
|---|---|---:|---:|
| 13 × 15 | 6 × 3 | 11.54% | 1.36 mm |
| 13 × 15 | 24 × 3 | 4.23% | 1.55 mm |
| 13 × 15 | 40 × 3 | 3.08% | 1.54 mm |
| 13 × 15 | 40 × 6 | 1.67% | 1.27 mm |
| 25 × 29 | 40 × 3 | 9.75% | 2.08 mm |

Reproduce individual rows from this directory. Geometry gates and fit error are independent. A small reduction error can faithfully preserve a bad simulation.

```python
from cloth import bake, metrics
from mobile import reduce_clip
trial = bake(nx=13, ny=15, iterations=40, substeps=3)
print(metrics(trial))
for count in (4, 5, 8):
    print(reduce_clip(trial, count)[-1])
```

## Review an apron bake in Blender

Blender 4.3.2 can clamp signed morph weights on import. The compact study lost
14.43 mm of motion at the worst vertex with the default importer. Three.js plays
the original signed data. Use a fresh background process to create an editable
review copy from one of the five generated apron GLBs.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender_review.py -- \
  out/apron.glb --save out/review.blend
```

Omit `--save` for a regression check alone. The script restores the signed range
on the imported shape keys and checks evaluated apron positions against the GLB
at 193 instants, including both endpoints. It rejects errors over 0.001 mm.
The scene plays frames 0–47 at 24 fps. Frame 48 repeats frame 0. The review
copy holds baked keys, with no live solver. This comparison covers the panel
positions only. Use the Three.js check for hardware and renderer behavior.

### Reproduce a camera finding

Use a fresh directory per capture. The pose uses original materials with
diagnostic lighting. Cyan marks the union of near pixels across selected
pairs. Check the JSON for the contributing surfaces. The tick is independent
of the triangle sampling stride. The commands still exit nonzero on geometry
findings.

```sh
CHROME=/usr/bin/chromium python3 audit_pose.py http://127.0.0.1:8000 sippy \
  --stride 30 --project-frame 180 --view back-right --capture out/vest
CHROME=/usr/bin/chromium python3 audit_pose.py http://127.0.0.1:8000 roma \
  --stride 30 --project-frame 330 --view left --capture out/strap
```

In a six-direction survey of 27 high-detail poses at 3391ee5, the back-right
view at tick 180 showed red hoodie fabric through the quilted vest beside
Sippy's backpack. The pair flagged 3,142 of 130,298 shared pixels. Check
waist ease and layer separation before changing the vest outline.
Roma's pouch flagged 230 of 1,469 shared pixels in the left view at tick 330.
The cluster sits at the strap junction, where sewn overlap is plausible.
The counts are camera-specific observations. Keep the two cases distinct
when triaging potential defects.
