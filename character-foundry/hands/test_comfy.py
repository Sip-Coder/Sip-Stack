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
