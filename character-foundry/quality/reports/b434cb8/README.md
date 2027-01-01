# Certification decision

**Hold release.** The production gate passed. Independent evidence does not yet support full character certification. [Ranked scorecards](scorecards.csv) · [Coverage and production timings](summary.md)

The unit of review is a cast appearance at the source commit in the summary. Catalog scores are excluded. Reused portraits earn no shared points. No Original files, production checks, department sources or workflows were edited by the QA batches.

## Remediation order

1. **Profile the six high-triangle appearances.** The largest is #467 at 310,868 triangles. Inspect grouping and props before reducing mesh detail. The 250,000 threshold is provisional. The largest geometry plus texture estimate was 29,308,724 bytes on #4. The largest texture edge was 2,048 px. Collect real GPU allocation traces, thermal behavior and device frame times before deciding whether optimization is necessary.
2. **Check #11 Oarsman under load.** The existing test passed its 2 mm penetration limit. The measured rendered overlap of 1.58 mm exceeds the proposed 0.5 mm warning threshold. Confirm intentional pad compression and seat support with the interaction team.
3. **Resolve the four museum title groups.** IDs 487/491, 488/489, 511/515 and 513/514/516 have matching portrait and Draco bytes within each group. Curators should confirm intentional reuse or correct the catalog links. The source index decoded 554 WebP files with 527 unique digests and indexed 112 Draco models, 136 clips and 105 bind rigs. These counts do not establish commercial permissions.
4. **Collect missing evidence.** Prioritize approved facial landmarks, complete body and digit references, garment and prop contact under load, material references and physical phone profiles. Record commercial grants, attribution and share-alike obligations per asset. Require independent source and rights review before release.

## What was measured

- The unchanged production gate covered 576 Original/Upgrade pairs. The dashboard preserves individual readings where they can be matched to the subject. A suite-wide success cannot certify an entire category.
- Cloud 01’s strict runner at `21a5fc98e1d6d9ce8494e1a723c4750482595bcc` with this QA implementation passed 235 Python tests, including 22 QA tests, and 52 Node tests with no skips.
- The Upgrade II screen found no invalid visible draw elements or out-of-range sampled PBR parameters at time zero. Missing semantic parts, hidden geometry, texture intent and complete topology remain unverified. Blender 4.3.2 tested disposable positive, open-cloth and damaged mesh controls only.
- Eight receiving actions supplied 968 sampled poses. Maximum fingertip gap was 0.167031 mm, maximum axial slip was 0.000051 mm and digit vertex intrusion was zero. Repeated and reverse samples reproduced the measured case and grip coordinates. Peak case speed was 0.6193 m/s. These checks cannot detect all between-frame or triangle-interior contacts.
- Chromium 155 and Three r170 produced four views per appearance at 128 × 128. OpenCV 4.11 compared independent runs of the same revision with the same capture code. A preliminary capture encountered a post-run revision-check error. The final snapshot uses two clean runs after that fix. An earlier framing error came from unused indexed-buffer storage. Reframing and pinned probe checks now cover it.
- Of 2,304 camera pairs, 2,298 were byte-identical. Six pairs differed by seven pixels in total, with a maximum channel difference of 3 on a 0–255 scale. Worst SSIM loss was 0.00000644. Silhouette IoU was 1 for every pair and no foreground touched the border. These are repeatability results. A human must approve the reference images and determine whether pose zero represents the character.
- The synchronized software profile used 120 measured frames per sample in a 390 × 844 emulated viewport, including readback under concurrent workloads. P95 was 369.1 ms on #0, 351.6 ms on #63 and 281.3 ms on #466. These are SwiftShader diagnostics only. No physical phone or hardware GPU was measured.
- Two CPU worker runs at ComfyUI commit `0aa03ca6f28b8002ead556df2a00683e9ee023c3` matched 27 of 27 reference frames across 54 jobs. Worst maximum-channel mean absolute error against BOX resize was 0.771256 on 0–255. The second worker started cold with caching disabled. This verifies a deterministic image pipeline, not trained-model inference. No trained model or license was approved.

## Reproduction

See the [runbook](../../README.md), [instrument choices](../../INSTRUMENTS.md), [adapter definitions](../../ADAPTERS.md) and [Cloud 01 interface](../../HANDOFF.md). Use fresh directories for every run. The checked-in files are a compact historical snapshot. Retain the corresponding capture directories, evidence records and raw logs outside the release tree.
