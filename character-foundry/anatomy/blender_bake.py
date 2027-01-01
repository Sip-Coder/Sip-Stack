"""Bake a transferred Foundry body into a new Blender 4.3 FK armature."""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from body import Build, SIDES, midpoint, validate


def landmarks(p):
    points = validate(p)
    points["pelvis"] = midpoint(points["left_hip"], points["right_hip"])
    points["chest"] = midpoint(points["left_shoulder"], points["right_shoulder"])
    return {k: Vector((x, -z, y)) for k, (x, y, z) in points.items()}


def topology():
    yield "trunk", "pelvis", "chest", None
    for side in SIDES:
        k = side+"_"
        yield k+"clavicle", "chest", k+"shoulder", "trunk"
        yield k+"upper_arm", k+"shoulder", k+"elbow", k+"clavicle"
        yield k+"forearm", k+"elbow", k+"wrist", k+"upper_arm"
        yield k+"pelvis", "pelvis", k+"hip", "trunk"
        yield k+"thigh", k+"hip", k+"knee", k+"pelvis"
        yield k+"shin", k+"knee", k+"ankle", k+"thigh"
        yield k+"heel", k+"ankle", k+"heel", k+"shin"
        yield k+"toe", k+"ankle", k+"toe", k+"shin"


def armature(build):
    points = landmarks(build.rest())
    data = bpy.data.armatures.new("Foundry body")
    obj = bpy.data.objects.new("Foundry body", data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name, start, end, parent in topology():
        bone = data.edit_bones.new(name)
        bone.head, bone.tail = points[start], points[end]
        if parent:
            bone.parent = data.edit_bones[parent]
            bone.use_connect = start != "pelvis"
    bpy.ops.object.mode_set(mode="OBJECT")
    return obj


def closed(poses):
    return max((poses[0][key]-poses[-1][key]).length for key in poses[0]) < .00001


def rotations(obj, poses):
    """Carry roll through swing, then resolve any residual twist on closed takes."""
    bones = obj.data.bones
    world_keys = {b.name: [] for b in bones}
    for points in poses:
        for name, a, b, _ in topology():
            bone = bones[name]
            direction = points[b]-points[a]
            if abs(direction.length-bone.length) > .00005:
                raise ValueError(f"Length mismatch at {name}. Run transfer.py first.")
            samples = world_keys[name]
            if name == "trunk":
                # Use the measured shoulder axis for trunk counter-rotation.
                y = direction.normalized()
                across = points["left_shoulder"]-points["right_shoulder"]
                z = across.cross(y).normalized()
                if z.length < 1e-6:
                    raise ValueError("Degenerate shoulder frame")
                x = y.cross(z)
                q = Matrix((x, y, z)).transposed().to_quaternion()
            else:
                old = samples[-1] if samples else bone.matrix_local.to_quaternion()
                delta = (old @ Vector((0, 1, 0))).rotation_difference(direction.normalized())
                q = delta @ old
            q.normalize()
            samples.append(q)
    if closed(poses):
        # A transported basis can return to the same endpoints with a
        # different roll. Distribute the residual about the local bone axis.
        for samples in world_keys.values():
            residual = (samples[-1].inverted() @ samples[0]).to_swing_twist("Y")[1]
            for i, q in enumerate(samples):
                samples[i] = q @ Quaternion((0, 1, 0), residual*i/(len(samples)-1))

    keys = {name: [] for name in world_keys}
    for i, points in enumerate(poses):
        world = {}
        for name, a, _, parent in topology():
            q = world_keys[name][i]
            world[name] = Matrix.Translation(points[a]) @ q.to_matrix().to_4x4()
            args = {} if not parent else dict(parent_matrix=world[parent],
                                                parent_matrix_local=bones[parent].matrix_local)
            local = bones[name].convert_local_to_pose(world[name], bones[name].matrix_local,
                                                       invert=True, **args).to_quaternion()
            if keys[name] and local.dot(keys[name][-1]) < 0:
                local.negate()
            keys[name].append(local)
    return keys


def keyframes(obj, poses):
    action = bpy.data.actions.new("Foundry body motion")
    obj.animation_data_create().action = action

    def curves(bone, prop, vectors):
        for channel in range(len(vectors[0])):
            curve = action.fcurves.new(bone.path_from_id(prop), index=channel, action_group=bone.name)
            samples = curve.keyframe_points
            samples.add(len(vectors))
            samples.foreach_set("co", [v for i, a in enumerate(vectors, 1) for v in (i, a[channel])])
            for key in samples:
                key.interpolation = "LINEAR"
            curve.update()

    rest = obj.data.bones["trunk"].matrix_local.inverted()
    curves(obj.pose.bones["trunk"], "location", [rest @ p["pelvis"] for p in poses])
    for name, samples in rotations(obj, poses).items():
        bone = obj.pose.bones[name]
        bone.rotation_mode = "QUATERNION"
        curves(bone, "rotation_quaternion", samples)


def check(obj, poses):
    peak = 0.
    for indices in (range(len(poses)), reversed(range(len(poses)))):
        for i in indices:
            bpy.context.scene.frame_set(i+1)
            posed = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
            for name, a, b, _ in topology():
                bone = posed.pose.bones[name]
                peak = max(peak, (bone.head-poses[i][a]).length, (bone.tail-poses[i][b]).length)
            if i == 0:
                start = {b.name: b.matrix.to_quaternion() for b in posed.pose.bones}
            if i == len(poses)-1 and closed(poses):
                for bone in posed.pose.bones:
                    q = bone.matrix.to_quaternion()
                    if (q @ Vector((1,0,0)) - start[bone.name] @ Vector((1,0,0))).length > .001:
                        raise ValueError("Residual loop roll at "+bone.name)
    if not math.isfinite(peak) or peak > .0001:
        raise ValueError(f"Evaluated armature missed landmarks by {peak*1000:.4f} mm")
    return peak*1000


def bake(clip, destination):
    if bpy.data.filepath or not bpy.app.background or "--factory-startup" not in sys.argv:
        raise RuntimeError("Use an empty background factory session")
    if destination.suffix != ".blend" or destination.exists() or destination.is_symlink():
        raise ValueError("Choose a new .blend file")
    if clip.get("schema") != "sip-body/1" or "build" not in clip:
        raise ValueError("Expected a transferred body take with calibrated build")
    frames = clip["frames"]
    if len(frames) < 2 or frames[-1]["t"] <= frames[0]["t"]:
        raise ValueError("Need a positive duration")
    fps = (len(frames)-1)/(frames[-1]["t"]-frames[0]["t"])
    if not 1 <= fps <= 240 or any(not math.isfinite(f["t"]) or abs(f["t"]-frames[0]["t"]-i/fps) > 1e-6
                                  for i, f in enumerate(frames)):
        raise ValueError("Expected constant fps between 1 and 240")
    poses = [landmarks(f["pose"]) for f in frames]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.frame_start, scene.frame_end = 1, len(frames)
    scene.render.fps = round(fps)
    scene.render.fps_base = scene.render.fps/fps
    obj = armature(Build(**clip["build"]))
    keyframes(obj, poses)
    miss = check(obj, poses)
    scene.frame_set(1)
    obj["source_start_s"] = frames[0]["t"]
    obj["landmark_error_mm"] = miss
    obj["source_fps"] = fps
    obj["floor_m"] = clip.get("floor_m", 0.)
    # Open on the subject even if its source station is far from the origin.
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active.region_3d
                view.view_location = poses[0]["pelvis"]
                view.view_distance = 3.6
    if "FINISHED" not in bpy.ops.wm.save_as_mainfile(filepath=str(destination.resolve())):
        raise RuntimeError("Blender save failed")
    print("PASS", len(poses), "frames, forward and reverse peak mm", miss)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    bake(json.loads(args.clip.read_text()), args.output)
