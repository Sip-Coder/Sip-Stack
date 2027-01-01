# Running the Foundry

## Local verification

From character-foundry run `python core/check_teams.py` after reviewing incoming code. This discovers Python unittest directories and runs each with its own working directory and process. Check the reported test counts. It also runs *.test.mjs via Node after Python passes. Other test frameworks, render captures and hardware tests need separate runs.

Run `python core/references.py /path/to/ComfyUI/input /tmp/new-run` against the local worker described in the [setup guide](README.md). The script adds content-addressed PNG inputs and leaves worker outputs in place. It reads the existing nine paired studies under characters-review/realism-review at three angles each. It decodes JPEG once, cuts the final row of the 680 × 521 capture to obtain even dimensions, then makes 340 × 260 previews. Check batch.json for the original hash, exact graph hash, job, output hash and error per frame. Discard partial runs without a batch receipt.

The first run caught a wrong assumed height. JPEG inputs also exceeded the one-level mean channel error limit against Pillow BOX. Converting to PNG before loading kept the limit unchanged. On CPU, 27 of 27 frames passed with worst mean absolute channel error 0.772 or less on the 0–255 scale. Job submission through retrieval took 3.28 seconds total excluding preparation. This verifies transport and deterministic image processing only. No trained model or 3D inference was tested.

## Capacity and price boundaries

The test environment had a four-core quota, 16 GiB RAM, 12 GiB free before setup and no exposed GPU. Python 3.12.14, CPU Torch 2.16.0 and torchvision 0.29.2 worked with the pinned ComfyUI source. The virtual environment occupied 2.8 GiB and the process used about 623 MiB resident after the reference batch. Disk availability includes package caches. Keep model storage off this workspace.

- Existing CPU worker suits graph checks, preview preparation and manifests. No GPU rental was incurred. Local electricity example at 300 W system draw and $0.20/kWh is $0.06/hour, excluding equipment, cooling and workspace fees.
- A private workstation with compatible drivers can use a CUDA build selected via [PyTorch](https://pytorch.org/get-started/locally/). Measure peak memory with one licensed workflow before selecting a card.
- [Runpod advertised starting rates](https://www.runpod.io/pricing) at review were $0.89/hour for RTX 4090 and $2.89/hour for H100 PCIe. At eight billed hours that is $7.12 or $23.12 before storage, idle time, taxes and transfer. These are illustrative floors. Check region, actual availability and total charges before approval. Never expose a raw ComfyUI port publicly.
- [Comfy Cloud](https://docs.comfy.org/development/cloud/overview) needs a separate authenticated adapter and provider-specific node review. No account, payment or upload is required for local checks. Do not start paid jobs without approval.

Estimate billed cost per accepted asset as total spend divided by outputs surviving independent review. Include startup, rejected runs and retries. Stop a pilot if its budget or rights boundary is reached.

## From prototype to Three.js

1. Lock the appearance ID, rig, costume, scale, pose and camera. Preserve source hashes and front, quarter and side views. Start with Sippy, Roma, Hummin and the winery host.
2. Review model and dataset terms, permitted uses and data handling. Record graph version, model and extension hashes and seeds. Run a single approved experiment before any batch.
3. Treat generated views as references. In Blender verify metric scale, retopology, UVs, deformation under load, skin weights, shape keys, material color spaces and texture licenses. Bake cloth only when it improves contact and fits the memory budget.
4. Export a separate GLB and run [glTF Validator](https://github.com/KhronosGroup/glTF-Validator). Load through [GLTFLoader](https://threejs.org/docs/#GLTFLoader) in an isolated staging harness. Check draw calls, texture memory, loader compatibility and animation loops on desktop and physical mobile hardware.
5. Compare multiple poses and lighting setups. Run the existing character gate with the staged integration and verify both retained editions remain unchanged. Require signed-off evidence for all contract checks and independent Cloud 10 review. A manifest pass is eligibility only.
6. Publish an opt-in, versioned asset via a separate reviewed PR. Keep the previous asset pointer for rollback. Expand by rig family only after reviewing measured failure rate, frame time, device memory and cost.

## Cross-team smoke checks

Using the code at 259a78c, copied the reviewed materials and faces directories to custom_nodes/sip_materials and custom_nodes/sip_faces in a disposable CPU worker. Added `--whitelist-custom-nodes sip_materials sip_faces` to the offline command. Both extensions registered. Face inference additionally requires the pinned MediaPipe setup and model. Registration alone does not qualify it.

Running `python materials/check_comfy.py all` matched four previews per mobile surface across 11 surfaces. The motion/workflows/reference.json pass used 12 frames from characters-review/roma.mp4 as a transport fixture under the expected input name host-pass.mp4. The shared client saved both the PNG slate and MP4. ffprobe confirmed 12 frames at 256 × 256. Use the receipt node ID to identify outputs, since history order can vary. This is a codec check only.

## Read-only graph inventory

Run `python core/inventory.py --port 8188` before queueing jobs. Supply individual graph paths after the port to check just those workflows. This uses Cloud 08's motion validator with per-node resolution of nested V3 format and codec choices. It requests system stats and individual node descriptions only. A missing model, missing file, unavailable extension or unsupported graph returns nonzero. Templates with placeholder filenames should block until a prepared copy points to reviewed inputs. The reference runner creates such a copy for each input hash.

An empty error list indicates static compatibility only. It cannot check imports deferred until execution, available VRAM, licensing, or visual quality. Cloud 10's replay check handles still images. For mixed MP4 and image receipts keep independent video evidence and withhold certification until a video-aware validator accepts it.

For a reviewed face extension at aafb227 or compatible, run `python core/comfy.py faces/workflows/rehearsal.api.json /tmp/new-take`. The client saves structured JSON objects or arrays from node text under report-NNN.json. Plain text and non-finite values block retrieval. On CPU, the Sippy take matched Cloud 02's independent queue script exactly after JSON decoding. Its four-subject run also matched local authoring for Roma, Aline and Chef Leo. This is control data only. No landmark inference or production rig update is implied.

## Integration sign-off

Run `python core/check_teams.py --strict` in a reviewed checkout. Requires the department dependencies, including Blender, OpenCV, NumPy, Pillow, jsonschema and Node with the TAP reporter. A missing department, empty Python suite, expected failure, skipped test or Node TODO blocks sign-off. The default diagnostic run permits skips. Both modes propagate failing tests. Review CLI-only scenarios and optional hardware measurements separately.

At 1cc7571 the combined run passed 213 Python and 45 Node tests with OpenCV installed. With OpenCV removed from the search path, two tests skipped and the strict gate rejected the run. The [independent QA contract](quality/HANDOFF.md) still governs delivery.

### Evidence from this integration round

| Experiment | Outcome | Limit |
|---|---|---|
| Independent replay through two local workers | 54 job IDs, 27 matched frame pairs, worst channel MAE 0.7713 | Paired preview images only |
| Local materials | All 44 mobile previews matched the reference arrays | No physical surface measurements |
| Facial rehearsal | Four directed control tracks matched local authoring | No inference or on-character approval |
| Wardrobe at 07e502c | Six GLBs built and verified, four animated variants exercised through Chromium and Three.js r170 | All six remain experiments |
| Riveted apron | 325,340 bytes, eight reduced targets, maximum reduction error 1.542 mm | Error against simulation only |

Reproduce the two batches using separate worker processes and fresh destinations, then run `python quality/intake.py references /path/to/first /path/to/second`. See [wardrobe build steps](wardrobe/README.md) for the Blender and renderer path. Stage the loader outside the repository. Never treat a successful build as evidence of interaction quality or user approval.
