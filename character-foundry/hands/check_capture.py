"""Fail closed on missing, blank, disconnected or ungrounded reference frames."""
import argparse
import json
import math
from pathlib import Path

from mechanical import check_servo
from validate import RULES

VIEWS = ("dorsal", "palm", "lateral", "underside", "perspective")
HUMANS = ("pia", "leo", "host-glass", "host-bottle")


# equip-grips.js uses a .275 s pressure ramp and a .014 s lag per digit.
# Determine intent independently of observed contact.
TIMING = {"host-glass": (7.44, 10.79), "host-bottle": (5.29, 10.46)}


def phase(name, t):
    if name not in TIMING:
        return "held"
    release, close = TIMING[name]
    if t <= release or t >= close+.275:
        return "held"
    if release+.275+4*.014 <= t <= close-4*.014:
        return "free"
    return "transition"


def check_grasp(name, data, intent="held"):
    # Digit order is index through little, then thumb in these three renderers.
    student = name in ("pia", "leo")
    gaps = data["padMarginsMM" if student else "digitMarginsMM"]
    if len(gaps) != 5 or not all(math.isfinite(gap) for gap in gaps):
        raise ValueError(name + ": expected five finite measurements")
    if student and data["connectedVertices"] < 1:
        raise ValueError(name + ": missing skin")
    if min(gaps) < -RULES["penetration"]:
        raise ValueError(name + ": excessive intrusion")
    if intent == "free" and min(gaps) <= RULES["pad_gap"]:
        raise ValueError(name + ": failed to release")
    if intent in ("free", "transition"):
        return
    touching = [gap <= RULES["pad_gap"] for gap in gaps]
    # The bottle may rest on the middle and ring fingers. Require thumb
    # opposition plus two fingers, not a visibly hovering whole hand.
    if not touching[-1] or sum(touching[:-1]) < (4 if student else 2):
        raise ValueError(name + ": floating grip")


def check_cycle(name, data):
    cycle = data["cycle"]
    rows, fps = cycle["rows"], cycle["fps"]
    duration = cycle["duration"]
    if (fps not in (24, 30, 60) or not 0 < duration <= 60
            or len(rows) != math.ceil(duration*fps)+2
            or cycle["revisit"] != (len(rows)-2)//4):
        raise ValueError(name + ": incomplete loop")
    key = "padMarginsMM" if name in ("pia", "leo") else "digitMarginsMM"
    held = []
    for i, row in enumerate([*rows, cycle["seek"]]):
        index = i if i < len(rows) else cycle["revisit"]
        intent = phase(name, (index/fps) % duration)
        if intent == "held" and i < len(rows):
            held.append(row)
        try:
            check_grasp(name, {**data, key: row}, intent)
        except ValueError as exc:
            label = "backward seek" if i == len(rows) else f"frame {i}"
            raise ValueError(f"{label} {exc}") from exc

    def change(a, b):
        return max(abs(x-y) for x, y in zip(a, b, strict=True))

    drift = change(rows[cycle["revisit"]], cycle["seek"])
    if drift > .05:
        raise ValueError(name + ": contact drift on backward seek")
    return dict(frames=len(rows), held=len(held), fps=fps, seekMM=drift,
                stepMM=max(change(a, b) for a, b in zip(rows, rows[1:])),
                heldMinMM=list(map(min, zip(*held))), heldMaxMM=list(map(max, zip(*held))))


def check(directory):
    from PIL import Image

    report = json.loads((directory/"measurements.json").read_text())
    mechanical = check_servo(json.loads((directory/"plates.json").read_text()))
    if not mechanical["pass"]:
        raise ValueError(mechanical)
    dimensions = None
    checked = 0
    cycles = {}
    swept = any("cycle" in report[name] for name in HUMANS)
    for name in (*HUMANS, "hummin"):
        if name in HUMANS:
            check_grasp(name, report[name])
            if swept:
                cycles[name] = check_cycle(name, report[name])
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
    return dict(images=checked, size=dimensions, hummin=mechanical, cycles=cycles)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    print(json.dumps(check(parser.parse_args().directory), indent=2))
