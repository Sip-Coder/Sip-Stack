import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from comfy import check_output, preflight, workflow

try:
    from PIL import Image
except ImportError:
    Image = None


class Graph(unittest.TestCase):
    def test_templates(self):
        templates = Path(__file__).with_name("workflows")
        for mode, files in [("proof", ()), ("study", ("approved-sd15.safetensors",
                                                      "approved-sd15-depth.safetensors"))]:
            graph = workflow("pia", "pia-dorsal", *files)
            self.assertEqual(json.loads((templates/(mode+".api.json")).read_text()), graph)
            self.assertEqual(graph["15"]["inputs"]["destination"], ["1", 0])
            self.assertEqual(graph["15"]["inputs"]["mask"], ["5", 0])
            if files:
                self.assertEqual(graph["12"]["inputs"]["mask"], ["5", 0])
                self.assertEqual(graph["10"]["inputs"]["image"], ["2", 0])
                self.assertEqual(graph["13"]["inputs"]["negative"], ["10", 1])
            else:
                self.assertNotIn("KSampler", str(graph))

    def test_block_mechanical_and_unpaired_models(self):
        with self.assertRaises(ValueError):
            workflow("hummin", "hummin-palm")
        for weights in (("a.safetensors", None), ("a.ckpt", "b.safetensors"),
                        ("../a.safetensors", "b.safetensors")):
            with self.assertRaises(ValueError):
                workflow("leo", "leo-palm", *weights)

    def test_preflight(self):
        graph = {"1": {"class_type": "LoadImage", "inputs": {"image": "a.png"}}}
        info = {"LoadImage": {"input": {"required": {"image": [["b.png"]]}}}}
        with self.assertRaises(ValueError):
            preflight(graph, info)
        graph["1"]["inputs"]["image"] = "b.png"
        preflight(graph, info)

    @unittest.skipUnless(Image, "Pillow needed for compositing tests")
    def test_no_changes_outside_mask(self):
        with TemporaryDirectory() as folder:
            path = Path(folder)
            result = path/"proof.png"
            im = Image.new("RGB", (8, 8))
            im.save(path/"leo-rgb.png")
            im.putpixel((4, 4), (255,)*3)
            im.save(path/"leo-mask.png")
            im.save(result)
            check_output(path, "leo", result)
            im.putpixel((0, 0), (255,)*3)
            im.save(result)
            with self.assertRaisesRegex(ValueError, "outside hand"):
                check_output(path, "leo", result)

    @unittest.skipUnless(Image, "Pillow needed for compositing tests")
    def test_receipts_and_rejection(self):
        from unittest.mock import patch
        from comfy import publish
        from receipt import verify

        with TemporaryDirectory() as folder:
            path = Path(folder)
            prefix = "pia-palm"
            stem = prefix+"-proof"
            im = Image.new("RGB", (8, 8))
            im.save(path/(prefix+"-rgb.png"))
            im.putpixel((1, 1), (255,)*3)
            for layer in ["mask", "depth"]:
                im.save(path/f"{prefix}-{layer}.png")
            for file in ["measurements.json", stem+".api.json"]:
                (path/file).write_text("{}")

            def fake(graph, port, target, resume):
                im.save(target)
                return "fixture"

            with patch("comfy.run", fake):
                publish(path, prefix, stem, {}, 8188)
                record = path/(stem+".receipt.json")
                self.assertEqual(verify(record)["changedPixels"], 1)
                im.putpixel((3, 3), (255,)*3)
                im.save(path/(prefix+"-depth.png"))
                with self.assertRaisesRegex(ValueError, "stale"):
                    verify(record)
                (path/"bad.api.json").write_text("{}")
                with self.assertRaisesRegex(ValueError, "outside"):
                    publish(path, prefix, "bad", {}, 8188)
                self.assertFalse((path/"bad.png").exists())

    def test_recover_only_matching_history(self):
        from comfy import collect
        graph = workflow("leo", "leo-lateral")
        calls = []

        def api(path):
            calls.append(path)
            if path == "history/job-3":
                record = {"prompt": [7, "job-3", graph], "status": {"status_str": "success"},
                          "outputs": {"16": {"images": [{"filename": "render.png"}]}}}
                return json.dumps({"job-3": record})
            return b"image"

        with TemporaryDirectory() as folder:
            target = Path(folder)/"result.png"
            with self.assertRaisesRegex(ValueError, "match saved graph"):
                collect(api, workflow("pia", "pia-palm"), "job-3", target)
            self.assertFalse(target.exists())
            self.assertEqual(collect(api, graph, "job-3", target), "job-3")
            self.assertEqual(target.read_bytes(), b"image")
            self.assertEqual(calls, ["history/job-3", "history/job-3", "view?filename=render.png"])

    def test_local_model_digest(self):
        from verify_models import match
        with TemporaryDirectory() as folder:
            path = Path(folder)/"dummy.safetensors"
            path.write_bytes(b"abc")
            spec = {"bytes": 3,
                    "sha256": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"}
            self.assertEqual(match(path, spec), spec["sha256"])
            path.write_bytes(b"abd")
            with self.assertRaisesRegex(ValueError, "pinned revision"):
                match(path, spec)
            path.write_bytes(b"bad length")
            with self.assertRaisesRegex(ValueError, "length"):
                match(path, spec)

    @unittest.skipUnless(Image, "Pillow needed for compositing tests")
    def test_comparison_recomputes_metrics(self):
        from compare import comparison
        from receipt import digest, sources
        with TemporaryDirectory() as folder:
            path = Path(folder)
            prefix = "host-bottle-palm"
            stem = prefix+"-study"
            graph = workflow("host-bottle", prefix, "a.safetensors", "b.safetensors")
            (path/(stem+".api.json")).write_text(json.dumps(graph))
            (path/"measurements.json").write_text("{}")
            img = Image.new("RGB", (8, 8))
            img.save(path/(prefix+"-rgb.png"))
            img.putpixel((4, 4), (255,)*3)
            for layer in ("mask", "depth"):
                img.save(path/f"{prefix}-{layer}.png")
            target = path/(stem+".png")
            img.save(target)
            receipt = path/(stem+".receipt.json")
            record = dict(view=prefix, job="fixture", inputs=sources(path, prefix, stem),
                          output=digest(target), outsideMax=0, changedPixels=1)
            receipt.write_text(json.dumps(record))
            self.assertIn("Bottle · Palm", comparison(receipt))
            record["changedPixels"] = 2
            receipt.write_text(json.dumps(record))
            with self.assertRaisesRegex(ValueError, "metrics"):
                comparison(receipt)

    def test_controlled_denoise(self):
        pair = ("leo", "leo-palm", "a.safetensors", "b.safetensors")
        base = workflow(*pair)
        adjusted = workflow(*pair, denoise=.15)
        self.assertEqual(adjusted["13"]["inputs"]["denoise"], .15)
        adjusted["13"]["inputs"]["denoise"] = .32
        self.assertEqual(base, adjusted)
        for bad in (0, -1, 1.1, float("nan")):
            with self.assertRaises(ValueError):
                workflow(*pair, denoise=bad)
