"""Check evaluated world-space shoe markers between FK keys in Blender."""
import math

MARKS = tuple(s+"_"+k for s in ("left", "right") for k in ("heel", "toe"))


def measure(frames, floor, sample):
    """sample(i, fraction) returns Y-up world coordinates in metres."""
    peaks = {k: dict(mm=0.) for k in ("slide", "plant_height", "penetration")}
    tested = 0
    anchors = {}

    def record(metric, metres, mark):
        if metres*1000 > peaks[metric]["mm"]:
            peaks[metric] = dict(mm=metres*1000, mark=mark, frame=i+1+fraction)

    for i, (a, b) in enumerate(zip(frames, frames[1:])):
        active = set(a["contacts"]) & set(b["contacts"])
        anchors = {k: anchors.get(k, a["pose"][k]) for k in active}
        for fraction in (.25, .5, .75):
            points = sample(i, fraction)
            for k in MARKS:
                x, y, z = points[k]
                if not all(math.isfinite(n) for n in (x, y, z)):
                    raise ValueError("Invalid sole position")
                record("penetration", floor-y, k)
                if k in anchors:
                    ax, _, az = anchors[k]
                    tested += 1
                    record("slide", math.hypot(x-ax, z-az), k)
                    record("plant_height", abs(y-floor), k)
    if not tested:
        raise ValueError("No continuous sole contacts to check")
    return dict(tested=tested, peaks=peaks, passed=all(
        peaks[k]["mm"] <= limit for k, limit in
        (("slide", .1), ("plant_height", .2), ("penetration", .2))))


def evaluate(scene, obj, clip):
    import bpy

    def sample(i, fraction):
        scene.frame_set(scene.frame_start+i, subframe=fraction)
        body = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        result = {}
        for key in MARKS:
            x, y, z = body.matrix_world @ body.pose.bones[key].tail
            result[key] = (x, z, -y)
        return result

    return measure(clip["frames"], clip.get("floor_m", 0.), sample)
