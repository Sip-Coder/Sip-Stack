# Five-view movement study

Baseline `f6d1156f36cf8590d1df52c37fbe3280e2fbecde` in Upgrade II. Reproduce with the [capture commands](README.md#benchmark-the-gallery). Each actor runs in a fresh gallery page. The probe checks the cast index, name and tab. It observes the build groups in memory and restores the factories. No actor files or gallery settings are written.

Use the front to compare proximal shoulder height and tilt, the rear for trapezius slope and nape clearance, profile for head carriage and throat collapse, elevated for the part and crown, and underside for jaw attachment and stray cards. All views share a fixed 720 mm square field, distance 2 m and body-relative lighting. They follow the head with a fixed vertical offset. Camera tracking removes travel from the sheet. Inspect the raw tracks for movement.

## What the numbers mean

- At 30 Hz, find the largest shortest quaternion rotation from the initial head orientation **relative to the body**. The peak step measures consecutive relative rotations. A fast step is a review cue. Evaluate it against the action timing. Angles in the raw file are XYZ components of a YXZ decomposition in degrees. Use quaternions for differences.
- For Uni and ISG, the skull origin is the midpoint of opposite temple samples. Its orientation comes from those temples and the front of the portrait ring. The lower reference is the second of four neck sections. The top three rows span the moving part. The first row flares into the buried lower attachment. The caliper minimum includes the taper inside the skull. Bend is the largest turn of a longitudinal column at the middle moving row. Normal step is the largest change at a corresponding vertex over time in world space, including rigid movement. Inspect spatial seam angles separately.
- Use the same 24 sleeve vertices throughout each clip, selected by proximity to a point 170 mm lateral and 50 mm below the reference centre at time zero. The larger of the two ranges of head-to-patch distance measures coupled movement, including garment motion. It cannot determine clavicle rotation or anchor error.
- The Heroes use chest and head transforms and both upper arm origins. Their head pivot is near the neck. A rigid distance between pivots supplies no evidence of skin thickness or muscle strain. Omit unavailable surface metrics.
- Replay the start and the measured peak. Heroes reset the controller then step forward at 60 Hz. Campus and museum use absolute times. Compare maximum component error across landmarks, relative orientation and available ring positions and normals with a 1e-6 tolerance. This does not test every strand or material.

## Measurements

The 1,104 samples cover 10 s each of the Uni actions, the walk and study interval for ISG, and 4 s each of Emote. All five returned zero replay error on the measured components. All ten camera sets recovered the independently projected head point within 0.001 mm. This round trip tests calibration, independently of whether a human can identify a hair root.

| Cast | Peak ° @ s | Largest step ° @ s | Head to shoulder range mm | Min width / advance mm | Peak bend ° @ s | Max normal step ° |
|---|---:|---:|---:|---:|---:|---:|
| Uni Chef Leo 027 | 32.73 @ 4.83 | 2.41 @ 3.83 | 28.09 | 74.67 / 76.71 | 10.52 @ 4.20 | 1.76 |
| Uni Aline 074 | 45.20 @ 3.20 | 2.48 @ 2.73 | 18.21 | 74.18 / 73.36 | 16.63 @ 9.50 | 1.40 |
| Heroes Roma 001 | 10.61 @ 1.20 | 8.33 @ 0.10 | 0.00 | — | — | — |
| Heroes Sippy 000 | 24.82 @ 0.97 | 12.02 @ 2.20 | 0.00 | — | — | — |
| ISG Visitor 03 134 | 24.34 @ 6.47 | 1.28 @ 5.93 | 6.75 | 74.88 / 77.25 | 12.49 @ 8.27 | 1.53 |

## Findings from start and peak

- Chef Leo lowers his gaze. His profile exposes the throat and moustache, while the toque hides the crown. Use the initial underside for lip contact. The peak hand crosses the lower face.
- Aline lifts her chin. The braid crosses the rear neck and the bowl blocks the low view. Use profile and rear together. Her peak bend at 9.50 s falls outside the two sheet poses. Include it when fitting correctives.
- Roma's hair ends overlap the scarf and backpack from behind. The scarf hides the neck, so require isolated mesh evidence before clearing this junction.
- Sippy's rear crop makes the hairline easy to compare. The raised hand covers the jaw in the peak low view. The 2.20 s head step coincides with leaving Emote. The action starts at tick five and its timer resets after 2.1 s in the gallery controller. Refer timing to motion before fitting a corrective.
- Visitor 03 turns during the study pause. The bun projects behind the skull in profile and the short pale locks expose the rear transition against darker skin. Review both sides of the collar in this pose.

No detached head was evident in these views. Positive column advance alone cannot rule out openings, hidden intersections or floating hair. Use the existing production nape check for burial and inspect root attachment independently.

## Reconstruct a marked point

Select the **same physical feature** in at least two sufficiently separated views of one pose. Use a third view to challenge the match. For example, an input file with illustrative coordinates can contain `{"part":{"front":[224,120],"profile":[225,120]}}`. Run

```sh
python multiview.py /tmp/neck-take/roma-001 peak matches.json
```

Use coordinates from the full square PNG measured from the upper left edge. The first pixel centre is (0.5, 0.5). The tool solves the stacked orthographic equations in metres and reports the largest reprojection residual. Front plus rear alone is degenerate. It rejects out-of-frame observations, a singular value ratio below 0.05 and errors over 1.5 px by default. Silhouettes slide with the camera. Use distinctive fixed roots or temporary fiducials. Check visibility separately. A low residual cannot prove a correspondence, recover occluded follicles or align different poses. The capture matrices use Three.js column-major storage. Map Y-up coordinates to Blender Z-up as (x, −z, y) after resolving the asset origin.
