"""Create experiment-only swatch archives for the adjacent Foundry contract."""
import json
import re
from zipfile import ZipFile, ZipInfo

from spec import CATALOG, MAPS, ROOT, TIERS, require
from tiles import digest
from validate import validate


def manifest(actor, tier, version, file):
    checks = {
        "identity": "Swatches only. Confirm identity with the character owner.",
        "geometry": "Review the intended UV islands on the character.",
        "motion": "Check seams and highlights throughout the action.",
        "mobile": "Measure resident textures and frame times on device.",
        "rights": "Original procedural recipes only. Confirm distribution terms before publication.",
        "human": "Independent artist acceptance is outstanding.",
    }
    pending = {k: {"result": "untested", "evidence": v} for k, v in checks.items()}
    pending["materials"] = {"result": "pass", "evidence":
        "validate.py rebuilt each source and checked channels, height, normals and wrap."}
    return {
        "schema": 1, "character": actor.lower().replace(" ", "-"),
        "department": "materials", "kind": "swatches-" + tier, "version": version,
        "file": file.name, "sha256": digest(file), "stage": "experiment",
        "source": "character-foundry/materials/tiles.py and catalog.json. See recipes inside.",
        "license": "pending", "checks": pending,
    }


def package(actor, tier, seed=6, version="v001"):
    require(actor in CATALOG["benchmarks"] and tier in TIERS, "unknown benchmark")
    require(type(seed) is int and 0 <= seed < 2**32, "invalid seed")
    require(re.fullmatch("v[0-9]{3}", version), "version")
    slug = actor.lower().replace(" ", "-")
    stem = f"{slug}-materials-swatches-{tier}-{version}"
    folder = ROOT / ".lab" / "handoff" / stem
    require(folder.resolve() == folder, "linked destination")
    slots = CATALOG["benchmarks"][actor]
    sources = {}
    for material in sorted(set(slots.values())):
        tile = ROOT / ".lab" / "tiles" / f"{material}-{tier}-{seed}"
        require(tile.resolve() == tile and not (tile / "recipe.json").is_symlink(), "linked source")
        validate(tile)
        recipe = json.loads((tile / "recipe.json").read_text())
        require((recipe["name"], recipe["tier"], recipe["seed"]) == (material, tier, seed),
                "incorrect source folder")
        sources[material] = tile
    folder.mkdir(parents=True, exist_ok=False)
    path = folder / (stem + ".zip")
    with ZipFile(path, "x") as archive:
        archive.writestr(ZipInfo("slots.json"), json.dumps(slots, indent=2) + "\n")
        for material, source in sources.items():
            for filename in ["recipe.json", *(k + ".png" for k in MAPS)]:
                archive.writestr(ZipInfo(material + "/" + filename), (source / filename).read_bytes())
    report = folder / (stem + ".json")
    report.write_text(json.dumps(manifest(actor, tier, version, path), indent=2) + "\n")
    return report


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("actor", choices=[*CATALOG["benchmarks"], "all"])
    p.add_argument("tier", choices=TIERS)
    p.add_argument("--seed", type=int, default=6)
    p.add_argument("--version", default="v001")
    args = p.parse_args()
    for name in CATALOG["benchmarks"] if args.actor == "all" else [args.actor]:
        print(package(name, args.tier, args.seed, args.version), flush=True)
