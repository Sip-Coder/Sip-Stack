"""Blender 4.3 scratch scene. Run via the background command in hair.md."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from groom import PRESETS, grow, ribbon
from patches import patch

# Three.js to Blender, preserving handedness.
ROT = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])
KEYS = ((1, 0.), (13, 1.), (25, 0.))


def mesh_object(collection, name, vertices, faces, uv):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata((vertices @ ROT).tolist(), [], faces.tolist())
    mesh.update()
    layer = mesh.uv_layers.new(name="RootUV")
    for loop in mesh.loops:
        layer.data[loop.index].uv = uv[loop.vertex_index]
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    return obj


def geometry_nodes(obj, label):
    group = bpy.data.node_groups.new(label, "GeometryNodeTree")
    for direction in ("INPUT", "OUTPUT"):
        group.interface.new_socket(name="Geometry", in_out=direction, socket_type="NodeSocketGeometry")
    modifier = obj.modifiers.new(label, "NODES")
    modifier.node_group = group
    source = group.nodes.new("NodeGroupInput")
    source.location = (-300, 0)
    output = group.nodes.new("NodeGroupOutput")
    output.location = (320, 0)
    return group, source.outputs[0], output.inputs[0]


def animate_skin(surface, delta):
    surface.add_rest_position_attribute = True
    attr = surface.data.attributes.new("Expression", "FLOAT_VECTOR", "POINT")
    attr.data.foreach_set("vector", (delta @ ROT).astype("f").ravel())
    group, source, output = geometry_nodes(surface, "Expression fixture")
    field = group.nodes.new("GeometryNodeInputNamedAttribute")
    field.data_type = "FLOAT_VECTOR"
    field.inputs["Name"].default_value = attr.name
    field.location = (-450, -230)
    scale = group.nodes.new("ShaderNodeVectorMath")
    scale.operation = "SCALE"
    scale.location = (-200, -200)
    position = group.nodes.new("GeometryNodeSetPosition")
    group.links.new(source, position.inputs[0])
    group.links.new(field.outputs["Attribute"], scale.inputs[0])
    group.links.new(scale.outputs[0], position.inputs["Offset"])
    group.links.new(position.outputs[0], output)
    factor = scale.inputs["Scale"]
    for frame, phase in KEYS:
        factor.default_value = phase
        factor.keyframe_insert("default_value", frame=frame)


def hair_object(collection, surface, data, binding):
    name = surface.name + " guides"
    strands = bpy.data.hair_curves.new(name)
    strands.surface = surface
    strands.surface_uv_map = "RootUV"
    paths = binding.pose(data.vertices, data.faces)
    strands.add_curves([paths.shape[1]] * len(paths))
    strands.attributes["position"].data.foreach_set("vector", (paths @ ROT).astype("f").ravel())
    radius = strands.attributes.new("radius", "FLOAT", "POINT")
    radius.data.foreach_set("value", binding.radii.astype("f").ravel())
    uv = np.einsum("ni,nij->nj", binding.weights, data.uv[data.faces[binding.ids]])
    attr = strands.attributes.new("surface_uv_coordinate", "FLOAT2", "CURVE")
    attr.data.foreach_set("vector", uv.astype("f").ravel())
    obj = bpy.data.objects.new(name, strands)
    collection.objects.link(obj)
    group, source, output = geometry_nodes(obj, "Follicle attachment")
    deform = group.nodes.new("GeometryNodeDeformCurvesOnSurface")
    group.links.new(source, deform.inputs[0])
    group.links.new(deform.outputs[0], output)
    return obj


def cards(collection, data, binding):
    guides = binding.pose(data.vertices, data.faces)
    _, frames = binding.targets(data.vertices, data.faces)
    points, faces, coords = [], [], []
    for guide, basis in zip(guides[::8], frames[::8]):
        width_axis = np.cross(guide[1]-guide[0], basis[:, 2])
        rails, quads, uv = ribbon(guide, width_axis, .009)
        faces.extend(quads + len(points))
        points.extend(rails)
        coords.extend(uv)
    obj = mesh_object(collection, "Static scalp card study", np.array(points),
                      np.array(faces), np.array(coords))
    obj.hide_render = True
    obj.hide_set(True)
    return obj


def evaluated(obj, graph, shape):
    values = np.empty(np.prod(shape), dtype="f")
    obj.evaluated_get(graph).data.attributes["position"].data.foreach_get("vector", values)
    return values.reshape(shape) @ ROT.T


def run(path):
    if not bpy.app.background or path.exists() or path.suffix != ".blend":
        raise ValueError("use background mode and a fresh .blend path")
    scene = bpy.data.scenes.new("Continuity patches")
    bpy.context.window.scene = scene
    scene.frame_start, scene.frame_end = 1, 25
    objects = {}
    for index, name in enumerate(PRESETS):
        for side in ((1,) if name == "scalp" else (-1, 1)):
            label = name + (" L" if side == 1 else " R") if name != "scalp" else name
            data = patch(name, side, 48, 16) if name == "scalp" else patch(name, side)
            bind = grow(data.vertices, data.faces, data.flow, 512 if name == "scalp" else 64,
                        PRESETS[name], seed=401+2*index+side)
            skin = mesh_object(scene.collection, label, data.vertices, data.faces, data.uv)
            animate_skin(skin, data.delta)
            hair = hair_object(scene.collection, skin, data, bind)
            objects[label] = (data, bind, skin, hair)
            if name == "scalp":
                cards(scene.collection, data, bind)
    results = {}
    for frame in (1, 7, 13, 19, 25, 13, 13, 1):
        scene.frame_set(frame)
        graph = bpy.context.evaluated_depsgraph_get()
        for label, (data, bind, surface, hair) in objects.items():
            posed = evaluated(surface, graph, data.vertices.shape)
            curves = evaluated(hair, graph, bind.local.shape)
            if frame in (1, 13, 25):
                np.testing.assert_allclose(posed, data.at(float(frame == 13)), atol=1e-6)
            current = bind.inspect(posed, data.faces, curves)
            stale = bind.inspect(posed, data.faces, bind.pose(data.vertices, data.faces))
            result = results.setdefault(label, dict(roots=len(bind.ids), worst_mm=0.,
                                                    frozen_mm=0., length_error_pct=0.))
            result["worst_mm"] = max(result["worst_mm"], current["root_mm"])
            result["frozen_mm"] = max(result["frozen_mm"], stale["root_mm"])
            result["length_error_pct"] = max(result["length_error_pct"], current["length_error_pct"])
            if current["root_mm"] > .01 or current["length_error_pct"] > .01:
                raise RuntimeError((frame, label, current))
    if results["lash L"]["frozen_mm"] < 10:
        raise RuntimeError("blink control missing")
    print(json.dumps(results, indent=2))
    bpy.ops.wm.save_as_mainfile(filepath=str(path), check_existing=True)


if __name__ == "__main__":
    run(Path(sys.argv[sys.argv.index("--")+1]).resolve())
