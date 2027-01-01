"""Synthetic moving skin patches. No character topology or rig data required."""
from dataclasses import dataclass

import numpy as np


@dataclass
class Patch:
    vertices: np.ndarray
    faces: np.ndarray
    uv: np.ndarray
    flow: np.ndarray
    delta: np.ndarray

    def at(self, phase):
        if not 0 <= phase <= 1:
            raise ValueError("expression outside authored interval")
        return self.vertices + self.delta * phase


def patch(kind, side=1, nx=16, ny=6):
    """One disconnected growth region, in Y-up metres. Positive X is left."""
    if side not in (-1, 1) or nx < 2 or ny < 2:
        raise ValueError("invalid patch dimensions")
    u, v = [a.ravel() for a in np.meshgrid(np.linspace(0, 1, nx+1),
                                           np.linspace(0, 1, ny+1))]
    indices = np.arange(u.size).reshape(ny+1, nx+1)[:-1, :-1].ravel()
    faces = np.vstack([indices[:, None]+offset for offset in
                       [[0, 1, nx+1], [1, nx+2, nx+1]]])
    uv = np.column_stack([u, v])
    one = np.ones_like(u)
    if kind == "scalp":
        # Longitude seam at the rear. Keep clear of the singular pole.
        a = (u-.5)*2*np.pi
        low = .14 + .33*np.cos(a) + .095*np.cos(2*a)
        b = low + (1.54-low)*v
        vertices = np.column_stack([.096*np.sin(a)*np.cos(b), .134*np.sin(b),
                                    .103*np.cos(a)*np.cos(b)])
        flow = np.column_stack([.26*np.cos(a), -one, -.6*one])
        delta = vertices * 0
    else:
        # Separate halves let strands follow local smile, lid and jaw motion.
        arc = np.sin(np.pi*u)
        if kind == "brow":
            x, y = .013+.053*u, .038+.008*arc+.006*v
            dx, dy = .002*u, .008*(1-.55*u)
            comb = (one, .7-.95*u)
        elif kind == "lash":
            x, y = .014+.042*u, .014+.007*arc+.0015*v
            dx, dy = 0*one, -.011*arc
            comb = (.15+.46*u, one)
        elif kind == "moustache":
            x, y = .001+.038*u, -.040-.009*u+.006*v
            dx, dy = .005*u, .010*u**2
            comb = (one, -.3-.8*u)
        elif kind == "beard":
            x, y = .001+.059*u, -.098+.033*v+.032*u**2
            dx, dy = -.001*u, -.014*(1-.6*u)
            comb = (.13+.12*u, -one)
        else:
            raise ValueError("unknown patch")
        if side < 0:
            faces = faces[:, [0, 2, 1]]
        def surface(x, y):
            z = .103*np.sqrt(1-(x/.096)**2-(y/.134)**2)
            return np.column_stack([side*x, y, z])
        vertices = surface(x, y)
        delta = surface(x+dx, y+dy) - vertices
        flow = np.column_stack([side*comb[0], comb[1], 0*one])
    return Patch(vertices, faces, uv, flow, delta)
