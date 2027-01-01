"""Run the three-way skinning control in a fresh background Blender session."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from continuity import section_metrics
from reference import twist_scale

ROWS, COLS = 9, 24
LEVELS = np.linspace(0, 1, ROWS)
WEIGHTS = LEVELS**2 * (3 - 2*LEVELS)
REST_WIDTH = 100*np.cos(np.pi/COLS)


def armature(scene, label, offset):
    data = bpy.data.armatures.new(label)
    rig = bpy.data.objects.new(label, data)
    scene.collection.objects.link(rig)
    rig.location.x = offset
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name, z in [("Collar", 0.), ("Skull", .16)]:
        bone = data.edit_bones.new(name)
        bone.head = (0., 0., z)
        bone.tail = (0., 0., z+.04)
    bpy.ops.object.mode_set(mode="OBJECT")
    rig.select_set(False)
    rig.show_in_front = True
    data.display_type = "STICK"
    driver = rig.pose.bones["Skull"]
    driver.rotation_mode = "XYZ"
    for frame, value in ((1, 0), (81, 80), (161, 0), (241, -80), (321, 0)):
        driver.rotation_euler.y = np.deg2rad(value)
        driver.keyframe_insert("rotation_euler", index=1, frame=frame)
    for curve in rig.animation_data.action.fcurves:
        for key in curve.keyframe_points:
            key.interpolation = "LINEAR"
    return rig


def corrective(obj, rig, points):
    obj.shape_key_add(name="Basis")
    for angle in (20, 40, 60, 80):
        key = obj.shape_key_add(name=f"Twist {angle}", from_mix=False)
        target = points.copy()
        target[:, :, :2] *= twist_scale(WEIGHTS, angle)[:, None, None]
        key.data.foreach_set("co", target.astype("f").ravel())
        driver = key.driver_add("value").driver
        channel = driver.variables.new()
        channel.name = "twist"
        channel.type = "SINGLE_PROP"
        channel.targets[0].id = rig
        channel.targets[0].data_path = 'pose.bones["Skull"].rotation_euler[1]'
        # Piecewise linear interpolation between adjacent sampled magnitudes.
        driver.expression = f"max(0, 1-abs(min(80,abs(degrees(twist)))-{angle})/20)"


def sleeve(scene, label, offset):
    rig = armature(scene, label, offset)
    a = np.arange(COLS)*2*np.pi/COLS
    points = np.array([np.column_stack([.05*np.cos(a), .05*np.sin(a), np.full(COLS, .16*h)])
                       for h in LEVELS])
    faces = []
    for j in range(ROWS-1):
        for k in range(COLS):
            first, nxt = j*COLS+k, j*COLS+(k+1)%COLS
            faces.append([first, nxt, nxt+COLS, first+COLS])
    mesh = bpy.data.meshes.new(label)
    mesh.from_pydata(points.reshape(-1, 3).tolist(), [], faces)
    mesh.update()
    obj = bpy.data.objects.new(label, mesh)
    scene.collection.objects.link(obj)
    obj.location.x = offset
    obj.show_wire = True
    for name, weights in [("Collar", 1-WEIGHTS), ("Skull", WEIGHTS)]:
        group = obj.vertex_groups.new(name=name)
        for j, w in enumerate(weights):
            group.add(list(range(j*COLS, (j+1)*COLS)), float(w), "REPLACE")
    if label == "Corrective":
        corrective(obj, rig, points)
    mod = obj.modifiers.new("Skin", "ARMATURE")
    mod.object = rig
    mod.use_deform_preserve_volume = label == "Dual"
    return obj, points


def run(path):
    if not bpy.app.background or path.suffix != ".blend" or path.exists():
        raise ValueError("use a fresh .blend path and factory startup in background mode")
    scene = bpy.data.scenes.new("Twist control")
    bpy.context.window.scene = scene
    scene.frame_start, scene.frame_end = 1, 321
    scene.render.fps = 30
    models = {label: sleeve(scene, label, .16*(i-1))
              for i, label in enumerate(("Linear", "Dual", "Corrective"))}
    results = {k: dict(min_mm=1e6, max_mm=0., max_anchor_mm=0., replay_mm=0.) for k in models}
    poses = {}
    for frame in [*range(1, 322), 241, 241, 81, 41, 1]:
        scene.frame_set(frame)
        graph = bpy.context.evaluated_depsgraph_get()
        for name, (obj, rest) in models.items():
            data = obj.evaluated_get(graph).data
            p = np.empty(rest.size, dtype="f")
            data.vertices.foreach_get("co", p)
            p = p.reshape(rest.shape).astype(float)
            width = section_metrics(p)["width_mm"]
            mid = section_metrics(p[3:6])["width_mm"]
            r = results[name]
            r["min_mm"] = min(r["min_mm"], float(width))
            # Track middle-ring overshoot directly, even if the anchors are narrower.
            outer = 2000*np.linalg.norm(p[:, :, :2], axis=-1).max()*np.cos(np.pi/COLS)
            r["max_mm"] = max(r["max_mm"], float(outer))
            if frame == 81:
                r["at_80_mm"] = float(mid)
            angle = np.deg2rad(np.interp(frame, [1, 81, 161, 241, 321], [0, 80, 0, -80, 0]))
            c, s = np.cos(angle), np.sin(angle)
            expected = rest[[0, -1]].copy()
            expected[1, :, :2] = expected[1, :, :2] @ [[c, s], [-s, c]]
            error = 1000*np.linalg.norm(p[[0, -1]]-expected, axis=-1).max()
            r["max_anchor_mm"] = max(r["max_anchor_mm"], float(error))
            prior = poses.setdefault((name, frame), p)
            drift = 1000*np.linalg.norm(prior-p, axis=-1).max()
            r["replay_mm"] = max(r["replay_mm"], float(drift))
    for name, r in results.items():
        expected = REST_WIDTH*(np.cos(np.deg2rad(40)) if name == "Linear" else 1)
        if (abs(r["at_80_mm"]-expected) > .001 or r["replay_mm"] > .001
                or r["max_anchor_mm"] > .001 or r["min_mm"] < expected-.001
                or r["max_mm"] > REST_WIDTH+(1.5 if name == "Corrective" else .001)):
            raise RuntimeError((name, r))
    print(json.dumps(results, indent=2, allow_nan=False))
    scene.frame_set(81)
    from mathutils import Quaternion
    for area in bpy.context.screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.overlay.show_floor = False
            space.overlay.show_cursor = False
            region = space.region_3d
            region.view_perspective = "ORTHO"
            region.view_location = (0, 0, .08)
            region.view_distance = .45
            region.view_rotation = Quaternion((1, 0, 0), np.pi/2)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), check_existing=True)


if __name__ == "__main__":
    run(Path(sys.argv[sys.argv.index("--")+1]).resolve())
