"""Generate an offline visual contact sheet from a face bench. No remote resources."""
import argparse
import base64
import json
from io import BytesIO

from PIL import Image
from pathlib import Path


def read(path):
    return json.loads(path.read_text())


def image(p):
    stream = BytesIO()
    with Image.open(p) as im:
        if im.format != "PNG":
            raise ValueError("Expected PNG")
        im.convert("RGB").save(stream, "JPEG", quality=94, subsampling=0)
    return "data:image/jpeg;base64,"+base64.b64encode(stream.getvalue()).decode("ascii")


def build(root, target):
    assets = {}
    audit = read(root/"poses"/"audit.json")
    stability = read(root/"tracked"/"comparison.json")
    for i, name in enumerate(("Sippy", "Roma", "Chef-Leo", "Aline")):
        views = root/"plates"/name
        detail = root/"detail"/name
        expected = (0, 1, 27, 74)[i]
        for p in (views, detail, root/"poses"/name):
            info = read(p/"capture.json")
            if info["index"] != expected or info["name"].replace(" ", "-") != name:
                raise ValueError("Appearance mismatch")
        photos = {str(y): image(views/f"yaw_{y}.png") for y in (-70, -35, 0, 35, 70)}
        for action in ("rest", "welcome", "concern", "surprise", "settle"):
            for y in (0, 55, 90):
                key = f"{y}_{action}"
                photos[key] = image(detail/f"jaw_{key}.png")
        metrics = audit[name]["metrics"]
        comparison = stability[name]
        assets[name] = {"photos": photos, "index": expected,
                        "cheek": metrics["cheek_widening_pct"], "jaw": metrics["jaw_drift_pct"],
                        "lip": metrics["lip_range_mm"], "holds": len(audit[name]["holds"]),
                        "detector": comparison["detector_peak"]["pct"],
                        "native": comparison["native_peak_pct"], "review": comparison["review"]}
    raw = json.dumps(assets, allow_nan=False).replace("<", "\\u003c")
    html = Path(__file__).with_name("review.html").read_text().replace("/*DATA*/", raw)
    with target.open("x", encoding="utf-8") as out:
        out.write(html)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.root, args.output)
