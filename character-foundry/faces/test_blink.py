import unittest

from blink import event


class Blink(unittest.TestCase):
    def test_local_span_and_timing(self):
        gap = [1, .95, .74, .43, .13, .02, 0, 0, .04, .16, .32, .55, .74, .93, 1]
        result = event([[v*11, v*9] for v in gap])
        for eye in result:
            self.assertEqual((eye["down"], eye["hold"], eye["up"]), (4, 4, 5))
        for broken in (gap[:5]+[.4]*4+gap[9:], gap[:6]+[.35]+gap[7:],
                       gap[:4]+[0]*4+gap[8:], gap[:-2]+[.78, .78]):
            with self.assertRaises(ValueError):
                event(list(zip(gap, broken)))
