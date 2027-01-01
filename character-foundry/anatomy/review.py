"""Build one self-contained scrubber for one or more measured clips."""
import argparse
import json
from math import atan2, degrees
from pathlib import Path

from audit import angles, audit, axes
from body import KEYS, SIDES


def rounded(values):
    return [round(n, 6) for n in values]


def extract(clip, label):
    report = audit(clip)
    frames = []
    for f, sample in zip(clip["frames"], report["samples"]):
        p = f["pose"]
        values = [angles(p, side) for side in SIDES]
        frames.append(dict(t=round(f["t"], 6), p=[rounded(p[k]) for k in KEYS],
                           c=rounded(sample["com"]), stance=sample["support"],
                           angles={joint: rounded([a[joint] for a in values])
                                   for joint in ("knee", "elbow", "hip", "ankle", "arm_flare")}))
    axis = axes(clip["frames"][0]["pose"])[3]
    return dict(label=label, floor=clip.get("floor_m", 0), frames=frames,
                heading=degrees(atan2(axis[2], axis[0])), peaks=report["peaks"],
                findings=report["findings"], source=clip.get("provenance", "User clip"))


def render(files):
    clips = [extract(json.loads(f.read_text()), f.stem) for f in files]
    encoded = json.dumps(dict(keys=KEYS, clips=clips), separators=(",", ":"), allow_nan=False)
    # Data goes into an inert script element. Keep untrusted text out of markup.
    template = Path(__file__).with_name("review.html").read_text()
    return template.replace("__TAKES__", encoded.replace("<", r"\u003c"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("clips", nargs="+", type=Path)
    args = parser.parse_args()
    html = render(args.clips)
    with args.output.open("x") as stream:
        stream.write(html)
