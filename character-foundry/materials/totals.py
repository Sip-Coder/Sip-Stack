"""Report wire size separately from the worst-case residency in spec.py."""
import json

from spec import ROOT, TIERS, require


def summary(files):
    rows = []
    for path in files:
        maps = json.loads(path.read_text())
        require(set(maps) == {"base", "normal", "orm"}, "missing metrics")
        for kind, metric in maps.items():
            compressed = metric["selected"] == "ktx2"
            require(not compressed or (metric["pass"] and metric["ktxBytes"] < metric["pngBytes"]),
                    "invalid compressed selection")
            rows.append((kind, metric["pngBytes"],
                         metric["ktxBytes"] if compressed else metric["pngBytes"],
                         compressed, not metric["pass"]))
    require(rows, "no codec reports")
    before = sum(r[1] for r in rows)
    after = sum(r[2] for r in rows)
    return {"maps": len(rows), "ktx2": sum(r[3] for r in rows),
            "qualityFallback": sum(r[4] for r in rows),
            "pngBytes": before, "selectedBytes": after,
            "savedPercent": round(100 * (1 - after / before), 2)}


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--seed", type=int, default=6)
    args = p.parse_args()
    root = ROOT / ".lab" / "codecs"
    for tier in TIERS:
        files = sorted(root.glob(f"*-{tier}-{args.seed}/metrics.json"))
        if files:
            print(tier, json.dumps(summary(files)))
