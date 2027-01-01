import unittest

import numpy as np
from PIL import Image

from hair_control import prepare, verify, workflow


class ControlTests(unittest.TestCase):
    def setUp(self):
        self.rgb = Image.new("RGB", (32, 32), (80, 110, 90))
        self.depth = Image.new("L", (32, 32), 124)
        self.depth.putpixel((0, 0), 0)
        self.region = Image.new("L", (32, 32))
        self.region.paste(255, (8, 8, 24, 24))

    def test_protected_and_selective(self):
        selection = Image.new("L", (32, 32))
        selection.paste(255, (0, 0, 16, 32))
        images = prepare(self.rgb, self.depth, self.region, selection)
        mask = images["mask"]
        self.assertEqual(int((np.asarray(mask) > 0).sum()), 6*14)
        out = Image.composite(self.depth.convert("RGB"), self.rgb, mask)
        self.assertEqual(verify(images, out)["changed"], 6*14)
        out.putpixel((22, 9), (0, 0, 0))
        with self.assertRaisesRegex(ValueError, "protected"):
            verify(images, out, preview=False)
        with self.assertRaisesRegex(ValueError, "overlay"):
            verify(images, self.rgb)

    def test_bad_inputs(self):
        alpha = self.region.convert("RGBA")
        alpha.putpixel((0, 0), (0, 0, 0, 0))
        for region in [self.rgb, alpha, Image.new("L", (30, 30)),
                       Image.new("L", (32, 32)), Image.new("L", (32, 32), 255)]:
            with self.assertRaises(ValueError):
                prepare(self.rgb, self.depth, region)
        self.depth.putpixel((12, 12), 0)
        with self.assertRaisesRegex(ValueError, "background"):
            prepare(self.rgb, self.depth, self.region)

    def test_graphs(self):
        preview = workflow("test")
        self.assertFalse(any(n["class_type"].endswith("Loader") for n in preview.values()))
        render = workflow("test", ["base.safetensors", "depth.safetensors"], 8, "part left")
        self.assertEqual(render["12"]["inputs"]["seed"], 8)
        self.assertEqual(render["11"]["inputs"]["mask"], render["14"]["inputs"]["mask"])
        self.assertEqual(render["9"]["inputs"]["image"], preview["14"]["inputs"]["source"])
        for g in (preview, render):
            self.assertEqual(g["15"]["inputs"]["images"], ["14", 0])
            self.assertEqual(g["14"]["inputs"]["destination"], ["1", 0])
        with self.assertRaises(ValueError):
            workflow("../bad")
        with self.assertRaises(ValueError):
            workflow("test", ["../a.safetensors", "b.safetensors"], 0, "part")

    def test_round_trip_and_tampering(self):
        import json
        from pathlib import Path
        from tempfile import TemporaryDirectory
        from hair_control import build, digest, verify_run

        with TemporaryDirectory() as tmp:
            source = Path(tmp) / "test-019"
            source.mkdir()
            out = Path(tmp) / "build"
            self.rgb.save(source / "peak-front.png")
            self.depth.save(source / "peak-front-depth.png")
            self.region.save(source / "peak-front-hair.png")
            models = ["base.safetensors", "depth.safetensors"]
            with self.assertRaisesRegex(ValueError, "latent cell"):
                build(source, "peak-front", out, models=models, direction="layered")
            record = build(source, "peak-front", out)
            result = out / "worker"
            result.mkdir()
            mask = Image.open(out / "input" / (record["prefix"] + "-mask.png")).convert("L")
            path = result / "preview.png"
            Image.composite(self.depth.convert("RGB"), self.rgb, mask).save(path)
            receipt = dict(workflow_sha256=record["graph"], assets=[
                dict(node="15", file=path.name, sha256=digest(path))])
            (result / "receipt.json").write_text(json.dumps(receipt))
            self.assertEqual(verify_run(out, result)["changed"], 196)
            path.write_bytes(b"bad")
            with self.assertRaisesRegex(ValueError, "output mismatch"):
                verify_run(out, result)
