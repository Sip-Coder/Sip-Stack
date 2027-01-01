import unittest

import numpy as np

from compress import measure


class Compression(unittest.TestCase):
    def test_woven_detail(self):
        # A smooth replacement can score low mean error and lose the weave.
        cloth = np.full((8, 8, 3), 100.0)
        cloth[::2] += 6
        flat = np.full_like(cloth, 103)
        self.assertTrue(measure("base", cloth, cloth)["pass"])
        self.assertFalse(measure("base", cloth, flat)["pass"])

    def test_normals(self):
        normal = np.full((16, 16, 3), [128.0, 128.0, 255.0])
        shifted = normal.copy()
        shifted[..., 0] += 11
        self.assertTrue(measure("normal", normal, normal)["pass"])
        self.assertFalse(measure("normal", normal, shifted)["pass"])

    def test_mask_bleed(self):
        data = np.full((16, 16, 3), [252.0, 88.0, 0.0])
        bleed = data.copy()
        bleed[0, 0, 2] += 5
        self.assertFalse(measure("orm", data, bleed)["pass"])
