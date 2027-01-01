import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from PIL import Image

import tiles
from spec import ROOT, SURFACES
from validate import edges, validate


class TileTests(unittest.TestCase):
    def setUp(self):
        (ROOT / ".lab").mkdir(exist_ok=True)
        work = tempfile.TemporaryDirectory(dir=ROOT / ".lab")
        self.addCleanup(work.cleanup)
        base = patch.object(tiles, "ROOT", Path(work.name))
        base.start()
        self.addCleanup(base.stop)

    def test_offline(self):
        for name in SURFACES:
            with self.subTest(name=name):
                validate(tiles.write(name, "mobile"))

    def test_wrap(self):
        # Exact repeat under a whole UV shift, independently of raster bounds.
        u = np.arange(64) / 64
        for name, spec in SURFACES.items():
            origin = tiles.field(name, spec, u[None, :], u[:, None], 17)
            shifted = tiles.field(name, spec, 1 + u[None, :], -1 + u[:, None], 17)
            np.testing.assert_allclose(origin, shifted, atol=1e-9)
        discontinuity = np.linspace(0, 1, 256)[:, None]
        with self.assertRaisesRegex(ValueError, "seam"):
            edges(discontinuity, 1 / 255)

    def test_tangent(self):
        y, x = np.mgrid[:8, :8]
        n = tiles.tangent(2 * x + y, 1)[3, 4]
        np.testing.assert_allclose(n, np.array([-2, 1, 1]) / np.sqrt(6))

    def test_provenance(self):
        dest = tiles.write("skin", "mobile")
        with self.assertRaises(FileExistsError):
            tiles.write("skin", "mobile")
        with self.assertRaises(ValueError):
            tiles.write("../other", "mobile")
        record = dest / "recipe.json"
        recipe = json.loads(record.read_text())
        recipe["externalInputs"] = ["unknown"]
        record.write_text(json.dumps(recipe))
        with self.assertRaisesRegex(ValueError, "unverified"):
            validate(dest)
        recipe["externalInputs"] = []
        path = dest / "orm.png"
        Image.new("RGB", (256, 256), (255, 127, 255)).save(path)
        recipe["maps"]["orm"]["sha256"] = tiles.digest(path)
        record.write_text(json.dumps(recipe))
        with self.assertRaisesRegex(ValueError, "provenance"):
            validate(dest)
