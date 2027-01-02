# Sip Character Foundry

Offline experiments for Sip-Stack. This folder has no runtime dependency from Original or Upgrade II. Treat graphs and custom nodes as code. Only execute reviewed, trusted inputs.

## First local job

Use Python 3.11+ for the client. From this folder, with a trusted local worker listening on port 8188, run

```sh
python core/comfy.py core/smoke.api.json /tmp/sip-first-run
python -m pip install 'jsonschema>=4.18,<5' Pillow
python -m unittest discover -s core
python core/live_smoke.py
```

The CLI only needs the standard library. It prints the job ID and writes PNG, JPEG, WebP or MP4 outputs up to 64 MiB each and a final receipt with hashes. Use a new folder per attempt. Never ingest a partial folder without a receipt. Signature checks do not guarantee successful decoding. The live test decodes three solid-color outputs and requires HTTP 400 for an unknown node. Worker outputs persist until cleaned by the operator.

## Worker setup

Tested on Linux x86-64 with Python 3.12.14 and [ComfyUI 0.50.0](https://github.com/Comfy-Org/ComfyUI/tree/0aa03ca6f28b8002ead556df2a00683e9ee023c3). In a separate scratch directory use an isolated environment. The CPU dependencies alone take several GiB including caches.

```sh
git clone https://github.com/Comfy-Org/ComfyUI.git
cd ComfyUI
git checkout 0aa03ca6f28b8002ead556df2a00683e9ee023c3
python -m venv .venv
. .venv/bin/activate
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r requirements.txt
python -m pip check
python main.py --cpu --offline --disable-all-custom-nodes --listen 127.0.0.1 --port 8188
```

Keep the worker private. Use an authenticated tunnel for remote self-hosted instances. Hosted Comfy Cloud credentials and endpoints are outside this client. No weights required for the smoke test.

## Protocol

Export **API format**. A graph maps string node IDs to class_type and inputs. A link like ["1",0] selects node 1's first output. The editor's nodes/links format requires export first. Check GET /system_stats and /object_info/{node_class} before adopting a workflow. POST /prompt with prompt and client_id, then poll GET /history/{prompt_id}. Require completed success before GET /view using filename, subfolder and type. For interactive progress use /ws?clientId=... with the same client ID and filter events by prompt_id. The current implementation polls. See the [server](https://github.com/Comfy-Org/ComfyUI/blob/0aa03ca6f28b8002ead556df2a00683e9ee023c3/server.py) and [official examples](https://github.com/Comfy-Org/ComfyUI/tree/0aa03ca6f28b8002ead556df2a00683e9ee023c3/script_examples).

An HTTP validation error requires graph repair. For execution errors inspect history and worker logs. A timeout does not cancel queued work. Check history and queue before resubmission, especially for partial node errors. Resume via Client.wait(job_id) and Client.retrieve(outputs, fresh_directory). Avoid automatic POST retries and global interrupts on shared workers.

For [custom nodes](https://docs.comfy.org/custom-nodes/overview), prefer built-ins. Review Python code, node dependencies, licenses, install hooks and network access. Pin the revision, test in a disposable environment without secrets, register the extension and verify its node signatures using object_info. Only whitelist audited folders. Record versions with each workflow.

## Team contract

| Cloud | Directory | Primary evidence |
|---|---|---|
| 01 | core and contracts | Client, validation and integration |
| 02 | faces | Identity and expression |
| 03 | hands | Digit continuity and grip |
| 04 | anatomy | Skeleton and gait |
| 05 | wardrobe | Fit and penetration |
| 06 | materials | PBR and texture budgets |
| 07 | continuity | Neck and hair |
| 08 | motion | Timing and jerk |
| 09 | interaction | World contact |
| 10 | quality | Independent certification |

Each team owns its directory. Use local names for working files and the [v1 manifest](contracts/asset.schema.json) for handoff. Provide a stable character key with appearance or rig ID, department, kind and immutable three-digit version, for example pia-033-hands-grip-v001.png. Increment the version for changed bytes. Keep large assets outside Git. Supply an adjacent manifest per exported file with its SHA-256. Source should link to an immutable run record including character revision, input permissions, graph and model hashes, seeds, nodes and software versions. Record license terms and evidence for every check.

Run `python core/gate.py path/to/manifest.json`. Experiments, unknown rights, missing mandatory fields, untested or failed checks and mismatched files block candidate review. The validator checks declarations and file integrity. It cannot authenticate the evidence. Cloud 10 independently reviews evidence and reproduction before a separate release PR. Existing department reports remain inputs, not automatic certifications.

[Operations, pricing assumptions and production roadmap](OPERATIONS.md)

[Live Pia hand registration and Visitor 03 gait evidence](core/evidence/)

## Process and asset boundary

Keep ComfyUI (GPL-3.0) outside the repository. Run it as a separate local process and exchange reviewed graphs and licensed media over its HTTP API. Check the licenses of models and custom nodes independently. The material height field is bake-only. The three resident textures are base colour, normal and ORM. Roma uses the catalogue’s gold wool surface on her jacket.
