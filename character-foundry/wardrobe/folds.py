"""Cut-strip studies for a tied ribbon or a formal bow tie. Dimensions in mm."""
import argparse
from math import cos, pi, sin
from pathlib import Path

import numpy as np

from draft import catalog
from mobile import Glb, normals
from overlap import overlaps


def strip(surface, rows, columns):
    """Grid along the grain, then across the cloth. Both selvedges stay open."""
    uv = np.array([(i/rows, j/columns) for i in range(rows+1) for j in range(columns+1)])
    pos = np.array([surface(u, 2*v-1) for u, v in uv])/1000
    a = np.arange(len(uv)).reshape(rows+1, columns+1)[:-1, :-1].reshape(-1, 1)
    k = columns+1
    faces = (a + [0, k, 1, 1, k, k+1]).reshape(-1, 3)
    return pos, faces, uv


def smooth(t):
    t = min(1, max(0, t))
    return t*t*(3-2*t)


def loop(side, width, length):
    """One pass out, an uncapped hairpin and a return behind the front layer."""
    radius = 7.6 + .8*side
    straight = (length-pi*radius)/2

    def point(u, v):
        d = u*length
        # Traverse the outer bend in arc length. Its mouth is open at both edges.
        if d < straight:
            x, z = d, radius
        elif d > length-straight:
            x, z = length-d, -radius
        else:
            a = (d-straight)/radius
            x, z = straight+radius*sin(a), radius*cos(a)
        t = x/(straight+radius)
        spread = smooth((t-.08)/.86)
        back = smooth((u-.36)/.28)
        pleat = sin(3*pi*v+.36*side+.45*t+side*t*v)
        # Compression folds fan out from the band. Move both layers together
        # so pleats never swap front and back at the pinch.
        lift = (4.2-3.45*spread)*pleat + 2.1*spread*sin(pi*v+.35)
        z = z*(.33+.67*smooth(t/.72)) + lift + t*(3.2*v+1.3*side)
        # Curl the selvedges under. Let the rear return rise into view.
        z -= 2.8*spread*v**8
        y = (8+(width/2-9)*spread)*v + t*(4+side*2) - 3*t*t + 1.8*t*v*v
        y += spread*(back*(8+side*1.7) + 2.5*sin(t*pi+side) - 4.5)
        x = 1+x*(1+.025*side)+t*(4.5*side*v-3.5*v*v)
        return side*x, y, z
    return point


def fit_loop(side, width, length):
    # Fit integrated warp and weft lengths, preserving the center of each
    # cross-section. This constrains the gather without inflating a volume.
    pos, faces, uv = strip(loop(side, width, length), 32, 18)
    grid = pos.reshape(33, 19, 3)
    for _ in range(8):
        arc = np.linalg.norm(np.diff(grid, axis=1), axis=2).sum(1)
        scale = (width*.001/arc)[:, None, None]
        center = grid[:, :, 1:].mean(axis=1, keepdims=True)
        grid[:, :, 1:] = center + (grid[:, :, 1:]-center)*scale
        arc = np.linalg.norm(np.diff(grid, axis=0), axis=2).sum(0)
        grid[:, :, 0] *= length*.001/arc
    return pos, faces, uv


def knot(width, length):
    # Bias across the wrap shifts the seam to the rear. Leave a narrow
    # opening between ends instead of capping the band with a solid plug.
    def point(u, v):
        a = (u-.5)*1.98*pi + .18*v
        ridge = .75*sin(2*pi*v+.6*sin(a)) + 1.3*v*v - .68 + .54*v
        x = v*width/2 + 2.1*sin(a) + .6*cos(2*a)
        y = (length*.151+ridge)*sin(a)
        z = (length*.114+ridge)*cos(a)
        return x, y, z
    return point


def tail(side, top, bottom, length):
    def point(u, v):
        flare = smooth(u/.55)
        width = (top+(bottom-top)*u)*.5
        notch = (1-abs(v))*11*smooth((u-.8)/.2)
        x = side*(6+32*u+7*sin(pi*u)+side*4*sin(2*pi*u)+v*(5+(width-5)*flare))
        y = -3-u*(length-10*side)+notch + 7*side*u*v
        z = -11.15+.1*side-7*sin(pi*u)+u*(10*sin(2*pi*u+side*.3)+7*v)
        z += (1+3*u)*sin(1.6*pi*v+u)+6*side*sin(2*pi*u)*u
        return x, y, z
    return point


def pieces(tie=False):
    panel = catalog()["garments"]["bow"]["panels"]
    w, _, length, _ = panel["loop"]
    for side in (-1, 1):
        yield "loop"+str(side), fit_loop(side, w, length)
    w, _, length, _ = panel["knot"]
    yield "knot", strip(knot(w, length), 24, 10)
    if tie:
        w, _, length, _ = panel["neckband"]
        r = length/(2*pi)
        yield "band", strip(lambda u, v: (r*sin(2*pi*u), w*v/2,
                                          r*(cos(2*pi*u)-1)-10.35), 48, 2)
    else:
        for side in (-1, 1):
            yield "tail"+str(side), strip(tail(side, *panel["tail"][:3]), 20, 8)


def build(tie=False):
    vertices, triangles, coords = [], [], []
    offset = 0
    for _, (p, f, uv) in pieces(tie):
        vertices.append(p)
        triangles.append(f+offset)
        coords.append(uv)
        offset += len(p)
    return np.vstack(vertices), np.vstack(triangles), np.vstack(coords)


def export(tie=False):
    pos, faces, uv = build(tie)
    # Neckband UVs split at the closure. Identify only the sewn endpoints
    # for collision testing, keeping distinct texture coordinates in glTF.
    check = faces.copy()
    if tie:
        check[check >= len(pos)-3] -= 48*3
    hits = overlaps(pos, check)
    if hits:
        raise ValueError(f"intersecting panels, first triangle pair {hits[0]}")
    glb = Glb()
    glb.mesh("BowTie" if tie else "Ribbon", pos, normals(pos, faces), uv, faces,
             catalog()["fabrics"]["silk"])
    return glb.encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(exist_ok=True, parents=True)
    for tie in (False, True):
        payload = export(tie)
        name = "bow-tie" if tie else "ribbon"
        (args.output/(name+".glb")).write_bytes(payload)
        print(name, len(build(tie)[1]), "triangles", len(payload), "bytes")
