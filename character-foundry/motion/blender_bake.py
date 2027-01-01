"""Create a new Blender 4.3 arm study from a Foundry take in a disposable process."""
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from analyze import analyze


def study(take):
    analyze(take)
    points = take["points"]
    count = len(points["armL"])
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 1, count
    rate = take["fps"]
    scene.render.fps = round(rate)
    scene.render.fps_base = round(rate)/rate
    if abs(scene.render.fps/scene.render.fps_base-rate) > .0001:
        raise ValueError("Unsupported frame rate")

    data = bpy.data.armatures.new("Pour study")
    rig = bpy.data.objects.new("Arm transfer", data)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    chains = []
    for side, sign in (("L", 1), ("R", -1)):
        parent = None
        for name, start, end, length in (("upperArm", "arm", "elbow", .30),
                                         ("forearm", "elbow", "hand", .26)):
            bone = data.edit_bones.new(name+side)
            if parent:
                bone.parent = parent
                bone.use_connect = True
                bone.head = parent.tail
            else:
                bone.head = (sign*.19, 0, 1.42)
            bone.tail = bone.head + Vector((0, 0, -length))
            chains.append((bone.name, start+side, end+side))
            parent = bone
    bpy.ops.object.mode_set(mode="OBJECT")

    def axis(start, end, i):
        x, y, z = Vector(points[end][i])-Vector(points[start][i])
        v = Vector((x, -z, y))
        if v.length < .01:
            raise ValueError(f"Degenerate {start} at {i}")
        return v.normalized()

    for i in range(count):
        for name, start, end in chains:
            bone = rig.pose.bones[name]
            rest = bone.bone.matrix_local
            if bone.parent:
                rest = bone.parent.matrix @ bone.parent.bone.matrix_local.inverted() @ rest
            target = rest.to_quaternion().inverted() @ axis(start, end, i)
            previous = bone.rotation_quaternion.copy()
            q = (previous @ Vector((0, 1, 0))).rotation_difference(target) @ previous
            if q.dot(previous) < 0:
                q.negate()
            bone.rotation_quaternion = q.normalized()
            bone.keyframe_insert(data_path="rotation_quaternion", frame=i+1, group=name)
            bpy.context.view_layer.update()

    curves = rig.animation_data.action.fcurves
    if len(curves) != 16:
        raise ValueError("Missing quaternion curves")
    for curve in curves:
        for key in curve.keyframe_points:
            key.interpolation = 'LINEAR'
        curve.update()

    worst = 0
    for frame in [*range(1, count+1), *range(count, 0, -1)]:
        scene.frame_set(frame)
        evaluated = rig.evaluated_get(bpy.context.evaluated_depsgraph_get())
        for name, start, end in chains:
            bone = evaluated.pose.bones[name]
            diff = (bone.tail-bone.head).normalized()-axis(start, end, frame-1)
            worst = max(worst, diff.length)
    if worst > .0001:
        raise ValueError(f"Curve playback mismatch {worst}")
    print(json.dumps(dict(frames=count, curves=len(curves), max_unit_vector_error=worst)))


if __name__ == "__main__":
    if not bpy.app.background or "--factory-startup" not in sys.argv:
        raise RuntimeError("Use a fresh background Blender process with factory startup")
    src, dst = map(Path, sys.argv[sys.argv.index("--")+1:])
    if dst.suffix != ".blend" or dst.exists():
        raise ValueError("Choose a new .blend path")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    study(json.loads(src.read_text()))
    if 'FINISHED' not in bpy.ops.wm.save_as_mainfile(filepath=str(dst.resolve())):
        raise RuntimeError("Blend save failed")
