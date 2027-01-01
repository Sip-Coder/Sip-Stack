"""Smoke test exported Blender studies. Never saves a modified study."""
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def check(path):
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    rig = bpy.data.objects["Human hand"]
    skin = bpy.data.objects["Hand skin"]
    bones = rig.pose.bones
    if len(bones) != 21 or sum(b.name.startswith("thumb.") for b in bones) != 3:
        raise ValueError("expected forearm, palm, four metacarpals and fifteen links")
    targets = [b for b in bones if b.constraints.get("Pad target")]
    if len(targets) != 5:
        raise ValueError("missing IK chains")
    for b in targets:
        c = b.constraints["Pad target"]
        if c.chain_count != 3 or c.use_stretch or c.influence:
            raise ValueError("bad IK configuration")
        if (c.target.location-b.tail).length > 1e-6:
            raise ValueError("pad target offset")
        if not b.lock_ik_y or not b.lock_ik_z:
            raise ValueError("unlocked distal hinge")
    if skin.modifiers[0].object != rig:
        raise ValueError("unbound skin")
    for v in skin.data.vertices:
        total = sum(g.weight for g in v.groups if skin.vertex_groups[g.group].name in bones)
        if abs(total-1) > 1e-5:
            raise ValueError("non-unit deform weights")
    # A small in-plane flexion must move the pad and leave its root seated.
    tip = next(b for b in targets if b.name.startswith("index."))
    start = tip.tail.copy()
    root = tip.parent.parent.head.copy()
    target = tip.constraints["Pad target"]
    shift = tip.matrix.to_3x3() @ Vector((0, -.0005, .001))
    target.target.location += shift
    target.influence = 1
    bpy.context.view_layer.update()
    if (tip.tail-start).length < .0001 or (tip.parent.parent.head-root).length > 1e-6:
        raise ValueError("IK did not move about the fixed MCP")
    for b in bones:
        if abs((b.tail-b.head).length - b.bone.length) > 1e-6:
            raise ValueError("IK stretched the chain")
    print("PASS", path.name, (tip.tail-start).length*1000, "mm pad travel")


if __name__ == "__main__":
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("use --background --factory-startup")
    files = sys.argv[sys.argv.index("--")+1:]
    if not files:
        raise ValueError("supply study files")
    for name in files:
        check(Path(name).resolve())
