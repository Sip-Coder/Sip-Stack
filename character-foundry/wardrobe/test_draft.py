import math
import unittest
import xml.etree.ElementTree as ET

from draft import block, catalog, svg, validate


class Patterns(unittest.TestCase):
    def test_catalog(self):
        data = catalog()
        self.assertTrue({"apron", "jacket", "bolero", "cargo", "bow", "pouch", "scarf"}
                        <= data["garments"].keys())
        for name, item in data["garments"].items():
            xml = ET.fromstring(svg(name, item))
            self.assertEqual(len(xml.findall(".//{*}polygon")), 2*len(item["panels"]))
            self.assertEqual(len(xml.findall(".//{*}circle")), len(item["features"]))

    def test_miter_distance(self):
        for spec in [(32, 200, 90, 2), (310, 34, 99, 1), (40, 40, 200, 1)]:
            seam = block(spec)
            cut = block(spec, 8)
            for i, a in enumerate(seam):
                b = seam[(i+1) % 4]
                for p in (cut[i], cut[(i+1) % 4]):
                    cross = (b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])
                    self.assertAlmostEqual(cross/math.dist(a, b), -8)

    def test_bad_drafts(self):
        for key, value in [("joins", [["bib.0.top", "skirt.0.top"]]),
                           ("joins", [["bib.0.bottom", "skirt.0.top"]]*2),
                           ("features", [["strap", 1.1, 0, "stud"]]),
                           ("fabric", "missing")]:
            data = catalog()
            data["garments"]["apron"][key] = value
            with self.assertRaises(ValueError):
                validate(data)


if __name__ == "__main__":
    unittest.main()
