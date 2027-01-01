import unittest

import numpy as np

from groom import PRESETS, grow, ribbon
from patches import patch


class GroomTests(unittest.TestCase):
    def test_each_region_in_motion(self):
        for name, recipe in PRESETS.items():
            for side in (-1, 1):
                p = patch(name, side)
                b = grow(p.vertices, p.faces, p.flow, 32, recipe, seed=7)
                self.assertTrue(np.all(np.diff(b.radii, axis=1) < 0))
                for phase in [0., .4, 1., .4, 0.]:
                    skin = p.at(phase)
                    curves = b.pose(skin, p.faces)
                    roots = np.array([weight @ skin[p.faces[i]]
                                      for i, weight in zip(b.ids, b.weights)])
                    np.testing.assert_allclose(roots, curves[:, 0], atol=1e-12)
                    self.assertLess(b.inspect(skin, p.faces, curves)["length_error_pct"], 1e-9)

    def test_stale_lashes_and_drift_components(self):
        p = patch("lash")
        b = grow(p.vertices, p.faces, p.flow, 100, PRESETS["lash"], 224)
        old = b.pose(p.vertices, p.faces)
        self.assertGreater(b.inspect(p.at(1), p.faces, old)["root_mm"], 10)
        _, axes = b.targets(p.vertices, p.faces)
        old[3] += axes[3, :, 0]*.003 + axes[3, :, 2]*.004
        report = b.inspect(p.vertices, p.faces, old)
        for key, expected in [("root_mm", 5), ("slide_mm", 3), ("lift_mm", 4),
                              ("worst_root", 3)]:
            self.assertAlmostEqual(report[key], expected)

    def test_rigid_covariance(self):
        p = patch("moustache")
        b = grow(p.vertices, p.faces, p.flow, 25, PRESETS["moustache"], 4)
        rot = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]])
        orig = b.pose(p.vertices, p.faces)
        posed = b.pose(p.vertices @ rot + [1, 2, 3], p.faces)
        np.testing.assert_allclose(posed, orig @ rot + [1, 2, 3])

    def test_masks_and_topology(self):
        p = patch("beard")
        density = np.zeros(len(p.faces))
        with self.assertRaises(ValueError):
            grow(p.vertices, p.faces, p.flow, 10, PRESETS["beard"], 4, density)
        density[20] = 1
        b = grow(p.vertices, p.faces, p.flow, 10, PRESETS["beard"], 4, density)
        self.assertTrue(np.all(b.ids == 20))
        with self.assertRaises(ValueError):
            b.pose(p.vertices, p.faces[::-1])
        with self.assertRaises(ValueError):
            b.pose(p.vertices * 0, p.faces)

    def test_card(self):
        path = np.array([[0, 0, 0], [0, 1, 0], [1, 2, .1], [1, 3, .2]])
        verts, faces, uv = ribbon(path, [1, 0, 0], .2)
        np.testing.assert_allclose((verts[::2]+verts[1::2])/2, path, atol=1e-14)
        widths = verts[1::2] - verts[::2]
        self.assertTrue((np.diff(np.linalg.norm(widths, axis=1)) < 0).all())
        self.assertTrue((np.sum(widths[:-1]*widths[1:], axis=1) > 0).all())
        self.assertEqual(faces.shape, (3, 4))
        self.assertTrue((np.diff(uv[::2, 1]) > 0).all())
        with self.assertRaises(ValueError):
            ribbon(path, [0, 1, 0], .2)
