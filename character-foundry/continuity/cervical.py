"""Offline cervical chain and muscle landmarks. Metres, +Y up, +Z anterior."""
import argparse
import json
from pathlib import Path

import numpy as np

from continuity import unit, vectors, degrees

SIDES = {"left": 1, "right": -1}
# C7 through C1 to the occiput. Editable, illustrative cumulative fractions.
# Each column distributes the signed total of one channel over the chain.
FRACTIONS = np.array([
    [0., 0., 0.], [.09, .07, .13], [.21, .15, .30], [.35, .23, .48],
    [.49, .32, .66], [.62, .42, .81], [.70, .92, .92], [1., 1., 1.],
])


def rotation(pitch, yaw, roll):
    """Extrinsic Z then X then Y in degrees. Positive pitch bows the head."""
    x, y, z = np.radians([pitch, yaw, roll])
    sx, sy, sz = np.sin([x, y, z])
    cx, cy, cz = np.cos([x, y, z])
    return (np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
            @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
            @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]))


def chain(angles, lengths, fractions=FRACTIONS):
    """Forward illustration with fixed link lengths and a free upper endpoint."""
    angles = vectors(angles, 1)
    f = vectors(fractions, 2)
    lengths = np.asarray(lengths, float)
    if (len(f) != 8 or np.any(np.diff(f, axis=0) < 0)
            or (f[0] != 0).any() or (f[-1] != 1).any()):
        raise ValueError("need eight monotone cumulative rows from zero to one")
    if lengths.shape != (7,) or not np.isfinite(lengths).all() or (lengths <= 0).any():
        raise ValueError("need seven positive segment lengths")
    frames = np.array([rotation(*a) for a in f*angles])
    tangents = unit(frames[:-1, :, 1] + frames[1:, :, 1])
    points = np.vstack([np.zeros(3), np.cumsum(tangents * lengths[:, None], axis=0)])
    return points, frames


def landmarks(angles=(0, 0, 0), shrug=(0, 0)):
    """Illustrative motion only. All measured inputs enter through evaluate()."""
    spine, frames = chain(angles, [.020]*7)
    top, skull = spine[-1], frames[-1]
    markers = dict(spine=spine, sternum=np.array([0., -.023, .067]),
                   occiput=top + skull @ [0, .014, -.044],
                   nose=top + skull @ [0, .043, .107])
    for (side, sign), elevation in zip(SIDES.items(), shrug, strict=True):
        joint = np.array([sign*.017, -.018, .060])
        outer = joint + rotation(0, 0, sign*elevation) @ [sign*.154, .006, -.055]
        markers[side] = dict(sternoclavicular=joint, acromion=outer,
                             mastoid=top + skull @ [sign*.055, .009, -.008],
                             jaw=top + skull @ [sign*.054, -.040, .033])
    return markers


def paths(markers):
    """Straight landmark spans. Preserve both SCM heads and trapezius edges."""
    spine = vectors(markers["spine"], 2)
    if len(spine) != 8:
        raise ValueError("expected C7 through C1 and skull base")
    result = {}
    for side in SIDES:
        points = markers[side]
        inner, outer, ear, jaw, sternum, occiput = [
            vectors(p, 1) for p in (points["sternoclavicular"], points["acromion"],
                                    points["mastoid"], points["jaw"],
                                    markers["sternum"], markers["occiput"])]
        collar = outer - inner
        result[side] = {
            "clavicle": [inner, outer],
            "scm_sternal": [sternum, ear],
            "scm_clavicular": [inner + .2*collar, ear],
            "trap_upper": [occiput, inner + .86*collar],
            "trap_lower": [spine[0], outer],
            "jaw_clearance_proxy": [inner, jaw],
        }
    return result


def spans(markers):
    values = {}
    for side, lines in paths(markers).items():
        for key, (a, b) in lines.items():
            values[side+"_"+key] = np.linalg.norm(a-b)
    for i, diff in enumerate(np.diff(markers["spine"], axis=0)):
        values[f"link_{i}"] = np.linalg.norm(diff)
    if min(values.values()) < 1e-9:
        raise ValueError("coincident reference points")
    return values


def evaluate(rest, posed):
    """Compare measured spans in a common scale. Global rigid motion cancels."""
    initial, current = spans(rest), spans(posed)
    changes = {key: float(100*(length / initial[key] - 1)) for key, length in current.items()}
    links = np.diff(posed["spine"], axis=0)
    bends = degrees(links[:-1], links[1:])
    return dict(change_pct=changes, bend_deg=bends.tolist(),
                link_error_mm=float(1000*max(abs(initial[key]-v) for key, v in current.items()
                                             if key.startswith("link_") or key.endswith("_clavicle"))))


def check(rest, frames, limits):
    """Evaluate user-calibrated limits. Keep the supplied animation unmodified."""
    if not frames or not limits:
        raise ValueError("supply frames and at least one calibrated limit")
    rows = []
    for frame in frames:
        result = evaluate(rest, frame["markers"])
        metrics = dict(link_error_mm=result["link_error_mm"],
                       bend_deg=max(result["bend_deg"]),
                       **{k+"_pct": abs(v) for k, v in result["change_pct"].items()})
        if limits.keys() - metrics.keys() or any(not np.isfinite(limit) or limit < 0
                                                 for limit in limits.values()):
            raise ValueError("unknown metric or invalid limit")
        if not np.isfinite(frame["t"]):
            raise ValueError("invalid timestamp")
        failed = [key for key, limit in limits.items() if metrics[key] > limit]
        rows.append(dict(t=frame["t"], failed=failed, **result))
    return rows


def demo():
    frames = []
    for i in range(241):
        t = i/30
        # Eight one-second excursions, each starting and ending at rest.
        a = np.sin(np.pi*(i % 30)/30)**2
        values = [(30, 0, 0, 0, 0), (-18, 0, 0, 0, 0),
                  (0, 50, 0, 0, 0), (0, -50, 0, 0, 0),
                  (0, 0, 25, 0, 0), (0, 0, -25, 0, 0),
                  (0, 0, 0, 15, 0), (25, -42, -17, 11, 0)]
        pose = np.array(values[min(i//30, 7)]) * a
        markers = landmarks(pose[:3], pose[3:])
        motion = ("Nod", "Look up", "Turn left", "Turn right", "Tilt right",
                  "Tilt left", "Lift left shoulder", "Nod, turn, tilt and lift")
        frames.append(dict(t=t, markers=markers, drives=pose.tolist(),
                           label=motion[min(i//30, 7)] if i < 240 else "Rest"))
    return dict(units="m", rest=landmarks(), frames=frames,
                limits=dict(link_error_mm=.001, bend_deg=20))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="mode", required=True)
    sub.add_parser("example").add_argument("path", type=Path)
    sub.add_parser("check").add_argument("path", type=Path)
    args = parser.parse_args()
    if args.mode == "example":
        args.path.write_text(json.dumps(demo(), default=lambda x: x.tolist(), allow_nan=False))
    else:
        data = json.loads(args.path.read_text())
        if data["units"] != "m":
            parser.error("expected metres")
        rows = check(data["rest"], data["frames"], data["limits"])
        print(json.dumps(rows, allow_nan=False))
        raise SystemExit(int(any(row["failed"] for row in rows)))
