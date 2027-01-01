# Jaw crossings and lower rim visibility

Run from this directory with the local [gallery setup](README.md#benchmark-the-gallery).

```sh
CHROME=/usr/bin/chromium python benchmark.py http://127.0.0.1:8767 /tmp/jaw --contacts --size 1344
python review.py /tmp/jaw
for d in /tmp/jaw/*/motion.json; do python contacts.py "$(dirname "$d")" || exit 1; done
python jaw_light.py /tmp/jaw
```

Inspect the marked `jaw.html` and matched views in `review.html`. Use 448 for a faster first pass. Keep the same scale when comparing results. The production nape test samples particular actors and poses for normal limits. This separate sweep covers every 30 Hz sample for Chef Leo, Aline and Visitor 03. It does not change the production gate.

## Method

1. Follow each longitudinal neck edge from the top down through the moving neck. Keep the nearest hit per segment and stop on the first intersecting segment. Restrict the target to the skull loft, excluding eyes, equipment and hair. Report distance travelled along the edge in world millimetres. A hit establishes a crossing at the sampled column. Path length is different from shortest surface distance or signed volume overlap.
2. Interpolate skull normals with barycentric weights. Interpolate neck normals along the segment. Apply inverse transpose and normalize both before computing the angle. Compare adjacent samples of the same column. Track maximum angle both overall and with an unobstructed ray toward a review camera. Do not assume high normal angles are always errors. The underside of a jaw can form a deliberate corner.
3. Trace upward from the bottom toward the labeled shirt surface. Report direct hits and misses separately. An open collar can surround a neck without cutting through it. Check every lower-rim vertex toward all five cameras against the combined body mesh. Report any open ray. Exclude self hits within 0.001 mm. Use the nearest blocking distance only as a visibility diagnostic. It may include the neck itself. Occlusion is no guarantee of fabric overlap. Test gaps between columns separately.
4. Save the highest camera-visible angle as the seam pose. Estimate its projected tangent from the adjacent two column crossings. Sample five parallel strips within ±1 mm along the tangent. Compare median display luma at ±1 mm across the edge with bilinear filtering and RGB weights 0.2126, 0.7152 and 0.0722. Reject strips containing background or over 25 mm depth range across ±3 mm. With fewer than three valid strips withhold the score. This is a local rendered contrast in 8-bit code values, including lighting and material differences. It cannot isolate a shader defect.

The contact CLI exits 1 for missing jaw hits, an exposed lower rim or an exceeded optional `--max-angle` (all crossings including hidden ones). Set limits only after calibration. A direct shirt miss alone is informational. Other scene objects outside the merged body and transparent materials are outside the ray test. These meshes have distinct topology from the Heroes.

## Measurements

At revision `0b5021905ffc443afd7693efd5aa474d5258b15e` all 11,206 jaw samples intersected and all 56,030 lower-rim rays were blocked. The full measured frame arrays matched between 448 and 1,344 px. Landmark replay error was zero. Use the per-actor numbers below to reproduce the worst sightings.

| Actor | Minimum jaw path mm | Direct shirt hits / samples | Largest visible angle and time | Largest angular step | Luma change at 448 / 1344 |
|---|---:|---:|---|---:|---:|
| Chef Leo | 34.27 | 3,841 / 3,913 | 108.13° at 9.400 s, underside | 4.82° | 17.48 / 17.14 |
| Aline | 35.35 | 1,928 / 3,913 | 107.36° at 0.467 s, profile | 4.84° | depth edge |
| Visitor 03 | 53.57 | 918 / 3,380 | 82.41° at 8.600 s, profile and underside | 1.02° | 12.71 / 15.72 underneath |

Aline's largest angle overall was 107.77° at 4.700 s and occluded in the five directions. In profile the visible junction borders the background. Visitor 03 also had a depth edge in profile. Neither profile gives a reliable two-sided luma measurement. Prioritize Chef Leo's under-jaw line for a controlled normal study. Preserve the chin plane and inspect directional light and shadow before softening a real crease.

## Compare an isolated normal adjustment

```sh
CHROME=/usr/bin/chromium python benchmark.py http://127.0.0.1:8767 /tmp/normal-study --normal-study --size 1344
python normal_review.py /tmp/normal-study > /tmp/normal-study/results.json
```

Open `normals.html` locally. The extra renders run only at the selected seam pose. Each starts from the same untouched input normals. On the anterior half of the upper two neck sections, rotate the normal toward the downward longitudinal tangent. Weight by the positive part of the anterior cosine. Use half strength on the middle section and full strength inside the skull. Restore the original array in a finally block. No geometry, materials, face normals, camera settings or motion inputs change. The experiment remains inside disposable test pages.

At 1,344 px the original 45 PNGs and motion JSON per actor remained byte-identical to the separate control run. All 45 variant renders preserved dimensions, alpha and fully selected hair pixels.

| Underside ΔY′ | Baseline | 10° | 20° | 30° |
|---|---:|---:|---:|---:|
| Chef Leo at 9.400 s | 17.14 | 15.82 | 13.62 | 10.75 |
| Visitor 03 at 8.600 s | 15.72 | 13.38 | 10.81 | 8.07 |

Aline's peak visible angle is on the profile silhouette. The depth screen rejects a luma comparison there. Review the matched panels manually. The 20° trial is worth reviewing on the two measured poses. It lowers local contrast by about 21% and 31% respectively. A larger tilt also darkens more of the visible throat. For Visitor 03 at 20° the 99th percentile of the largest absolute RGB channel change among affected underside pixels is seven levels, with an isolated maximum of 23. Review edge pixels and other lights. A small luma difference by itself does not establish anatomical correctness. This test does not establish temporal stability of a normal adjustment or justify a global production change.
