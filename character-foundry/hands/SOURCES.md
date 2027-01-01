# Compatibility and rights review

This is a technical intake record. Recheck exact revisions and accepted terms before production use. A repository license does not clear its pretrained weights, training images, datasets, models, example art, or commercial outputs. No external weights, subject scans, third-party source, or character assets are included here.

## Tested locally

| Component | Evidence and license | Production boundary |
|---|---|---|
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI/tree/908b255d84823bcd8449ce149bdd1ef3706a6490) | GPL-3.0, tag v0.50.0, Python 3.12, CPU Torch 2.16.0, custom nodes disabled | Separate process on loopback. Both API graphs checked against live node schemas. The proof graph ran on all 20 human views. Full SD 1.5 sampling ran with the pinned pair below. The output remains subject to artist review. |
| [MediaPipe](https://github.com/google-ai-edge/mediapipe) and [Hand Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker) | Apache-2.0 code. Tested Python package 1.5.0 with [Full float16 task card](https://huggingface.co/litert-community/MediaPipe-HandLandmarker-Full/tree/74806d5014cdd5bd6ce94a80a0e4e93ae4cf2f9b), labeled Apache-2.0. Linux needed libGLESv2.so.2 even with CPU inference. | Isolated environment. No model in Git. Keep license and notices with any redistributed copy. 8 of 20 default human images yielded detections at 0.5. Only Leo’s palm kept all five tips within 5% of image width. Pia’s four visible dorsal fingertips were within 4.4 px at 512 px, while the hidden thumb missed by 107 px. Treat occlusions as manual review. |
| [Blender](https://www.blender.org/about/license/) | Blender 4.3.2 available locally, GPL software | Use background factory startup for disposable rigs. The application's license does not grant rights to imported assets. |

The tested task SHA-256 is `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`. The [landmark enumeration](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/python/vision/hand_landmarker.py) places the wrist at 0, thumb CMC/MCP/IP/tip at 1–4, and index through little MCP/PIP/DIP/tip in four-point groups at 5–20. These are estimated points. A detector can infer 21 plausible points over an incomplete mesh. Its world output is hand-local in metres. Register scale, rotation and translation against wrist and MCP landmarks before comparing against the rig. Never treat image depth or a handedness score as contact evidence.

## Evaluated from repository and model documentation

| Candidate | Access and compatibility | Decision |
|---|---|---|
| [MANO](https://mano.is.tue.mpg.de/) and [model terms](https://mano.is.tue.mpg.de/license.html) | Parametric pose, hand shape and pose-dependent correctives. Registration and standard noncommercial research/education terms. The [smplx loader](https://github.com/vchoutas/smplx) has separate terms. | Do not import, redistribute or use model-derived meshes in production without clearance. A generic retopology does not remove upstream obligations. |
| [HaMeR](https://github.com/geopavlakos/hamer) | MIT [code](https://github.com/geopavlakos/hamer/blob/main/LICENSE.md). Authors describe Python 3.10, CUDA 11.7, ViTPose and a separately obtained MANO_RIGHT.pkl. It predicts a 3D hand mesh from a single view. | Not installed. Separate environment if approved. Confirm detector, checkpoint, MANO and data rights independently. Check left-hand mirroring and fit reprojection in multiple views. A hidden thumb is ambiguous in a single crop. |
| [Mesh Graphormer](https://github.com/microsoft/MeshGraphormer) and [HandRefiner](https://github.com/wenquanlu/HandRefiner) | Graphormer README describes MIT research code and SMPL/MANO restrictions. HandRefiner MIT code pairs a recovered depth map with local diffusion inpainting. | Avoid coupling the core to those model files. Bad mesh recovery can reinforce a missing pinky. Use renderer depth and manually approved masks by default. |
| [ControlNet](https://github.com/lllyasviel/ControlNet), [1.1 depth guidance](https://github.com/lllyasviel/ControlNet-v1-1-nightly) | Apache-2.0 original code. [Depth model card](https://huggingface.co/lllyasviel/control_v11f1p_sd15_depth) says OpenRAIL and SD 1.5. [SD 1.5 card](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5) says CreativeML Open RAIL-M. | Match SD 1.5 to SD 1.5 only. Check permitted use and provenance for each exact safetensors conversion. A Diffusers directory is not a ComfyUI single-file checkpoint. Do not mix with SDXL, Flux or an OpenPose control. |
| [ComfyUI ControlNet auxiliary preprocessors](https://github.com/Fannovel16/comfyui_controlnet_aux) | Apache-2.0 repository includes OpenPose hands and MeshGraphormer Hand Refiner support, with additional downloads. | Not required or installed. API graphs use only stock nodes. Pose skeletons constrain layout more than finger thickness. Rendered depth also preserves overlap order. |
| [GRAB](https://github.com/otaheri/GRAB) | Whole-body grasp motion and contact. Noncommercial scientific research terms and separate object sources. | Reference taxonomy for reach, hold, release and recovery. No data imports. |
| [HO-3D](https://github.com/shreyashampali/ho3d) | Occluded hand-object pose examples. Dataset terms restrict commercial use and redistribution. Some helper instructions use legacy Python. | Study occlusion cases. Do not add its dependencies or data. |
| [DexYCB](https://dex-ycb.github.io/) and [toolkit](https://github.com/NVlabs/dex-ycb-toolkit) | Dataset CC BY-NC 4.0. Toolkit GPL-3.0. Multi-view human grasps paired with object poses. | Useful benchmark design for spoon/shaft studies. No production training or asset reuse. |
| [HOT3D](https://github.com/facebookresearch/hot3d) | Apache-2.0 API. [Data agreements](https://www.projectaria.com/datasets/hot3d/license/) distinguish sequences, annotations and object assets. MANO additionally gated. | Useful for egocentric occlusion and object tracking. Keep external data outside the pipeline. |

## Anatomy, IK and review

Use the named MCP/PIP/DIP landmarks to distinguish socket spread from finger flexion. Thumb opposition involves the metacarpal. Avoid inserting an extra segment to reach a handle. The supplied numeric limits are conservative art-direction defaults for the study skeleton, not fitted medical norms. Keep axial roll in the forearm. A sharp angle concentrated at a single wrist ring usually requires weight redistribution.

For a new task record five views of approach, first contact, full load, release and recovery. Lock targets in the object's local frame while the grip bears weight. Keep whole-chain length and test the palm as well as the tips. During release remove the contact requirement explicitly rather than increasing tolerances. Compare neighboring samples and a backward seek for jumps and sliding. Look for a supported thenar pad, separate interdigit valleys, taper past DIP, one clear thumb IP crease and continuous wrist normals. A generated study is an art-direction reference, never proof of a valid binding.

### Evidence behind the review decisions

These are readings of the research abstracts. No participant images, motion data or model weights from these studies are used.

* [In vivo thumb CMC motion in pinch, grasp and twist](https://doi.org/10.1007/s11999-013-3063-y) found coupled rotations during functional tasks. [Finger–thumb opposition](https://doi.org/10.7717/peerj.5763) found a substantial, smooth contribution from the thumb. Review the sweep of its metacarpal from two views and check where the pad faces. A third phalanx would lengthen the reach incorrectly.
* [Grasp affordances and end-goals](https://doi.org/10.1371/journal.pone.0025203) found placement depends on the object and intended action. Compare the supporting little finger on an apple with the outer fingers of a delicate stem grip. Keep separate contact sets for these tasks.
* [Multi-constrained hand IK](https://doi.org/10.1109/EMBC.2012.6347551) discusses prioritizing constraints. Here the fit minimizes a weighted cost, followed by hard geometric rejection. Retain anatomical limits and contact checks if the soft objective produces a poor match. The fitter does not implement that paper's solver.
* [Monocular finger kinematics](https://doi.org/10.1371/journal.pone.0276799) reports occlusion-dependent error with OpenPose. Do not transfer those numerical errors to MediaPipe. Compare each estimated tip with a projection from the actual rig before using it as an artist guide. A hidden tip remains uncertain even when two positions coincide in screen space.

### Reproducing the local depth experiment

[Research pair manifest](workflows/research-pair.json) pins the card revisions, repository filenames, file lengths and LFS SHA-256 values. The [SD 1.5 card](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5/tree/451f4fe16113bff5a5d2269ed5ad43b0592e9a14) identifies CreativeML Open RAIL-M and describes research use. The [depth card](https://huggingface.co/lllyasviel/control_v11f1p_sd15_depth/tree/539f99181d33db39cf1af2e517cd8056785f0a87) is tagged OpenRAIL. Review both sets of terms and usage restrictions before selecting a production model. Public availability alone does not confer production clearance. No MANO asset, human interaction dataset, custom ComfyUI node or model file ships in this directory.

For an exact repeat, use the single-file checkpoint and the depth ControlNet file in the manifest. They may be renamed locally. Verify both with `python verify_models.py /local/checkpoint.safetensors /local/depth.safetensors`. This optional offline check streams the files and does not deserialize weights. It certifies only an exact byte match to the documented experiment. Other reviewed model pairs need their own provenance.

The first two reference runs used seed 307 and 24 Euler steps at 0.32 denoise. These timings are observations on the isolated CPU worker. Background load and cache state varied.

| Input | Server time | Pixels changed by more than one RGB level | Maximum change on black mask pixels | Visual decision |
|---|---:|---:|---:|---|
| Pia dorsal, 512 × 512 | 19 min 03 s | 33,687 | 0 | Tendon relief softened and the wrist color seam remained. Keep the source. |
| Leo palm, 256 × 256 | 273.63 s | 6,768 | 0 | The spoon edge held, but the nails distorted and the thumb base darkened. Reject the study as an asset. |
| Leo palm repeat, 256 × 256, denoise 0.15 | 174.76 s | 6,753 | 0 | Thumb discoloration remained and the outer nail still broke up. Keep the original. |

The Leo repeat held the source layers, camera, seed, checkpoint, depth conditioning and sampler settings fixed except for denoise. Mean absolute RGB difference over nonzero source-mask pixels decreased from 11.37 to 7.82 levels. This measures change, not anatomical accuracy. These trials support using the workflow for controlled reference review. They do not establish that diffusion fixes topology or produces ready-to-ship textures.
