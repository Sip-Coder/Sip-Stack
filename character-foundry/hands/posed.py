"""Re-evaluate generated hand studies after artist IK or FK changes."""
import argparse
from copy import deepcopy
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_hand import audit, bone_id
from validate import RULES, validate


def rigid(matrix):
    basis = matrix.to_3x3()
    product = basis.transposed() @ basis
    if basis.determinant() < 0 or any(abs(product[i][j] - int(i == j)) > .00001
                                     for i in range(3) for j in range(3)):
        raise ValueError("unsupported scale, reflection or shear")
    return matrix


def inspect(frame):
    """Read the evaluated bone chain, skin and moving prop in bind-palm space."""
    data = deepcopy(frame)
    side = data["side"]
    graph = bpy.context.evaluated_depsgraph_get()
    rig = bpy.data.objects["Human hand"].evaluated_get(graph)
    obj = bpy.data.objects["Hand skin"]
    if obj.modifiers["Hand rig"].object != rig.original or not obj.modifiers["Hand rig"].show_viewport:
        raise ValueError("unbound skin")
    bones = rig.pose.bones

    def get(name):
        return bones[bone_id(name, side)]

    palm = get("palm")
    local = rigid(palm.bone.matrix_local @ palm.matrix.inverted())
    world = local @ rigid(rig.matrix_world).inverted()

    def point(p):
        return tuple((local @ p)*1000)

    data["wrist"] = point(palm.head)
    data["forearm_end"] = point(get("forearm").tail)
    expected = {"forearm", "palm"}
    for name, links in data["digits"].items():
        if name != "thumb":
            parent = get(name+".metacarpal")
            expected.add(name+".metacarpal")
            data["palm"]["sockets"][name] = point(parent.tail)
            delta = rigid(local @ parent.matrix @ parent.bone.matrix_local.inverted())
            tangents = data["palm"]["tangents"]
            tangents[name] = tuple(delta.to_3x3() @ Vector(tangents[name]))
            if (parent.head-palm.head).length > RULES["chain_gap"]*.001:
                raise ValueError("detached metacarpal "+name)
        for link in links:
            key = name+"."+link["joint"]
            expected.add(key)
            bone = get(key)
            for rest, keypoint in ((bone.bone.head_local, "start"), (bone.bone.tail_local, "end")):
                if (rest*1000-Vector(link[keypoint])).length > .01:
                    raise ValueError("study does not match source "+key)
            rigid(bone.matrix)
            link.update(start=point(bone.head), end=point(bone.tail))
    if {b.name for b in bones} != {bone_id(n, side) for n in expected}:
        raise ValueError("unexpected bone inventory")
    if "object" in data:
        item = data["object"]
        prop = bpy.data.objects["Contact proxy"].evaluated_get(graph)
        transform = rigid(world @ prop.matrix_world)
        # This gate supports only the generator's unedited rigid proxies.
        coords = [p.co*1000 for p in prop.data.vertices]
        if item["shape"] == "cylinder":
            if len(coords) != 96 or any(abs(v.xy.length-item["radius"]) > .01 or
                                        abs(abs(v.z)-item["length"]/2) > .01 for v in coords):
                raise ValueError("changed cylinder proxy")
        elif not coords or any(abs(v.length-item["radius"]) > .01 for v in coords):
            raise ValueError("changed sphere proxy")
        item["center"] = tuple(transform.translation*1000)
        if item["shape"] == "cylinder":
            item["axis"] = tuple(transform.to_3x3() @ Vector((0, 0, 1)))
    # The evaluated skin, including the palm, supersedes bind-pose samples.
    return audit(obj, data, rigid(world @ obj.evaluated_get(graph).matrix_world))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("study", type=Path)
    parser.add_argument("source", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--frames", nargs="+", type=int)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("use a fresh factory-startup process")
    data = json.loads(args.source.read_text())
    if not validate(data)["pass"]:
        raise ValueError("invalid source frame")
    bpy.ops.wm.open_mainfile(filepath=str(args.study.resolve()), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    reports = {}
    for number in args.frames or [scene.frame_current]:
        scene.frame_set(number)
        reports[number] = inspect(data)
    with args.out.open("x") as dest:
        json.dump(reports, dest, indent=2)
    if not all(r["pass"] for r in reports.values()):
        raise ValueError("rejected study, see "+str(args.out))


if __name__ == "__main__":
    main()
