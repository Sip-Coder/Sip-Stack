import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from jsonschema import ValidationError

from experiment import digest, package


class HandoffTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        folder = Path(temp.name)
        self.asset = folder / "study.html"
        self.asset.write_text("<title>Test</title>")
        self.record = folder / "source.json"
        self.record.write_text(json.dumps({"revision": "c"*40}))
        self.out = folder / "review"

    def build(self, key="fixture-001"):
        return package(self.asset, self.record, self.out, key, "jaw", "v001", "pending")

    def test_gate_holds_experiment(self):
        path = self.build()
        data = json.loads(path.read_text())
        self.assertEqual(data["sha256"], digest(self.out / data["file"]))
        self.assertIn(digest(self.record), data["source"])
        self.assertEqual({v["result"] for v in data["checks"].values()}, {"untested"})
        gate = Path(__file__).resolve().parents[1] / "core" / "gate.py"
        status = subprocess.run([sys.executable, "-B", str(gate), str(path)],
                                capture_output=True, text=True)
        self.assertNotEqual(status.returncode, 0)
        self.assertIn("Experiment only", status.stderr)
        with self.assertRaises(FileExistsError):
            self.build()

    def test_invalid_key_or_source(self):
        with self.assertRaises(ValidationError):
            self.build("../invalid")
        self.record.write_text('{"revision":"main"}')
        with self.assertRaises(ValueError):
            self.build()
        self.assertFalse(self.out.exists())
