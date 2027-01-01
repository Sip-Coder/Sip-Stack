"""Validate local production candidates, not arbitrary third-party inputs."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

from spec import MAPS, SURFACES, TIERS, require
from tiles import digest, maps, pixels, tangent


def edges(a, tolerance):
    """A tile repeats at pixel centers. Compare wrap step to interior steps."""
    for axis in (0, 1):
        across = abs(a.take(0, axis=axis) - a.take(-1, axis=axis)).mean()
        steps = abs(np.diff(a, axis=axis))
        # Allow sub-LSB gradients and directional yarns.
        require(across <= max(3 * steps.mean(), tolerance), "seam")


def validate(folder):
    recipe = json.loads((folder / "recipe.json").read_text())
    name, tier, seed = (recipe[k] for k in ("name", "tier", "seed"))
    require(name in SURFACES and tier in TIERS and type(seed) is int
            and 0 <= seed < 2**32, "unknown recipe")
    spec = SURFACES[name]
    require(recipe["origin"] == "local-procedural-v1" and recipe["externalInputs"] == []
            and recipe["spec"] == spec, "unverified inputs")
    require(recipe["maps"].keys() == MAPS.keys(), "map set")
    require({p.name for p in folder.iterdir()} == {"recipe.json", *(k + ".png" for k in MAPS)},
            "unexpected files")
    n = TIERS[tier]["size"]
    expected = maps(name, tier, seed)
    values = {}
    for kind, space in MAPS.items():
        path = folder / (kind + ".png")
        require(not path.is_symlink(), "linked input")
        info = recipe["maps"][kind]
        require(info["space"] == space and info["sha256"] == digest(path), kind + " metadata")
        with Image.open(path) as image:
            require(image.size == (n, n) and image.format == "PNG", kind + " dimensions")
            require(image.mode == ("I;16" if kind == "height" else "RGB"), kind + " depth")
            require(not image.info.keys() & {"icc_profile", "gamma", "srgb"}, kind + " transfer")
            raw = np.asarray(image)
        limit = 65535 if kind == "height" else 255
        values[kind] = a = raw.astype(np.float32) / limit
        edges(a, 1 / limit)
        # Rebuild the pixels independently of the supplied checksums.
        require(np.max(np.abs(raw.astype(float) - pixels(expected[kind], kind))) <= 1,
                kind + " provenance mismatch")
    normal = values["normal"] * 2 - 1
    require(np.max(abs(np.linalg.norm(normal, axis=2) - 1)) < 0.008, "normal length")
    target = tangent(values["height"] * spec["reliefMm"], spec["tileMm"] / n)
    require(np.max(abs(target - normal)) < 0.0042, "normal orientation or strength")
    ao, rough, metal = values["orm"].transpose(2, 0, 1)
    lo, hi = spec["roughness"]
    require(ao.min() >= 0.88 and (metal == spec["metal"]).all(), "ORM channels")
    require(lo - 0.002 <= rough.min() < rough.max() <= hi + 0.002, "roughness")
    return f"{name} {tier} {n}px roughness {rough.min():.3f}–{rough.max():.3f}"


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tiles", type=Path, nargs="+")
    for folder in parser.parse_args().tiles:
        print(validate(folder))
