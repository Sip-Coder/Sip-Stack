"""Audit two independently evaluated wrist loops on a human Blender working copy."""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wrist import check


def ring(obj, scale):
    if obj.type != "MESH" or obj.get("hand_kind") != "human":
        raise ValueError("expected mesh marked hand_kind=human")
    group = obj.vertex_groups["Wrist seam"].index
    verts = obj.data.vertices
    ids = {v.index for v in verts if any(g.group == group and g.weight > .5 for g in v.groups)}
    edges = Counter(key for poly in obj.data.polygons for key in poly.edge_keys)
    adjacent = defaultdict(list)
    for (a, b), n in edges.items():
        if n == 1 and a in ids and b in ids:
            adjacent[a].append(b)
            adjacent[b].append(a)
    if not ids or any(len(adjacent[i]) != 2 for i in ids):
        raise ValueError("select one complete boundary loop")
    order = [min(ids)]
    previous = None
    while True:
        current = order[-1]
        nxt = min(i for i in adjacent[current] if i != previous)
        if nxt == order[0]:
            break
        order.append(nxt)
        previous = current
    if len(order) != len(ids):
        raise ValueError("multiple seam loops")
    transform = obj.matrix_world
    normals = transform.to_3x3().inverted().transposed()
    return order, [dict(position=list((transform @ verts[i].co)*scale),
                        normal=list((normals @ verts[i].normal).normalized())) for i in order]


def capture(hand, forearm, side, frames):
    if hand == forearm:
        raise ValueError("supply two independently evaluated objects")
    scene = bpy.context.scene
    scale = 1000*scene.unit_settings.scale_length
    samples = []
    previous = {}
    for t in frames:
        scene.frame_set(t)
        graph = bpy.context.evaluated_depsgraph_get()
        sample = {"frame": t}
        for key, obj in (("hand", hand), ("forearm", forearm)):
            order, points = ring(obj.evaluated_get(graph), scale)
            if previous.setdefault(key, order) != order:
                raise ValueError("unstable seam vertex order")
            sample[key] = points
        samples.append(sample)
    return dict(kind="human", side=side, units="mm", samples=samples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("study", type=Path)
    parser.add_argument("hand")
    parser.add_argument("forearm")
    parser.add_argument("side", choices=("L", "R"))
    parser.add_argument("out", type=Path)
    parser.add_argument("--frames", type=int, nargs="+")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("use a fresh factory-startup process")
    bpy.ops.wm.open_mainfile(filepath=str(args.study.resolve()), load_ui=False, use_scripts=False)
    data = capture(bpy.data.objects[args.hand], bpy.data.objects[args.forearm], args.side,
                   args.frames or [bpy.context.scene.frame_current])
    with args.out.open("x") as dest:
        json.dump(data, dest, indent=2)
    result = check(data)
    print(json.dumps(result))
    if not result["pass"]:
        raise ValueError("wrist seam rejected")
