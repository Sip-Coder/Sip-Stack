"""Import a trusted wardrobe apron bake into a new background review scene."""
import argparse
import json
from pathlib import Path
import struct
import sys

import bpy
import numpy as np


def reference(path):
    """Decode only mobile.py's packed float layout, independently of Blender."""
    data = path.read_bytes()
    size, = struct.unpack_from("<I", data, 12)
    doc = json.loads(data[20:20+size])

    def read(index):
        a = doc["accessors"][index]
        view = doc["bufferViews"][a["bufferView"]]
        count = a["count"] * {"VEC3": 3, "SCALAR": 1}[a["type"]]
        if a["componentType"] != 5126 or "byteStride" in view:
            raise ValueError("expected packed floats")
        offset = size + 28 + view.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(data, dtype="<f4", count=count, offset=offset)

    prim = doc["meshes"][0]["primitives"][0]
    xyz = read(prim["attributes"]["POSITION"])
    delta = np.array([read(t["POSITION"]) for t in prim["targets"]])
    anim = doc["animations"][0]
    channel = next(c for c in anim["channels"] if c["target"]["path"] == "weights")
    sampler = anim["samplers"][channel["sampler"]]
    times = read(sampler["input"])
    if (sampler.get("interpolation", "LINEAR") != "LINEAR" or len(times) != 49
            or not np.allclose(times, np.arange(49)/24)):
        raise ValueError("expected the two-second wardrobe clip at 24 fps")
    weights = read(sampler["output"]).reshape(len(times), len(delta))
    return (xyz + weights @ delta).reshape(len(times), -1, 3)


def check(scene, obj, frames):
    """Compare 96 Hz samples including both endpoints. Freeze correspondence at t=0."""
    peak = 0.
    for i in range(4*(len(frames)-1)+1):
        key, sub = divmod(i, 4)
        scene.frame_set(key, subframe=sub/4)
        mesh = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        world = np.array([tuple(mesh.matrix_world @ v.co) for v in mesh.data.vertices])
        actual = world[:, [0, 2, 1]] * [1, 1, -1]
        if not i:
            dist = np.linalg.norm(actual[:, None]-frames[0][None], axis=2)
            ids = dist.argmin(axis=1)
            if len(set(ids)) != len(frames[0]):
                raise ValueError("incomplete apron vertex correspondence")
        target = frames[key]
        if sub:
            target = target + (frames[key+1]-target)*(sub/4)
        error = np.linalg.norm(actual-target[ids], axis=1).max()*1000
        if not np.isfinite(error) or error > .001:
            raise ValueError(f"position error {error} mm at sample {i}")
        peak = max(peak, error)
    return float(peak)


def main():
    if not bpy.app.background:
        raise RuntimeError("use a fresh background Blender process")
    parser = argparse.ArgumentParser()
    parser.add_argument("glb", type=Path)
    parser.add_argument("--save", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    if args.save and (args.save.exists() or args.save.suffix != ".blend"):
        raise ValueError("choose a new .blend path")
    frames = reference(args.glb)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 0, len(frames)-2
    bpy.ops.import_scene.gltf(filepath=str(args.glb.resolve()))
    obj, = [o for o in scene.objects if o.type == "MESH" and o.data.shape_keys]
    # Blender 4.3 initializes slider limits from the first key, clipping later poses.
    for key in obj.data.shape_keys.key_blocks[1:]:
        key.slider_min = -1
        key.slider_max = 1
    print(args.glb.name, "max position error (mm)", check(scene, obj, frames))
    scene.frame_set(0)
    if args.save:
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(args.save.resolve()))


if __name__ == "__main__":
    main()
