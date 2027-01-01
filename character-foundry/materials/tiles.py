"""Deterministic, periodic material studies. No input images or model weights."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

if __package__:
    from .spec import CATALOG, MAPS, ROOT, SURFACES, TIERS, audit, require
else:
    from spec import CATALOG, MAPS, ROOT, SURFACES, TIERS, audit, require


def grain(rng, x, y, nx, ny):
    """Periodic value noise with cubic interpolation across the wrap."""
    field = rng.uniform(-1, 1, (ny, nx)).astype(np.float32)
    def axis(v, count):
        p = v * count
        i = np.floor(p).astype(int)
        f = p - i
        return i % count, (i + 1) % count, f * f * (3 - 2 * f)
    i, j, a = axis(x, nx)
    k, l, b = axis(y, ny)
    return ((1 - b) * ((1 - a) * field[k, i] + a * field[k, j])
            + b * ((1 - a) * field[l, i] + a * field[l, j]))


def field(name, spec, x, y, seed):
    """Return signed height, dye variation and finish variation in [-1,1]."""
    rng = np.random.default_rng(seed)
    count = round(spec["tileMm"] / spec["featureMm"])
    fine = grain(rng, x, y, count * 2, count * 2)
    broad = grain(rng, x, y, 7, 7)
    mid = grain(rng, x, y, count, count)
    a = 2 * np.pi * count * x
    b = 2 * np.pi * count * y
    dye = 0.42 * fine + 0.25 * mid + 0.33 * broad
    finish = 0.65 * mid + 0.35 * fine
    if name in ("cotton", "linen", "silk"):
        # Alternate raised warp and weft. Slubs travel along a single yarn.
        slub = grain(rng, x, y, count, 5)
        warp = np.cos(a + (0.48 if name == "linen" else 0.12) * slub)
        weft = np.cos(b + 0.11 * broad)
        cross = np.sin(a / 2) * np.sin(b / 2)
        h = 0.29 * (warp + weft) + 0.28 * cross + 0.14 * fine
        if name == "linen":
            h = 0.7 * h + 0.3 * slub
            dye = 0.55 * dye + 0.45 * slub
        if name == "silk":
            h = 0.48 * h + 0.52 * warp
        finish = 0.48 * finish - 0.52 * h
    elif name == "denim":
        twill = np.cos((a - b) / 2 + 0.22 * broad)
        h = 0.55 * twill + 0.24 * np.cos(a) + 0.21 * fine
        dye = 0.38 * dye + 0.62 * twill
        finish = 0.4 * finish - 0.6 * h
    elif name == "wool":
        loop = np.cos(a + 1.45 * np.cos(b) + 0.2 * mid)
        h = 0.53 * loop + 0.22 * np.cos(b) + 0.25 * fine
        dye = 0.55 * dye + 0.45 * fine
        finish = 0.4 * finish - 0.6 * h
    elif name == "skin":
        pores = np.maximum(0, fine) ** 2
        h = 0.26 * mid - 0.74 * pores
        finish = 0.48 * broad + 0.34 * mid + 0.18 * pores
    elif name == "leather":
        crease = np.exp(-6 * np.abs(mid))
        h = 0.46 - 1.18 * crease + 0.26 * fine
        finish = 0.38 * dye - 0.62 * h
    elif name == "metal":
        h = grain(rng, x, y, 4, count * 2)
        dye = 0.7 * h + 0.3 * broad
        finish = 0.8 * h + 0.2 * fine
    else:
        h = 0.72 * fine + 0.28 * mid
        finish = 0.52 * broad + 0.48 * fine
    return h, dye, finish


def tangent(height, mm_per_pixel):
    # Image rows grow down, tangent +V points up on a flipped PNG texture.
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / (2 * mm_per_pixel)
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) / (2 * mm_per_pixel)
    v = np.stack((-dx, dy, np.ones_like(dx)), -1)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def maps(name, tier, seed=6):
    audit(CATALOG)
    spec = SURFACES[name]
    n = TIERS[tier]["size"]
    u = (np.arange(n, dtype=np.float32) + 0.5) / n
    h, dye, finish = field(name, spec, u[None, :], u[:, None], seed)
    height = (h + 1) / 2
    normal = tangent(height * spec["reliefMm"], spec["tileMm"] / n)
    lo, hi = spec["roughness"]
    roughness = lo + (hi - lo) * (finish + 1) / 2
    # Very mild micro-cavity mask only. No garment or contact shadows.
    cavity = min(0.11, spec["reliefMm"] * 0.52)
    ao = 1 - cavity * np.maximum(-h, 0)
    orm = np.stack((ao, roughness, np.full_like(ao, spec["metal"])), -1)
    color = np.array(list(bytes.fromhex(spec["color"])), dtype=np.float32) / 255
    strength = {"denim": 0.24, "glass": 0.003, "skin": 0.043, "metal": 0.03,
                "ceramic": 0.018, "robot": 0.018}.get(name, 0.085)
    linear = np.where(color <= 0.04045, color / 12.92, ((color + 0.055) / 1.055) ** 2.4)
    tinted = linear * (1 + strength * dye[..., None] * 2)
    base = np.where(tinted <= 0.0031308, 12.92 * tinted, 1.055 * tinted ** (1 / 2.4) - 0.055)
    return {"base": base.clip(0, 1), "normal": 0.5 * normal + 0.5,
            "orm": orm, "height": height}


def pixels(data, kind):
    return (np.rint(data * 65535).astype(np.uint16) if kind == "height"
            else np.rint(data * 255).astype(np.uint8))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write(name, tier, seed=6):
    # Never accept arbitrary output paths, and never reuse a directory.
    require(name in SURFACES and tier in TIERS and type(seed) is int
            and 0 <= seed < 2**32, "invalid recipe")
    dest = ROOT / ".lab" / "tiles" / f"{name}-{tier}-{seed}"
    require(dest.resolve() == dest, "symlinked destination")
    dest.mkdir(parents=True, exist_ok=False)
    record = {"name": name, "tier": tier, "seed": seed, "origin": "local-procedural-v1",
              "externalInputs": [], "maps": {}, "spec": SURFACES[name]}
    for kind, data in maps(name, tier, seed).items():
        path = dest / (kind + ".png")
        Image.fromarray(pixels(data, kind)).save(path)
        record["maps"][kind] = {"sha256": digest(path), "space": MAPS[kind]}
    (dest / "recipe.json").write_text(json.dumps(record, indent=2) + "\n")
    return dest


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("material", choices=[*SURFACES, "all"])
    p.add_argument("tier", choices=TIERS)
    p.add_argument("--seed", type=int, default=6)
    args = p.parse_args()
    for name in SURFACES if args.material == "all" else [args.material]:
        print(write(name, args.tier, args.seed))
