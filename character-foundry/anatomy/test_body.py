import math
import random
import unittest

from body import Build, KEYS, SIDES, add, retarget, solve, validate


class BodyTests(unittest.TestCase):
    def test_neutral_roundtrip(self):
        model = Build()
        source = model.rest()
        self.assertEqual(set(source), set(KEYS))
        self.assertGreater(source["left_hip"][0], source["right_hip"][0])
        result, errors = retarget(source, model)
        self.assertFalse(errors)
        for k in source:
            self.assertLess(math.dist(result[k], source[k]), 1e-10)

    def test_independent_build_dimensions(self):
        source = Build().rest()
        target = Build(shoulder_width=.35, hip_width=.24, thigh=.32, shin=.37,
                       torso=.45, upper_arm=.27, forearm=.21, heel=.05, toe=.16)
        out, _ = retarget(source, target)
        self.assertAlmostEqual(math.dist(out["left_hip"], out["right_hip"]), .24)
        self.assertAlmostEqual(math.dist(out["left_shoulder"], out["right_shoulder"]), .35)
        for side in SIDES:
            k = side + "_"
            for a, b, expected in (("hip", "knee", .32), ("knee", "ankle", .37),
                                    ("shoulder", "elbow", .27), ("elbow", "wrist", .21),
                                    ("heel", "toe", .21)):
                self.assertAlmostEqual(math.dist(out[k+a], out[k+b]), expected)

    def test_clamps_and_poles(self):
        origin = (0, 0, 0)
        for sign in (-1, 1):
            knee, ankle, miss = solve(origin, (0, -.5, 0), (0, 0, sign), .4, .4)
            self.assertGreater(sign*knee[2], 0)
            self.assertAlmostEqual(miss, 0)
        _, _, miss = solve(origin, (0, -1, 0), origin, .4, .4)
        self.assertAlmostEqual(miss, .2)
        _, _, miss = solve(origin, origin, origin, .4, .4, (5, 90))
        self.assertAlmostEqual(miss, .4 * math.sqrt(2))

    def test_random_ik_lengths_and_range(self):
        rng = random.Random(41)
        for _ in range(500):
            start, goal, pole = [tuple(rng.uniform(-.6, .6) for _ in range(3))
                                 for _ in range(3)]
            a, b = rng.uniform(.12, .6), rng.uniform(.12, .6)
            hinge, end, miss = solve(start, goal, pole, a, b, (4, 135))
            self.assertAlmostEqual(math.dist(start, hinge), a)
            self.assertAlmostEqual(math.dist(hinge, end), b)
            self.assertAlmostEqual(math.dist(end, goal), miss)
            angle = math.degrees(math.acos((math.dist(start, end)**2-a*a-b*b)/(2*a*b)))
            self.assertTrue(3.99999 <= angle <= 135.00001)

    def test_world_ankle_lock(self):
        model = Build()
        source = model.rest()
        moved = {k: add(p, (0, -.05, .06)) for k, p in source.items()}
        lock = source["left_ankle"]
        pose, errors = retarget(moved, model, {"left": lock})
        self.assertLess(errors["left"], 1e-9)
        for key in ("left_ankle", "left_heel", "left_toe"):
            self.assertLess(math.dist(pose[key], source[key]), 1e-9)
        _, errors = retarget(source, Build(thigh=.3), {"left": lock})
        self.assertAlmostEqual(errors["left"], .12)

    def test_invalid_data(self):
        with self.assertRaises(ValueError):
            Build(thigh=0)
        for value in ((math.nan, 0, 0), (0, 1), [False, 0, 0], (math.inf, 0, 0)):
            with self.assertRaises(ValueError):
                validate({**Build().rest(), "left_ankle": value})
        with self.assertRaises(ValueError):
            validate({})
        with self.assertRaises(ValueError):
            solve((0,)*3, (0,)*3, (0,)*3, .2, .2, (10, 180))
