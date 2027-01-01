"""Compare sleeve probe choices on exactly the same measured walk."""
import argparse
import json
from math import dist
from pathlib import Path

from audit import audit
from body import SIDES


def compare(guide, pivot):
    """Only elbow probes may change. The alternatives share no inferred skeleton."""
    if any(c["name"] != "Visitor03" or c["task"] != "walk" for c in (guide, pivot)):
        raise ValueError("Expected Visitor03 walk probes")
    original, alternate = guide["frames"], pivot["frames"]
    elbows = {side+"_elbow" for side in SIDES}
    peak = 0.
    for a, b in zip(original, alternate, strict=True):
        if a["t"] != b["t"] or a["contacts"] != b["contacts"]:
            raise ValueError("Probe clocks or contacts changed")
        for key in a["pose"]:
            if key in elbows:
                peak = max(peak, dist(a["pose"][key], b["pose"][key]))
            elif a["pose"][key] != b["pose"][key]:
                raise ValueError("A non-elbow probe changed: "+key)
    if not peak:
        raise ValueError("Identical elbow samples. Check capture options")

    def measure(clip):
        report = audit(clip)
        error = {}
        for side in SIDES:
            for a, b in (("shoulder", "elbow"), ("elbow", "wrist")):
                lengths = [dist(f["pose"][side+"_"+a], f["pose"][side+"_"+b])
                           for f in clip["frames"]]
                error[side+"_"+b] = max(abs(v/lengths[0]-1)*100 for v in lengths)
        return dict(arm_change_pct=error, peak_flare_deg=report["peaks"]["flare_deg"],
                    findings=report["findings"], replay_mm=clip["replay_mm"])

    return dict(frames=len(original), elbow_separation_mm=1000*peak,
                guide=measure(guide), pivot=measure(pivot))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("guide", type=Path)
    parser.add_argument("pivot", type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(json.loads(args.guide.read_text()), json.loads(args.pivot.read_text())),
                     indent=2, allow_nan=False))
