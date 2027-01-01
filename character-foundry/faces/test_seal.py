import unittest

from check_seal import audit


class Seal(unittest.TestCase):
    def test_side_leak_and_double_deformation(self):
        samples = []
        for i in range(61):
            gap = 2*(1-min(24, i, 60-i)/24)
            samples.append({"i": i, "source": [[2, 2]]*3, "study": [[gap, gap]]*3, "shellMm": 0})
        self.assertEqual(audit(samples, 3)["study"]["max_distance_mm"], 0)
        samples[30]["shellMm"] = .1
        with self.assertRaisesRegex(ValueError, "Shell"):
            audit(samples, 3)
        samples[30]["shellMm"] = 0
        samples[30]["study"][0] = [0, .09]
        with self.assertRaisesRegex(ValueError, "Incomplete bilateral"):
            audit(samples, 3)
