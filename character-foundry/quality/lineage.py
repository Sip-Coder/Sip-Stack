"""Map primary gallery inputs without claiming rights from filenames or scene membership."""
from collections import Counter, defaultdict
from pathlib import Path
import argparse
import json
import re

from audit import digest, inventory
from source import ROOT, revision

PEOPLE = ROOT/"docs/people"
NOTICES = {
    "viewer": ["docs/people/vendor/THREE-LICENSE.txt", "docs/people/vendor/MESHOPT-LICENSE.txt",
               "docs/people/vendor/DRACO-LICENSE.txt"],
    "anatomy": ["docs/characters/assets/SKELETON-LICENSE.md",
                "docs/characters/assets/MUSCLE-SKIN-LICENSE.md"],
    "museum": ["docs/isg/notes.html"],
}


def primary(row):
    key, tab = Path(row["image"]).stem, row["tab"]
    if row["kind"] == "Sculpture":
        return "models/" + key.removeprefix("tours-") + ".drc"
    if tab == "Sip Equip":
        return "equip/" + key + ".bin"
    if tab in {"Uni", "Sip Academy"}:
        edition, animal, number = re.fullmatch(r"(pedia_uni|uni)-(w?)(\d+)", key).groups()
        if animal:
            return "campus-wild.js"
        if edition == "pedia_uni":
            return "campus-data/" + number + ".rig"
        return "campus-live.js"
    return {"Astra": "tour-live.js", "ISG": "tour-live.js",
            "Heroes": "models.js", "Village": "village-live.js"}[tab]


def index_files(rows, sha):
    from PIL import Image

    indexed, links = {}, []
    portrait_ids = defaultdict(list)
    for i, row in enumerate(rows):
        source, portrait = primary(row), row["image"]
        for name in (source, portrait):
            if name in indexed:
                continue
            path = PEOPLE / name
            if not path.resolve().is_relative_to(PEOPLE.resolve()) or not path.is_file() or not path.stat().st_size:
                raise ValueError(f"Unresolved asset {i}/{name}")
            meta = dict(sha256=digest(path), bytes=path.stat().st_size)
            if name == portrait:
                with Image.open(path) as image:
                    image.load()
                    meta.update(width=image.width, height=image.height)
            indexed[name] = meta
        portrait_ids[indexed[portrait]["sha256"]].append(i)
        links.append(dict(id=i, name=row["name"], tab=row["tab"], primary=source, portrait=portrait,
                          commercial="untested"))
    notices = {k: {path: digest(ROOT/path) for path in paths} for k, paths in NOTICES.items()}
    return dict(revision=sha, notices=notices, assets=indexed, appearances=links,
                portrait_groups=[ids for ids in portrait_ids.values() if len(ids) > 1],
                portrait_hashes=len(portrait_ids), types=Counter(Path(k).suffix for k in indexed))


def identity_flags(index):
    """Alias collisions require a curator. Reused campus wildlife is intentional."""
    appearances = index["appearances"]
    flags = {}
    for group in index["portrait_groups"]:
        models = defaultdict(list)
        for i in group:
            row = appearances[i]
            asset = row["primary"]
            if asset.endswith(".drc"):
                models[index["assets"][asset]["sha256"]].append(i)
        for ids in models.values():
            if len({appearances[i]["name"] for i in ids}) > 1:
                for i in ids:
                    flags[i] = [k for k in ids if k != i]
    return flags


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("out", type=Path)
    parser.add_argument("--revision")
    args = parser.parse_args()
    result = index_files(inventory(), revision(args.revision))
    result["identity_review"] = identity_flags(result)
    args.out.write_text(json.dumps(result, indent=2))
    print(result["types"], result["portrait_hashes"], "portrait digests")
