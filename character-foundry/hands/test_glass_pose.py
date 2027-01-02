import unittest
from poses import pose_frame
from validate import validate


class StemGrip(unittest.TestCase):
    def test_trailing_digits_clear(self):
        for side in "LR":
            result = validate(pose_frame("glass", side))
            self.assertTrue(result["pass"], result)
            gaps = result["metrics"]["pad_gaps"]
            for name in ("ring", "little"):
                self.assertGreater(gaps[name], 3)
                # Clearance alone also passes a rigid, extended digit.
                pip = result["metrics"]["flexion"][name][1]
                self.assertGreaterEqual(pip, 50)
                self.assertLessEqual(pip, 70)
            for name in ("thumb", "index", "middle"):
                self.assertLess(abs(gaps[name]), .1)
