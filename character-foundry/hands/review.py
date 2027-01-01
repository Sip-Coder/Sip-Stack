"""Produce an offline, self-contained five-view comparison from a checked capture."""
import argparse
import base64
from html import escape
import json
from pathlib import Path

from check_capture import check, HUMANS, VIEWS
from receipt import verify

LABELS = {"pia": "Pia · Apple", "leo": "Chef Leo · Spoon",
          "host-glass": "Tasting host · Stem", "host-bottle": "Tasting host · Bottle",
          "hummin": "Hummin · Mechanical"}
POSES = ("relaxed", "fist", "point", "pinch", "cylinder", "fruit", "glass")
DIGITS = ("index", "middle", "ring", "little", "thumb")


def margins(gaps):
    return " · ".join(f"{digit.title()} {gaps[digit]:.3f}" for digit in DIGITS if digit in gaps)


def picture(file, label):
    data = base64.b64encode(file.read_bytes()).decode("ascii")
    return f'<img alt="{escape(label)}" src="data:image/png;base64,{data}">'


def section(title, detail, layers):
    buttons, strips = [], []
    for n, (name, files) in enumerate(layers.items()):
        active = str(n == 0).lower()
        buttons.append(f'<button aria-pressed="{active}">{escape(name)}</button>')
        frames = []
        for view, file in zip(VIEWS, files, strict=True):
            img = picture(file, f"{title} / {view} / {name}")
            frames.append(f'<button class="frame">{img}{view.title()}</button>')
        hidden = " hidden" if n else ""
        strips.append(f'<div class="strip"{hidden}>{"".join(frames)}</div>')
    return (f'<section><h2>{escape(title)}</h2><p>{escape(detail)}</p>'
            f'<nav>{"".join(buttons)}</nav>{"".join(strips)}</section>')


def build(folder, studies=None, proofs=None):
    summary = check(folder)
    readings = json.loads((folder/"measurements.json").read_text())
    rows = []
    for key, title in LABELS.items():
        info = readings[key]
        layers = {layer.upper(): [folder/f"{key}-{view}-{layer}.png" for view in VIEWS]
                  for layer in ("rgb", "depth")}
        if key in HUMANS:
            gaps = info.get("padMarginsMM", info.get("digitMarginsMM"))
            detail = f'{info["time"]:.2f} s   /   Proxy margin (mm)   /   '
            detail += margins(dict(zip(DIGITS, gaps, strict=True)))
            layers["MASK"] = [folder/f"{key}-{v}-mask.png" for v in VIEWS]
            if proofs is not None:
                layers["PROOF"] = []
                for v in VIEWS:
                    prefix = f"{key}-{v}"
                    stem = f"{proofs}{prefix}-proof"
                    receipt = verify(folder/(stem+".receipt.json"))
                    if receipt["view"] != prefix:
                        raise ValueError("wrong proof view")
                    layers["PROOF"].append(folder/(stem+".png"))
        else:
            drift = summary["hummin"]["max_span_drift_mm"]
            detail = f'Right assembly · Both sides checked · Maximum plate span drift {drift:.7f} mm'
        rows.append(section(title, detail, layers))
    if studies:
        rows.append('<h1>Right hand · Geometry studies</h1><p>Green solids represent contact '
                    'surfaces. Numbers are evaluated mesh margins in mm.</p>')
        for pose in POSES:
            report = json.loads((studies/"rigs"/f"{pose}-R.json").read_text())
            if not report["pass"] or report["intersections"]:
                raise ValueError("uncleared study "+pose)
            detail = margins(report.get("evaluated_pad_margins_mm", {})) or "Free pose"
            layers = {"CLAY": [studies/"clay"/f"{pose}-R-{v}.png" for v in VIEWS]}
            rows.append(section(pose.title(), detail, layers))
    return Path(__file__).with_name("review.html").read_text().replace("<!--ROWS-->", "".join(rows))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--studies", type=Path, help="parent of rigs/ and clay/")
    parser.add_argument("--proofs", nargs="?", const="", help="optional common take label")
    args = parser.parse_args()
    prefix = args.proofs+"-" if args.proofs else args.proofs
    if prefix and any(c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_" for c in prefix):
        parser.error("invalid take label")
    page = build(args.capture, args.studies, prefix)
    with args.out.open("x") as dest:
        dest.write(page)
