"""Bake on disposable copies only. Run in Blender background mode, never saves a .blend."""
import argparse
import json
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from performance import validate


def bake(clip, objects, aliases):
    validate(clip)
    frames = clip["frames"]
    required = {k for k in frames[0] if any(f[k] > 0 for f in frames)}
    if not set(aliases).issubset(required):
        raise ValueError("Unexpected alias")
    names = {aliases.get(k, k): k for k in required}
    if len(names) != len(required):
        raise ValueError("Two controls map to one target")
    seen, bound, bindings = set(), set(), []
    for obj in objects:
        if obj.type != "MESH" or not obj.data.shape_keys:
            continue
        keys = obj.data.shape_keys
        if keys in seen:
            continue
        seen.add(keys)
        if not keys.use_relative or keys.animation_data:
            raise ValueError("Require undriven, unanimated relative shape keys on a copy")
        for block in list(keys.key_blocks)[1:]:
            if block.name not in names:
                continue
            if block.slider_max < 1 or not 0 <= block.value <= 1 or block.mute:
                raise ValueError("Unsupported shape control " + block.name)
            channel = names[block.name]
            bound.add(channel)
            bindings.append((block, channel, block.value))
    if required != bound:
        raise ValueError("Unmapped face controls: "+str(sorted(required-bound)))
    scene = bpy.context.scene
    scene.render.fps = clip["fps"]
    scene.render.fps_base = 1
    scene.frame_start, scene.frame_end = 0, len(frames)-1
    for block, channel, rest in bindings:
        for i, frame in enumerate(frames):
            block.value = rest+(1-rest)*frame[channel]
            if not block.keyframe_insert(data_path="value", frame=i):
                raise RuntimeError(channel)
    for keys in seen:
        if keys.animation_data and keys.animation_data.action:
            action = keys.animation_data.action
            if hasattr(action, "fcurves"):
                for curve in action.fcurves:
                    for p in curve.keyframe_points:
                        p.interpolation = 'LINEAR'
    scene.frame_set(0)
    return len(bindings)


def fixture(clip):
    """A calibration ruler, not a character. Every channel raises its own marker."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    channels = sorted(k for k in clip["frames"][0] if any(f[k] for f in clip["frames"]))
    mesh = bpy.data.meshes.new("Control ruler")
    points = [(i*.02+x, 0, z) for i in range(len(channels))
              for x, z in ((0,0),(.012,0),(.006,.01))]
    mesh.from_pydata(points, [], [(i,i+1,i+2) for i in range(0,len(points),3)])
    obj = bpy.data.objects.new("Control ruler", mesh)
    bpy.context.collection.objects.link(obj)
    obj.shape_key_add(name="Basis")
    for i, channel in enumerate(channels):
        key = obj.shape_key_add(name=channel, from_mix=False)
        key.data[3*i+2].co.z += .02
    return [obj]


def main(args):
    if not bpy.app.background:
        raise RuntimeError("Use a disposable background process")
    if args.out.exists() or args.out.suffix != ".glb":
        raise ValueError("Use a fresh .glb path")
    clip = json.loads(args.clip.read_text())
    if args.fixture:
        objects = fixture(clip)
    else:
        objects = [bpy.data.objects[name] for name in args.mesh]
    aliases = json.loads(args.aliases.read_text()) if args.aliases else {}
    count = bake(clip, objects, aliases)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    result = bpy.ops.export_scene.gltf(filepath=str(args.out.resolve()), use_selection=True,
        export_format='GLB', export_morph=True, export_animations=True, export_force_sampling=True,
        export_frame_range=True, export_optimize_animation_size=False)
    if 'FINISHED' not in result or not args.out.is_file():
        raise RuntimeError(result)
    print("Baked", count, "bindings for", clip["subject"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--aliases", type=Path)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--fixture", action="store_true")
    source.add_argument("--mesh", nargs="+")
    main(parser.parse_args(sys.argv[sys.argv.index("--")+1:]))
