"""Adapters for approved, corresponding landmarks. Millimetres, degrees and display sRGB."""
import argparse
import json
import math
from pathlib import Path

from audit import digest, inventory, match
from source import revision


def require(test, label):
    if not test:
        raise ValueError(label)


def scalar(value):
    require(type(value) in (float, int) and math.isfinite(value), "Non-finite measurement")
    return value


def vector(value, length=3):
    require(isinstance(value, list) and len(value) == length, "Unexpected vector length")
    return tuple(map(scalar, value))


def distance(a, b):
    return math.dist(vector(a), vector(b))


def limbs(reference, frame):
    errors = []
    for segment in reference["bones"]:
        a, b = segment["ends"]
        actual = distance(frame["points"][a], frame["points"][b])
        nominal = scalar(segment["length"])
        require(nominal > 0, "Zero reference length")
        errors.append(100*abs(actual/nominal-1))
    require(errors, "Missing skeleton")
    return max(errors)


def joints(reference, frame):
    seams = reference["seams"]
    require(seams, "Missing seam correspondences")
    gap = max(distance(frame["points"][a], frame["points"][b]) for a, b in seams)
    return dict(gap_mm=gap, length_change_pct=limbs(reference, frame))


def excesses(limits, frame):
    require(limits, "No joint limits")
    for key, (low, high) in limits.items():
        require(scalar(low) <= scalar(high), "Reversed angle range")
        value = scalar(frame["angles"][key])
        yield max(0, low-value, value-high)


def anatomy(reference, frame):
    return dict(landmark_error_pct=limbs(reference, frame),
                impossible_joints=sum(e > 0 for e in excesses(reference["limits"], frame)))


def hands(reference, frame):
    # Compare every link, including its parent, to the authored rig.
    expected = reference["parents"]
    require(expected and all(parent for parent in expected.values()), "Missing digit topology")
    broken = sum(frame["parents"].get(key) != parent for key, parent in expected.items())
    return dict(broken_digits=broken,
                joint_limit_excess_deg=max(excesses(reference["limits"], frame)))


def normalized(points, anchors):
    # In-plane similarity transform preserves handedness and shape, never mirrors a face.
    origin, end = (complex(*vector(points[key], 2)) for key in anchors)
    require(abs(end-origin) > 1e-6, "Collapsed face anchors")
    return {k: (complex(*vector(p, 2))-origin)/(end-origin) for k, p in points.items()}


def identity(reference, frame):
    view = reference["views"][frame["view"]]
    anchors, expected = view["anchors"], view["points"]
    require(len(expected) >= 5, "Not enough identity features")
    a = normalized(expected, anchors)
    if any(k not in frame["points"] for k in anchors):
        return dict(aligned_landmark_error_pct=100, missing_features=len(a.keys()-frame["points"].keys()))
    b = normalized(frame["points"], anchors)
    return dict(aligned_landmark_error_pct=100*max(abs(a[k]-b[k]) for k in a.keys() & b.keys()),
                missing_features=len(a.keys()-b.keys()))


def clothing(reference, frame):
    # Positive overlap with authored body capsules. Exclude intentional hidden layers upstream.
    require(reference["capsules"] and frame["surface"], "Empty collision test")
    depth = 0
    for start, end, radius in reference["capsules"]:
        a = vector(frame["points"][start])
        b = vector(frame["points"][end])
        axis = [y-x for x, y in zip(a, b)]
        length2 = math.dist(a, b)**2
        require(length2 > 0 and scalar(radius) > 0, "Invalid body capsule")
        for point in frame["surface"]:
            p = vector(point)
            t = sum((x-y)*z for x, y, z in zip(p, a, axis))/length2
            center = [x+min(1, max(t, 0))*z for x, z in zip(a, axis)]
            depth = max(depth, radius-math.dist(p, center))
    return dict(exposed_penetration_mm=depth)


def lab(rgb):
    """D65 sRGB to Lab. Inputs are normalized, unlit sRGB values."""
    rgb = vector(rgb)
    require(all(0 <= v <= 1 for v in rgb), "Out-of-range sRGB")
    r, g, b = (v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in rgb)

    def f(x):
        return x**(1/3) if x > (6/29)**3 else x/(3*(6/29)**2)+4/29

    x = f((.4124564*r+.3575761*g+.1804375*b)/.95047)
    y = f(.2126729*r+.7151522*g+.072175*b)
    z = f((.0193339*r+.119192*g+.9503041*b)/1.08883)
    return 116*y-16, 500*(x-y), 200*(y-z)


def materials(reference, frame):
    require(reference["swatches"], "No reference swatches")
    missing = len(set(reference["maps"])-set(frame["maps"]))
    invalid, delta = 0, 0
    for key, color in reference["swatches"].items():
        material = frame["swatches"][key]
        invalid += sum(not 0 <= scalar(material[name]) <= 1 for name in ("roughness", "metalness"))
        delta = max(delta, math.dist(lab(color), lab(material["rgb"])))
    return dict(invalid_channels=invalid, missing_maps=missing, reference_delta_e=delta)


ADAPTERS = {f.__name__: f for f in (anatomy, joints, hands, identity, clothing, materials)}


def measure(request, out, sha):
    i = request["id"]
    require(type(i) is int and 0 <= i < 576, "Unknown cast ID")
    match(request, i, inventory()[i], sha)
    binding = {k: request[k] for k in ("id", "revision", "name", "tab")}
    require(request["tests"], "No requested measurements")
    samples = {}
    out.mkdir(parents=True)
    for key, test in request["tests"].items():
        frames = test["frames"]
        require(frames and len({f["i"] for f in frames}) == len(frames), "Missing or duplicated frames")
        if key == "identity":
            require(len({f["view"] for f in frames}) == len(frames), "Repeated camera")
        rows = [dict(i=f["i"], **ADAPTERS[key](test["reference"], f)) for f in frames]
        path = out/f"{i}-{key}.json"
        path.write_text(json.dumps(dict(**binding, test=test, samples=rows), allow_nan=False))
        worst = {m: max(row[m] for row in rows) for m in rows[0] if m != "i"}
        samples[key] = dict(artifact=path.name, sha256=digest(path), samples=len(rows), metrics=worst)
    (out/f"{i}.json").write_text(json.dumps(dict(**binding, observations=samples), indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("request", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--revision")
    args = parser.parse_args()
    measure(json.loads(args.request.read_text()), args.output, revision(args.revision))
