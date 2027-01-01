from hashlib import sha256
import json
from pathlib import Path
import tempfile
import unittest

import numpy as np
from PIL import Image

from cloth import grid
from dress import bake_maps, field, half_color, sample_tile, tangent, tangents


class Construction(unittest.TestCase):
    def test_taper_and_sign(self):
        x, y, _, _, _, w, length, skew = field(128)
        n = tangent(.2*x+.3*y, w, length, skew)
        expected = np.array([-.2, -.3, 1])/np.sqrt(1.13)
        self.assertLess(abs(n-expected).max(), 1e-9)
        pos, faces, uv = grid([308, 414, 345, 1], 5, 8)
        uv[:, 1] = 1-uv[:, 1]
        vec = tangents(pos, np.tile([0., 0., 1.], (len(pos), 1)), uv, faces)
        self.assertLess(abs(vec-[1, 0, 0, -1]).max(), 1e-9)
        with self.assertRaises(ValueError):
            tangents(pos, pos, uv*0, faces)

    def test_linear_color_filter(self):
        base = np.zeros((2, 2, 3))
        base[0] = 1
        np.testing.assert_allclose(half_color(base), .735356983, atol=1e-6)

    def test_wrapped_bilinear(self):
        a = np.arange(9).reshape(3, 3)
        x = np.linspace(-1, 2, 9)
        np.testing.assert_allclose(sample_tile(a, x, x), sample_tile(a, x+2, x-1))

    def test_maps_and_corruption(self):
        with tempfile.TemporaryDirectory() as directory:
            d = Path(directory)
            spec = {"name": "denim", "origin": "local-procedural-v1",
                    "spec": {"tileMm": 96, "reliefMm": .21}, "maps": {}}
            for name, array in [("base", np.full((8, 8, 3), 128, dtype=np.uint8)),
                                ("height", np.full((8, 8), 32768, dtype=np.uint16)),
                                ("orm", np.tile(np.uint8([255, 168, 0]), (8, 8, 1)))]:
                path = d/(name+".png")
                Image.fromarray(array).save(path)
                spec["maps"][name] = {"sha256": sha256(path.read_bytes()).hexdigest()}
            (d/"recipe.json").write_text(json.dumps(spec))
            result = bake_maps(d, 128)
            for data in result.values():
                self.assertEqual(data.shape, (128, 128, 3))
                self.assertTrue(np.all((data >= 0) & (data <= 1)))
            n = 2*result["normal"]-1
            np.testing.assert_allclose(np.linalg.norm(n, axis=2), 1)
            self.assertGreater(n[:, :, 0].max(), .05)
            self.assertEqual(result["orm"][:, :, 2].max(), 0)
            (d/"base.png").write_bytes(b"bad")
            with self.assertRaisesRegex(ValueError, "hash"):
                bake_maps(d, 128)


if __name__ == "__main__":
    unittest.main()
