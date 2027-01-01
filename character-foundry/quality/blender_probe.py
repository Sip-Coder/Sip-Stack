"""Run with blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P ... -- IN OUT"""
import json
import math
from pathlib import Path
import sys


def inspect(item):
    import bpy

    vertices, faces = item["vertices"], item["triangles"]
    if not vertices or not faces:
        return {"status": "reject", "reason": "empty geometry"}
    if any(len(p) != 3 or not all(type(x) in (int, float) and math.isfinite(x)
                                   and abs(x) < 1e15 for x in p) for p in vertices):
        return {"status": "reject", "reason": "invalid position"}
    if any(len(f) != 3 or any(type(i) is not int or i < 0 or i >= len(vertices)
                              for i in f) for f in faces):
        return {"status": "reject", "reason": "invalid triangle"}
    mesh = bpy.data.meshes.new("qa-scratch")
    try:
        mesh.from_pydata(vertices, [], faces)
        repaired = mesh.validate()
        mesh.update()
        degenerate = sum(face.area == 0 for face in mesh.polygons)
        incidence = [0] * len(mesh.edges)
        for loop in mesh.loops:
            incidence[loop.edge_index] += 1
        boundary = incidence.count(1)
        crowded = sum(i > 2 for i in incidence)
        reject = repaired or degenerate or crowded or (boundary and item.get("closed") is True)
        status = "reject" if reject else "review" if boundary else "measured"
        return dict(status=status, corrected=repaired, zero_area=degenerate,
                    boundary=boundary, nonmanifold=crowded, faces=len(faces))
    finally:
        bpy.data.meshes.remove(mesh)


if __name__ == "__main__":
    import bpy
    source, out = map(Path, sys.argv[sys.argv.index("--")+1:])
    report = {name: inspect(obj) for name, obj in json.loads(source.read_text()).items()}
    out.write_text(json.dumps(dict(blender=bpy.app.version_string, results=report), indent=2))
