"""Select the smallest files that passed every supplied GPU readback."""
import argparse
import json
from pathlib import Path

from spec import ROOT, SURFACES, TIERS, require
from tiles import digest


def read(path):
    rows = {}
    targets = set()
    for line in path.read_text().splitlines():
        row = json.loads(line)
        targets.add(row["target"])
        key = (row["recipe"], row["kind"])
        require(key not in rows, "duplicate receipt")
        rows[key] = row
    require(len(targets) == 1, "empty or mixed target")
    return rows


def choose(metric, receipts, source_sha, ktx_sha):
    if not receipts:
        return "png"
    for row in receipts:
        require(row["sourceSHA"] == source_sha and row["ktxSHA"] == ktx_sha,
                "stale readback")
    if not metric["pass"] or metric["ktxBytes"] >= metric["pngBytes"]:
        return "png"
    return "ktx2" if all(r["pass"] is True and r["selected"] == "ktx2"
                         for r in receipts) else "png"


def plan(profiles, seed):
    expected = {(f"{name}-{tier}-{seed}", kind) for name in SURFACES
                for tier in TIERS for kind in ("base", "normal", "orm")}
    for profile in profiles:
        require(profile.keys() == expected, "incomplete or wrong-seed readback")
    selected = {}
    source_bytes = chosen_bytes = count = 0
    for recipe, kind in sorted(expected):
        folder = ROOT / ".lab" / "codecs" / recipe
        metric = json.loads((folder / "metrics.json").read_text())[kind]
        png = ROOT / ".lab" / "tiles" / recipe / (kind + ".png")
        ktx = folder / (kind + ".ktx2")
        require(metric["pngBytes"] == png.stat().st_size and metric["ktxBytes"] == ktx.stat().st_size,
                "file sizes changed")
        ext = choose(metric, [p[recipe, kind] for p in profiles], digest(png), digest(ktx))
        file = ktx if ext == "ktx2" else png
        source_bytes += png.stat().st_size
        chosen_bytes += file.stat().st_size
        count += int(ext == "ktx2")
        selected.setdefault(recipe, {})[kind] = str(file.relative_to(ROOT))
    return {"stage": "experiment", "profiles": [next(iter(p.values()))["target"] for p in profiles],
            "ktxCount": count, "beforeBytes": source_bytes, "selectedBytes": chosen_bytes,
            "files": selected}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("profiles", nargs="*", type=Path)
    parser.add_argument("--seed", type=int, default=6)
    args = parser.parse_args()
    print(json.dumps(plan([read(p) for p in args.profiles], args.seed), indent=2))
