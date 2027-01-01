"""Check a measured hand frame. Distances in mm, right-handed coordinates."""
import argparse
import json
import math
from pathlib import Path

RULES = json.loads(Path(__file__).with_name("constraints.json").read_text())


def vector(v):
    if not isinstance(v, (tuple, list)) or len(v) != 3 or not all(
        type(x) in (float, int) and math.isfinite(x) for x in v
    ):
        raise ValueError("expected a finite xyz vector")
    return tuple(v)


def diff(a, b):
    return tuple(x-y for x, y in zip(a, b))


def add(a, b):
    return tuple(x+y for x, y in zip(a, b))


def mul(a, k):
    return tuple(x*k for x in a)


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


def cross(a, b):
    x, y, z = a
    i, j, k = b
    return y*k-z*j, z*i-x*k, x*j-y*i


def unit(v):
    n = math.hypot(*v)
    if n < 1e-8:
        raise ValueError("degenerate direction")
    return mul(v, 1/n)


def positive(x):
    if type(x) not in (float, int) or not math.isfinite(x) or x <= 0:
        raise ValueError("expected positive dimension")
    return x


def distance_to(prop):
    """Signed distance to a solid sphere or a finite, flat-ended cylinder."""
    center = vector(prop["center"])
    radius = positive(prop["radius"])
    if prop["shape"] == "sphere":
        return lambda p: math.dist(p, center) - radius
    if prop["shape"] != "cylinder":
        raise ValueError("unsupported contact proxy")
    axis = unit(vector(prop["axis"]))
    half = positive(prop["length"]) / 2

    def sdf(p):
        v = diff(p, center)
        z = dot(v, axis)
        radial = math.hypot(*diff(v, mul(axis, z))) - radius
        axial = abs(z) - half
        return min(max(radial, axial), 0) + math.hypot(max(radial, 0), max(axial, 0))

    return sdf


def connected(vertex_count, faces):
    """Human skin only. Reject loose islands even when they overlap visually."""
    links = [set() for _ in range(vertex_count)]
    for face in faces:
        if len(face) < 3 or len(set(face)) != len(face) or any(
            type(i) is not int or not 0 <= i < vertex_count for i in face
        ):
            raise ValueError("invalid face")
        for a, b in zip(face, face[1:] + face[:1]):
            links[a].add(b)
            links[b].add(a)
    if not links:
        return False
    seen, stack = {0}, [0]
    while stack:
        new = links[stack.pop()] - seen
        seen.update(new)
        stack.extend(new)
    return len(seen) == vertex_count


def check_human(frame, errors, metrics):
    pose = frame["pose"]
    pads = RULES["required_pads"][pose]
    digits = frame["digits"]
    if set(digits) != set(RULES["digits"]):
        errors.append("digit_count")
        return
    wrist = vector(frame["wrist"])
    metrics["wrist_gap"] = math.dist(wrist, vector(frame["forearm_end"]))
    if metrics["wrist_gap"] > RULES["wrist_gap"]:
        errors.append("wrist_seam")
    palm = frame["palm"]
    normal = unit(vector(palm["normal"]))
    if set(palm["sockets"]) != set(digits):
        errors.append("palm_sockets")
        return
    prop = frame.get("object")
    if pads and not prop:
        errors.append("missing_object")
    sdf = distance_to(prop) if prop else None
    margins = []
    metrics["pad_gaps"] = {}
    metrics["flexion"] = {}
    for name, labels in RULES["digits"].items():
        chain = digits[name]
        if [bone["joint"] for bone in chain] != labels:
            errors.append(f"joint_count_or_order:{name}")
            continue
        thumb = name == "thumb"
        limits = RULES["flexion_degrees"]["thumb" if thumb else "finger"]
        previous = vector(palm["sockets"][name])
        if not 15 <= math.dist(wrist, previous) <= 135:
            errors.append(f"socket_out_of_reach:{name}")
        # Base direction is the metacarpal tangent, not the wrist-to-tip chord.
        forward = unit(vector(palm["tangents"][name]))
        inward = unit(vector(palm["thumb_opposition"])) if thumb else normal
        hinge = unit(cross(forward, inward))
        angles = metrics["flexion"][name] = []
        for i, bone in enumerate(chain):
            key = f"{name}.{labels[i]}"
            a, b = vector(bone["start"]), vector(bone["end"])
            if math.dist(a, previous) > RULES["chain_gap"]:
                errors.append(f"disconnected:{key}")
            length = math.dist(a, b)
            if not RULES["min_length"] <= length <= RULES["max_length"]:
                errors.append(f"length:{key}")
            direction = unit(diff(b, a))
            angle = math.degrees(math.atan2(dot(cross(forward, direction), hinge),
                                            dot(forward, direction)))
            angles.append(round(angle, 3))
            lo, hi = limits[i]
            if not lo-1e-5 <= angle <= hi+1e-5:
                errors.append(f"bend:{key}")
            # Rotate the hinge plane with the finger's basal spread.
            if i == 0:
                spread = abs(math.degrees(math.asin(min(1, abs(dot(direction, hinge))))))
                if spread > (65 if thumb else 35):
                    errors.append(f"spread:{key}")
                hinge = unit(diff(hinge, mul(direction, dot(hinge, direction))))
            elif abs(dot(direction, hinge)) > math.sin(math.radians(RULES["hinge_splay_degrees"])):
                errors.append(f"side_bend:{key}")
            forward, previous = direction, b
            r0, r1 = (positive(r) for r in bone["radii"])
            if max(r0, r1) > 15 or min(r0, r1) < 2:
                errors.append(f"radius:{key}")
            if sdf:
                # Tapered capsule sampled along the whole link, not just the tip.
                steps = max(1, math.ceil(length / .5))
                for j in range(steps+1):
                    t = j/steps
                    p = add(a, mul(diff(b, a), t))
                    margins.append(sdf(p) - (r0 + t*(r1-r0)))
                if i == 2:
                    gap = sdf(b) - r1
                    metrics["pad_gaps"][name] = round(gap, 4)
                    if name in pads and gap > RULES["pad_gap"]:
                        errors.append(f"floating:{name}")
    if sdf:
        palm_points = palm["surface"]
        if not palm_points:
            raise ValueError("missing palm surface samples")
        margins.extend(sdf(vector(p)) for p in palm_points)
        metrics["penetration"] = round(max(0, -min(margins)), 4)
        if min(margins) < -RULES["penetration"]:
            errors.append("penetration")
    if "skin" in frame:
        skin = frame["skin"]
        vertices = [vector(p) for p in skin["vertices"]]
        if not connected(len(vertices), skin["faces"]):
            errors.append("skin_island")
        if sdf and any(sdf(p) < -RULES["penetration"] for p in vertices):
            errors.append("skin_penetration")


def validate(frame):
    errors, metrics = [], {}
    try:
        if frame["kind"] != "human":
            raise ValueError("use a mechanical validator for Hummin")
        if frame["units"] != "mm" or frame["side"] not in ("L", "R"):
            raise ValueError("expected mm and L or R")
        check_human(frame, errors, metrics)
    except (KeyError, IndexError, TypeError, ValueError, OverflowError) as exc:
        errors.append(f"invalid:{exc}")
    return {"pass": not errors, "errors": errors, "metrics": metrics}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frames", nargs="+", type=Path)
    args = parser.parse_args()
    failed = False
    for path in args.frames:
        result = validate(json.loads(path.read_text()))
        print(json.dumps({"file": str(path), **result}, allow_nan=False))
        failed |= not result["pass"]
    raise SystemExit(failed)
