"""Disposable Blender fixture with a moving human wrist seam."""
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wrist_export import capture
from wrist import check


def shell(name, start, end, offset):
    count = 28
    angles = [i*pi/14 for i in range(count)]
    points = [(.025*cos(t), y, .016*sin(t)) for y in (start, end) for t in angles]
    faces = [(i, (i+1) % count, (i+1) % count+count, i+count) for i in range(count)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj["hand_kind"] = "human"
    obj.vertex_groups.new(name="Wrist seam").add(list(range(offset, offset+count)), 1, "REPLACE")
    return obj


if __name__ == "__main__":
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("use a fresh factory-startup process")
    hand = shell("Hand", 0, .04, 0)
    forearm = shell("Arm", -.04, 0, 28)
    for obj in (hand, forearm):
        obj.keyframe_insert("rotation_euler", frame=1)
        obj.rotation_euler.y = .6
        obj.keyframe_insert("rotation_euler", frame=20)
    frames = [1, 10, 20]
    aligned = check(capture(hand, forearm, "R", frames))
    if not aligned["pass"]:
        raise ValueError(aligned)
    hand.keyframe_insert("location", frame=1)
    hand.location.x = .0005
    hand.keyframe_insert("location", frame=20)
    shifted = check(capture(hand, forearm, "R", frames))
    gap = shifted["samples"][-1]["gapMM"]
    if shifted["pass"] or abs(gap-.5) > .001:
        raise ValueError(shifted)
    print("PASS matched twist, rejected shift", gap, "mm")
