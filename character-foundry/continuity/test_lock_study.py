import unittest

from lock_study import summarize


class LockTests(unittest.TestCase):
    def setUp(self):
        frame = dict(t=0, moveMM=0, jointMM=0, rootMM=0, stepMM=0, worst="")
        self.data = dict(name="fixture", action="Sequence", reduced=False, pause=0, replay=0,
                         bindings=[dict(pinned=0, vertices=8)],
                         frames=[frame, dict(frame, t=1/60, moveMM=3, stepMM=3, worst="curl")])

    def test_no_pinned_verts(self):
        report = summarize(self.data)
        self.assertNotIn("rootMM", report)
        self.assertEqual(report["lock"], "curl")
        self.assertEqual(report["moveMM_s"], 1/60)
        self.assertFalse(report["failed"])

    def test_drift_and_time(self):
        self.data["bindings"][0]["pinned"] = 2
        self.data["frames"][1].update(rootMM=.07, jointMM=.04)
        self.data["pause"] = .005
        self.assertEqual(summarize(self.data)["failed"], ["jointMM", "rootMM", "pause"])
        self.data["frames"][1]["t"] = 0
        with self.assertRaises(ValueError):
            summarize(self.data)
