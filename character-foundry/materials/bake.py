"""Run in Blender background mode only. Isolated meter-scale UV0 bake check."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

ROOT = Path(__file__).resolve().parent


def load(path):
    image = bpy.data.images.load(str(path))
    image.colorspace_settings.name = "Non-Color"
    width, height = image.size
    values = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(values)
    # Blender already provides rows from the bottom, in tangent +V order.
    return values.reshape(height, width, 4)


def mesh(name, points, faces):
    geometry = bpy.data.meshes.new(name)
    geometry.from_pydata(points, [], faces)
    geometry.update()
    obj = bpy.data.objects.new(name, geometry)
    bpy.context.collection.objects.link(obj)
    obj.select_set(True)
    return obj


def bake(name):
    source = ROOT / ".lab" / "tiles" / (name + "-mobile-6")
    spec = json.loads((ROOT / "catalog.json").read_text())["surfaces"][name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 1
    height = load(source / "height.png")[:, :, 0]
    expected = 2 * load(source / "normal.png")[:, :, :3] - 1
    n = height.shape[0]
    size = spec["tileMm"] / 1000
    z = (np.pad(height, 1, mode="wrap") - 0.5) * spec["reliefMm"] / 1000
    side = n + 2
    y, x = np.mgrid[0:side, 0:side]
    points = np.stack(((x - 0.5) * size / n, (y - 0.5) * size / n, z), -1)
    faces = [(i, i+1, i+side+1, i+side) for i in range(side * (side-1)) if i % side < side-1]
    # Split each surface cell symmetrically. A consistent diagonal
    # biases the averaged normals where a yarn bends across both axes.
    centers = (points[:-1, :-1] + points[1:, :-1] + points[:-1, 1:] + points[1:, 1:]) / 4
    vertices = np.concatenate([points.reshape(-1, 3), centers.reshape(-1, 3)])
    triangles = [(q[k], q[(k+1) % 4], side*side + j)
                 for j, q in enumerate(faces) for k in range(4)]
    high = mesh("Relief", vertices.tolist(), triangles)
    high.data.polygons.foreach_set("use_smooth", np.ones(len(triangles), dtype=bool))
    low = mesh("Receiver", [(0,0,0), (size,0,0), (size,size,0), (0,size,0)], [(0,1,2,3)])
    uv = low.data.uv_layers.new(name="UV0")
    for loop, coord in zip(uv.data, [(0,0), (1,0), (1,1), (0,1)]):
        loop.uv = coord
    bpy.context.view_layer.objects.active = low
    target = bpy.data.images.new("Normal", width=n, height=n, float_buffer=True)
    target.colorspace_settings.name = "Non-Color"
    mat = bpy.data.materials.new("Receiver")
    mat.use_nodes = True
    low.data.materials.append(mat)
    node = mat.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = target
    mat.node_tree.nodes.active = node
    bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT", normal_g="POS_Y",
                        use_selected_to_active=True, cage_extrusion=0.002,
                        max_ray_distance=0.004, margin=0)
    data = np.empty(n * n * 4, dtype=np.float32)
    target.pixels.foreach_get(data)
    actual = 2 * data.reshape(n, n, 4)[:, :, :3] - 1

    def unit(v):
        return v / np.linalg.norm(v, axis=2, keepdims=True)

    def angle(v):
        dot = (unit(v) * unit(expected)).sum(axis=2)
        return float(np.percentile(np.degrees(np.arccos(dot.clip(-1, 1))), 95))

    error = angle(actual)
    wrong = angle(actual * [1, -1, 1])
    print("UV_CHECK", name, "p95", error, "flipped", wrong, "minZ", actual[..., 2].min())
    if not (actual[..., 2].min() > 0 and error < 3 and error < wrong):
        raise ValueError("Check cage, scale and tangent orientation")


if __name__ == "__main__":
    if not bpy.app.background:
        raise RuntimeError("Use a new background process")
    names = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    for name in names or ["denim"]:
        bake(name)
