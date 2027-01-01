"""Read evaluated Rigify deform endpoints and two calibrated sole points per foot."""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def sample(armature, calibration, first, last, task):
    """Return a metre-space clip. Never pose, key, modify or save the source rig."""
    scene = bpy.context.scene
    if armature.type != "ARMATURE" or first >= last:
        raise ValueError("Select an armature and at least two frames")
    scale = scene.unit_settings.scale_length
    fps = scene.render.fps / scene.render.fps_base
    original = scene.frame_current, scene.frame_subframe
    frames = []
    try:
        for index in range(first, last+1):
            scene.frame_set(index)
            obj = armature.evaluated_get(bpy.context.evaluated_depsgraph_get())
            bones = obj.pose.bones
            if obj.matrix_world.to_3x3().determinant() <= 0:
                raise ValueError("Apply mirrored or degenerate armature transforms first")

            def world(v):
                x, y, z = obj.matrix_world @ v
                point = (scale*x, scale*z, -scale*y)
                if not all(math.isfinite(a) for a in point):
                    raise ValueError("Non-finite rig transform")
                return point

            pose = {}
            for side, suffix in (("left", "L"), ("right", "R")):
                k = side+"_"
                for key, bone in (("shoulder", "upper_arm"), ("elbow", "forearm"),
                                  ("hip", "thigh"), ("knee", "shin"), ("ankle", "foot")):
                    pose[k+key] = world(bones[f"DEF-{bone}.{suffix}"].head)
                # A forearm may be split into multiple deformation segments.
                # Use its last tail, without accessing distal articulation.
                fore = bones[f"DEF-forearm.{suffix}"]
                n = 1
                while (part := bones.get(f"DEF-forearm.{suffix}.{n:03d}")) is not None:
                    if (part.head-fore.tail).length > .001:
                        raise ValueError("Non-contiguous forearm chain")
                    fore = part
                    n += 1
                pose[k+"wrist"] = world(fore.tail)
                for marker, bone in (("heel", "foot"), ("toe", "toe")):
                    local = calibration[k+marker]
                    if len(local) != 3 or not all(math.isfinite(x) for x in local):
                        raise ValueError("Expected a calibrated local XYZ point")
                    pose[k+marker] = world(bones[f"DEF-{bone}.{suffix}"].matrix @ Vector(local))
            frames.append(dict(t=(index-first)/fps, pose=pose))
    finally:
        scene.frame_set(original[0], subframe=original[1])
    return dict(schema="sip-body/1", task=task, floor_m=calibration["floor_m"], frames=frames)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("armature")
    parser.add_argument("calibration", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--task", choices=("walk", "carry", "work", "stand"), required=True)
    parser.add_argument("--first", type=int, required=True)
    parser.add_argument("--last", type=int, required=True)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    clip = sample(bpy.data.objects[args.armature], json.loads(args.calibration.read_text()),
                  args.first, args.last, args.task)
    with args.output.open("x") as f:
        json.dump(clip, f, allow_nan=False)
