"""Build a new offline wardrobe study. Never mark experiments as candidates."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import platform
import re
import subprocess
import sys

import numpy as np
import PIL

import cloth
import dress
import fastener
import folds
import mobile
from draft import ROOT, catalog, svg


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def encode(data):
    return (json.dumps(data, indent=2, sort_keys=True, allow_nan=False)+"\n").encode()


def record(folder, character, kind, version, payload, evidence):
    for slug in (character, kind):
        if not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", slug):
            raise ValueError("use a lowercase key")
    if not re.fullmatch("v[0-9]{3}", version):
        raise ValueError("use vNNN")
    stem = f"{character}-wardrobe-{kind}-{version}"
    path = folder/stem
    path.mkdir(parents=True, exist_ok=False)
    fingerprint = sha256(payload).hexdigest()
    run = encode(dict(evidence, sha256=fingerprint, bytes=len(payload)))
    result = dict(schema=1, character=character, department="wardrobe", kind=kind,
                  version=version, file=stem+".glb", sha256=fingerprint,
                  source="run.json sha256="+sha256(run).hexdigest(),
                  license="Project-authored study only. Commercial review pending.",
                  stage="experiment", checks={})
    for key in ("identity", "geometry", "motion", "materials", "mobile", "rights", "human"):
        result["checks"][key] = dict(result="untested",
                                     evidence="Independent assessment pending. Lab results in run.json.")
    (path/result["file"]).write_bytes(payload)
    (path/"run.json").write_bytes(run)
    manifest = path/(stem+".json")
    manifest.write_bytes(encode(result))
    return manifest


def verify_clip(cache):
    stats = cloth.metrics(cache)
    if (not stats["ok"] or stats["pin_m"] >= 1e-6 or stats["extension"] >= .04
            or stats["step_m"] >= .015 or stats["seam_m"] != 0 or stats["seam_delta_m"] >= .004):
        raise ValueError(f"unsafe study {stats}")
    return stats


def build(output, version, tiles=None, blender=None, vendor=None):
    if not re.fullmatch("v[0-9]{3}", version):
        raise ValueError("use vNNN")
    output.mkdir(parents=True, exist_ok=False)
    patterns = output/"patterns"
    patterns.mkdir()
    for name, item in catalog()["garments"].items():
        (patterns/(name+".svg")).write_text(svg(name, item), encoding="utf8")
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    run = dict(revision=revision, python=platform.python_version(), numpy=np.__version__,
               pillow=PIL.__version__, models=[], graph=None, nodes=[],
               source="Local procedural geometry. No character mesh, image or model weights ingested.",
               source_sha256={f.name: digest(f) for f in sorted(ROOT.iterdir())
                              if f.suffix in (".py", ".json") and f.is_file()})
    manifests = []

    def save(character, kind, payload, checks, **extra):
        manifest = record(output/"assets", character, kind, version, payload,
                          dict(run, checks=checks, **extra))
        if vendor and character == "hummin-study":
            glb = manifest.with_suffix(".glb")
            cmd = [sys.executable, str(ROOT/"check_three.py"), str(vendor), str(glb)]
            if kind == "apron-rivets":
                cmd.append("--studs")
            log = subprocess.check_output(cmd, text=True)
            (manifest.parent/"renderer.txt").write_text(log)
        manifests.append(str(manifest.relative_to(output)))

    for tie, name in ((False, "ribbon"), (True, "bow-tie")):
        payload = folds.export(tie)
        pos, faces, _ = folds.build(tie)
        save("accessory-study", name, payload,
             dict(vertices=len(pos), triangles=len(faces), static_nonadjacent_hits=0))

    cache = cloth.bake()
    checks = verify_clip(cache)
    payload, fit = mobile.pack(cache)
    save("hummin-study", "apron-xpbd", payload, dict(bake=checks, reduced=fit))
    if blender:
        cache_path = (output/"blender.npz").resolve()
        cmd = [blender, "--background", "--factory-startup", "-t", "2", "--python-exit-code", "1",
               "-P", str(ROOT/"blender_bake.py"), "--", str(cache_path)]
        with (output/"blender.log").open("w") as log:
            subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT, check=True)
        with np.load(cache_path, allow_pickle=False) as native:
            stats = verify_clip(native)
            payload, fit = mobile.pack(native)
        save("hummin-study", "apron-native", payload, dict(bake=stats, reduced=fit),
             blender=subprocess.check_output([blender, "-v"], text=True).splitlines()[0])
    if tiles:
        maps = dress.bake_maps(tiles)
        recipe = json.loads((tiles/"recipe.json").read_text())
        payload, fit = mobile.pack(cache, decorate=lambda g, *mesh: dress.bind(g, maps, *mesh[:4]))
        save("hummin-study", "apron-denim", payload, dict(bake=checks, reduced=fit), recipe=recipe)
        payload, fit = dress.compact(cache, maps)
        save("hummin-study", "apron-compact", payload, dict(bake=checks, reduced=fit), recipe=recipe)
        payload, fit = fastener.package(cache, maps)
        save("hummin-study", "apron-rivets", payload, dict(bake=checks, reduced=fit), recipe=recipe)
    # The complete receipt is the only acceptance point for a local run.
    files = {str(p.relative_to(output)): digest(p) for p in sorted(output.rglob("*")) if p.is_file()}
    (output/"receipt.json").write_bytes(encode(dict(manifests=manifests, files=files,
                                                  revision=revision, stage="experiment")))
    return manifests


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("output", type=Path)
    cli.add_argument("--version", required=True)
    cli.add_argument("--tiles", type=Path, help="validated mobile denim recipe directory")
    cli.add_argument("--blender", help="Blender executable for the native cloth bake")
    cli.add_argument("--vendor", type=Path, help="also check each animated clip in Chromium")
    args = cli.parse_args()
    print(*build(args.output, args.version, args.tiles, args.blender, args.vendor), sep="\n")
