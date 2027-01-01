from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unittest

from body import Build
from review import extract, render


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.clip = dict(schema="sip-body/1", task="stand", provenance="</script><script>alert(1)",
                         frames=[dict(t=i/30, pose=Build().rest()) for i in range(3)])

    def test_extract(self):
        take = extract(self.clip, "neutral")
        self.assertEqual(len(take["frames"]), 3)
        self.assertEqual(take["frames"][0]["angles"]["knee"], [0., 0.])
        self.assertEqual(len(take["frames"][1]["stance"]), 4)
        self.assertAlmostEqual(take["heading"], 0.)

    def test_untrusted_labels(self):
        with TemporaryDirectory(dir=".") as tmp:
            f = Path(tmp)/"example.json"
            f.write_text(json.dumps(self.clip))
            page = render([f])
            self.assertNotIn(self.clip["provenance"], page)
            self.assertNotIn("__TAKES__", page)
            self.assertIn(r"\u003c/script>", page)
