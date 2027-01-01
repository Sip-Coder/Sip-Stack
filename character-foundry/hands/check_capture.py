"""Fail closed on missing, blank, disconnected or ungrounded reference frames."""
import argparse
import json
import math
from pathlib import Path

from mechanical import check_servo
from validate import RULES

VIEWS = ("dorsal", "palm", "lateral", "underside", "perspective")
HUMANS = ("pia", "leo", "host-glass", "host-bottle")


def check_grasp(name, data):
    # Digit order is index through little, then thumb in these three renderers.
    student = name in ("pia", "leo")
    gaps = data["padMarginsMM" if student else "digitMarginsMM"]
    if len(gaps) != 5 or not all(math.isfinite(gap) for gap in gaps):
        raise ValueError(name + ": expected five finite measurements")
    if student and data["connectedVertices"] < 1:
        raise ValueError(name + ": missing skin")
    if min(gaps) < -RULES["penetration"]:
        raise ValueError(name + ": excessive intrusion")
    touching = [gap <= RULES["pad_gap"] for gap in gaps]
    # The bottle may rest on the middle and ring fingers. Require thumb
    # opposition plus two fingers, not a visibly hovering whole hand.
    if not touching[-1] or sum(touching[:-1]) < (4 if student else 2):
        raise ValueError(name + ": floating grip")


def check(directory):
    from PIL import Image

    report = json.loads((directory/"measurements.json").read_text())
    mechanical = check_servo(json.loads((directory/"plates.json").read_text()))
    if not mechanical["pass"]:
        raise ValueError(mechanical)
    dimensions = None
    checked = 0
    for name in (*HUMANS, "hummin"):
        if name in HUMANS:
            check_grasp(name, report[name])
        layers = ("rgb", "depth", "mask") if name in HUMANS else ("rgb", "depth")
        for view in VIEWS:
            for layer in layers:
                file = directory/f"{name}-{view}-{layer}.png"
                with Image.open(file) as im:
                    if dimensions is None:
                        dimensions = im.size
                    if im.size != dimensions or im.width != im.height:
                        raise ValueError(f"misaligned dimensions {file}")
                    gray = im.convert("L")
                    lo, hi = gray.getextrema()
                    if hi-lo < 10:
                        raise ValueError(f"empty {file}")
                    if layer == "mask":
                        coverage = sum(gray.histogram()[128:]) / (im.width*im.height)
                        if not .01 < coverage < .88:
                            raise ValueError(f"check mask {file} ({coverage:.2%})")
                    checked += 1
    return dict(images=checked, size=dimensions, hummin=mechanical)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    print(json.dumps(check(parser.parse_args().directory), indent=2))
