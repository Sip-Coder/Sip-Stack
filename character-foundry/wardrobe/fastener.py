"""Offline attachment frames on the reduced glTF mesh, positive Y up."""
import argparse
import json
from pathlib import Path

import numpy as np

from draft import catalog
from dress import bake_maps, bind
from mobile import linear_color, normals, pack, unit


def locate(uv, faces, marker):
    """Barycentric coordinates on a single non-overlapping pattern island."""
    a, b, c = uv[faces].transpose(1, 0, 2)
    matrix = np.stack((b-a, c-a), axis=-1)
    if np.any(np.abs(np.linalg.det(matrix)) < 1e-10):
        raise ValueError("singular UV triangle")
    bc = np.linalg.solve(matrix, (marker-a)[..., None])[..., 0]
    weights = np.column_stack((1-bc.sum(1), bc))
    rows = np.flatnonzero(weights.min(1) >= -1e-9)
    if not len(rows) or (weights.min(1) > 1e-9).sum() > 1:
        raise ValueError("marker outside panel or ambiguous UV")
    return faces[rows[0]], weights[rows[0]]


def pose(track, ids, weights):
    """Orthonormal frame from the posed triangle. Avoid scaling a rigid stud."""
    tri = track[:, ids]
    x = unit(tri[:, 1]-tri[:, 0])
    z = unit(np.cross(x, tri[:, 2]-tri[:, 0]))
    y = np.cross(z, x)
    return np.einsum("i,fij->fj", weights, tri), np.stack((x, y, z), axis=2)


def quaternions(matrices):
    """Convert proper rotations to glTF xyzw, preserving hemisphere continuity."""
    result = []
    for m in matrices:
        # The largest eigenvector gives the rotation, including half turns.
        k = np.zeros((4, 4))
        k[:3, :3] = m+m.T-np.trace(m)*np.eye(3)
        k[:3, 3] = k[3, :3] = [m[2, 1]-m[1, 2], m[0, 2]-m[2, 0], m[1, 0]-m[0, 1]]
        k[3, 3] = np.trace(m)
        q = np.linalg.eigh(k)[1][:, -1]
        if result and np.dot(result[-1], q) < 0:
            q = -q
        result.append(q)
    return np.asarray(result)


def cap():
    # Brass rivet. The open underside seats against the garment.
    profile = [(4.1, .12), (4.3, .6), (4, 1.3), (3.45, 1.55),
               (2.8, 1.0), (1.7, 1.0), (1.4, 1.45), (.5, 1.6)]
    vertices = []
    faces = []
    n = 16
    for j, (radius, h) in enumerate(profile):
        for k in range(n):
            a = k*2*np.pi/n
            vertices.append([radius*np.cos(a), radius*np.sin(a), h])
            if j:
                a, b = (j-1)*n+k, (j-1)*n+(k+1) % n
                faces.extend(((a, b, a+n), (a+n, b, b+n)))
    end = len(vertices)
    vertices.append([0, 0, 1.63])
    faces.extend((end-n+k, end-n+(k+1) % n, end) for k in range(n))
    return np.asarray(vertices)*.001, np.asarray(faces)


def mount(glb, track, faces, uv, marker, name, mesh):
    ids, weights = locate(uv, faces, marker)
    p, r = pose(track, ids, weights)
    q = quaternions(r)
    # With linear morph weights, the same barycentric point follows a linear
    # path. A rotation track uses shortest-path spherical interpolation.
    anim = glb.doc["animations"][0]
    index = len(glb.doc["nodes"])
    glb.doc["nodes"].append(dict(name=name, mesh=mesh, translation=p[0].tolist(),
                                 rotation=q[0].tolist(), extras=dict(triangle=ids.tolist(),
                                                                   barycentric=weights.tolist())))
    glb.doc["scenes"][0]["nodes"].append(index)
    for path, values, kind in (("translation", p, "VEC3"), ("rotation", q, "VEC4")):
        sampler = dict(input=anim["samplers"][0]["input"], interpolation="LINEAR",
                       output=glb.data(values, kind, animation=True))
        anim["channels"].append(dict(sampler=len(anim["samplers"]), target=dict(node=index, path=path)))
        anim["samplers"].append(sampler)
    return ids, weights, p, q


def decorate(glb, maps, base, n, uv, faces, dp, weights):
    bind(glb, maps, base, n, uv, faces)
    track = base + (weights @ dp.reshape(len(dp), -1)).reshape(-1, len(base), 3)
    verts, tris = cap()
    primitive = dict(indices=glb.data(tris, "SCALAR", indexed=True), material=1,
                     attributes=dict(POSITION=glb.data(verts, "VEC3", bounds=True),
                                     NORMAL=glb.data(normals(verts, tris), "VEC3")))
    glb.doc["meshes"].append(dict(name="Rivet", primitives=[primitive]))
    glb.doc["materials"].append(dict(name="Brass", pbrMetallicRoughness=dict(
        baseColorFactor=linear_color("#c3954e")+[1], metallicFactor=.85, roughnessFactor=.39)))
    panel = catalog()["garments"]["apron"]
    a, b, length, _ = panel["panels"]["skirt"]
    w, _, h, _ = panel["panels"]["patch"]
    _, u, v, _ = next(f for f in panel["features"] if f[0] == "skirt")
    row = v-(h/2-21.5)/length
    width = a+(b-a)*row
    for side in (-1, 1):
        marker = [u+side*(w/2-8.5)/width, row]
        mount(glb, track, faces, uv, marker, "Stud"+str(side), 1)


def package(cache, maps):
    return pack(cache, decorate=lambda g, *args: decorate(g, maps, *args))


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("tiles", type=Path)
    cli.add_argument("cache", type=Path)
    cli.add_argument("output", type=Path)
    args = cli.parse_args()
    with np.load(args.cache, allow_pickle=False) as cache:
        payload, stats = package(cache, bake_maps(args.tiles))
    args.output.write_bytes(payload)
    print(json.dumps(stats, indent=2))
