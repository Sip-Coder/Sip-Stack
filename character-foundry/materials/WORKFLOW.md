# Reproducible generation

## Author a material

Use Python 3.12 with NumPy and Pillow (tested with 2.3.5 and 13.0.0). Run from this directory. No checkpoint, external image or GPU is needed.

```sh
python -m unittest
python tiles.py denim mobile
python validate.py .lab/tiles/denim-mobile-6
python tiles.py all desktop --seed 42
python validate.py .lab/tiles/*-desktop-42
```

Output goes only to a new ignored directory per recipe. The exporter refuses existing destinations. Use a different seed for a new study. Keep the same seed across resolution tiers. Archive the code revision, recipe and PNGs together. A recipe records tile size, relief, finish, source declaration and SHA-256 for each map. The validator reconstructs the pixels within one code value, checks transfer labels and linear channel ranges, and tests the normal against the 16-bit height derivative. This only admits recipes derived from the local generator. It cannot grant legal rights to imported media.

The procedural field repeats on the unit square. Yarn cycles are even so over-under alternation closes at both edges. Noise lattices wrap before interpolation and the central differences wrap before normal encoding. Inspect a 3×3 repeat under a moving light. For external experiments offset half a tile on both axes, repair the central cross in an owned source and rebuild every affected map from the same field. Never fix a normal seam by blurring RGB independently. Preserve the height scale when changing resolution.

## ComfyUI assistance

Use a disposable local ComfyUI checkout inside the ignored .lab directory. Tested with ComfyUI 0.50.0 at 0aa03ca6f28b8002ead556df2a00683e9ee023c3 and PyTorch 2.16 CPU. Follow the [upstream installation guide](https://github.com/Comfy-Org/ComfyUI#manual-install-windows-linux) in its own environment. No manager, external nodes or models are required. The following assumes that environment is active and the checkout is at .lab/ComfyUI. Start in a fresh study directory.

```sh
mkdir .lab/ComfyUI/custom_nodes/sip_material
cp __init__.py spec.py tiles.py catalog.json .lab/ComfyUI/custom_nodes/sip_material/
python .lab/ComfyUI/main.py --cpu --listen 127.0.0.1 --port 8266 \
  --disable-all-custom-nodes --whitelist-custom-nodes sip_material \
  --output-directory "$PWD/.lab/comfy-output"
```

In another terminal run the API graph from this directory.

```sh
python check_comfy.py denim --tier mobile --port 8266
python check_comfy.py all --tier desktop --port 8266
```

The script submits workflow.json in **API format**, waits for history, fetches all four results and compares decoded samples to the offline recipe. For interactive work add Sip → Materials → Sip • Periodic PBR. Pick a surface, tier and fixed seed. Connect its base, normal, ORM and height outputs to separate Preview Image or Save Image nodes. Change the recipe once upstream. Never resize or recolor the data branches independently. Refresh the installed copy and restart after editing the generator.

ComfyUI Save Image emits 8-bit review files. A displayed gray or blue value is data, not a lighting result. Use the CLI with the same settings for the final 16-bit height and validated record. No automatic deployment. Review under grazing light before considering integration. Changes to surface parameters need a new reviewed revision and rerun.

## Optional artist branch

Material Maker can author periodic height with oriented weave, a cell mask for leather and a separate low-frequency dye branch. In Materialize a flat-lit owned scan can suggest initial height, but pigment is ambiguous. Confirm dents and highlights with opposing lights. Keep separate masks for exposed conductors, painted areas and polished wear. For a model-assisted experiment record every dependency and rights decision in [the source review](SOURCES.md) before using any input. Without that evidence use the model-free graph. External studies stay outside the accepted recipe path.

## Foundry handoff

With a full tier already validated, run the following.

```sh
python handoff.py all desktop --seed 6 --version v001
```

Each new directory in .lab/handoff contains one deterministic ZIP and a matching [Foundry manifest](../contracts/asset.schema.json). The ZIP carries the slot list, source maps including height, and recipes. It deliberately omits compressors, runtime loaders and experimental KTX2 readbacks. Five characters × three tiers were checked with the shared gate. Each passed schema, name and SHA-256 verification and stopped at **Experiment only**. This is the expected outcome. The files have no publication authority. A version number never upgrades rights or supplies human review. Generate a new version for changes.
