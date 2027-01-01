"""Generate original pose studies in a wrist-local hand frame (mm)."""
import argparse
import json
import math
from pathlib import Path

from validate import RULES, add, mul, validate

# Neutral left palm faces +Z. Finger lengths go from proximal to distal.
# Thumb begins at CMC, so its first link is the metacarpal.
LAYOUT = {
    "thumb": ((-31, -47, 6), (39, 29, 23), (11, 10, 9, 8)),
    "index": ((-27, 0, 2), (41, 24, 18), (9, 8, 7, 6.5)),
    "middle": ((-8, 4, 0), (45, 27, 19), (9.4, 8.4, 7.4, 6.8)),
    "ring": ((11, 0, 1), (42, 25, 18), (9, 8, 7, 6.5)),
    "little": ((28, -8, 5), (33, 20, 16), (7.7, 7, 6, 5.5)),
}
# Analytic proxies only. The cylinder axis runs across the local palm.
PROPS = {
    "pinch": dict(shape="sphere", center=(-23, 39, 47), radius=7),
    "fruit": dict(shape="sphere", center=(0, 13, 48), radius=36),
    "glass": dict(shape="cylinder", center=(0, 40, 44), radius=4, axis=(1, 0, 0), length=128),
    "cylinder": dict(shape="cylinder", center=(0, 18, 25), radius=14, axis=(1, 0, 0), length=140),
}
# Heading in the palm plane followed by three relative flexions.
ANGLES = {
    "relaxed": [[-32, 38, 19, 10], [-5, 12, 21, 10], [0, 17, 25, 13],
                [4, 22, 30, 16], [10, 26, 36, 21]],
    "fist": [[36, 5, 52, 42], [0, 72, 98, 61], [0, 76, 101, 65],
             [0, 78, 101, 64], [0, 80, 98, 59]],
    "point": [[16, 8, 46, 50], [-4, 0, 4, 2], [1, 75, 99, 58],
              [3, 78, 99, 61], [6, 79, 95, 58]],
    "pinch": [
        [5.703, 32.537, 38.641, 22.198],
        [-0.037, 9.972, 47.721, 36.542],
        [4.0, 35.0, 47.013, 31.988],
        [6.0, 35.0, 47.013, 31.988],
        [8.0, 35.0, 47.013, 31.988],
    ],
    "fruit": [
        [6.178, -10.0, 42.135, 63.404],
        [-1.868, 18.515, 50.441, 32.815],
        [-0.974, 15.686, 51.709, 33.355],
        [-0.014, 9.09, 49.694, 32.417],
        [1.027, 6.319, 40.986, 28.31],
    ],
    # Lift the stem between thumb, index and middle pads. The two
    # trailing fingers keep their relaxed flexion, clear of the shaft.
    "glass": [
        [2.962, 39.59, 31.6, 16.367],
        [-0.042, 7.98, 51.121, 39.189],
        [6.109, 5.157, 62.532, 47.774],
        [4, 22, 30, 16],
        [10, 26, 36, 21],
    ],
    "cylinder": [
        [16.604, 7.769, 67.0, 69.368],
        [0.0, 2.697, 79.543, 52.705],
        [0.0, 8.385, 87.025, 56.151],
        [0.0, 3.614, 81.356, 53.59],
        [0.0, -10.0, 54.807, 52.619],
    ],
}


def chain(name, angles, cup=0):
    base, lengths, widths = LAYOUT[name]
    if name in ("ring", "little"):
        base = add(base, (0, 0, cup * (2 if name == "ring" else 5)))
    heading, *bends = map(math.radians, angles)
    tangent = (math.sin(heading), math.cos(heading), 0)
    inward = (0, 0, 1)
    if name == "thumb":
        tangent, inward = inward, tangent
    bones, flex, p = [], 0, base
    for i, joint in enumerate(RULES["digits"][name]):
        flex += bends[i]
        direction = add(mul(tangent, math.cos(flex)), mul(inward, math.sin(flex)))
        end = add(p, mul(direction, lengths[i]))
        bones.append(dict(joint=joint, start=p, end=end, radii=widths[i:i+2]))
        p = end
    return bones, tangent


def cupping(pose):
    return {"relaxed": .15, "point": .6, "fist": 1, "fruit": .8}.get(pose, .35)


def pose_frame(pose, side="R", controls=None):
    cup = cupping(pose)
    wrist = (0, -83, 0)
    palm = dict(normal=(0, 0, 1), thumb_opposition=(0, 0, 1),
                sockets={}, tangents={}, surface=[])
    frame = dict(kind="human", units="mm", pose=pose, side=side, digits={},
                 wrist=wrist, forearm_end=wrist, palm=palm)
    for name, angles in zip(LAYOUT, controls if controls is not None else ANGLES[pose], strict=True):
        bones, tangent = chain(name, angles, cup)
        if name == "thumb":
            h = math.radians(angles[0])
            palm["thumb_opposition"] = (math.sin(h), math.cos(h), 0)
        frame["digits"][name] = bones
        palm["sockets"][name] = bones[0]["start"]
        palm["tangents"][name] = tangent
    for x in range(-30, 31, 5):
        for y in range(-70, 1, 5):
            palm["surface"].append((x, y, 9 + max(0, x/30)*cup*4))
    if pose in PROPS:
        frame["object"] = dict(PROPS[pose])
    if side == "R":
        def mirror(p):
            return (-p[0], p[1], p[2])
        for name, bones in frame["digits"].items():
            for bone in bones:
                for key in ("start", "end"):
                    bone[key] = mirror(bone[key])
            for key in ("sockets", "tangents"):
                palm[key][name] = mirror(palm[key][name])
        palm["thumb_opposition"] = mirror(palm["thumb_opposition"])
        palm["surface"] = list(map(mirror, palm["surface"]))
        if pose in PROPS:
            frame["object"]["center"] = mirror(frame["object"]["center"])
    return frame


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("directory", type=Path)
    args = cli.parse_args()
    args.directory.mkdir(exist_ok=True, parents=True)
    for name in ANGLES:
        for side in ("L", "R"):
            frame = pose_frame(name, side)
            result = validate(frame)
            if not result["pass"]:
                raise ValueError((name, result))
            (args.directory / f"{name}-{side}.json").write_text(json.dumps(frame, indent=2))
