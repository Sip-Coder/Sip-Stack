# Character Foundry · Independent QA

[First independent audit and ranked scorecards](reports/b434cb8/README.md)

This directory is offline tooling. It reads production files and never patches either viewer. Use an isolated checkout with Python 3.11+, Playwright and Chromium. Set CHROME to the browser executable or install Playwright Chromium. From this directory run the following in order, using fresh output directories outside the source tree.

```sh
python -m unittest
python gate.py /tmp/production
python capture.py /tmp/visible
python audit.py /tmp/report --gate /tmp/production --scan /tmp/visible
python smoke.py /tmp/report/index.html
```

The gate wrapper propagates failure. Still run the report after a failed gate. It reads the actual CHECKS tuple and individual terminal results. Missing checks, timeouts or a missing zero exit leave the gate incomplete. The existing gate and its CI remain mandatory. A report command succeeding only means a report was written. For a quality-only commit after a run, supply the original full --revision to audit and capture. The production tree must match. Use --views before the output path to capture four 128 px views. Optional integer arguments after the output select zero-based cast IDs.

## Running an end-to-end audit

Use `python run.py /tmp/qa-run --strict` on an isolated checkout. Install Pillow, NumPy and OpenCV as described in [the instruments guide](INSTRUMENTS.md). The command runs the unchanged gate, captures all actors, compares against a fresh control run or --baseline DIR, measures receiving actions, samples three emulated workloads and writes an asset index. A full sequential run can take over an hour. Each run requires a new folder. Keep the checkout stable and restrict viewing of raw artifacts to authorized reviewers.

A zero exit without --strict means execution succeeded without mandatory rejections. It cannot certify or publish. Exit 1 indicates failed execution or rejection. Strict mode also returns 2 for outstanding coverage or review holds. Use --inventory-only --strict to exercise reporting without any rendering. Check stages.json for diagnostic logs. The independent review of incoming manifests and the separate physical-device and legal reviews remain external requirements.

## Cloud 01 handoff

The interface targets Cloud 01's character-foundry/contracts/asset.schema.json v1 and core/gate.py. Keep department evidence adjacent to immutable versioned artifacts. Submit the manifest, source run receipt, independent observations and rights documentation for the same revision. Never treat the declaration checks as independent passes. Appearance IDs here refer to array position in docs/people/cast.js at a specific commit, including paired and duplicate appearances. Bind the slug to this ID in the review record.

Supply --evidence DIR with one <id>.json per tested appearance. Fields are id, revision, name, tab and observations. Each observation key is from policy.py and maps to samples (positive integer), metrics (rule names with nonnegative worst values), artifact (relative file inside DIR) and sha256 (artifact digest). Use trusted QA output only. A digest checks bytes, not authorship or sample independence. Unknown keys, invalid measurements and changed files fail intake. See test_quality.py for a synthetic example.

## Interpretation

A score counts evidenced categories out of 14. Never normalize by tested count. A partial probe, short run, warning, review or missing input earns zero. A measured breach remains actionable even in an incomplete test. Higher than the first ceiling in policy.py is advisory, higher than the second rejects. Equality is allowed. These are proposed triage thresholds, subject to calibration against approved references. Intentional designs require documented review. No automatic waivers for sculptures, robots or other special rigs.

The independent screen checks visible draw ranges, finite in-range vertices, material parameters, estimated buffer and texture sizes at time zero. It cannot prove anatomical completeness. Texture estimates use RGBA8 and a 4/3 mip allowance per texture identity. Compressed maps, shader resources, render targets, shared images, per-instance buffers and driver overhead can change actual residency. Budget warnings from estimates require profiling. They cannot certify a device.

The queue ranks rejections first, then warnings, review flags, missing coverage and ID. A hold blocks certification. Humans must resolve style, likeness, grip intent, clothing, appearance, rights and exceptions in a separate release review. Independent QA must inspect raw evidence, verify reproduction, record reviewer and source revision and link the passing production gate. This tool cannot publish or grant legal clearance.

## Independent traces and evidence

See [instrument procedures and production check map](INSTRUMENTS.md) and [Cloud 01 handoff](HANDOFF.md). Multiple --evidence directories may be supplied. Do not overlap their categories for the same character. For an automatic point the hashed artifact must itself be JSON with matching revision, id, name and tab, plus samples as an array. Each sample carries a unique nonnegative integer i and the measured fields in policy.py. The verifier recomputes maxima from every reading and checks sample count and identity. For mobile, supply a physical_device identifier with a physical-device trace. A custom adapter must supply the session p95 in each record or use independently measured windows. Treat untrusted or unreviewed traces as inadmissible. Manual review categories stay in review.

```sh
python trace.py /tmp/contacts
python audit.py /tmp/review --scan /tmp/visible --gate /tmp/production --evidence /tmp/contacts --evidence /tmp/views
```

The contact adapter samples four receiving jobs in two editions at 121 equally spaced phases, including the cycle boundary. It observes the live upgraded rig in an isolated page and restores every constructor. Per finger it examines the final five rings against the assigned 15 mm shaft and tests vertex intrusion across all digit rings. It measures axial drift of the loaded index ring and verifies the four case corners against the stand during support. A contact point covers these sampled constraints only. It does not establish full surface clearance between vertices. The leg-length check compares the independent hip, knee and ankle samples to the 38.32 cm segment reference. Replay compares both grip centers and case position across a repeated midpoint and reverse seeks. Neither of those partial measurements grants joint or motion credit.

## Render gallery and queue

Supply --gallery DIR from capture.py --views and optionally --profile DIR from a separate emulation run. The standalone index.html embeds available frames. report.json includes their hashes, foreground counts and bounds. summary.md is suitable for diff review. Keep large reports outside the repository. Search by #ID or name, filter by kind, then choose category and status. Inspect the evidence and policy cutoffs in the selected card. Retain raw inputs alongside a release decision.

A missing or failed capture is held for review. A wholly blank or saturated view rejects the submitted render. Foreground under 16 pixels requires investigation, as do pixels touching the image boundary. Verify framing before assigning an authoring defect. Unindexed pooled vertices can inflate the camera volume, so rigid meshes with more than twice the active extent use the indexed extent. The Village Oarsman adapter reads the rendered pad range from its named production section only. This can expose a stricter QA warning despite a passing production tolerance. It never assigns automatic contact credit.

## Diffable snapshots

Run `python snapshot.py /tmp/report/report.json /tmp/snapshot` to freeze summary.md and scorecards.csv. The CSV includes rank, source cast ID, decision, all category states, measured geometry, estimated texture memory, worst visual losses and findings. Empty quantities mean absent measurements. The summary binds both the QA implementation and production source commits. Archive the full JSON, reports, logs and captures separately. Never reuse a snapshot as a control capture.

You can also open dashboard.html directly and choose a local report.json. This mode reads metrics on your device. The generated index.html includes the four camera views when available.
