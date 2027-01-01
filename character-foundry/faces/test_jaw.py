import unittest

from jaw import assess


def trajectory(multiplier=1, rest=1):
    rows = []
    for tick in range(481):
        d = max(0, 5-abs(345-tick)*.2)
        rows.append({"signedGapMm": rest+d, "upperDelta": [0, 0, 0],
                     "lowerDelta": [0, -d, 0], "chinDelta": [0, -d*multiplier, -d*.1]})
    return rows


class Jaw(unittest.TestCase):
    def test_rigid_or_inverted(self):
        result = assess(trajectory())
        self.assertEqual(result["tick"], 345)
        self.assertAlmostEqual(result["chin_retreat_mm"], .5)
        for bad in [trajectory(0), trajectory(-1), trajectory(rest=-1)]:
            with self.assertRaises(ValueError):
                assess(bad)
