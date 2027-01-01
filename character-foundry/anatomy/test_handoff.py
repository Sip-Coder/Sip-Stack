import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from audit import audit
from body import Build
from handoff import handoff, motion_take


class HandoffTests(unittest.TestCase):
    def setUp(self):
        self.clip = dict(schema="sip-body/1", task="stand", frames=[
            dict(pose=Build().rest(), t=i/30) for i in range(5)])

    def test_take(self):
        sample = audit(self.clip)["samples"]
        take = motion_take(self.clip, sample)
        self.assertAlmostEqual(take["fps"], 30)
        self.assertEqual(take["contacts"]["left_toe"], [True]*5)
        self.assertEqual(take["parents"]["left_knee"], "left_hip")
        self.clip["frames"][1]["t"] += .001
        with self.assertRaises(ValueError):
            motion_take(self.clip, sample)

    def test_experiment(self):
        with TemporaryDirectory(dir=".") as tmp:
            path = Path(tmp)/"take"
            args = (self.clip, path, "fixture-01", "v001", "fixture", "test only")
            handoff(*args)
            files = list(path.glob("*.manifest.json"))
            self.assertEqual(len(files), 3)
            for file in files:
                item = json.loads(file.read_text())
                self.assertEqual(item["stage"], "experiment")
                self.assertEqual({v["result"] for v in item["checks"].values()}, {"untested"})
                self.assertEqual(hashlib.sha256((path/item["file"]).read_bytes()).hexdigest(),
                                 item["sha256"])
            with self.assertRaises(FileExistsError):
                handoff(*args)

    def test_bad_slug(self):
        with self.assertRaises(ValueError):
            handoff(self.clip, Path("unused"), "../escape", "v001", "fixture", "test only")
