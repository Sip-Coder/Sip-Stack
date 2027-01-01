"""Render only the local study files created by blender_hand.py."""
import argparse
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector


def paint(obj, rgb):
    mat = bpy.data.materials.new("Study clay")
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = .6
    obj.data.materials.append(mat)


def render(file, out, size, samples):
    bpy.ops.wm.open_mainfile(filepath=str(file), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 2
    scene.cycles.use_denoising = False
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.world = bpy.data.worlds.new("Cool grey")
    scene.world.color = (.17, .20, .24)
    for mat in bpy.data.objects["Hand skin"].data.materials:
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = mat.diffuse_color
        shader.inputs["Roughness"].default_value = .42 if mat.name == "Nail bed" else .68
    if "Contact proxy" in bpy.data.objects:
        paint(bpy.data.objects["Contact proxy"], (.08, .32, .26))
    bpy.context.view_layer.update()
    corners = [obj.matrix_world @ Vector(v) for obj in scene.objects if obj.type == "MESH"
               for v in obj.bound_box]
    lo = Vector(min(v[i] for v in corners) for i in range(3))
    hi = Vector(max(v[i] for v in corners) for i in range(3))
    center = (lo + hi)/2
    span = max(hi-lo)*1.18
    for offset, energy in [((-.3, .4, .35), 5), ((.2, .15, -.45), 4), ((.35, -.25, .12), 2)]:
        bpy.ops.object.light_add(type='AREA', location=center+Vector(offset))
        lamp = bpy.context.object
        lamp.rotation_euler = (-Vector(offset)).to_track_quat('-Z','Y').to_euler()
        lamp.data.energy = energy
        lamp.data.shape = 'DISK'
        lamp.data.size = .28
    bpy.ops.object.camera_add()
    camera = scene.camera = bpy.context.object
    camera.data.clip_start = .01
    side = 1 if file.stem.endswith("-R") else -1
    for name, axis in (("dorsal", (0,0,-1)), ("palm", (0,0,1)), ("lateral", (side,0,0)),
                       ("underside", (.1*side,-1,.75)), ("perspective", (side,.45,.9))):
        view = Vector(axis).normalized()
        camera.location = center+view*(span*2.45)
        right = Vector((0, 1, 0)).cross(view).normalized()
        up = view.cross(right)
        camera.rotation_euler = Matrix((right, up, view)).transposed().to_euler()
        camera.data.type = 'PERSP' if name == 'perspective' else 'ORTHO'
        camera.data.lens = 75
        camera.data.ortho_scale = span
        scene.render.filepath = str(out/f"{file.stem}-{name}.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("directory", type=Path)
    cli.add_argument("studies", type=Path, nargs="+")
    cli.add_argument("--size", type=int, default=512)
    cli.add_argument("--samples", type=int, default=12)
    args = cli.parse_args(sys.argv[sys.argv.index("--")+1:])
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("use --background --factory-startup")
    destination = args.directory.resolve()
    destination.mkdir(parents=True, exist_ok=True)
    for study in args.studies:
        render(study.resolve(), destination, args.size, args.samples)
