"""Foundry material contract and conservative resident texture accounting."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CATALOG = json.loads((ROOT / "catalog.json").read_text())
SURFACES = CATALOG["surfaces"]
TIERS = CATALOG["tiers"]
MAPS = {"base": "sRGB", "normal": "linear", "orm": "linear", "height": "linear"}
# Height is a 16-bit bake intermediate. The runtime samples the derived normal.
RESIDENT_MAPS = MAPS.keys() - {"height"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def resident(size, block_bytes=None):
    """One complete mip chain. Optional compressed block size assumes 4x4."""
    require(type(size) is int and size > 0 and not size & (size - 1), "size")
    total = 0
    while size:
        total += (block_bytes * ((size + 3) // 4) ** 2 if block_bytes
                  else 4 * size * size)
        size //= 2
    return total


def audit(catalog):
    surfaces = catalog["surfaces"]
    used = set()
    require(catalog["schema"] == 1, "schema")
    for name, material in surfaces.items():
        lo, hi = material["roughness"]
        require(0 < lo < hi <= 1, name + " roughness")
        require(material["metal"] == int(name == "metal"), name + " conductor")
        require(0 < material["reliefMm"] < material["featureMm"], name + " relief")
        require(material["tileMm"] % material["featureMm"] == 0, name + " nonperiodic")
        color = material["color"]
        require(len(color) == 6 and all(c in "0123456789abcdef" for c in color), name + " color")
        for key in ("coat", "transmission", "sheen", "anisotropy"):
            require(0 <= material.get(key, 0) <= 1, name + " " + key)
        require(1 <= material.get("ior", 1.5) <= 2.333, name + " IOR")
    for actor, slots in catalog["benchmarks"].items():
        used.update(slots.values())
        require(set(slots.values()) <= surfaces.keys(), actor)
    require(used == surfaces.keys(), "unused study")
    for tier, config in catalog["tiers"].items():
        n = config["size"]
        for name, material in surfaces.items():
            require(n * material["featureMm"] / material["tileMm"] >= 4,
                    tier + " undersamples " + name)
        capacity = config["maxSets"]
        require(all(len(set(slots.values())) <= capacity
                    for slots in catalog["benchmarks"].values()), tier + " slots")
        require(len(RESIDENT_MAPS) * resident(n) * capacity <= config["limitMiB"] * 2**20,
                tier + " texture memory")


if __name__ == "__main__":
    audit(CATALOG)
    for tier, cfg in TIERS.items():
        print(tier, cfg["size"], "px per edge,", cfg["maxSets"], "sets,",
              len(RESIDENT_MAPS) * resident(cfg["size"]) * cfg["maxSets"], "bytes RGBA8 with mips")
