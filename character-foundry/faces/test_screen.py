import unittest
from copy import deepcopy

from screen import BASE, check


class Screening(unittest.TestCase):
    def test_benchmark_and_swaps(self):
        self.assertEqual(check(BASE), {})
        for name, row in BASE["subjects"].items():
            for other, source in BASE["subjects"].items():
                if name == other:
                    continue
                report = deepcopy(BASE)
                report["subjects"][name] = source
                self.assertIn(name, check(report), (name, other))

    def test_damage(self):
        for key, amount in (("cheek_width", .12), ("jaw_width", -.15),
                            ("lid_L", -.08), ("lip_gap", .08)):
            report = deepcopy(BASE)
            report["subjects"]["Roma"]["frontal"][key] += amount
            self.assertEqual(check(report)["Roma"][0]["feature"], key)

    def test_missing(self):
        report = deepcopy(BASE)
        report["subjects"]["Chef-Leo"]["0"] = "review"
        self.assertIn("Chef-Leo", check(report))
        del report["subjects"]["Aline"]
        with self.assertRaises(ValueError):
            check(report)

    def test_bad_number(self):
        report = deepcopy(BASE)
        report["subjects"]["Sippy"]["frontal"]["lid_R"] = float("nan")
        with self.assertRaises(ValueError):
            check(report)
