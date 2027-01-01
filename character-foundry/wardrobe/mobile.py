"""Pack a fixed-topology bake into standard glTF 2.0 morph animation."""
import argparse
import json
from pathlib import Path
import struct

import numpy as np

from clearance import inspect
from draft import catalog


def unit(v):
    norm = np.linalg.norm(v, axis=-1, keepdims=True)
    if np.any(norm < 1e-10):
        raise ValueError("undefined normal")
    return v/norm


def normals(frame, faces):
    t = frame[faces]
    n = np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0])
    total = np.zeros_like(frame)
    for i in range(3):
        np.add.at(total, faces[:, i], n)
    return unit(total)


def reduce_clip(cache, count):
    """PCA displacement basis, with normal deltas fitted to the same weights."""
    x = cache["frames"]
    faces = cache["faces"]
    if not 1 <= count <= 8 or len(x) <= count or not np.array_equal(x[0], x[-1]):
        raise ValueError("expected a closed loop and 1–8 targets shorter than the clip")
    if not np.isfinite(cache["fps"]) or cache["fps"] < 1 or cache["fps"] != int(cache["fps"]):
        raise ValueError("expected positive integer fps")
    mean = x[:-1].mean(0)
    y = (x-mean).reshape(len(x), -1)
    _, _, basis = np.linalg.svd(y[:-1], full_matrices=False)
    basis = basis[:count]
    weights = y @ basis.T
    scale = np.maximum(np.abs(weights).max(0), 1e-9)
    weights = (weights/scale).astype('<f4')
    delta = (basis*scale[:, None]).reshape(count, -1, 3).astype('<f4')
    mean = mean.astype('<f4')
    recon = mean + (weights @ delta.reshape(count, -1)).reshape(x.shape)
    report = inspect(recon, faces, cache["centers"], cache["radii"])
    error = np.linalg.norm(recon-x, axis=2)
    n = np.stack([normals(frame, faces) for frame in x])
    n0 = unit(n[:-1].mean(0)).astype('<f4')
    dn = np.linalg.lstsq(weights[:-1], (n[:-1]-n0).reshape(len(x)-1, -1),
                         rcond=1e-6)[0].astype('<f4')
    fitted = unit(n0+(weights@dn).reshape(x.shape))
    angles = np.degrees(np.arccos(np.clip((n*fitted).sum(2), -1, 1)))
    report.update(targets=count, max_error_mm=float(error.max()*1000),
                  rms_mm=float(np.sqrt((error**2).mean())*1000),
                  p95_normal_deg=float(np.percentile(angles, 95)))
    return mean, n0, delta, dn.reshape(delta.shape), weights, report


def linear_color(hex_color):
    c = np.array(list(bytes.fromhex(hex_color.lstrip("#"))))/255
    return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4).tolist()


class Glb:
    """One scene, meter units, no extensions or external buffers."""
    def __init__(self):
        self.body = bytearray()
        self.doc = dict(asset=dict(version="2.0", generator="Sip Wardrobe"),
                        scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[],
                        accessors=[], bufferViews=[], materials=[])

    def data(self, values, kind, indexed=False, bounds=False, animation=False):
        dtype = '<u2' if indexed else '<f4'
        a = np.asarray(values, dtype=dtype)
        if not a.size or not np.isfinite(a).all():
            raise ValueError("empty or invalid data")
        if kind == "SCALAR":
            a = a.reshape(-1)
        self.body.extend(bytes(-len(self.body) % 4))
        views = self.doc["bufferViews"]
        views.append(dict(buffer=0, byteOffset=len(self.body), byteLength=a.nbytes))
        if not animation and (indexed or kind != "SCALAR"):
            views[-1]["target"] = 34963 if indexed else 34962
        self.body.extend(a.tobytes())
        slot = dict(bufferView=len(views)-1, componentType=5123 if indexed else 5126,
                    count=len(a), type=kind)
        if bounds:
            slot.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        self.doc["accessors"].append(slot)
        return len(self.doc["accessors"])-1

    def mesh(self, name, pos, n, uv, faces, fabric, clip=None):
        if (len(pos) > 65535 or faces.min() < 0 or faces.max() >= len(pos)
                or len(uv) != len(pos) or len(n) != len(pos)):
            raise ValueError("mesh exceeds 16-bit budget or has invalid attributes")
        mats = self.doc["materials"]
        pbr = dict(baseColorFactor=linear_color(fabric["color"])+[1],
                   metallicFactor=0, roughnessFactor=fabric["roughness"])
        mats.append(dict(name=name, doubleSided=True, pbrMetallicRoughness=pbr))
        attrib = dict(POSITION=self.data(pos, "VEC3", bounds=True),
                      NORMAL=self.data(n, "VEC3"), TEXCOORD_0=self.data(uv, "VEC2"))
        primitive = dict(indices=self.data(faces, "SCALAR", indexed=True),
                         attributes=attrib, material=len(mats)-1)
        mesh = dict(name=name, primitives=[primitive])
        index = len(self.doc["nodes"])
        self.doc["nodes"].append(dict(mesh=len(self.doc["meshes"]), name=name))
        self.doc["meshes"].append(mesh)
        self.doc["scenes"][0]["nodes"].append(index)
        if clip is not None:
            dp, dn, weights, fps = clip
            mesh["weights"] = weights[0].tolist()
            primitive["targets"] = [dict(POSITION=self.data(p, "VEC3", bounds=True),
                                         NORMAL=self.data(v, "VEC3")) for p, v in zip(dp, dn)]
            sampler = dict(input=self.data(np.arange(len(weights))/fps, "SCALAR", bounds=True),
                           output=self.data(weights, "SCALAR"), interpolation="LINEAR")
            channel = dict(sampler=0, target=dict(node=index, path="weights"))
            self.doc.setdefault("animations", []).append(
                dict(name=name, samplers=[sampler], channels=[channel]))

    def encode(self):
        self.doc["buffers"] = [dict(byteLength=len(self.body))]
        text = json.dumps(self.doc, separators=(",", ":"), allow_nan=False).encode()
        text += b" "*(-len(text) % 4)
        body = bytes(self.body)+bytes(-len(self.body) % 4)
        return (struct.pack("<4sIIII", b"glTF", 2, 28+len(text)+len(body), len(text), 0x4E4F534A)
                + text + struct.pack("<I4s", len(body), b"BIN\0") + body)


def pack(cache, count=8, decorate=None):
    pos, n, dp, dn, weights, report = reduce_clip(cache, count)
    if not report["ok"] or report["max_error_mm"] > 4 or report["p95_normal_deg"] > 8:
        raise ValueError(f"reduced clip outside fit limits {report}")
    glb = Glb()
    # Convert upward pattern V to glTF texture coordinates.
    uv = cache["uv"].copy()
    uv[:, 1] = 1-uv[:, 1]
    glb.mesh("Apron", pos, n, uv, cache["faces"], catalog()["fabrics"]["denim"],
             (dp, dn, weights, int(cache["fps"])))
    if decorate is not None:
        decorate(glb, pos, n, uv, cache["faces"], dp, weights)
    result = glb.encode()
    report["bytes"] = len(result)
    return result, report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("cache", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--targets", type=int, default=8)
    args = parser.parse_args()
    with np.load(args.cache, allow_pickle=False) as cache:
        payload, stats = pack(cache, args.targets)
    args.output.parent.mkdir(exist_ok=True, parents=True)
    args.output.write_bytes(payload)
    print(json.dumps(stats, indent=2))
