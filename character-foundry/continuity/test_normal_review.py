from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from PIL import Image

from normal_review import comparison
from review import VIEWS


class ComparisonTests(unittest.TestCase):
    @patch("normal_review.inspect", return_value={"views": {"front": {"delta": 17}}})
    def test_unchanged_hair(self, _):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for view in VIEWS:
                mask = Image.new("L", (8, 8))
                mask.putpixel((3, 4), 255)
                mask.save(folder / f"seam-{view}-hair.png")
                for cap in ("", "-tilt10", "-tilt20", "-tilt30"):
                    rgb = Image.new("RGB", (8, 8))
                    if cap:
                        rgb.putpixel((4, 5), (40, 50, 60))
                    rgb.save(folder / f"seam-{view}{cap}.png")
            _, result = comparison(folder)
            self.assertEqual(result["front"][10]["changed"], 1)
            self.assertIsNone(result["profile"][20]["delta"])
            rgb.putpixel((3, 4), (2, 5, 6))
            rgb.save(folder / "seam-front-tilt10.png")
            with self.assertRaisesRegex(ValueError, "hair changed"):
                comparison(folder)
