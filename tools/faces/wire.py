"""Lay out a folding checkerboard for the clay material's analytical wire."""
from collections import defaultdict, deque


def uv_quads(mesh):
    # All four sides of a face lie on the texture border. Pick the orientation
    # with the most shared UV corners so only irregular poles need split vertices.
    square = [(0, 0), (0, 1), (1, 1), (1, 0)]
    orientations = [corners[i:] + corners[:i]
                    for corners in (square, square[::-1]) for i in range(4)]
    adjacent = defaultdict(list)
    for poly in mesh.polygons:
        if len(poly.vertices) != 4:
            raise ValueError(f"Expected a quad at polygon {poly.index}")
        for edge in poly.edge_keys:
            adjacent[edge].append(poly.index)

    layer = mesh.uv_layers.new(name='Quads', do_init=False)
    assigned = defaultdict(set)
    seen = set()
    for seed in mesh.polygons:
        if seed.index in seen:
            continue
        queue = deque([seed.index])
        seen.add(seed.index)
        while queue:
            face = mesh.polygons[queue.popleft()]
            vertices = list(face.vertices)
            corners = max(orientations, key=lambda coords: sum(
                uv in assigned[v] for v, uv in zip(vertices, coords)))
            for loop, v, uv in zip(face.loop_indices, vertices, corners):
                layer.uv[loop].vector = uv
                assigned[v].add(uv)
            for edge in face.edge_keys:
                for neighbor in adjacent[edge]:
                    if neighbor not in seen:
                        seen.add(neighbor)
                        queue.append(neighbor)
