# Body source and movement decisions

## Acquisition and rights

| Source | Useful detail | Production decision |
|---|---|---|
| [SMPL](https://smpl.is.tue.mpg.de/), [SMPL-X](https://smpl-x.is.tue.mpg.de/) and related SMPL+H | Shape-dependent joint centres, pose correctives and skinning. SMPL-X includes extra articulation outside this lab. | Read the specific model terms separately from the [reference implementation](https://github.com/vchoutas/smplx/blob/main/LICENSE). The latter limits use to noncommercial scientific research. No weights, regressors, topology or derived fits ship here. |
| [MakeHuman and MPFB](https://static.makehumancommunity.org/about/license.html) | Adjustable proportions, base mesh and exportable skeletons. | Core assets are CC0. MakeHuman code is AGPL and MPFB code GPL. Use their export workflow, retain a per-asset manifest for clothing, morphs and other add-ons, and check [MPFB terms](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md) by version. |
| [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/python) | 33 landmarks, normalized image points and hip-centred world estimates. | [Framework](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE) is Apache-2.0. Verify the chosen task bundle. Hip-relative coordinates lose travel. Without external camera and root calibration, keep them out of world contact measurements. |
| [OpenPose](https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/LICENSE) | [Output formats](https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/doc/02_output.md) include pixel triplets and multiple joint orders. | The CMU implementation has noncommercial restrictions. The lab can emit keypoints from owned poses without running that detector. |
| [DWPose](https://github.com/IDEA-Research/DWPose/blob/main/LICENSE) and [MMPose](https://github.com/open-mmlab/mmpose/blob/main/LICENSE) | Whole-body detection and COCO joint ordering. | Apache-2.0 repositories. Check each pose checkpoint, detector, training-data terms and input footage separately. Prefer owned footage or procedural landmarks when provenance is unclear. |
| [Rigify](https://github.com/blender/blender-addons/blob/main/rigify/rigs/limbs/limb_rigs.py) | Generated control rig with IK/FK switching, poles and stretch controls. | Use in Blender. The linked GPL implementation is a reference for controls, not a bundled dependency. Verify generated scripts and add-ons independently when distributing. |
| [ComfyUI ControlNet examples](https://comfyanonymous.github.io/ComfyUI_examples/controlnet/) and [auxiliary preprocessors](https://github.com/Fannovel16/comfyui_controlnet_aux) | A pose raster guides image generation. | Supply a rendered pose directly. No detector nodes, model downloads or checkpoint licences are implied. Review both the base model and the matching ControlNet model card before inference. |

The unrestricted starting path is the procedural skeleton in this directory
and a pose authored by the team. For a mesh, start with audited CC0 assets.
Record the URL, version, file hash, terms, attribution, subject consent and
permitted use for each external asset. Code and model rights are distinct.

## Proportion calibration

[US NHANES 2015–2018, tables 24–29](https://www.cdc.gov/nchs/data/series/sr_03/sr03-046-508.pdf)
reports upper-arm surface lengths in centimetres. The medians below are
descriptive checks on reference selection. The acromion-to-olecranon
measurement differs from a rig's shoulder-centre to elbow-centre distance.

| Age | Female | Male |
|---|---:|---:|
| 8 | 27.5 | 27.8 |
| 18 | 35.4 | 38.4 |
| 20–29 | 35.9 | 38.9 |
| 80+ | 35.6 | 39.0 |

At age 8 the upper-leg median is 29.8 and 30.7 cm respectively. At 18 it
is 39.0 and 42.3 cm. Limb ratios change with growth. A uniform rescale can
misplace the elbow, patella and heel. Within adult groups the distributions
overlap. Calibrate stature, shoulder breadth, pelvis, rib cage depth, upper
and lower limb lengths independently. Test a broad torso with narrow hips,
a wider pelvis and a short reach as well as long limbs. Avoid inferring
mobility or a stooped pose from age, weight or sex. These US survey groups
are not universal shape presets.

## Rig and movement review

1. Fit the hip centre inside the pelvis. Keep the knee hinge between the
   condyles and the ankle pivot between the malleoli. Place sole markers
   on actual footwear. Check the calf to heel transition in profile.
2. Place the shoulder joint inside the deltoid, offset from the garment.
   Move the shoulder girdle with the reach before forcing extra humeral
   rotation. Read the negative space between the upper arm and ribs in
   front and three-quarter views. Sample sleeve and torso surfaces for
   clearance separately. A centreline distance alone cannot prove contact.
3. Keep upper-arm and forearm rotation distributed across the sleeve.
   Examine the armpit fold, elbow volume, groin, knee crease and ankle in
   neutral, full reach, squat and heel lift. Compare the skinned silhouette
   against joint trajectories. Correct weights or pose shapes locally.
4. In Blender fit the metarig in edit mode, preserve bone rolls and a slight
   forward knee bend, then generate Rigify. Align source and target rest
   bases and units. Set IK stretch to zero for loaded chains. Match and
   key IK/FK controls before changing modes. Bake evaluated deformation
   bones in world space, mapping Blender Z-up to (X, Z, -Y). Use evaluated
   endpoints rather than controller origins. Recheck length after export.
5. Preserve stance intervals during [motion retargeting](https://graphics.cs.wisc.edu/Papers/1998/Gle98/).
   Pin heel, sole, then toe in the support frame. Blend the constraint into
   adjacent swing frames. Adjust pelvis reach before solving both legs and
   report any incompatibility. See [Kovar et al. on footskate cleanup](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup/).
6. Distinguish load acceptance from a knee collapse. Read flexion and
   flexion rate together with support and root height. Inspect cadence,
   double support, step asymmetry and shoulder counter-swing. A carry or
   pick can deliberately suppress arm swing. Use [Soucie et al.](https://doi.org/10.1111/j.1365-2516.2010.02399.x)
   for age-dependent ROM context. Screening limits are animation review
   settings, without clinical meaning. Unsigned three-point angles cannot
   diagnose hyperextension, axial twist or ligament loading.
7. [De Leva](https://doi.org/10.1016/0021-9290(95)00178-6) discusses the
   dependence of segment inertia estimates on landmark definitions.
   A coarse body centre projected outside a moving stance can be normal.
   Account for carried mass and acceleration before drawing conclusions.
