import copy
import unittest

from spec import audit, CATALOG, resident


class Contract(unittest.TestCase):
    def test_reference(self):
        audit(CATALOG)
        self.assertEqual(resident(512), 1398100)
        self.assertEqual(resident(4, 16), 48)  # small mips still cost a full block

    def test_rejections(self):
        for table, row, key, value in [
            ("surfaces", "robot", "metal", 1),
            ("surfaces", "skin", "roughness", [0.8, 0.2]),
            ("surfaces", "linen", "featureMm", 0.125),
            ("surfaces", "silk", "tileMm", 49),
            ("tiers", "mobile", "size", 300),
            ("tiers", "desktop", "limitMiB", 23),
            ("benchmarks", "Hummin", "visor cover", "chrome"),
        ]:
            candidate = copy.deepcopy(CATALOG)
            candidate[table][row][key] = value
            with self.subTest(row=row, key=key), self.assertRaises(ValueError):
                audit(candidate)
