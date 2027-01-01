"""Quantify display-referred facial shifts at the same pixels across lighting passes."""
import argparse
import json
import math
from pathlib import Path
from statistics import fmean

from PIL import Image

from landmarks import SUBJECTS


def linear(channel):
    value = channel / 255
    return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4


LUT = tuple(map(linear, range(256)))


def measure(colors):
    values = sorted(.2126*LUT[r] + .7152*LUT[g] + .0722*LUT[b] for r, g, b in colors)
    return {"mean": fmean(values), "p95": values[math.ceil(.95*len(values))-1],
            "railPct": 100*fmean(max(c) == 255 for c in colors)}


def patches(points):
    if len(points) != 478:
        raise ValueError("Expected iris landmarks")
    def xy(i):
        return tuple(round(640*n) for n in points[i][:2])
    radius = round(.085*math.dist(xy(468), xy(473)))
    if not 5 <= radius <= 18:
        raise ValueError("Check camera framing")
    result = {}
    for key, index in zip(("cheekA", "cheekB", "nose"), (205, 425, 1)):
        x, y = xy(index)
        if not all(radius <= u < 640-radius for u in (x, y)):
            raise ValueError("Region off image")
        result[key] = (x, y, radius)
    return result


def sample(path, regions):
    with Image.open(path) as im:
        if im.size != (640, 640):
            raise ValueError("Image dimension mismatch")
        rgb = im.convert("RGB").load()
        return {key: measure([rgb[x+i, y+j] for i in range(-r, r+1)
                              for j in range(-r, r+1) if i*i+j*j <= r*r])
                for key, (x, y, r) in regions.items()}


def compare(root, plates):
    results = {}
    for name in SUBJECTS:
        folder, reference = root/name, plates/name
        record = json.loads((folder/"capture.json").read_text())
        if record["name"].replace(" ", "-") != name:
            raise ValueError("Unexpected actor")
        record["passes"] = {}
        for yaw in (0, 35):
            if (reference/f"yaw_{yaw}.png").read_bytes() != (folder/f"studio_{yaw}_source.png").read_bytes():
                raise ValueError(f"Re-capture reference and sweep together for {name} at {yaw}")
            regions = patches(json.loads((reference/f"yaw_{yaw}.json").read_text())["xyz"])
            if yaw == 35:
                del regions["cheekA"]  # Far cheek can be hidden behind the nose.
            for light in ("studio", "rake"):
                prefix = f"{light}_{yaw}"
                rows = {step: sample(folder/f"{prefix}_{step}.png", regions)
                        for step in ("source", "42", "52", "62")}
                if rows["42"] == rows["62"]:
                    raise ValueError("Roughness sweep had no effect")
                record["passes"][prefix] = {"regions": regions, "values": rows}
        results[name] = record
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sweep", type=Path)
    parser.add_argument("plates", type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(args.sweep, args.plates), indent=2))
