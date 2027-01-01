import unittest

from delivery import choose, plan


class Delivery(unittest.TestCase):
    def test_intersection(self):
        metric = dict(ktxBytes=40, pngBytes=80, **{"pass": True})
        row = {"sourceSHA": "p", "ktxSHA": "k", "pass": True, "selected": "ktx2"}
        bad = {**row, "pass": False, "selected": "png"}
        self.assertEqual(choose(metric, [], "p", "k"), "png")
        self.assertEqual(choose(metric, [row], "p", "k"), "ktx2")
        self.assertEqual(choose(metric, [row, bad], "p", "k"), "png")
        self.assertEqual(choose(dict(metric, ktxBytes=81), [row], "p", "k"), "png")
        with self.assertRaisesRegex(ValueError, "stale"):
            choose(metric, [bad, row], "p", "changed")
        with self.assertRaisesRegex(ValueError, "incomplete"):
            plan([{}], 6)
