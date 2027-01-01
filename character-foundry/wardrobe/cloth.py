"""Offline XPBD swatch. SI units, Y up, +Z out, one moving sphere."""
import argparse
import json
from pathlib import Path

import numpy as np

from clearance import inspect
from draft import catalog


def grid(spec, nx, ny):
    top, bottom, length = np.asarray(spec[:3])/1000
    u, v = np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, ny))
    x = (u-.5)*(top+(bottom-top)*v)
    points = np.stack((x, -length*v, x*0), axis=-1).reshape(-1, 3)
    quads = np.arange(nx*ny).reshape(ny, nx)[:-1, :-1].reshape(-1, 1)
    faces = (quads + [0, nx, 1, 1, nx, nx+1]).reshape(-1, 3)
    return points, faces, np.column_stack((u.ravel(), 1-v.ravel()))


def batches(nx, ny):
    """Edge coloring for independent Gauss-Seidel updates per batch."""
    y, x = np.mgrid[:ny, :nx]
    for dx, dy, compliance in [(1, 0, 2e-6), (0, 1, 1e-6),
                                (1, 1, 8e-5), (-1, 1, 8e-5),
                                (2, 0, .004), (0, 2, .004)]:
        valid = (x+dx >= 0) & (x+dx < nx) & (y+dy < ny)
        stripe = y//dy if dy else x//dx
        for parity in (0, 1):
            a = (y*nx+x)[valid & (stripe % 2 == parity)]
            yield a, a+dx+dy*nx, compliance


def center(phase):
    return np.array([.05*np.sin(phase), -.212, -.094+.025*np.cos(phase)])


def bake(fps=24, seconds=2, nx=13, ny=15, iterations=40, substeps=3):
    data = catalog()
    spec = data["garments"]["apron"]["panels"]["skirt"]
    fabric = data["fabrics"]["denim"]
    rest, faces, uv = grid(spec, nx, ny)
    radius = .112
    shell = radius + .005 + fabric["thickness"]*.0005
    dt = 1/(fps*substeps)
    period = seconds*fps
    tri = rest[faces]
    area = .5*np.linalg.norm(np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0]), axis=1)
    mass = np.bincount(faces.ravel(), weights=np.repeat(area*fabric["gsm"]/3000, 3))
    inv = 1/mass
    inv[:nx] = 0
    groups = []
    for a, b, compliance in batches(nx, ny):
        free = (inv[a]+inv[b]) > 0
        a, b = a[free], b[free]
        length = np.linalg.norm(rest[a]-rest[b], axis=1)
        alpha = compliance/dt**2
        groups.append((a, b, length, alpha, inv[a]+inv[b]+alpha, np.zeros_like(length)))
    pos = rest.copy()
    vel = np.zeros_like(pos)
    history = []
    for tick in range(3*period*substeps+1):
        phase = (tick % (period*substeps))*2*np.pi/(period*substeps)
        if tick:
            old = pos.copy()
            vel[:, 1] -= 9.81*dt
            pos += dt*vel
            pos[:nx] = rest[:nx]
            for *_, multiplier in groups:
                multiplier.fill(0)
            collider = center(phase)
            collider[2] -= .09*max(0, 1-2*tick/(period*substeps))
            for _ in range(iterations):
                for a, b, length, alpha, denom, multiplier in groups:
                    vector = pos[a]-pos[b]
                    d = np.maximum(1e-10, np.linalg.norm(vector, axis=1))
                    dl = (length-d-alpha*multiplier)/denom
                    multiplier += dl
                    change = (dl/d)[:, None]*vector
                    pos[a] += inv[a, None]*change
                    pos[b] -= inv[b, None]*change
                rel = pos[nx:]-collider
                d = np.linalg.norm(rel, axis=1)
                pos[nx:] += rel*np.maximum(0, shell/np.maximum(d, 1e-10)-1)[:, None]
            vel = (pos-old)*np.exp(-6*dt)/dt
        if tick % substeps == 0:
            history.append(pos.copy())
    frames = close_cycle(np.asarray(history[period:]), period)
    centers = np.array([center(2*np.pi*(i % period)/period) for i in range(period+1)])
    return dict(frames=frames, faces=faces, centers=centers[:, None, :], radii=[radius],
                uv=uv, fps=fps, rest=rest, pinned=np.arange(nx))


def close_cycle(history, period):
    """Blend equivalent phases. Start and end are the same simulated sample."""
    if len(history) != 2*period+1:
        raise ValueError("need two complete cycles plus closing sample")
    t = np.linspace(0, 1, period+1)[:, None, None]
    w = t*t*(3-2*t)
    return w*history[:period+1]+(1-w)*history[period:]


def metrics(cache):
    frames, rest, faces = (cache[k] for k in ("frames", "rest", "faces"))
    report = inspect(frames, faces, cache["centers"], cache["radii"])
    pins = cache["pinned"]
    # Each cell is [tl, bl, tr], [tr, bl, br].
    lower, upper = faces[::2], faces[1::2]
    a = np.r_[lower[:, 0], lower[:, 0], upper[:, 2], upper[:, 2]]
    b = np.r_[lower[:, 1], lower[:, 2], upper[:, 0], upper[:, 1]]
    lengths = np.linalg.norm(frames[:, a]-frames[:, b], axis=2)
    baseline = np.linalg.norm(rest[a]-rest[b], axis=1)
    report.update(vertices=len(rest), triangles=len(faces),
                  pin_m=float(np.linalg.norm(frames[:, pins]-rest[pins], axis=2).max()),
                  extension=float(np.max(lengths/baseline-1)),
                  step_m=float(np.linalg.norm(np.diff(frames, axis=0), axis=2).max()),
                  seam_delta_m=float(np.linalg.norm((frames[1]-frames[0])-
                                                     (frames[-1]-frames[-2]), axis=1).max()),
                  seam_m=float(np.linalg.norm(frames[0]-frames[-1], axis=1).max()))
    return report


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("output", type=Path)
    cli.add_argument("--iterations", type=int, default=40)
    args = cli.parse_args()
    if args.iterations < 1:
        cli.error("positive solver iterations required")
    data = bake(iterations=args.iterations)
    stats = metrics(data)
    print(json.dumps(stats, indent=2))
    if not stats["ok"]:
        raise SystemExit("unsafe bake")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(args.output, **data)
