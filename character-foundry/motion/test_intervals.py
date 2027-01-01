import math
import unittest

from intervals import inspect


class IntervalTests(unittest.TestCase):
    def test_middle_only(self):
        travel = [[i/30, 0., 0.] for i in range(180)]
        local = [[x, .1*math.sin(2*math.pi*i/20) if 35 <= i < 115 else x, z]
                 for i, (x, y, z) in enumerate(travel)]
        result = inspect(dict(fps=30, points=dict(hip=travel, hand=local), parents=dict(hand="hip")))
        event, = result["intervals"]
        self.assertEqual((event["start"], event["stop"], event["period"]), (35, 115, 20))

    def test_hold_annotation(self):
        track = [[i*.02, 0, 0] for i in range(55)]
        track[10:40] = [[1, 0, 0]]*30
        result = inspect(dict(fps=30, points=dict(toe=track),
                              contacts=dict(toe=[10 <= i < 40 for i in range(55)])))
        event, = result["intervals"]
        self.assertTrue(event["fully_planted"])
        self.assertEqual((event["start"], event["stop"]), (10, 40))

    def test_slow_movement_and_short_holds(self):
        clip = dict(fps=30, points=dict(hip=[[i*.001, 0, 0] for i in range(100)]))
        self.assertFalse(inspect(clip)["intervals"])
        with self.assertRaises(ValueError):
            inspect(clip, 0)
