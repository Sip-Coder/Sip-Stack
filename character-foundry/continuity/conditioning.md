# Hair conditioning and reconstruction

Start with an approved pose, its geometry and lighting. Treat generated imagery as a proposal for strand direction, breakup or texture. Keep the approved mesh, attachment and silhouette as references. Route proposed face changes to the face owner. Do not use a hair graph to replace skin or alter the body.

## Build and execute a registration preview

Use the [pinned isolated ComfyUI worker](../README.md#worker-setup) and a fresh [benchmark capture](README.md#benchmark-the-gallery). From this directory, set COMFY to the root of a trusted local scratch installation. Use a clean worker input directory. Review the graph before submission.

```sh
python hair_control.py build /tmp/neck-take/aline-074 peak-rear /tmp/hair-check
cp -n /tmp/hair-check/input/*.png "$COMFY/input/"
python ../core/comfy.py /tmp/hair-check/hair.api.json /tmp/hair-result
python hair_control.py verify /tmp/hair-check /tmp/hair-result
```

The preview requires no weights or custom nodes. It replaces the selected region with its depth values and saves a PNG. Verify the receipt, graph and input hashes, dimensions, protected pixels and the depth inside the mask. Use fresh paths for every run and keep the job ID. The receipt verifies local files and returned bytes. It does not attest the contents of the worker's input directory. Use a dedicated worker and compare staged file hashes. The input names contain a digest of the source set.

- RGB, geometry mask and depth come from the same camera and instant. White depth is near at 1.4 m and black is far at 2.6 m or background. This is an orthographic depth guide, with occlusion and antialiasing. Thin details and transparent surfaces require manual inspection.
- Uni and ISG expose a Hair group. The test renderer draws that group in white and retains occlusion by other surfaces. The mask can omit separate locks and facial hair. Review it against the capture. A white-on-black `--selection` restricts the region further. For Heroes the renderer uses the authored groom meshes, retains GPU skinning and excludes the headband. Inspect loose fibres and small accessories manually. For older captures without a rendered selection, supply a reviewed mask via the same option. Never infer hair from skin tone or the entire head silhouette.
- Work in opaque, square, full-resolution PNGs with side length divisible by eight. Only full white is editable. Inset by one pixel after intersecting selections. Reject an empty mask, a full frame or selection over zero depth. Use RGB containers for all three inputs. The tested CPU worker introduced a one-level shift for a grayscale depth PNG. Explicit red-channel mask extraction avoids implicit alpha inversion.
- Aline's braid in peak rear is a useful positive control. Her cap in peak elevated leaves just nine selected pixels at 448 px. That view works as a registration check only. Keep hats, ear hardware, scarves, eyes and props protected. Do not dilate over them to fill a latent cell.

## Optional model-assisted study

Use only compatible, permission-cleared, locally installed checkpoint and depth ControlNet files for an eightfold latent encoder. Verify both hashes, model family, CLIP and VAE compatibility, guide convention, license, supported dimensions and the worker's node signatures. Replace the sample basenames before use.

```sh
python hair_control.py build /tmp/neck-take/aline-074 peak-rear /tmp/hair-study \
  --models base.safetensors depth.safetensors --seed 7 \
  --direction "compact braid, comb toward the braid base, restrained strand variation"
```

The API graph preserves the RGB latent, sets a noise mask, uses the same aligned depth for both conditioning branches and composites decoded pixels through the original binary mask. It starts at denoise 0.36, depth strength 0.78 through 90% of the schedule, Euler with 20 steps and CFG 5. These are uncalibrated starting parameters. Compare a seed-locked strength sweep. Measure overpainting, treat unaltered output as a possible no-op and inspect edges at full resolution. The graph requires at least one wholly selected 8 × 8 cell. Recapture closer or at higher resolution for thin selections. Model verification checks protected pixels and reports the changed count. It cannot certify identity or texture quality.

[ControlNet](https://arxiv.org/abs/2302.05543) adds spatial guidance to diffusion. The [ComfyUI depth workflow](https://docs.comfy.org/tutorials/controlnet/depth-controlnet) describes the loader and conditioning chain. If approved appearance references are available, consider [image prompt conditioning](https://ip-adapter.github.io/) separately. Keep the same crop, model revision and reference set across all views. A shared seed cannot enforce consistent 3D structure.

## Close the loop in geometry

1. Mark the part, sideburn base, whorl, braid tie and obvious clump junctions on the real reference views. Use only landmarks visible in multiple cameras. Use [triangulation and residual checks](benchmarks.md#reconstruct-a-marked-point) on the original images first.
2. Use an unedited third view as a holdout. Reject implausible triangulation or occlusion. Project accepted anchors onto the approved scalp and store triangle IDs and barycentric coordinates. Review how far each point had to move. Split correspondence at the hairline and avoid matching a view-dependent highlight.
3. Use flow proposals to comb primary curves in scalp tangent space. Check every angle again, including underside gaps and rear overlap. Review roots, LOD cards and expression motion with the [groom fixture](hair.md). Return to the real benchmark before export.
4. [Gaussian Haircut](https://eth-ait.github.io/GaussianHaircut/) uses multiple observations and strand structure for reconstruction. [Zero123++](https://arxiv.org/abs/2310.15110) studies generation of consistent views. Treat a generated hidden side as a hypothesis until matched with independent observations. Five silhouettes cannot resolve every follicle or crossing.

Record the actor revision, permissions, pose, matrices, source and asset hashes, graph, seed, node and model revisions, worker version and review evidence. Keep local experiments outside Git. Use the [Foundry handoff contract](../README.md#team-contract) for any exported file. No automated preview qualifies a candidate.

## Local validation

On the shared 0.50.0 CPU worker pin, 30 preview jobs covered the three actors with Hair groups, two poses each and all five angles. At 448 × 448, all 22,436 selected pixels matched the supplied depth and every protected RGB pixel matched the source. Visitor 03's peak rear at 448 px retained just 169 pixels and zero complete latent cells. Recapturing at 1344 px produced 14,344 selected pixels and six complete cells. The larger overlay also passed. Use `--size 1344` on the benchmark command to reproduce. A second run covered 20 Hero previews and matched all 304,924 selected pixels while keeping protected pixels unchanged. The model-assisted graph's 15 node classes, required inputs and link types were checked against the worker schema. No checkpoint or ControlNet weights were run.
