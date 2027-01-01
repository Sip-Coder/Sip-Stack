import unittest
from math import sqrt

from balance import balance, projected_margin
from body import Build, add
from test_audit import clip


class BalanceTest(unittest.TestCase):
    def setUp(self):
        rest = Build().rest()
        self.take = clip(*[{k: add(v, (0, 0, i/30)) for k, v in rest.items()}
                            for i in range(10)])

    def test_uniform_speed(self):
        result = balance(self.take)
        for f in result["samples"]:
            self.assertAlmostEqual(f["speed_m_s"], 1)
            self.assertAlmostEqual(f["xcom"][2]-f["com"][2], sqrt(f["com"][1]/9.80665))
            self.assertLess(f["dynamic"]["fore_aft_mm"], f["static"]["fore_aft_mm"])

    def test_hold_and_flight(self):
        for f in self.take["frames"]:
            f["pose"] = Build().rest()
        f["contacts"] = []
        result = balance(self.take)
        self.assertEqual(result["summary"]["unsupported"], 1)
        self.assertNotIn("dynamic", result["samples"][-1])
        self.assertEqual(result["summary"]["dynamic"], result["summary"]["static"])

    def test_load(self):
        with self.assertRaises(ValueError):
            balance(self.take, .1)
        self.take.update(name="Porter", task="carry")
        base = balance(self.take)["samples"][0]["com"]
        weighted = balance(self.take, .25)["samples"][0]["com"]
        p = self.take["frames"][0]["pose"]
        self.assertAlmostEqual(weighted[2], .8*base[2]+.1*(p["left_wrist"][2]+p["right_wrist"][2]))
        self.assertNotIn("load", self.take["frames"][0])
        self.take["frames"][0]["load"] = {"mass_ratio": .15, "point": base}
        with self.assertRaises(ValueError):
            balance(self.take, .25)

    def test_signed_margin(self):
        sole = [(-.1, 0, 0), (.1, 0, 0)]
        for x, expected in [(0, .14), (.14, 0), (-.21, -.07)]:
            self.assertAlmostEqual(projected_margin((x, 0, 0), sole, (1, 0, 0), .04), expected)
