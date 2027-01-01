import unittest

try:
    import numpy as np
    from stability import assess
except ModuleNotFoundError as exc:
    if exc.name not in {"numpy", "PIL"}:
        raise
    np = None


@unittest.skipIf(np is None, "projection tests need NumPy and Pillow")
class Landmarks(unittest.TestCase):
    def setUp(self):
        x = np.arange(478)
        self.xy = np.column_stack((.5+.2*np.sin(x), .5+.3*np.cos(x)))
        self.xy[[468,473]] = ((.4,.5),(.6,.5))

    def test_rigid_and_local(self):
        rotated = self.xy @ np.array([[0, .7], [-.7, 0]])+.5
        aligned = assess([(0,self.xy), (1,rotated)])
        self.assertLess(aligned["worst"]["pct"], 1e-8)
        distorted = self.xy.copy()
        distorted[327,1] += .02
        result = assess([(0,self.xy), (4,None), (8,distorted)])
        self.assertAlmostEqual(result["worst"]["pct"], 10.)
        self.assertEqual(result["worst"]["id"], 327)
        self.assertEqual(result["missing"], 1)

    def test_bad_reference(self):
        with self.assertRaises(ValueError):
            assess([(0,None)])
        with self.assertRaises(ValueError):
            assess([(0,self.xy), (4, self.xy*[1,-1])])
