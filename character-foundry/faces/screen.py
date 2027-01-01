"""Same-view proportions triage. Never authorizes identity, likeness or release."""
import argparse
import json
import math
from pathlib import Path

BASE = json.loads(Path(__file__).with_name("baselines.json").read_text())
# Relative drift for broad surfaces, absolute iris-span units for small features.
REL = {"cheek_width": .035, "jaw_width": .045, "lower_height": .06,
       "chin_width": .09, "nose_width": .08, "mouth_width": .08}
ABS = {"lip_gap": .04, "lid_L": .04, "lid_R": .04}


def screen(name, candidate):
    reference = BASE["subjects"][name]["frontal"]
    if set(candidate) != set(reference):
        raise ValueError("Incomplete landmark measurements")
    problems = []
    for key, baseline in reference.items():
        x = candidate[key]
        if type(x) not in (int, float) or not math.isfinite(x) or x < 0:
            raise ValueError("Invalid measurement " + key)
        limit = baseline*REL[key] if key in REL else ABS[key]
        if abs(x-baseline) > limit:
            problems.append({"feature": key, "observed": x, "reference": baseline,
                             "tolerance": limit})
    return problems


def check(report):
    if report["model_sha256"] != BASE["model_sha256"] or report["mediapipe"] != BASE["mediapipe"]:
        raise ValueError("Detector changed. Revalidate and approve a new baseline separately")
    if set(report["subjects"]) != set(BASE["subjects"]):
        raise ValueError("Expected exactly the four benchmark subjects")
    failures = {}
    for name, views in report["subjects"].items():
        missing = [str(i) for i in (-35, 0, 35) if views.get(str(i)) != "detected"]
        if missing:
            failures[name] = {"missing_views": missing}
        elif issues := screen(name, views["frontal"]):
            failures[name] = issues
    return failures


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("report", type=Path)
    issues = check(json.loads(parser.parse_args().report.read_text()))
    print(json.dumps({"holds": issues, "profile_and_identity_review_required": True}, indent=2))
    raise SystemExit(int(bool(issues)))
