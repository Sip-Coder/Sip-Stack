"""Run with Blender --background --factory-startup --python-exit-code 1."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cloth import center, close_cycle, grid, metrics
from draft import catalog


def run(output):
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("Use a fresh background process without an input project")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 145
    nx, ny = 13, 15
    spec = catalog()["garments"]["apron"]["panels"]["skirt"]
    rest, faces, uv = grid(spec, nx, ny)
    # Right-handed Y-up to Blender Z-up.
    mesh = bpy.data.meshes.new("skirt")
    quads = [[a, b, f, c] for (a, b, c), (_, _, f) in zip(faces[::2], faces[1::2])]
    mesh.from_pydata([(x, -z, y) for x, y, z in rest], [], quads)
    mesh.update()
    skirt = bpy.data.objects.new("Waist swatch", mesh)
    scene.collection.objects.link(skirt)
    pins = skirt.vertex_groups.new(name="Waist")
    pins.add(list(range(nx)), 1.0, 'REPLACE')
    cloth = skirt.modifiers.new("Native bake", 'CLOTH')
    s = cloth.settings
    s.quality = 10
    s.vertex_group_mass = pins.name
    s.pin_stiffness = 1
    s.mass = .35 * .345 * (.308+.414)/2 / len(rest)
    s.tension_stiffness = s.compression_stiffness = 40
    s.shear_stiffness = 12
    s.bending_stiffness = .12
    col = cloth.collision_settings
    col.use_collision = True
    col.distance_min = .004
    col.collision_quality = 6
    col.use_self_collision = True
    col.self_distance_min = .003
    radius = .112
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=radius)
    sphere = bpy.context.object
    sphere.modifiers.new("Knee", 'COLLISION')
    sphere.collision.thickness_outer = .004
    sphere.collision.cloth_friction = 3
    centers = []
    for i in range(scene.frame_end):
        p = center(2*np.pi*(i % 48)/48)
        p[2] -= .09*max(0, 1-i/24)
        centers.append(p)
        sphere.location = p[0], -p[2], p[1]
        sphere.keyframe_insert(data_path="location", frame=i+1)
    bpy.context.view_layer.objects.active = skirt
    cache = cloth.point_cache
    cache.frame_start, cache.frame_end = scene.frame_start, scene.frame_end
    scene.frame_set(1)
    with bpy.context.temp_override(active_object=skirt, object=skirt, point_cache=cache):
        bpy.ops.ptcache.bake(bake=True)
    if not cache.is_baked:
        raise RuntimeError("physics cache incomplete")
    frames = []
    for i in range(49, 146):
        scene.frame_set(i)
        evaluated = skirt.evaluated_get(bpy.context.evaluated_depsgraph_get())
        frames.append([[v.co.x, v.co.z, -v.co.y] for v in evaluated.data.vertices])
    result = dict(frames=np.asarray(frames[-49:]), faces=faces, centers=np.asarray(centers[-49:])[:, None],
                  radii=[radius], pinned=np.arange(nx), uv=uv, rest=rest, fps=24)
    print("NATIVE_RAW", json.dumps(metrics(result)))
    result["frames"] = close_cycle(np.asarray(frames), 48)
    # Reduce solver chatter across the wrap with two centered, periodic passes.
    cycle = result["frames"][:-1]
    for _ in range(2):
        cycle = .5*cycle+.25*(np.roll(cycle, 1, axis=0)+np.roll(cycle, -1, axis=0))
    result["frames"] = np.concatenate((cycle, cycle[:1]))
    report = metrics(result)
    print("NATIVE_BAKE", json.dumps(report))
    if not report["ok"] or report["extension"] > .04 or report["seam_delta_m"] > .004:
        raise RuntimeError("unsafe native bake")
    output.parent.mkdir(exist_ok=True, parents=True)
    np.savez_compressed(output, **result)



if __name__ == "__main__":
    run(Path(sys.argv[sys.argv.index("--")+1]))
