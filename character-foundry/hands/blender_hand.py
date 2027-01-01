"""Run with Blender 4.3+ in a background factory-startup session."""
import argparse
import json
import math
from pathlib import Path
import sys

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cage import build, NAMES
from validate import RULES, distance_to, validate


def bone_id(label, side):
    return label + "." + side


def armature(frame):
    side = frame["side"]
    arm = bpy.data.armatures.new("Study")
    rig = bpy.data.objects.new("Human hand", arm)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")

    def bone(name, start, end, parent=None, join=False):
        b = arm.edit_bones.new(bone_id(name, side))
        b.head, b.tail = Vector(start)*.001, Vector(end)*.001
        if parent:
            b.parent, b.use_connect = parent, join
        return b

    wrist = frame["wrist"]
    fore = bone("forearm", (0, -116, 0), wrist)
    palm = bone("palm", wrist, (0, -37, 0), fore, True)
    for name, links in frame["digits"].items():
        parent = palm
        if name in NAMES:
            parent = bone(name+".metacarpal", wrist, links[0]["start"], palm)
        for i, link in enumerate(links):
            parent = bone(name+"."+link["joint"], link["start"], link["end"],
                          parent, i > 0 or name != "thumb")
            # Local X is perpendicular to the primary bend plane.
            aim = frame["palm"]["thumb_opposition" if name == "thumb" else "normal"]
            tangent = Vector(frame["palm"]["tangents"][name])
            axis = tangent.cross(Vector(aim)).normalized()
            parent.align_roll(axis.cross(parent.vector).normalized())
    bpy.ops.object.mode_set(mode="OBJECT")
    rest = validate(frame)["metrics"]["flexion"]
    for name, labels in RULES["digits"].items():
        thumb = name == "thumb"
        limits = RULES["flexion_degrees"]["thumb" if thumb else "finger"]
        for i, label in enumerate(labels):
            pb = rig.pose.bones[bone_id(name+"."+label, side)]
            pb.rotation_mode = "XYZ"
            pb["study_limits_degrees"] = list(limits[i])
            pb["rest_flexion"] = rest[name][i]
            # IK uses rotation relative to the posed bind frame.
            pb.use_ik_limit_x = True
            pb.ik_min_x = math.radians(limits[i][0]-rest[name][i])
            pb.ik_max_x = math.radians(limits[i][1]-rest[name][i])
            pb.ik_stretch = 0
            pb.lock_scale = (True, True, True)
            pb.lock_location = (True, True, True)
            if i == 0:
                pb.lock_ik_y = True
                pb.use_ik_limit_z = True
                pb.ik_min_z = -math.radians(25 if thumb else 12)
                pb.ik_max_z = -pb.ik_min_z
            if i > 0:
                pb.lock_rotation = (False, True, True)
                pb.lock_ik_y = pb.lock_ik_z = True
        target = bpy.data.objects.new("Pad."+name+"."+side, None)
        bpy.context.collection.objects.link(target)
        target.location = pb.tail.copy()
        target.empty_display_type = "SPHERE"
        target.empty_display_size = .003
        target.parent = rig
        constraint = pb.constraints.new("IK")
        constraint.name = "Pad target"
        constraint.target = target
        constraint.chain_count = 3
        constraint.use_stretch = False
        constraint.influence = 0
    rig.show_in_front = True
    arm.display_type = "STICK"
    return rig


def skin(frame, rig):
    vertices, faces, weights, groups = build(frame)
    geo = bpy.data.meshes.new("Continuous hand")
    geo.from_pydata([Vector(v)*.001 for v in vertices], [], faces)
    if geo.validate():
        raise ValueError("mesh needed repair")
    bm = bmesh.new()
    bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    # The only boundary is the forearm cut. Use its dorsal surface
    # to resolve the open mesh's global normal direction.
    dorsal = min(bm.faces, key=lambda f: (f.calc_center_median()-Vector((0,-.105,-.013))).length)
    if dorsal.normal.z > 0:
        bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
    bm.to_mesh(geo)
    bm.free()
    for face in geo.polygons:
        face.use_smooth = True
    obj = bpy.data.objects.new("Hand skin", geo)
    bpy.context.collection.objects.link(obj)
    bindings = {}
    for i, ws in enumerate(weights):
        for key, value in ws.items():
            if key not in bindings:
                bindings[key] = obj.vertex_groups.new(name=bone_id(key, frame["side"]))
            bindings[key].add([i], value, 'REPLACE')
    for name, (start, end) in groups.items():
        obj.vertex_groups.new(name="selection."+name).add(list(range(start, end)), 1, 'REPLACE')
    deform = obj.modifiers.new("Hand rig", "ARMATURE")
    deform.object = rig
    deform.use_deform_preserve_volume = True
    smooth = obj.modifiers.new("Surface", "SUBSURF")
    smooth.levels = smooth.render_levels = 2
    # Nail faces are part of the same shell, never floating attachments.
    for mat_name, color in [("Study skin", (.68,.40,.25)), ("Nail bed", (.83,.58,.48))]:
        mat = bpy.data.materials.new(mat_name)
        mat.diffuse_color = (*color, 1)
        geo.materials.append(mat)
    for start, end in groups.values():
        for face in geo.polygons:
            local = [i-start for i in face.vertices]
            if min(local)>=70 and max(local)<110 and all(i%10 in (0,1,2,3) for i in local):
                face.material_index = 1
    obj.color = (.66, .38, .23, 1)
    return obj


def prop(frame):
    item = frame.get("object")
    if not item:
        return
    options = dict(radius=item["radius"]*.001, location=Vector(item["center"])*.001)
    if item["shape"] == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, **options)
    else:
        rotation = Vector(item["axis"]).to_track_quat('Z','Y').to_euler()
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, depth=item["length"]*.001,
                                            rotation=rotation, **options)
    obj = bpy.context.object
    obj.name = "Contact proxy"
    obj.color = (.28, .51, .33, 1)
    obj.show_wire = False


def audit(obj, frame, transform=None):
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    geo = evaluated.to_mesh()
    try:
        verts = [v.co.copy() for v in geo.vertices]
        if transform is not None:
            verts = [transform @ p for p in verts]
        faces = [tuple(p.vertices) for p in geo.polygons]
        bvh = BVHTree.FromPolygons(verts, faces)
        pairs = [(a,b) for a,b in bvh.overlap(bvh)
                 if a < b and set(faces[a]).isdisjoint(faces[b])]
        mm = [tuple(p*1000) for p in verts]
        if transform is not None and "object" in frame:
            idx = obj.vertex_groups[bone_id("palm", frame["side"])].index
            surface = [mm[v.index] for v in geo.vertices
                       if any(g.group == idx and g.weight > .5 for g in v.groups)]
            frame = {**frame, "palm": {**frame["palm"], "surface": surface}}
        verdict = validate({**frame, "skin": {"vertices": mm, "faces": faces}})
        if "object" in frame:
            sdf = distance_to(frame["object"])
            verdict["surface_min_mm"] = min(map(sdf, mm))
            pads = verdict["evaluated_pad_margins_mm"] = {}
            for name in RULES["required_pads"][frame["pose"]]:
                label = name+"."+RULES["digits"][name][-1]
                idx = obj.vertex_groups[bone_id(label, frame["side"])].index
                pad = [mm[v.index] for v in geo.vertices
                       if any(g.group == idx and g.weight > .8 for g in v.groups)]
                pads[name] = min(map(sdf, pad))
                if pads[name] > RULES["pad_gap"]:
                    verdict["errors"].append("floating_skin:"+name)
                    verdict["pass"] = False
        verdict["intersections"] = len(pairs)
        if pairs:
            verdict["errors"].append("self_intersection")
            verdict["pass"] = False
        verdict["evaluated_vertices"] = len(verts)
        return verdict
    finally:
        evaluated.to_mesh_clear()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("frames", type=Path, nargs="+")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("run in background with --factory-startup, never on an open file")
    out = args.directory.resolve()
    out.mkdir(exist_ok=True, parents=True)
    failed = []
    for file in args.frames:
        frame = json.loads(file.read_text())
        verdict = validate(frame)
        if not verdict["pass"]:
            raise ValueError(verdict["errors"])
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.scene.unit_settings.system = 'METRIC'
        rig = armature(frame)
        obj = skin(frame, rig)
        prop(frame)
        verdict = audit(obj, frame)
        print("AUDIT", file.stem, verdict["errors"], verdict["intersections"], verdict.get("surface_min_mm"))
        (out/(file.stem+".json")).write_text(json.dumps(verdict, indent=2))
        if not verdict["pass"]:
            failed.append(file.stem)
            continue
        filepath = out/(file.stem+".blend")
        if filepath.exists():
            raise FileExistsError(filepath)
        bpy.ops.wm.save_as_mainfile(filepath=str(filepath), compress=True)
    if failed:
        raise ValueError("rejected: "+", ".join(failed))


if __name__ == "__main__":
    main()
