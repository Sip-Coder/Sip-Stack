"""Temporary GLB with the two exterior patches and one key. No texture assets."""
import json
from pathlib import Path
import sys

import bpy


def xyz(point):
    x, y, z = point
    return x, -z, y


def export(source, out):
    if not bpy.app.background or out.exists() or out.suffix != ".glb":
        raise ValueError("Use a fresh .glb in a background Blender process")
    record = json.loads(source.read_text())
    if [p["layer"] for p in record["exterior"]] != [2, 3]:
        raise ValueError("Both lip margins required")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 60
    scene.render.fps_base = 1
    scene.frame_start, scene.frame_end = 0, 60
    # A single mesh retains the same local axis convention for both patches.
    # Encode the source vertex ID into a throwaway UV for glTF reindexing.
    mesh = bpy.data.meshes.new("Lip contact")
    positions, target, triangles = [], [], []
    for part in record["exterior"]:
        offset = len(positions)
        positions.extend(map(xyz, part["base"]))
        target.extend(map(xyz, part["contact"]))
        triangles.extend([[i+offset for i in face] for face in part["faces"]])
    mesh.from_pydata(positions, [], triangles)
    if mesh.validate() or len(positions) != len(target):
        raise ValueError("Invalid lip topology")
    uv = mesh.uv_layers.new(name="Temporary vertex IDs")
    for loop in mesh.loops:
        uv.data[loop.index].uv = ((loop.vertex_index+.5)/len(positions), .5)
    obj = bpy.data.objects.new("Contact", mesh)
    bpy.context.collection.objects.link(obj)
    obj.shape_key_add(name="Basis")
    key = obj.shape_key_add(name="Seal", from_mix=False)
    for i, point in enumerate(target):
        key.data[i].co = point
    for sample in record["samples"]:
        key.value = sample["amount"]
        if not key.keyframe_insert(data_path="value", frame=sample["i"]):
            raise RuntimeError("Missing key")
    scene.frame_set(0)
    result = bpy.ops.export_scene.gltf(filepath=str(out.resolve()), export_format="GLB",
        export_morph=True, export_animations=True, export_force_sampling=True,
        export_frame_range=True, export_optimize_animation_size=False, export_texcoords=True)
    if "FINISHED" not in result or not out.is_file():
        raise RuntimeError(result)


if __name__ == "__main__":
    root = Path(sys.argv[sys.argv.index("--")+1])
    for name in ("Sippy", "Roma"):
        export(root/name/"seal.json", root/(name+".glb"))
