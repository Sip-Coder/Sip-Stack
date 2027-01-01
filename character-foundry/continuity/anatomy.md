# Skull, cervical column and shoulder reference

## Mark the moving boundaries

In a neutral duplicate, record the base of skull, mastoid tips behind the ears, mandibular angles, suprasternal notch, sternoclavicular joints, lateral clavicles, acromia, C7 and posterior hairline. Pick on skin or a verified underlying landmark. Record offsets when the rig joint is a proxy. Capture both sides. A garment edge moves independently of the clavicle.

Build a thorax frame with its right direction along the shoulder line, vertical direction from the upper chest to the neck base orthogonalized against right, and a consistent forward sign. Keep the skull frame independent. Use the rest-relative rotation between them for the driver. A moving camera, travelling root or eye glance should not drive a corrective. Reject coincident landmarks and frames that flip handedness.

| Motion | Follow | Failure to look for |
| --- | --- | --- |
| Nod, then look up | Skull rolling over C1, lower cervical bend, jaw moving independently | An open wedge under the chin, a fold above the collar, a rigid pipe pivoting at the shirt |
| Turn both ways | Upper cervical rotation and gradual transfer through the free neck | A single twisting ring, inner collapse or a sliding rear hairline |
| Tilt, then tilt while turning | Short side compresses, long side lengthens, ear approaches shoulder | Mirrored rigid ridges or an ear passing through a raised shoulder |
| Reach, lift and release | Clavicle and acromion move with the shoulder girdle while the head can stay level | Shoulder elevation dragging the jaw or stretching the throat |
| Smile, blink, speak | Lip and eyelid surfaces move under their attached roots | Lashes entering the eye or moustache tips pinning both lips together |

The atlanto-occipital articulation contributes to nodding. The atlas and axis permit substantial rotation. Lower segments also contribute, with coupled motion. Do not impose a universal split of angles or cap an actor's authored range. [Cervical spine reference](https://teachmeanatomy.info/neck/bones/cervical-spine/).

### Reusable muscle guides

- For each sternocleidomastoid (SCM), draw two paths from the manubrium and medial clavicle toward the same-side mastoid and superior nuchal line. Compare each posed path length to its own rest length. A left turn can bring out the right SCM. Right side bending shortens the right side. A bilateral contraction can flex the lower neck while extending the upper segment. Avoid two identical cords across the throat. [Attachments and actions](https://www.kenhub.com/en/library/anatomy/sternocleidomastoid-muscle).
- Trace the upper trapezius as a broad sheet from occiput and nuchal ligament toward lateral clavicle and acromion. Continue toward the scapular spine and upper back. Compare its slope in a shrug and a head-only nod. Use measured shoulder motion to set the outer end. A length change is a visual cue, not evidence of muscle activation. [Trapezius reference](https://teachmeanatomy.info/back/muscles/superficial/).
- For a simple loft, lock the attachment bands in their respective frames. Interpolate free centres using end tangents in those frames. Distribute rotation with a smooth monotone weight and check every longitudinal edge for a reversal. Keep the section profile independent of the tangent length. A wide flare can hide an opening in one view while pinching another.

## Diagnose before correcting

1. Disable shading embellishments on a copy. Inspect skin geometry without hair, then with the visibility and garments used in the shot. Trace both ends into the mating surface of the same pose. Test actual overlap, not screen-space contact. Do not hide an opening by painting a dark strip.
2. Compare ordinary smooth linear skinning with dual quaternion skinning (DQS) on identical normalized weights. Keep endpoint bands single-influence. DQS can help axial twist but can bulge at bends. Resolve antipodal quaternion signs together, normalize the dual quaternion and keep scale or shear outside the rigid reference. Check continuity near 180° and when the dominant influence changes. See [Kavan et al.](https://users.cs.utah.edu/~ladislav/dq/index.html) and [Blender's deformation implementation](https://github.com/blender/blender/blob/main/source/blender/blenkernel/intern/armature_deform.cc).
3. In a Blender duplicate, compare Armature modifier **Preserve Volume** on and off at identical frames. For a residual crease sculpt a local difference against the skinned pose. Convert that difference into the author's shape-key space before the armature or use an explicit post-skin corrective, never both. Fade displacement to zero at skull and collar. Drive left and right separately from signed relative rotation. For a nod plus turn, subtract the single-axis corrections before learning the combined residual. Test half-strength, combined extremes and return to zero. [SMPL](https://smpl.is.tue.mpg.de/) provides a research example of pose-dependent offsets, not an asset dependency.
4. If geometry holds but an edge changes with the light, compare normalized normals on the actual crossing. Transform normals with the inverse transpose of each mesh transform and interpolate on the surface. Check split vertices, tangent handedness, normal map convention, material roughness and baked occlusion separately. Blend only across intended continuous skin. Rebuild from the current pose each frame. A temporal filter can obscure an error during playback and fail during seeking.

## Existing production controls

The Upgrade II neck work in [#264](https://github.com/Sip-Coder/Sip-Stack/pull/264), [#282](https://github.com/Sip-Coder/Sip-Stack/pull/282) and [#313](https://github.com/Sip-Coder/Sip-Stack/pull/313) distinguishes centreline leverage, museum jaw shading and the separate Astra bridge. Retain those checks. The Foundry fixture has different topology and independent limits. Never transfer its width or bend budget directly to a production rig.

## Interpreting the landmark fixture

The [reference chain](cervical.py) uses seven 20 mm links to illustrate distributed rotation. Each row of FRACTIONS describes the cumulative fraction of nod, turn and roll at a level. Rotations use fixed axes in Z, X, Y order. Each link follows the normalized sum of adjacent up axes. This preserves the segment lengths and reaches the specified final orientation. The skull base translates freely in this illustration. Do not drive an existing anchored rig from those coordinates. For observed motion, the checker reads the supplied points directly. Fit any anchored inverse solution with the body owner.

The two schematic SCM paths start at the upper sternum and 20% along the clavicle chord. The trapezius drawing reaches 86% along that chord and the acromion. The broad overlay represents a region for review. Chords omit wrapping, fascial sliding, insertion width and muscle recruitment. The jaw distance is measured to the inner clavicle. It does not measure under-chin contact. These fractions, angles and limits are synthetic controls. Calibrate them against approved surfaces before drawing anatomical conclusions.

In the fixture a 50° left turn lengthens the left sternal span by 6.7% and shortens the right by 8.2%. Raising only the left shoulder by 15° shortens the upper left trapezius span by 11.9%, with zero change on the right or in either sternal span. A common rigid transform must leave all lengths and bends unchanged. Check for this invariance before interpreting artist data. Use the combined last second to review how separate channels interact.
