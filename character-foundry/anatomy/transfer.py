"""Retarget an upright ground-based clip, preserving rolling heel/toe anchors."""
import argparse
import json
from dataclasses import asdict
from math import dist, sqrt
from pathlib import Path
from statistics import median

from audit import audit, contacts
from body import Build, SIDES, add, dot, length, midpoint, mul, retarget, solve, sub, unit

UP = (0., 1., 0.)


def horizontal(p):
    return (p[0], 0., p[2])


def perpendicular(v, axis):
    return sub(v, mul(axis, dot(axis, v)))


def leg_length(poses):
    return median(dist(p[s+"_hip"], p[s+"_knee"])+dist(p[s+"_knee"], p[s+"_ankle"])
                  for p in poses for s in SIDES)


def faded_offsets(times, values, blend_s):
    """Extend known stance offsets into the adjacent swing on both sides."""
    result = list(values)
    i = 0
    while i < len(values):
        if values[i] is not None:
            i += 1
            continue
        start = i
        while i < len(values) and values[i] is None:
            i += 1
        for j in range(start, i):
            total, offset = 0., (0., 0., 0.)
            for neighbor in (start-1, i):
                if not 0 <= neighbor < len(values):
                    continue
                f = max(0., 1-abs(times[j]-times[neighbor])/blend_s)
                w = f*f*(3-2*f)
                total += w
                offset = add(offset, mul(values[neighbor], w))
            result[j] = mul(offset, 1/max(1., total))
    return result


def stance_offsets(times, poses, active, side, floor):
    k = side+"_"
    offsets, anchors = [], {}
    for pose, markers in zip(poses, active):
        loaded = [k+m for m in ("heel", "toe") if k+m in markers]
        if not loaded:
            offsets.append(None)
            anchors.clear()
            continue
        # Two planted sole markers determine the flat-foot heading.
        # Ignore yaw noise until one marker releases to allow a pivot.
        if len(loaded) == 2:
            a, b = loaded
            start = anchors if a in anchors and b in anchors else pose
            forward = unit(horizontal(sub(start[b], start[a])))
            sole = sub(pose[b], pose[a])
            heel = dot(sub(pose[k+"ankle"], pose[a]), unit(sole))
            height = length(perpendicular(sub(pose[k+"ankle"], pose[a]), unit(sole)))
            pose[a] = sub(sub(pose[k+"ankle"], mul(UP, height)), mul(forward, heel))
            pose[b] = add(pose[a], mul(forward, length(sole)))
        # Preserve the continuing pivot through heel -> flat -> toe.
        pivot = next((m for m in loaded if m in anchors), loaded[0])
        goal = anchors.get(pivot, add(horizontal(pose[pivot]), mul(UP, floor)))
        offset = sub(goal, pose[pivot])
        anchors = {m: anchors.get(m, add(pose[m], offset)) for m in loaded}
        offsets.append(offset)
    blended = faded_offsets(times, offsets, .16)
    # Preserve the foot as a rigid unit if a different sole length puts
    # a swinging toe below the floor. Never move a single marker alone.
    for i, pose in enumerate(poses):
        if offsets[i] is None:
            bottom = min(pose[k+"heel"][1], pose[k+"toe"][1]) + blended[i][1]
            if bottom < floor:
                blended[i] = add(blended[i], mul(UP, floor-bottom))
    return blended


def transfer(clip, build):
    """Return a fresh clip plus diagnostics. No source or rig mutation."""
    audit(clip)  # reject malformed poses or non-monotonic clocks before solving
    frames = clip["frames"]
    times = [f["t"] for f in frames]
    floor = clip.get("floor_m", 0.)
    source = [f["pose"] for f in frames]
    scale = (build.thigh+build.shin)/leg_length(source)
    origin = horizontal(midpoint(source[0]["left_hip"], source[0]["right_hip"]))
    poses, active = [], []
    for f, p in zip(frames, source):
        active.append(contacts(f, p, floor, .004))
        hip = midpoint(p["left_hip"], p["right_hip"])
        shift = mul(sub(horizontal(hip), origin), scale-1)
        # Account for different ankle heights independently of leg length.
        heights = []
        for side in SIDES:
            k = side+"_"
            axis = unit(sub(p[k+"toe"], p[k+"heel"]))
            heights.append(length(perpendicular(sub(p[k+"ankle"], p[k+"heel"]), axis)))
        shift_y = build.ankle_height + scale*(hip[1]-floor-median(heights)) + floor-hip[1]
        shift = add(shift, mul(UP, shift_y))
        pose, _ = retarget(p, build)
        poses.append({key: add(value, shift) for key, value in pose.items()})

    offsets = {side: stance_offsets(times, poses, active, side, floor) for side in SIDES}
    output = []
    peak_miss = peak_lower = 0.
    for i, (pose, t) in enumerate(zip(poses, times)):
        # Solve a common vertical pelvis correction before either leg. Cap
        # it to avoid hiding a bad step length by collapsing the stance.
        lower = 0.
        for side in SIDES:
            k = side+"_"
            delta = offsets[side][i]
            if active[i].isdisjoint({k+"toe", k+"heel"}):
                continue
            relative = sub(pose[k+"hip"], add(pose[k+"ankle"], delta))
            horizontal_sq = dot(horizontal(relative), horizontal(relative))
            allowed = sqrt(max(0., (build.thigh+build.shin)**2-horizontal_sq))
            lower = max(lower, min(.06, relative[1]-allowed))
        peak_lower = max(peak_lower, lower)
        drop = mul(UP, -lower)
        result = {key: add(value, drop) for key, value in pose.items()}
        for side in SIDES:
            k = side+"_"
            hip = result[k+"hip"]
            ankle = add(pose[k+"ankle"], offsets[side][i])
            axis = unit(sub(pose[k+"ankle"], pose[k+"hip"]))
            pole = perpendicular(sub(pose[k+"knee"], pose[k+"hip"]), axis)
            if length(pole) < 1e-5:
                pole = sub(pose[k+"toe"], pose[k+"heel"])
            knee, end, miss = solve(hip, ankle, add(hip, pole), build.thigh, build.shin)
            peak_miss = max(peak_miss, miss)
            result[k+"knee"] = knee
            for joint in ("ankle", "heel", "toe"):
                result[k+joint] = add(end, sub(pose[k+joint], pose[k+"ankle"]))
        output.append(dict(t=t, pose=result, contacts=sorted(active[i])))
    result = dict(schema="sip-body/1", task=clip["task"], floor_m=floor, frames=output,
                  build=asdict(build))
    return result, dict(root_scale=scale, max_ik_miss_mm=1000*peak_miss,
                        max_pelvis_lowering_mm=1000*peak_lower)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("build", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    data = json.loads(args.source.read_text())
    build = Build(**json.loads(args.build.read_text()))
    result, stats = transfer(data, build)
    report = audit(result)
    with args.output.open("x") as stream:
        json.dump(result, stream, allow_nan=False)
    print(json.dumps(dict(stats=stats, findings=report["findings"]), indent=2))
