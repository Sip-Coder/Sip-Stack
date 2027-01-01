"""Exercise different proportions against complete measured takes. No production writes."""
import argparse
import json
import math
from pathlib import Path

from audit import audit
from body import Build, SIDES
from capture import ACTORS
from transfer import transfer

# Independent sensitivity probes, not a demographic catalogue.
BUILDS = {
    "reference": Build(),
    "shorter": Build(.335, .17, .46, .25, .23, .34, .33, .07, .06, .148),
    "broad_shoulders": Build(.48, .23, .55, .33, .25, .42, .42, .082, .07, .19),
    "wide_hips": Build(.37, .27, .51, .28, .255, .394, .411, .081, .066, .174),
    "tall": Build(.41, .20, .57, .34, .29, .47, .475, .09, .078, .20),
    "long_thigh": Build(thigh=.47, shin=.37),
    "long_shin": Build(thigh=.37, shin=.47),
    "small": Build(.29, .165, .38, .21, .18, .275, .25, .06, .05, .125),
}


def compare_rates(take, other):
    """Compare only aligned timestamps. Never interpolate over a missed strike."""
    by_time = {round(f["t"], 7): f["pose"] for f in other["frames"]}
    pairs = [(f["pose"], by_time[round(f["t"], 7)]) for f in take["frames"]
             if round(f["t"], 7) in by_time]
    if len(pairs) < 4:
        raise ValueError("Too few aligned timestamps")
    return {side+"_knee_mm": 1000*max(math.dist(a[side+"_knee"], b[side+"_knee"])
                                       for a, b in pairs) for side in SIDES} | {"aligned": len(pairs)}


def trial(clip, build, other=None):
    result, stats = transfer(clip, build)
    if other is not None:
        stats.update(compare_rates(result, transfer(other, build)[0]))
    report = audit(result)
    peaks = report["peaks"]
    minimum = min(report["ranges"][side+"_knee_deg"][0] for side in SIDES)
    return dict(**stats, minimum_knee_deg=minimum, findings=list(report["findings"]),
                **{k: peaks[k] for k in ("slide_mm", "length_change_pct", "penetration_mm",
                                        "knee_rate_deg_s", "plant_height_mm")})


def acceptable(stats):
    return (max(stats.get(s+"_knee_mm", 0.) for s in SIDES) <= 3.
            and not stats["findings"] and stats["minimum_knee_deg"] >= 10
            and stats["max_ik_miss_mm"] < .1 and stats["max_pelvis_lowering_mm"] < 20
            and stats["slide_mm"] < .1 and stats["length_change_pct"] < .01
            and stats["penetration_mm"] < .2 and stats["plant_height_mm"] < .2
            and stats["knee_rate_deg_s"] < 460)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--against", type=Path, help="Compare Village and Astra at shared timestamps")
    args = parser.parse_args()
    failures = 0
    for name in ACTORS:
        data = json.loads((args.directory / (name+".json")).read_text())
        if data["name"] != name:
            raise ValueError("Mismatched capture")
        other = None
        if args.against and name != "Visitor03":
            # Gallery sample counts aren't integer multiples across rates.
            other = json.loads((args.against / (name+".json")).read_text())
            if other["name"] != name:
                raise ValueError("Mismatched comparison capture")
        for key, build in BUILDS.items():
            stats = trial(data, build, other)
            ok = acceptable(stats)
            print(json.dumps(dict(study=name, build=key, passed=ok, **stats)), flush=True)
            failures += int(not ok)
    raise SystemExit(int(failures > 0))
