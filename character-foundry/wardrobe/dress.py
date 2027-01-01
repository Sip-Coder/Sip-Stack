"""Bake fabric, pocket relief, stitch tension and hem rolls into one apron UV set."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image

from draft import catalog
from mobile import linear_color, pack, unit


def sample_tile(tile, x, y):
    """Bilinear repeat at texel centers, including across the wrap."""
    h, w = tile.shape[:2]
    q, r = np.floor(x*w-.5).astype(int), np.floor(y*h-.5).astype(int)
    fx, fy = x*w-.5-q, y*h-.5-r
    if tile.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    a = (1-fx)*tile[r % h, q % w]+fx*tile[r % h, (q+1) % w]
    b = (1-fx)*tile[(r+1) % h, q % w]+fx*tile[(r+1) % h, (q+1) % w]
    return (1-fy)*a+fy*b


def field(size):
    """Rest-panel coordinates in mm and thread coverage for a virtual patch."""
    item = catalog()["garments"]["apron"]
    a, b, length, _ = item["panels"]["skirt"]
    width, _, height, _ = item["panels"]["patch"]
    _, u, v, _ = next(f for f in item["features"] if f[0] == "skirt")
    t = (np.arange(size)+.5)/size
    w = a+(b-a)*t[:, None]
    y = t[:, None]*length
    x = (t[None, :]-.5)*w
    px = x-(u-.5)*(a+(b-a)*v)
    py = y-v*length
    side = w/2-np.abs(x)
    bottom = length-y
    edge = np.minimum(side, bottom)
    dx, dy = width/2-np.abs(px), height/2-np.abs(py)
    inset = np.minimum(dx, dy)
    pocket = np.clip(.5+.5*inset, 0, 1)

    def ridge(d, scale):
        return np.exp(-(d/scale)**2)

    def stitch(d, along):
        gap = np.maximum(0, np.abs((along+2.5) % 5-2.5)-1.55)
        return ridge(gap, .39)*ridge(d, .44)

    # A turned hem, a depressed needle channel, and two rows on the free lip.
    relief = .74*ridge(edge-3, 2.9)-.33*ridge(edge-8, 1.3)
    lip = py+height/2
    relief += pocket*(1.1+1.3*ridge(lip-4, 3)-.36*ridge(inset-4, 1))
    thread = np.maximum(stitch(side-8, y), stitch(bottom-8, x))
    thread = np.maximum(thread, pocket*np.maximum.reduce([
        stitch(dx-4, py), stitch(dy-4, px), stitch(lip-9, px)]))
    # Small ridges radiate from the two stressed pocket corners. Keep large
    # silhouette changes in the geometry. Fade before the outer boundaries.
    crease = np.zeros_like(x)
    for sign in (-1, 1):
        u = sign*px-width/2
        for slope, strength in [(-.68, .94), (.23, .63), (1.25, .49)]:
            d = lip-slope*u-.002*u*u
            envelope = np.exp(-(u/56)**2)*np.clip((u+3)/13, 0, 1)
            crease += strength*envelope*(ridge(d, 3.8)-.55*ridge(d-5, 4.3))
    relief += crease*np.clip(edge/15, 0, 1)+.25*thread
    return x, y, relief, thread, pocket, w, length, (t[None, :]-.5)*(b-a)/length


def tangent(height, width, length, skew):
    # glTF UV0 grows down the PNG. Remove taper drift to obtain dH/dY at
    # constant physical X. Negate slopes to form a tangent-space normal.
    dv, du = np.gradient(height)
    dx = du*height.shape[1]/width
    dy = dv*height.shape[0]/length-dx*skew
    n = np.stack((-dx, -dy, np.ones_like(dx)), axis=2)
    return n/np.linalg.norm(n, axis=2, keepdims=True)


def bake_maps(directory, size=256):
    recipe = json.loads((directory/"recipe.json").read_text())
    if recipe["origin"] != "local-procedural-v1" or recipe["name"] != "denim":
        raise ValueError("use a validated Foundry denim recipe")
    spec = recipe["spec"]
    x, y, height, thread, pocket, w, length, skew = field(2*size)

    def fetch(name):
        raw = (directory/(name+".png")).read_bytes()
        if sha256(raw).hexdigest() != recipe["maps"][name]["sha256"]:
            raise ValueError("texture hash mismatch")
        data = np.asarray(Image.open(BytesIO(raw)))
        if name == "height":
            data = data/65535
        elif name == "base":
            c = data/255
            data = np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
        else:
            data = data/255
        return sample_tile(data, x/spec["tileMm"], y/spec["tileMm"])

    def down(a):
        return a.reshape(size, 2, size, 2, 3).mean((1, 3))

    # Compose one physical height field before differentiating. Never add
    # encoded RGB normals or multiply baked light into the base color.
    height += (fetch("height")-.5)*spec["reliefMm"]
    n = down(tangent(height, w, length, skew))
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    thread = thread[..., None]
    base = fetch("base")*(1-.08*pocket[..., None])
    c = down(base*(1-thread)+thread*linear_color("#bb8c53"))
    srgb = np.where(c <= .0031308, 12.92*c, 1.055*c**(1/2.4)-.055)
    orm = down(fetch("orm")*(1-thread)+thread*np.array([1, .68, 0]))
    return dict(base=srgb, normal=(n+1)*.5, orm=orm)


def png(array):
    stream = BytesIO()
    Image.fromarray(np.rint(array.clip(0, 1)*255).astype(np.uint8)).save(stream, "PNG")
    return stream.getvalue()


def tangents(pos, n, uv, faces):
    """Mean-pose tangent frame for the single, non-mirrored apron island."""
    a, b, c = faces.T
    du, dv = uv[b]-uv[a], uv[c]-uv[a]
    det = du[:, 0]*dv[:, 1]-du[:, 1]*dv[:, 0]
    if not (det < -1e-10).all():
        raise ValueError("expected nondegenerate, downward V on one island")
    tx = ((pos[b]-pos[a])*dv[:, 1:2]-(pos[c]-pos[a])*du[:, 1:2])/det[:, None]
    t = np.zeros_like(pos)
    for ids in (a, b, c):
        np.add.at(t, ids, tx)
    t = unit(t-(t*n).sum(1, keepdims=True)*n)
    return np.column_stack((t, -np.ones(len(t))))


def embed(glb, maps, names):
    glb.doc.update(images=[], textures=[], samplers=[dict(wrapS=33071, wrapT=33071)])
    for index, name in enumerate(names):
        data = png(maps[name])
        glb.body.extend(bytes(-len(glb.body) % 4))
        views = glb.doc["bufferViews"]
        views.append(dict(buffer=0, byteOffset=len(glb.body), byteLength=len(data)))
        glb.body.extend(data)
        glb.doc["images"].append(dict(bufferView=len(views)-1, mimeType="image/png"))
        glb.doc["textures"].append(dict(source=index, sampler=0))


def bind(glb, maps, pos, n, uv, faces):
    prim = glb.doc["meshes"][0]["primitives"][0]
    prim["attributes"]["TANGENT"] = glb.data(tangents(pos, n, uv, faces), "VEC4")
    embed(glb, maps, ("base", "normal", "orm"))
    mat = glb.doc["materials"][0]
    mat["pbrMetallicRoughness"] = dict(baseColorTexture=dict(index=0),
                                       metallicRoughnessTexture=dict(index=2))
    mat.update(normalTexture=dict(index=1), occlusionTexture=dict(index=2))


def half_color(base):
    """Filter in linear light to avoid artificially darkening fine stitches."""
    h, w, _ = base.shape
    linear = np.where(base <= .04045, base/12.92, ((base+.055)/1.055)**2.4)
    c = linear.reshape(h//2, 2, w//2, 2, 3).mean((1, 3))
    return np.where(c <= .0031308, 12.92*c, 1.055*c**(1/2.4)-.055)


def compact(cache, maps):
    """Measured five-mode distance treatment for the XPBD apron."""
    def decorate(glb, *_):
        embed(glb, {"base": half_color(maps["base"])}, ("base",))
        mat = glb.doc["materials"][0]["pbrMetallicRoughness"]
        mat.pop("baseColorFactor")
        mat.update(baseColorTexture=dict(index=0), roughnessFactor=float(maps["orm"][:, :, 1].mean()))
    return pack(cache, count=5, decorate=decorate)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("tiles", type=Path)
    cli.add_argument("cache", type=Path)
    cli.add_argument("output", type=Path)
    args = cli.parse_args()
    maps = bake_maps(args.tiles)
    with np.load(args.cache, allow_pickle=False) as cache:
        payload, report = pack(cache, decorate=lambda g, *mesh: bind(g, maps, *mesh[:4]))
    args.output.mkdir(exist_ok=False, parents=True)
    for key, array in maps.items():
        (args.output/(key+".png")).write_bytes(png(array))
    (args.output/"apron.glb").write_bytes(payload)
    print(json.dumps(report, indent=2))
