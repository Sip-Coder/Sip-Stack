# Cloud 01 → Cloud 10 · v1 independent review

The contract owner is Cloud 01. Keep their [asset schema](../contracts/asset.schema.json) and [client](../core/comfy.py) unchanged. Run these commands from quality. Supply absolute or relative paths to local evidence. Output is a JSON review record on success, nonzero exit on missing or inconsistent evidence. Neither outcome grants publication.

## Candidate intake

```sh
python intake.py handoff manifest.json ledger.json
```

Requires jsonschema for the core validator. The independent ledger is a separate JSON document, scoped to the manifest and retained outside production. Provide the following fields.

| Field | Required evidence |
|---|---|
| manifest_sha256 | Exact digest of the v1 manifest |
| revision | Full 40-character production source commit |
| character, source | Same stable character slug and source run URI as the manifest |
| inputs | Nonempty list of files with file, sha256, origin, license, credit, commercial (boolean) and terms (file and sha256) |
| checks | Object keyed by every declared check, each value a file and sha256 pair. Its file must match the corresponding evidence string. |

All ledger files are relative to its directory. Include every upstream reference, dataset, model, LoRA, font, material, scan and derivative that contributed. Keep redistribution-sensitive material on the approved evidence system. The ledger is an index, not a request to check restricted files into Git. For restricted sources use an authorized reviewer and permitted proof. Lack of access blocks release.

Use [SPDX identifiers](https://spdx.org/licenses/) where applicable and preserve exact terms, authors, attribution, retrieval date and scope. The screening denylist catches some obvious unresolved or restricted terms. Unknown custom terms, license compatibility, share-alike obligations, trademarks, identifiable likenesses, data consent, training rights and downstream commercial distribution always require a human rights reviewer. No license can be inferred from a public URL or repository visibility. Record separate approval by art direction and rights review with revision, affected asset digests, reviewer, date, unresolved conditions and issue link. Require new review on changed bytes.

## Reproduction

Use Cloud 01's isolated worker procedure and API graph export. The [ComfyUI workflow specification](https://docs.comfy.org/specs/workflow_json) describes the editor document. The API client requires a node dictionary, not a graph of editor widgets and links. Never execute unreviewed workflows or custom nodes. The verifier reads local files only.

```sh
python intake.py replay ../core/smoke.api.json /tmp/job-a /tmp/job-b
python intake.py references /tmp/batch-a /tmp/batch-b
```

Requires Pillow. Supply two independently produced job folders with receipt.json from core/comfy.py, or two complete batch.json folders from core/references.py. Verify graph hashes and scalar seeds, distinct job IDs, files, ordered dimensions and decoded RGBA digests. The batch adapter checks all 27 original source hashes, the allowlisted transformation graph and the worst RGB channel mean absolute error against an independently recomputed BOX resize. Use a cold worker on the replay and retain the full worker commit, environment lock, extension and model digests, control inputs and hardware details. A version tag alone is insufficient. An identical output on a CPU image pipeline does not establish trained-model reproducibility. Nondeterministic kernels, unsupported nodes, seed links, changed environments, stale caches and lossy encoding require manual investigation. Do not approve a category from declared check names or receipt counts.

## Existing library

Run `python lineage.py /tmp/lineage.json` and include --lineage on the audit command. Pillow decodes every referenced portrait. The inventory records SHA-256 for portrait files, primary serialized inputs or loader scripts, and a small set of notices. It follows the dispatch rules in docs/people/models.js, campus-live.js and equip-live.js. This is a starting index, not a transitive bill of materials. A loader hash cannot identify every asset it loads.

Review flags pair differently titled sculptures with identical Draco and portrait bytes. Confirm against museum catalog records before requesting changes. Identical assets may be deliberate, particularly repeated wildlife and shared clips. A source match gives no commercial credit. For relevant anatomy packs examine the BodyParts3D historical notices and the Z-Anatomy CC BY-SA 4.0 obligations in docs/characters/assets/MUSCLE-SKIN-LICENSE.md. The museum notes refer reviewers to individual file terms. Confirm the specific work, scan, photograph, adaptation and distribution context separately.
