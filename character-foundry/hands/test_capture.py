import unittest

from check_capture import check_grasp


class Contact(unittest.TestCase):
    def test_real_pad_order(self):
        check_grasp("host-bottle", {"digitMarginsMM": [2, 2, .2, .1, .5]})
        for gaps in ([.1, .1, .1, .1, 3], [2, 3, 5, .1, .2], [-3, 0, 0, 0, 0], [0]*4):
            with self.assertRaises(ValueError):
                check_grasp("host-bottle", {"digitMarginsMM": gaps})

    def test_each_apple_pad_is_required(self):
        with self.assertRaisesRegex(ValueError, "floating"):
            check_grasp("pia", {"connectedVertices": 682, "padMarginsMM": [0, 0, 0, 2, 0]})

    def test_contact_sweep_and_seek(self):
        from check_capture import check_cycle
        cycle = dict(fps=30, duration=1, revisit=7, rows=[[0.1]*5 for _ in range(32)], seek=[.1]*5)
        record = {"cycle": cycle, "connectedVertices": 100}
        self.assertEqual(check_cycle("leo", record)["stepMM"], 0)
        cycle["seek"][0] = .2
        with self.assertRaisesRegex(ValueError, "backward seek"):
            check_cycle("leo", record)
        cycle["rows"][12][-1] = 2
        with self.assertRaisesRegex(ValueError, "frame 12.*floating"):
            check_cycle("leo", record)
        cycle["rows"].pop()
        with self.assertRaisesRegex(ValueError, "incomplete"):
            check_cycle("leo", record)

    def test_host_release_is_timed_independently_of_the_measurement(self):
        from check_capture import phase
        name = "host-bottle"
        self.assertEqual([phase(name, t) for t in (5, 5.5, 6, 10.5, 11)],
                         ["held", "transition", "free", "transition", "held"])
        with self.assertRaisesRegex(ValueError, "release"):
            check_grasp(name, {"digitMarginsMM": [.1]*5}, phase(name, 7))
        with self.assertRaisesRegex(ValueError, "intrusion"):
            check_grasp(name, {"digitMarginsMM": [-2]*5}, phase(name, 5.5))
        with self.assertRaisesRegex(ValueError, "floating"):
            check_grasp(name, {"digitMarginsMM": [6]*5}, phase(name, 11))
        check_grasp(name, {"digitMarginsMM": [6]*5}, phase(name, 7))

    def test_tip_projection_order_and_scaling(self):
        from landmarks import tip_errors
        xyz = [[i/100, .5, 0] for i in range(21)]
        tips = [[x, .5] for x in [.08, .12, .16, .20, .04]]
        self.assertEqual(max(tip_errors(xyz, tips, (100, 200)).values()), 0)
        tips[-1][1] += .25
        self.assertAlmostEqual(tip_errors(xyz, tips, (100, 200))["thumb"], 50)
        with self.assertRaises(ValueError):
            tip_errors(xyz, tips[:-1], (100, 200))
