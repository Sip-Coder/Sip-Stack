import unittest

from sections import summarize


class Sections(unittest.TestCase):
    def test_signed_extrema(self):
        frames = [dict(t=i/30, arm_gap_mm={f"{side}_{u}": gap for side in ("left", "right")
                                         for u in (40, 60, 80)})
                  for i, gap in enumerate((3, -12, 0, 8, 4))]
        clip = dict(name="Visitor03", frames=frames)
        result = summarize(clip)
        self.assertEqual(result["left_40"]["median_mm"], 3)
        self.assertEqual(result["right_80"]["min_mm"], -12)
        self.assertAlmostEqual(result["right_60"]["max_s"], .1)
        frames[2]["arm_gap_mm"]["left_40"] = float("nan")
        with self.assertRaises(ValueError):
            summarize(clip)
